import { FileReaderPort } from "../ports/file-reader.port";

export interface BusinessDaysPort {
  getBusinessDaysInMonth(year: number, month: number): number;
  getBusinessDaysPassedInMonth(params: { year: number; month: number; upToDate: Date }): number;
}

export type SalesDashboardVendedor = {
  vendedor: string;
  tonelagemFaturada: number;
  ritmo: number;
};

export type ReadSalesDashboardOutput = {
  metaGeral: number;
  vendidoGeral: number;
  faltaGeral: number;
  ritmoGeral: number;
  diasUteisPassados: number;
  diasUteisDoMes: number;
  vendedores: SalesDashboardVendedor[];
};

export type ReadSalesDashboardInput = {
  path: string;
  referenceDate?: Date;
};

type ParsedTxt = {
  metaGeral: number;
  vendidoGeral: number;
  vendedoresBase: Array<{ vendedor: string; tonelagemFaturada: number }>;
};

export class ReadSalesDashboardFromTxtUseCase {
  constructor(
    private readonly fileReader: FileReaderPort,
    private readonly businessDays: BusinessDaysPort,
  ) {}

  async execute(input: ReadSalesDashboardInput): Promise<ReadSalesDashboardOutput> {
    const referenceDate = input.referenceDate ?? new Date();
    
    const content = await this.fileReader.readText(input.path);
    const { metaGeral, vendidoGeral, vendedoresBase } = this.parseTxt(content);

    const faltaGeral = Math.max(metaGeral - vendidoGeral, 0);

    const { diasUteisDoMes, diasUteisPassados } = this.getBusinessDays(referenceDate);

    const ritmoGeral = this.calcRitmo(vendidoGeral, diasUteisPassados, diasUteisDoMes);

    const vendedores: SalesDashboardVendedor[] = vendedoresBase
      .map((v) => ({
        ...v,
        ritmo: this.calcRitmo(v.tonelagemFaturada, diasUteisPassados, diasUteisDoMes),
      }))
      .sort((a, b) => b.tonelagemFaturada - a.tonelagemFaturada);

    return {
      metaGeral,
      vendidoGeral,
      faltaGeral,
      ritmoGeral,
      diasUteisPassados,
      diasUteisDoMes,
      vendedores,
    };
  }

  private getBusinessDays(referenceDate: Date) {
    const year = referenceDate.getFullYear();
    const month = referenceDate.getMonth() + 1;

    const diasUteisDoMes = this.businessDays.getBusinessDaysInMonth(year, month);
    const diasUteisPassados = this.businessDays.getBusinessDaysPassedInMonth({
      year,
      month,
      upToDate: referenceDate,
    });

    return { diasUteisDoMes, diasUteisPassados };
  }

  private parseTxt(content: string): ParsedTxt {
    const lines = this.normalizeLines(content);

    const metaLine = this.requireLine(lines, 0, "Meta geral não encontrada no arquivo");
    const vendidoLine = this.requireLine(lines, 1, "Vendido geral não encontrado no arquivo");

    const metaGeral = this.parseNumber(metaLine);
    const vendidoGeral = this.parseNumber(vendidoLine);

    const vendedoresBase = lines.slice(2).map((line, idx) => this.parseVendedorLine(line, idx + 3));

    return { metaGeral, vendidoGeral, vendedoresBase };
  }

  private normalizeLines(content: string): string[] {
    const lines = content
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length === 0) throw new Error("Arquivo vazio");
    return lines;
  }

  private requireLine(lines: string[], index: number, message: string): string {
    const line = lines[index];
    if (!line) throw new Error(message);
    return line;
  }

  private parseVendedorLine(line: string, lineNumber: number) {
    const [nomeRaw, faturadoRaw] = line.split(";").map((p) => p?.trim());

    if (!nomeRaw || !faturadoRaw) {
      throw new Error(`Linha inválida na linha ${lineNumber}: ${line}`);
    }

    return {
      vendedor: nomeRaw,
      tonelagemFaturada: this.parseNumber(faturadoRaw),
    };
  }

  private calcRitmo(vendido: number, diasPassados: number, diasMes: number): number {
    if (diasPassados <= 0 || diasMes <= 0) return 0;
    return Math.round((vendido / diasPassados) * diasMes);
  }

  private parseNumber(value: string): number {
    const normalized = value.replace(/\./g, "").replace(",", ".");
    const parsed = Number(normalized);

    if (Number.isNaN(parsed)) throw new Error(`Número inválido: ${value}`);
    return parsed;
  }
}