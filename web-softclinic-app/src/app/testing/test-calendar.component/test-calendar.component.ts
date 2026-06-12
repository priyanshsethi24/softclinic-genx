import { Component } from "@angular/core";
import { CalendarEvent } from 'angular-calendar';
import { addHours, startOfDay } from 'date-fns';
import { Subject } from 'rxjs';

@Component({
  selector: "test-calendar",
  templateUrl: "./test-calendar.component.html",
})
export class TestCalendarComponent {

  view: string = 'day';

  viewDate: Date = new Date();

  events: CalendarEvent[] = [{
    start: startOfDay(new Date()),
    end: addHours(startOfDay(new Date()), 5),
    title: 'An event',
    color: {
      primary: '#ad2121',
      secondary: '#FAE3E3'
    }
  },
  {
    start: startOfDay(new Date()),
    end: addHours(startOfDay(new Date()), 2),
    title: 'An event',
    color: {
      primary: '#ad2121',
      secondary: '#FAE3E3'
    }
  }];

  refresh: Subject<any> = new Subject();

  addEvent(date: Date): void {
    this.events.push({
      start: date,
      title: 'New event',
      color: {
        primary: '#ad2121',
        secondary: '#FAE3E3'
      }
    });
    this.refresh.next(undefined);
  }

  deleteEvent(any, item) {
    console.log(any);
  }
}