import { CalendarDateFormatter, DateFormatterParams } from "angular-calendar";
import { getISOWeek } from "date-fns";
import { DatePipe, formatDate } from "@angular/common";
import { Injectable } from '@angular/core';
@Injectable()
export class CustomDateFormatter extends CalendarDateFormatter {
    public weekViewTitle({ date, locale }: DateFormatterParams): string {
        const year: string = new DatePipe(locale).transform(date, "y", 'en');
        const weekNumber: number = getISOWeek(date);
        return `Semaine ${weekNumber} en ${year}`;
    }

    public dayViewHour({ date, locale }: DateFormatterParams): string {
        return formatDate(date, 'hh:mm a', 'en');
    }

    public weekViewHour({ date, locale = 'en' }: DateFormatterParams): string {
        return this.dayViewHour({ date, locale });
    }
}
