import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import {
  CalendarDayViewBeforeRenderEvent,
  CalendarEvent,
  CalendarEventAction,
  CalendarEventTimesChangedEvent,
  CalendarView,
  CalendarWeekViewBeforeRenderEvent,
} from "angular-calendar";
import { L10nTranslationService } from "angular-l10n";
import {
  differenceInMinutes,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfHour,
} from "date-fns";
import moment from "moment";
import {
  CommonDropdownModel,
  CommonMethod,
  MaskDateInputComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { Subject } from "rxjs";

@Component({
  selector: "calendar-view",
  encapsulation: ViewEncapsulation.None,
  templateUrl: "./calendar-view.component.html",
  styleUrls: ["./calendar-view.component.scss"],
})
export class CalendarViewComponent implements OnInit {
  @ViewChild("scrollContainer", { static: false })
  scrollContainer: ElementRef<HTMLElement>;
  @ViewChild("DateControlCalenderDate", { static: false })
  public dateControlCalenderDate: MaskDateInputComponent;

  @Input() dashboard: boolean;
  @Input() view: CalendarView = CalendarView.Week;
  @Input() widgets: any;
  @Input() step;
  @Input() activeDayIsOpen: boolean = true;
  @Input() showAll = false;
  @Output() OnAppointmentDateTime = new EventEmitter<any>();
  @Output() OnEditAppointment = new EventEmitter<any>();
  @Output() OnCancelAppointment = new EventEmitter<any>();
  @Output() onSoapNotesAppointment = new EventEmitter<any>();
  @Output() onPatientOrder = new EventEmitter<any>();
  @Output() onBilling = new EventEmitter<any>();
  @Output() OnChangeView = new EventEmitter<any>();
  @Output() OnRescheduleAppointment = new EventEmitter<any>();

  formGroup = new FormGroup({
    viewDate: new FormControl(null),
    Day: new FormControl(null),
  });
  weekcount: string = "1";
  daysCount: string = "3";
  showAllDayArea: boolean = false;
  dayStartHour: number = 9;
  dayEndHour: number = 17;
  CalendarView = CalendarView;
  weekStartsOn: number = 0;
  doctorName: string = "";
  IsVisibility: boolean = true;
  viewDate: Date = moment().toDate();
  events: CalendarEvent[] = [];
  dayList: CommonDropdownModel[] = [];
  refresh: Subject<any> = new Subject();
  locale: string = "en";
  IsDisabledDays: boolean = false;
  RCdata: any;
  RCNonAvailableData: any;
  statusNon: boolean = false;
  modalData: {
    action: string;
    event: CalendarEvent;
  };
  actions: CalendarEventAction[] = [
    {
      label: '<i class="fa fa-fw fa-pencil"></i>',
      onClick: ({ event }: { event: CalendarEvent }): void => {
        this.handleEvent("Edited", event);
      },
    },
    {
      label: '<i class="fa fa-fw fa-times"></i>',
      onClick: ({ event }: { event: CalendarEvent }): void => {
        this.events = this.events.filter((iEvent) => iEvent !== event);
        this.handleEvent("Deleted", event);
      },
    },
  ];
  hourSegments: number = 4;

  constructor(
    private modal: NgbModal,
    private l10n: L10nTranslationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    const loc = this.l10n.getLocale();
    if (loc?.language) {
      this.locale = loc.language;
    }
    this.dayCountValue();
    this.onShowSelection();
  }

  ngAfterViewInit() {
    this.scrollToCurrentView();
  }

  private scrollToCurrentView() {
    // if(this.view === CalendarView.Week || CalendarView.Day) {
    //   console.log(startOfHour(new Date()));
    //   console.log(startOfDay(new Date()));
    //   const minutesSinceStartOfDay = differenceInMinutes(
    //     startOfHour(new Date()),
    //     startOfDay(new Date())
    //   );
    //   const headerHeight = this.view === CalendarView.Week ? 60 : 0;
    //   this.scrollContainer.nativeElement.scrollTop =
    //     minutesSinceStartOfDay + headerHeight;
    // }
  }

  dayCountValue() {
    for(let index = 1; index <= 7; index++) {
      this.dayList.push({
        id: index.toString(),
        name: index.toString(),
        displayName: index.toString(),
      });
    }
  }

  setDoctorName(event) {
    this.doctorName = event;
  }

  handleEvent(action: string, event: any): void {
    if (!this.checkSegment(event.date)) {
      this.OnAppointmentDateTime.emit(event.date);
      this.modalData = { event, action };
    }
  }

  changeDay(date: Date) {
    this.viewDate = moment(date).toDate();
    this.view = CalendarView.Day;
    this.dateControlCalenderDate.setDate(
      moment(this.viewDate, this.common.momentFormat)
    );
    this.OnChangeView.emit({
      view: this.view,
      viewDate: this.viewDate,
      daysCount: this.daysCount,
    });
  }

  dayCountChange(event) {
    this.daysCount = event;
    this.dateControlCalenderDate.setDate(
      moment(this.viewDate, this.common.momentFormat)
    );
    this.OnChangeView.emit({
      view: this.view,
      viewDate: this.viewDate,
      daysCount: this.daysCount,
    });
  }

  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);
    if (!pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
    if (isSameMonth(date, new Date(this.viewDate.toString()))) {
      if (
        (isSameDay(new Date(this.viewDate.toString()), date) &&
          this.activeDayIsOpen === true) ||
        events.length === 0
      ) {
        this.activeDayIsOpen = false;
      } else {
        this.activeDayIsOpen = true;
      }
      this.viewDate = moment(date).toDate();
    }
  }

  viewDateChange(event) {
    this.viewDate = event;
    this.dateControlCalenderDate.setDate(
      moment(this.viewDate, this.common.momentFormat)
    );
    this.OnChangeView.emit({
      view: this.view,
      viewDate: this.viewDate,
      daysCount: this.daysCount,
    });
  }

  onDateChange(datevalue: any, fcName?) {
    this.IsValidDate(datevalue, fcName);
    this.viewDate = datevalue.toDate();
    this.dateControlCalenderDate.setDate(
      moment(this.viewDate, this.common.momentFormat)
    );
    this.weekStartsOn = moment(this.viewDate).day();
    this.OnChangeView.emit({
      view: this.view,
      viewDate: this.viewDate,
      daysCount: this.daysCount,
    });
  }

  IsValidDate(inputDate, fcName) {
    try {
      if(inputDate) {
        if(inputDate === "Invalid date") {
          this.formGroup.controls[fcName].setErrors({ incorrect: true });
        } else {
          this.formGroup.controls[fcName].setErrors(null);
        }
      } else {
        this.formGroup.controls[fcName].setErrors({ required: true });
      }
    } catch {
      this.formGroup.controls[fcName].setErrors({ incorrect: true });
    }
  }

  onShowSelection() {
    if(this.showAllDayArea) {
      this.OnShowAllDay();
    } else {
      this.OnShowWorkTime();
    }
  }

  OnShowAllDay() {
    // this.showAllDayArea = !this.showAllDayArea;
    this.dayStartHour = 0;
    this.dayEndHour = 24;
  }

  OnShowWorkTime() {
    // this.showAllDayArea = !this.showAllDayArea;
    const fromtime = this.RCdata?.rcAvailabilityDetails?.fromTime?.split(":") || [];
    const totime = this.RCdata?.rcAvailabilityDetails?.toTime?.split(":") || [];
    if(fromtime) {
      if(fromtime[0] != "00") {
        this.dayStartHour = fromtime[0];
      } else {
        this.dayStartHour = 9;
      }
    }
    if(totime) {
      if(totime[0] != "00") {
        this.dayEndHour = totime[0];
      } else {
        this.dayEndHour = 17;
      }
    }
  }

  closeOpenMonthViewDay() {
    this.activeDayIsOpen = false;
    this.dateControlCalenderDate.setDate(
      moment(this.viewDate, this.common.momentFormat)
    );
    this.OnChangeView.emit({
      view: this.view,
      viewDate: this.viewDate,
      daysCount: this.daysCount,
    });
  }

  public refreshView(): void {
    this.refresh.next(undefined);
  }

  public addEvent(eventid: string,
    eventDate: any,
    eventStartTime: any,
    eventEndTime: any,
    eventtitle: string,
    eventstatus: string
  ) {
    var calendarDate = new Date(eventDate);
    var timeTokens = eventStartTime.toString().split(":");
    var appointmentStartTime = new Date(
      1970,
      1,
      1,
      Number(timeTokens[0]),
      Number(timeTokens[1]),
      Number(timeTokens[2])
    );
    timeTokens = eventEndTime.toString().split(":");
    var appointmentEndTime = new Date(
      1970,
      1,
      1,
      Number(timeTokens[0]),
      Number(timeTokens[1]),
      Number(timeTokens[2])
    );

    var myevent = {
      id: eventid,
      start: new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth(),
        calendarDate.getDate(),
        appointmentStartTime.getHours(),
        appointmentStartTime.getMinutes(),
        0,
        0
      ),
      end: new Date(
        calendarDate.getFullYear(),
        calendarDate.getMonth(),
        calendarDate.getDate(),
        appointmentEndTime.getHours(),
        appointmentEndTime.getMinutes(),
        0,
        0
      ),
      title: eventtitle,
      color: this.setColor(eventstatus),
      eventstatus: eventstatus,
    };
    this.events.push(myevent);
  }

  setColor(status: string) {
    switch (status.toLowerCase()) {
      case "confirmed".toLowerCase():
        return {
          secondary: "#B4E8FF",
          primary: "#FDF1BA",
          textcolor: "#000000",
        };
      case "show".toLowerCase():
        return {
          secondary: "#FFC5E2",
          primary: "#FFC5E2",
          textcolor: "#000000",
        };
      case "cancelled".toLowerCase():
        return {
          secondary: "#FFA2A6",
          primary: "#FFA2A6",
          textcolor: "#000000",
        };
      case "Booked".toLowerCase():
        return {
          secondary: "#D4CC45",
          primary: "#D4CC45",
          textcolor: "#000000",
        };
      case "No_Show".toLowerCase():
        return {
          secondary: "#E4D7D7",
          primary: "#E4D7D7",
          textcolor: "#000000",
        };
      case "CONSULTATIONINPROGRESS".toLowerCase():
        return {
          secondary: "#D3ECF8",
          primary: "#D3ECF8",
          textcolor: "#000000",
        };
      case "CONSULTATIONCOMPLETED".toLowerCase():
        return {
          secondary: "#78C9C9",
          primary: "#78C9C9",
          textcolor: "#000000",
        };
      case "VisitClosed".toLowerCase():
        return {
          secondary: "#92FFB2",
          primary: "#92FFB2",
          textcolor: "#000000",
        };
      case "MARKEDFORCANCELLATION".toLowerCase():
        return {
          secondary: "#F194FF",
          primary: "#F194FF",
          textcolor: "#000000",
        };
    }
  }

  setView(view: CalendarView) {
    this.view = view;
    this.weekStartsOn = moment(this.viewDate).day();
    if(this.view === CalendarView.Week) {
      this.IsDisabledDays = false;
      if (this.daysCount == "3") this.daysCount = "3";

      this.IsVisibility = true;
    } else {
      this.IsDisabledDays = true;
      this.IsVisibility = false;
    }
    this.dateControlCalenderDate.setDate(
      moment(this.viewDate, this.common.momentFormat)
    );
    this.OnChangeView.emit({
      view: this.view,
      viewDate: this.viewDate,
      daysCount: this.daysCount,
    });
  }

  public clearEvent() {
    this.events = [];
  }

  editAppointmentEvent(any, item) {
    console.log("edit", any, item);
    this.OnEditAppointment.emit(item.id);
  }

  rescheduleAppointmentEvent(any, item) {
    console.log("reschedule", any, item);
    this.OnRescheduleAppointment.emit(item.id);
  }

  cancelAppointmentEvent(any, item) {
    console.log("cancel", any, item);
    this.OnCancelAppointment.emit(item.id);
  }

  onSoapNotesClick(any, item) {
    this.onSoapNotesAppointment.emit(item.id);
  }

  onOrderClick(any, item) {
    this.onPatientOrder.emit(item.id);
  }

  onBillingClick(any, item) {
    this.onBilling.emit(item.id);
  }

  eventTimesChanged({
    event,
    newStart,
    newEnd,
  }: CalendarEventTimesChangedEvent): void {
    this.events = this.events.map((iEvent) => {
      if(iEvent === event) {
        return {
          ...event,
          start: newStart,
          end: newEnd,
        };
      }
      return iEvent;
    });
    this.handleEvent("Dropped or resized", event);
  }

  beforeWeekViewRender(renderEvent: CalendarWeekViewBeforeRenderEvent) {
    renderEvent.hourColumns.forEach((hourColumn) => {
      hourColumn.hours.forEach((hour) => {
        hour.segments.forEach((segment) => {
          if (this.checkSegment(segment.date)) {
            segment.cssClass = "bg-gray";
          }
        });
      });
    });
  }

  beforeDayViewRender(renderEvent: CalendarDayViewBeforeRenderEvent) {
    renderEvent.hourColumns.forEach((hourColumn) => {
      hourColumn.hours.forEach((hour) => {
        hour.segments.forEach((segment) => {
          if (this.checkSegment(segment.date)) {
            segment.cssClass = "bg-gray";
          }
        });
      });
    });
  }

  checkSegment(segmentdatetime: any): boolean {
    /*without time getting only date*/
    let segmentDate = new Date(
      segmentdatetime.getFullYear(),
      segmentdatetime.getMonth(),
      segmentdatetime.getDate()
    );
    let currentDate = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate()
    );
    /*---end---*/
    if (segmentdatetime < new Date()) {
      return true;
    } else if(this.RCdata) {
      var sdate = new Date(this.RCdata.startDate);
      var ldate = new Date(this.RCdata.endDate);

      let fromDate = new Date(
        sdate.getFullYear(),
        sdate.getMonth(),
        sdate.getDate()
      );
      let toDate = new Date(
        ldate.getFullYear(),
        ldate.getMonth(),
        ldate.getDate()
      );

      if(fromDate <= segmentDate && toDate >= segmentDate) {
        if(this.RCdata.rcNonAvailabilityDetails.length > 0) {
          var nonAvilable = this.RCdata.rcNonAvailabilityDetails.filter(
            (x) =>
              new Date(x.fromDate) <= new Date(segmentDate) &&
              new Date(x.toDate) >= new Date(segmentDate)
          );
          if (nonAvilable.length > 0)
            if (this.checkNonAvialability(segmentdatetime, nonAvilable))
              return true;
            else return false;
          else return this.checkAvilability(segmentdatetime);
        } else return this.checkAvilability(segmentdatetime);
      } else {
        return true;
      }
    } else {
      return true;
    }

    // if(segmentDate < currentDate) {
    //   return true;
    // }
    // else if (segmentDate.toDateString() === currentDate.toDateString() && segmentdatetime.getHours() < new Date().getHours()) {
    //   return true;
    // }
    // else if (segmentDate.toDateString() === currentDate.toDateString() && segmentdatetime.getHours() === new Date().getHours()) {
    //   if (segmentdatetime.getMinutes() >= 0 && segmentdatetime.getMinutes() < 15 && new Date().getMinutes() < 15) { return false; }
    //   else if (segmentdatetime.getMinutes() >= 15 && segmentdatetime.getMinutes() < 30 && new Date().getMinutes() < 30) { return false; }
    //   else if (segmentdatetime.getMinutes() >= 30 && segmentdatetime.getMinutes() < 45 && new Date().getMinutes() < 45) { return false; }
    //   else if (segmentdatetime.getMinutes() >= 45 && segmentdatetime.getMinutes() < 59 && new Date().getMinutes() < 59) { return false; }
    //   else {
    //     return true;
    //   }
    // }
  }

  setRCData(event) {
    this.RCdata = event;
    if(!this.showAllDayArea) {
      const fromtime = this.RCdata?.rcAvailabilityDetails?.fromTime?.split(":") || [];
      const totime = this.RCdata?.rcAvailabilityDetails?.toTime?.split(":") || [];
      if(fromtime[0] != "00") {
        this.dayStartHour = fromtime[0];
      } else {
        this.dayStartHour = 9;
      }
      if(totime[0] != "00") {
        this.dayEndHour = totime[0];
      } else {
        this.dayEndHour = 17;
      }
    }
    if(this.RCdata?.rcAvailabilityDetails?.rcAvailabilityTimings?.length > 0) {
      var slot =
        this.RCdata.rcAvailabilityDetails.rcAvailabilityTimings[0].slotTypes;
      if(slot?.length > 0) {
        var hourDuration = slot[0].maxSlot ? slot[0].maxSlot : 15;
        this.hourSegments = Number(60 / hourDuration);
      } else {
        var slotTypes =
          this.RCdata.rcAvailabilityDetails.rcAvailabilityTimings.filter(
            (x) => x.slotTypes.length > 0
          );
        if(slotTypes?.length > 0) {
          slot = slotTypes[0].slotTypes;
          if(slot?.length > 0) {
            var hourDuration = slot[0].maxSlot ? slot[0].maxSlot : 15;
            this.hourSegments = Number(60 / hourDuration);
          }
        }
      }
    }
  }

  setRCNonAvailableData(event) {
    this.RCNonAvailableData = event;
  }

  checkAvilability(segmentdatetime): boolean {
    let segmentDate = new Date(
      segmentdatetime.getFullYear(),
      segmentdatetime.getMonth(),
      segmentdatetime.getDate()
    );
    var stTime = this.RCdata?.startTime?.split(":") || [];
    var startDateTime = new Date(segmentdatetime).setHours(
      stTime[0] || 0,
      stTime[1] || 0,
      stTime[2] || 0
    );
    var startDate = new Date(startDateTime);

    var edTime = this.RCdata?.endTime?.split(":") || [];
    var endDateTime = new Date(segmentdatetime).setHours(
      edTime[0] || 0,
      edTime[1] || 0,
      edTime[2] || 0
    );
    var endDate = new Date(endDateTime);

    var found = this.RCdata.rcAvailabilityDetails.rcAvailabilityTimings.filter(
      (x) => x.day == this.getDay(segmentdatetime.getDay())
    );
    if(found) {
      if(found.length > 0) {
        var isChek = false;
        var status = false;
        found.forEach((rcelement) => {
          if(rcelement.slotTypes.length > 0) {
            var element = rcelement.slotTypes[0];
            stTime = element.fromTime ? element.fromTime.split(":") : [];
            edTime = element.toTime ? element.toTime.split(":") : [];
            if(stTime.length == 1) {
              var obj = moment.duration(element.fromTime);
              startDateTime = new Date(segmentdatetime).setHours(
                moment.duration(element.fromTime).hours(),
                moment.duration(element.fromTime).minutes(),
                0
              );
            } else if (stTime.length == 2)
              startDateTime = new Date(segmentdatetime).setHours(
                stTime[0],
                stTime[1],
                0
              );
            else
              startDateTime = new Date(segmentdatetime).setHours(
                stTime[0],
                stTime[1],
                stTime[2]
              );

            if(stTime.length == 1) {
              var obj = moment.duration(element.toTime);
              endDateTime = new Date(segmentdatetime).setHours(
                moment.duration(element.toTime).hours(),
                moment.duration(element.toTime).minutes(),
                0
              );
            } else if (edTime.length == 2)
              endDateTime = new Date(segmentdatetime).setHours(
                edTime[0],
                edTime[1],
                0
              );
            else
              endDateTime = new Date(segmentdatetime).setHours(
                edTime[0],
                edTime[1],
                edTime[2]
              );

            endDate = new Date(endDateTime);
            startDate = new Date(startDateTime);
            if(!isChek) {
              if(startDate <= segmentdatetime &&
                endDate >= segmentdatetime &&
                element.active
              ) {
                isChek = true;
                status = this.checkCondition(
                  segmentDate,
                  startDate,
                  segmentdatetime,
                  endDate
                );
              } else {
                status = true;
                // if(rcelement.slotTypes.length == i) {
                //   /*for not found then disabled */
                //   status = true;
                // } else
                //   continue;
              }
            }
          } else {
            return true;
          }
        });
        return status;
      } else return true;
    } else {
      return true;
    }
  }

  getDay(eventvalue): string {
    if (eventvalue == "0") return "Sunday";
    else if (eventvalue == "1") return "Monday";
    else if (eventvalue == "2") return "Tuesday";
    else if (eventvalue == "3") return "Wednesday";
    else if (eventvalue == "4") return "Thursday";
    else if (eventvalue == "5") return "Friday";
    else eventvalue == "6";
    return "Saturday";
  }

  checkCondition(segmentDate, startDate, segmentdatetime, endDate): boolean {
    // if (segmentDate.toDateString() === startDate.toDateString() && segmentdatetime.getHours() < new Date().getHours()) {
    //   return true;
    // } else
    if (
      segmentDate.toDateString() === startDate.toDateString() &&
      segmentdatetime.getHours() < startDate.getHours()
    ) {
      return true;
    } else if (
      segmentDate.toDateString() === startDate.toDateString() &&
      segmentdatetime.getHours() === startDate.getHours()
    ) {
      if (
        segmentdatetime.getMinutes() >= 0 &&
        segmentdatetime.getMinutes() < 15 &&
        startDate.getMinutes() < 15
      ) {
        return false;
      } else if (
        segmentdatetime.getMinutes() >= 15 &&
        segmentdatetime.getMinutes() < 30 &&
        startDate.getMinutes() < 30
      ) {
        return false;
      } else if (
        segmentdatetime.getMinutes() >= 30 &&
        segmentdatetime.getMinutes() < 45 &&
        startDate.getMinutes() < 45
      ) {
        return false;
      } else if (
        segmentdatetime.getMinutes() >= 45 &&
        segmentdatetime.getMinutes() < 59 &&
        startDate.getMinutes() < 59
      ) {
        return false;
      } else {
        return true;
      }
    } else {
      if (
        segmentDate.toDateString() === endDate.toDateString() &&
        segmentdatetime.getHours() > endDate.getHours()
      ) {
        return true;
      } else if (
        segmentDate.toDateString() === endDate.toDateString() &&
        segmentdatetime.getHours() === endDate.getHours()
      ) {
        if (segmentdatetime.getMinutes() == endDate.getMinutes()) {
          return true;
        } else if (
          segmentdatetime.getMinutes() >= 0 &&
          endDate.getMinutes() < 59
        ) {
          return false;
        } else {
          return true;
        }
      }
    }
  }

  checkNonAvialability(segmentdatetime, nonAvilable): boolean {
    let segmentDate = new Date(
      segmentdatetime.getFullYear(),
      segmentdatetime.getMonth(),
      segmentdatetime.getDate()
    );
    if(nonAvilable.length > 0) {
      this.statusNon = false;
      nonAvilable.forEach((element, parentindex) => {
        var found = nonAvilable[
          parentindex
        ].rcNonAvailabilityAvailTimings.filter(
          (x) => x.day == this.getDay(segmentdatetime.getDay())
        );
        if(found) {
          if(found.length > 0) {
            var isChek = false;
            var i = 0;
            if(found[0].slotTypes.length > 0) {
              for(let index = 0; index < found[0].slotTypes.length; index++) {
                var element = found[0].slotTypes[i];
                var stTime = element.diffFromTime ? element.diffFromTime.split(":") : [];
                var edTime = element.diffToTime ? element.diffToTime.split(":") : [];
                if (stTime.length == 2)
                  var startDateTime = new Date(segmentdatetime).setHours(
                    stTime[0],
                    stTime[1],
                    0
                  );
                else
                  var startDateTime = new Date(segmentdatetime).setHours(
                    stTime[0],
                    stTime[1],
                    stTime[2]
                  );

                if (edTime.length == 2)
                  var endDateTime = new Date(segmentdatetime).setHours(
                    edTime[0],
                    edTime[1],
                    0
                  );
                else
                  var endDateTime = new Date(segmentdatetime).setHours(
                    edTime[0],
                    edTime[1],
                    edTime[2]
                  );

                var endDate = new Date(endDateTime);
                var startDate = new Date(startDateTime);
                if(!isChek) {
                  i++;
                  if(startDate <= segmentdatetime &&
                    endDate >= segmentdatetime &&
                    element.activeInDiffTime
                  ) {
                    isChek = true;
                    this.statusNon = this.checkCondition(
                      segmentDate,
                      startDate,
                      segmentdatetime,
                      endDate
                    );
                  } else {
                    if(found[0].slotTypes.length == i) {
                      // this.statusNon = this.checkAvilability(segmentdatetime);
                      this.statusNon = true;
                    } else continue;
                  }
                }
              }
            }
          }
        } else {
          return true;
        }
      });
      return this.statusNon;
    } else return true;
  }

  translationServicefuc(transstring) {
    return this.translationService.translate(transstring);
  }
}
