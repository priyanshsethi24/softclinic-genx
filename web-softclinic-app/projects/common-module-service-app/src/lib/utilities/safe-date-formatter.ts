import { DatePipe } from "@angular/common";

/**
 * Bug #5487: DatePipe.transform throws NG02100 "Invalid Pipe Argument" when
 * given null / undefined / empty string / unparseable input. When that throw
 * happens inside a forEach/map row-transform loop, the loop aborts and the
 * list/modal silently renders empty. Call this helper instead of
 * datepipe.transform at any site where the input may be absent or malformed.
 *
 * Local duplicate of common-service-app's SafeDateFormatter — this lib cannot
 * import common-service-app (existing reverse dependency would create a cycle).
 */
export class SafeDateFormatter {
  static format(
    datepipe: DatePipe,
    raw: any,
    format: string,
    timezone?: string,
    locale?: string
  ): string | null {
    if (raw === null || raw === undefined || raw === "") {
      return null;
    }

    let input: Date | string | number = raw;
    if (raw instanceof Date) {
      if (isNaN(raw.getTime())) return null;
    } else if (typeof raw === "string" || typeof raw === "number") {
      const parsed = new Date(raw);
      if (isNaN(parsed.getTime())) return null;
      input = parsed;
    }

    try {
      return datepipe.transform(input, format, timezone, locale);
    } catch {
      return null;
    }
  }
}
