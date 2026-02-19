import Holidays from "date-holidays";

export class BrBusinessDaysService {
  private readonly hd: Holidays;

  // state/city opcionais
  constructor(state?: string, city?: string) {
    // chama overload correto dependendo do que existe
    if (state && city) {
      this.hd = new Holidays("BR", state, city);
    } else if (state) {
      this.hd = new Holidays("BR", state);
    } else {
      this.hd = new Holidays("BR");
    }
  }

  getBusinessDaysInMonth(year: number, month: number): number {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 0);
    return this.countBusinessDaysBetween(start, end);
  }

  getBusinessDaysPassedInMonth(input: {
    year: number;
    month: number;
    upToDate: Date;
  }): number {
    const { year, month, upToDate } = input;

    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month - 1, upToDate.getDate());

    return this.countBusinessDaysBetween(start, end);
  }

  private countBusinessDaysBetween(start: Date, end: Date): number {
    let count = 0;

    const current = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());

    while (current <= last) {
      const day = current.getDay(); // 0 dom, 6 sáb
      const isWeekend = day === 0 || day === 6;
      const isHoliday = Boolean(this.hd.isHoliday(current));

      if (!isWeekend && !isHoliday) count++;

      current.setDate(current.getDate() + 1);
    }

    return count;
  }
}
