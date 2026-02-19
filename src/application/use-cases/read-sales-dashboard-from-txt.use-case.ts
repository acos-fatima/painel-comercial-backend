import { FileReaderPort } from "../ports/file-reader.port";
import { BrBusinessDaysService } from "../../infrastructure/calendar/br-business-days.service";

type VendedorOutput = {
  vendedor: string;
  tonelagemFaturada: number;
  metaTonelagem: number;
  falta: number;
  ritmo: number;
};

export type ReadSalesDashboardOutput = {
  meta: number;
  vendido: number;
  falta: number;
  ritmo: number;
  diasUteisPassados: number;
  diasUteisDoMes: number;
  vendedores: VendedorOutput[];
};

export type ReadSalesDashboardInput = {
  path: string;          // ex: "data.txt"
  referenceDate?: Date;  // opcional (para testes)
};

export class ReadSalesDashboardFromTxtUseCase {
  constructor(
    private readonly fileReader: FileReaderPort,
    private readonly businessDays: BrBusinessDaysService,
  ) {}

  async execute(input: ReadSalesDashboardInput): Promise<ReadSalesDashboardOutput> {
    const referenceDate = input.referenceDate ?? new Date();

    const content = await this.fileReader.readText(input.path);

    const lines = content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) throw new Error("Arquivo vazio");

    const metaLine = lines[0];
    if (!metaLine) throw new Error("Meta geral não encontrada no arquivo");

    const meta = this.parseNumber(metaLine);

    const vendedoresBase = lines.slice(1).map((line) => {
      const [nome, faturado, metaVendedor] = line.split(";").map((p) => p?.trim());

      if (!nome || !faturado || !metaVendedor) {
        throw new Error(`Linha inválida: ${line}`);
      }

      return {
        vendedor: nome,
        tonelagemFaturada: this.parseNumber(faturado),
        metaTonelagem: this.parseNumber(metaVendedor),
      };
    });

    const vendido = vendedoresBase.reduce((acc, v) => acc + v.tonelagemFaturada, 0);
    const falta = Math.max(meta - vendido, 0);

    const year = referenceDate.getFullYear();
    const month = referenceDate.getMonth() + 1;

    const diasUteisDoMes = this.businessDays.getBusinessDaysInMonth(year, month);
    const diasUteisPassados = this.businessDays.getBusinessDaysPassedInMonth({
      year,
      month,
      upToDate: referenceDate,
    });

    const ritmo = this.calcRitmo(vendido, diasUteisPassados, diasUteisDoMes);

    const vendedores: VendedorOutput[] = vendedoresBase.map((v) => {
      const faltaVendedor = Math.max(v.metaTonelagem - v.tonelagemFaturada, 0);
      const ritmoVendedor = this.calcRitmo(
        v.tonelagemFaturada,
        diasUteisPassados,
        diasUteisDoMes,
      );

      return {
        vendedor: v.vendedor,
        tonelagemFaturada: v.tonelagemFaturada,
        metaTonelagem: v.metaTonelagem,
        falta: faltaVendedor,
        ritmo: ritmoVendedor,
      };
    });

    return {
      meta,
      vendido,
      falta,
      ritmo,
      diasUteisPassados,
      diasUteisDoMes,
      vendedores,
    };
  }

  private calcRitmo(vendido: number, diasPassados: number, diasMes: number): number {
    if (diasPassados <= 0 || diasMes <= 0) return 0;
    return Math.round((vendido / diasPassados) * diasMes);
  }

  private parseNumber(value: string): number {
    // 450.000 -> 450000 | 15.500 -> 15500 | 331.00 -> 33100 (se vier nesse padrão)
    const normalized = value.replace(/\./g, "").replace(",", ".");
    const parsed = Number(normalized);

    if (Number.isNaN(parsed)) {
      throw new Error(`Número inválido: ${value}`);
    }

    return parsed;
  }
}
