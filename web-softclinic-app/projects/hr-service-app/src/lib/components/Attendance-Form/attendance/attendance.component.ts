import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  TemplateRef,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  CalendarEvent,
  CalendarEventAction,
  CalendarEventTimesChangedEvent,
  CalendarView,
} from 'angular-calendar';
import { EventColor } from 'calendar-utils';
import {
  addDays,
  addHours,
  endOfDay,
  endOfMonth,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  subDays,
} from 'date-fns';
import { CommonDropdownModel, CommonMethod, Filter, FormValidationService, MaskDateInputComponent, ResourceTranslationService } from 'pck-general-components';
import { Observable, Subject } from 'rxjs';
import { AttendanceModelService } from '../../../services/attendance-form-service';
import { AttendanceModel } from '../../../models/attendance-model';
import { RejectedResponse } from 'pck-api';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { EmployeeService } from '../../../services/employee-service';
import { ShiftMasterService } from '../../../services/shift-master-service';
import { HolidayMasterService } from '../../../services/holiday-master-service';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { SharedService } from '../../../services/shared.service';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import _moment from 'moment';
import { Moment } from 'moment';
import { MomentDateAdapter } from '@angular/material-moment-adapter';
import { MAT_DATE_FORMATS } from '@angular/material/core';
import { MatDatepicker } from '@angular/material/datepicker';

const colors: Record<string, EventColor> = {
  red: {
    primary: '#ad2121',
    secondary: '#FAE3E3',
  },
  blue: {
    primary: '#1e90ff',
    secondary: '#D1E8FF',
  },
  yellow: {
    primary: '#e3bc08',
    secondary: '#FDF1BA',
  },
  custom: {
    primary: '#32CD32',
    secondary: '#9ACD32',
  },
};

const moment = _moment;

export const MY_FORMATS = {
  parse: {
    dateInput: 'MM/YYYY',
  },
  display: {
    dateInput: 'MM/YYYY',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY',
  },
}

@Component({
  selector: 'hr-attendance',
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: MomentDateAdapter,
      useClass: MomentDateAdapter,
      deps: []
    },
    { provide: MAT_DATE_FORMATS, useValue: MY_FORMATS }
  ],
})
export class AttendanceComponent implements OnInit {

  @ViewChild("DateControlCalenderDate", { static: false })
  public dateControlCalenderDate: MaskDateInputComponent;

  statusList = [
    { name: 'Present', class: 'present' },
    { name: 'Absent', class: 'absent' },
    { name: 'Paid Leave', class: 'paid-leave' },
    { name: 'Unpaid Leave', class: 'unpaid-leave' },
    { name: 'Off Day', class: 'off-day' },
    { name: 'Holiday', class: 'holiday' },
    { name: 'Half Day', class: 'half-day' }
  ];

  PunchedInDisable: boolean = false;
  PunchedOutDisable: boolean = true;
  checkSattlementsPermission: boolean = false;
  formattedStartTime;
  employeeId: string;
  userId: string;
  tenantId: string;
  shiftTime: string = "";
  item: AttendanceModel = new AttendanceModel();
  filter: Filter = new Filter();
  shiftMasterId: string;
  employeeName: any;
  click$ = new Subject<string>();
  focus$ = new Subject<string>();
  searching = false;
  EmployeeData: CommonDropdownModel[];
  searchFailed = false;
  isVisible: boolean = false;
  holidayDatesSet: Set<string> = new Set(); // Add this at class level

  @ViewChild("modifyAttendanceModel", { static: true }) modifyAttendanceModel: TemplateRef<any>;
  modalReference: NgbModalRef;

  ngOnInit(): void {
    // this.employeeId = this.commonMethod.getTokenValue("employeeId");
    this.userId = this.commonMethod.getTokenValue("UserId");
    this.tenantId = this.commonMethod.getTokenValue("TenantId");

    // if(this.employeeId != null) {
    //   let currentDate = new Date().toDateString();

    //   // Show SweetAlert loader
    //   Swal.fire({
    //     title: 'Loading...',
    //     text: 'Fetching your attendance data...',
    //     allowOutsideClick: false,
    //     didOpen: () => {
    //       Swal.showLoading();
    //     }
    //   });

    //   // Using Promise.all to wait for both methods to finish
    //   Promise.all([
    //     this.GetAttedanceDataByEmployeeId(this.employeeId, currentDate),
    //     this.GetAttendanceDataForMonth(this.employeeId),
    //     this.GetShiftTime(this.employeeId),
    //     this.setHolidayData()
    //   ]).then(() => {
    //     // Close the Swal loader once both methods are completed
    //     SwalLoaderUtility.hideLoader();
    //   }).catch((error) => {
    //     // Close the loader if any error occurs
    //     SwalLoaderUtility.hideLoader();
    //     console.error("Error during attendance data fetch:", error);
    //   });
    // }
  }

  constructor(private commonMethod: CommonMethod,
    private attendanceService: AttendanceModelService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private employeeService: EmployeeService,
    private shiftMasterService: ShiftMasterService,
    private holidayMasterService: HolidayMasterService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    public sharedservice: SharedService
  ) {
  }

  date = new FormControl(moment());

  formGroup = new FormGroup({
    viewDate: new FormControl(null),
    Day: new FormControl(null),
    employeeName: new FormControl(null),
    fromDate: new FormControl(""),
    toDate: new FormControl(""),
    startTime: new FormControl(""),
    endTime: new FormControl(""),
    markAs: new FormControl(""),
  });

  // Initialize view property and CalendarView enum
  view: CalendarView = CalendarView.Month;
  CalendarView = CalendarView;

  // viewDate: Date = startOfMonth(new Date());
  viewDate: Date = moment().toDate();

  events: CalendarEvent[] = [
    {
      start: new Date(),
      title: 'Current Day',
      // color: { primary: '#1e90ff', secondary: '#D1E8FF' },
      actions: [],
    },
  ];

  refresh = new Subject<void>();

  // Define the dayClicked method to fix the error
  dayClicked({ date, events }: { date: Date; events: CalendarEvent[] }): void {
    console.log('Date clicked:', date);
    console.log('Events on this day:', events);
    // Add your custom functionality for dayClicked if needed
  }

  eventClicked(event: CalendarEvent): void {
    alert(`Event clicked: ${event.title}`);
  }

  handleEvent(action: string, event: CalendarEvent): void {
    console.log(action, event);
  }

  addEvent(): void {
    this.events = [
      ...this.events,
      {
        title: 'New Custom Event',
        start: startOfDay(new Date()),
        end: endOfDay(new Date()),
        // color: colors.custom,
        draggable: true,
        resizable: {
          beforeStart: true,
          afterEnd: true,
        },
      },
    ];
  }

  deleteEvent(eventToDelete: CalendarEvent) {
    this.events = this.events.filter((event) => event !== eventToDelete);
  }

  // Method for view change
  setView(view: CalendarView) {
    this.view = view;
  }

  viewDateChange(): void {
    console.log('View Date Changed:', this.viewDate);

    this.dateControlCalenderDate.setDate(
      moment(this.viewDate, this.commonMethod.momentFormat)
    );

    // Show SweetAlert loader before fetching the data
    SwalLoaderUtility.showLoader();

    // this.setHolidayData()
    // // Fetch the attendance data for the month
    // this.GetAttendanceDataForMonth(this.employeeId).then(() => {
    //   // Close the loader once the data is fetched
    //   SwalLoaderUtility.hideLoader();
    // }).catch((error) => {
    //   // Close the loader and log the error if fetching fails
    //   SwalLoaderUtility.hideLoader();
    //   console.error('Error fetching attendance data:', error);
    // });

    Promise.all([
      this.setHolidayData(),
      this.GetAttendanceDataForMonth(this.employeeId),
    ]).then(() => {
      SwalLoaderUtility.hideLoader();
    }).catch((error) => {
      SwalLoaderUtility.hideLoader();
      console.error("Error during attendance data fetch:", error);
    });

  }


  // Method for handling event time changes
  eventTimesChanged({ event, newStart, newEnd }: CalendarEventTimesChangedEvent): void {
    this.events = this.events.map((iEvent) => {
      if (iEvent === event) {
        return {
          ...event,
          start: newStart,
          end: newEnd,
        };
      }
      return iEvent;
    });
    console.log('Event times changed', event);
  }

  punchIn(): void {
    // Change status to Punch-Out
    this.PunchedInDisable = true;
    this.PunchedOutDisable = false;
    this.item.employeeId = this.employeeId;
    this.item.punchType = "IN";
    this.item.punchTime = moment.utc(new Date()).local().format();
    this.item.punchDate = moment.utc(new Date()).local().format();
    this.attendanceService.create(this.item).then(
      (response) => {
        this.formValidationService.showSuccessToast("Punch-In Successfully");
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.showFailerToast("Punch-In Faild");
        this.PunchedInDisable = false;
        this.PunchedOutDisable = true;
      }
    );
  }

  // Function to handle Punch-Out action
  punchOut(): void {
    this.PunchedOutDisable = true;
    this.PunchedInDisable = false;
    this.item.employeeId = this.employeeId;
    this.item.punchType = "OUT";
    this.item.punchTime = moment.utc(new Date()).local().format();
    this.item.punchDate = moment.utc(new Date()).local().format();
    this.attendanceService.create(this.item).then(
      (response) => {
        this.formValidationService.showSuccessToast("Punch-Out Successfully");
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.showFailerToast("Punch-Out Faild");
        this.PunchedOutDisable = false;
        this.PunchedInDisable = true;
      }
    );
  }

  SetAttendanceStatus(employeeId: string) {
    this.attendanceService.getAttedanceRecordsListByEmployeeId(employeeId)
      .then((response) => {
        const result = response.body;
      }).catch((rejects) => {
        this.formValidationService.showFailerToast("Issue In Data Finding for login employee");
      });
  }


  GetAttedanceDataByEmployeeId(employeeId: string, currentDate: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.attendanceService.getAttendancesDataByEmployeeId(employeeId, currentDate)
        .then((response) => {
          const punchType = response?.body?.punchType;
          console.log('Punch Type:', punchType);

          if (punchType === "OUT") {
            this.PunchedOutDisable = true;
            this.PunchedInDisable = false;
          } else if (punchType === "IN") {
            this.PunchedInDisable = true;
            this.PunchedOutDisable = false;
          } else {
            this.PunchedInDisable = false;
            this.PunchedOutDisable = true;
          }

          resolve(response);
        })
        .catch((rejects) => {
          this.formValidationService.showFailerToast("Invalid Attendance Data of login employee");
          this.PunchedInDisable = false;
          this.PunchedOutDisable = true;
          reject(rejects);
        });
    });
  }

  onDateChange(datevalue: any) {
    this.viewDate = datevalue.toDate();


    // Set the date in the calendar input field
    this.dateControlCalenderDate.setDate(
      moment(this.viewDate, this.commonMethod.momentFormat)
    );

    // Show SweetAlert loader before fetching the data
    SwalLoaderUtility.showLoader();


    // this.setHolidayData().then(() => {

    // }).catch((error) => {

    // });

    // // Fetch the attendance data for the month
    // this.GetAttendanceDataForMonth(this.employeeId).then(() => {
    //   // Close the loader once the data is fetched
    //   SwalLoaderUtility.hideLoader();
    // }).catch((error) => {
    //   // Close the loader and log the error if fetching fails
    //   SwalLoaderUtility.hideLoader();
    //   console.error('Error fetching attendance data:', error);
    // });
    Promise.all([
      this.setHolidayData(),
      this.GetAttendanceDataForMonth(this.employeeId),
    ]).then(() => {
      SwalLoaderUtility.hideLoader();
    }).catch((error) => {
      SwalLoaderUtility.hideLoader();
      console.error("Error during attendance data fetch:", error);
    });
  }


  goToLeaveRequest() {
    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "System Setup" ||
          x.Name == "Employee Leave Request" ||
          x.Name == "FS"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonMethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
    if (
      this.checkSattlementsPermission == true
    ) {
      this.router.navigate(["hr/employee-leave-request"]);
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  GetAttendanceDataForMonth(employeeId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.attendanceService.getAttedanceRecordsListByEmployeeId(employeeId)
        .then(response => {
          const attendanceData = response.body;

          // Do NOT clear holidays already added
          this.events = this.events.filter(event => event.meta?.type === 'holiday');

          const currentDate = moment().startOf('day');
          const startOfMonthDate = startOfMonth(this.viewDate);
          const endOfMonthDate = endOfMonth(this.viewDate);
          let dateIterator = moment(startOfMonthDate);

          while (dateIterator.isSameOrBefore(endOfMonthDate)) {
            const date = dateIterator.toDate();
            const dateStr = dateIterator.format('YYYY-MM-DD');

            const isWeekend = date.getDay() === 0 || date.getDay() === 6;
            const isHoliday = this.holidayDatesSet.has(dateStr);

            // Skip weekends and holidays
            if (isWeekend || isHoliday) {
              dateIterator.add(1, 'days');
              continue;
            }

            // Check if there's a record for the current day
            const attendanceForDay = attendanceData.find(item =>
              moment(item.punchDate).isSame(date, 'day')
            );

            const isAbsent = !attendanceForDay;
            const title = isAbsent ? 'Absent' : 'Present';
            const dotColor = isAbsent ? '#FF0000' : '#32CD32';

            // Add event only for past dates
            if (moment(date).isBefore(currentDate)) {
              const event: CalendarEvent = {
                start: date,
                title: title,
                color: {
                  primary: dotColor,
                  secondary: isAbsent ? '#FFAAAA' : '#90EE90'
                },
                allDay: true,
                actions: [],
                meta: {
                  type: 'attendance'
                }
              };

              this.events.push(event);
            }

            dateIterator.add(1, 'days');
          }

          this.refresh.next(undefined);
          resolve(response);
        }).catch(error => {
          console.error("Error fetching attendance data", error);
          reject(error);
        });
    });
  }


  GetShiftTime(employeeId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.employeeService.getEmployee(employeeId)
        .then(response => {
          if (response) {
            const data = response;
            const shiftId = data.source;
            this.SetShiftTime(shiftId);
          }
        });
    });
  }

  SetShiftTime(shiftId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.shiftMasterService.getShiftMasterById(shiftId).then((response: any) => {
        const formattedStartTime = this.formatTimeTo12Hour(response.startTime);
        const formattedEndTime = this.formatTimeTo12Hour(response.endTime);
        this.shiftTime = `${formattedStartTime} - ${formattedEndTime}`;
        this.cdr.detectChanges();
        console.log("Shift time : - " + this.shiftTime);
        resolve(response);
        SwalLoaderUtility.hideLoader();
      }).catch(error => {
        console.error("Error fetching attendance data", error);
        reject(error);
        SwalLoaderUtility.hideLoader();
      });
    });
  }

  formatTimeTo12Hour(time24: string): string {
    if (!time24) return "";

    const [hourStr, minute] = time24.split(':');
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';

    hour = hour % 12;
    hour = hour ? hour : 12; // the hour '0' should be '12'

    return `${hour}:${minute} ${ampm}`;
  }

  setHolidayData(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.filter.perPage = 1500;

      this.holidayMasterService.getHolidayMaster(this.filter, "").then((response: any) => {
        const holidays = response.body;

        //       // Clear existing holiday events to prevent duplicates
        this.events = this.events.filter(event => event.meta?.type !== 'holiday');

        this.holidayDatesSet.clear(); // Clear old values
        holidays.forEach(holiday => {
          const holidayDate = moment(holiday.holidayDate).format('YYYY-MM-DD');
          this.holidayDatesSet.add(holidayDate); // Store string date in Set

          const event: CalendarEvent = {
            start: moment(holiday.holidayDate).toDate(),
            title: holiday.holidayName,
            color: colors.yellow,
            allDay: true,
            meta: {
              type: 'holiday',
              recurring: holiday.recurringHoliday,
              optional: holiday.optionalHoliday,
            }
          };

          this.events.push(event);
        });

        this.refresh.next(undefined);
        resolve();
      }).catch(error => {
        console.error("Failed to load holiday data", error);
        reject(error);
      });
    });
  }


  searchemployeename = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterData(term)
            .then(() => {
              resolve(this.EmployeeData);
              return this.EmployeeData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getEmployeeData("startswith(tolower(name), '" + term + "')" + " and contains(tolower((name)),tolower('" + term + "')) or contains(tolower((code)),tolower('" + term + "'))", "id,Code,name,displayName", false),
      ]).then(function (response) {
        current.EmployeeData = response[0].value;
        resolve();
      });
    });
  }

  clearEmployeeName() {
    if (!this.employeeName || this.employeeName == undefined || this.employeeName == "") {
      this.item.employeeId = "00000000-0000-0000-0000-000000000000";
      this.isVisible = false;
    }
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }


  public onEmployeeChange(event) {
    this.employeeName = event.item.name;
    this.item.employeeId = event.item.id;
    this.employeeId = event.item.id;
    this.isVisible = true;

    if (this.employeeId != null) {
      let currentDate = new Date().toDateString();
      this.shiftTime = "";
      SwalLoaderUtility.showLoader();

      Promise.all([
        this.GetAttedanceDataByEmployeeId(this.employeeId, currentDate),
        this.GetAttendanceDataForMonth(this.employeeId),
        this.GetShiftTime(this.employeeId),
        this.setHolidayData()
      ]).then(() => {
        SwalLoaderUtility.hideLoader();
      }).catch((error) => {
        SwalLoaderUtility.hideLoader();
        console.error("Error during attendance data fetch:", error);
      });
    }
  }

  openModifyAttendanceDialog() {
    this.modalReference = this.commonMethod.OpenNgbModal(
      this.modifyAttendanceModel,
      false,
      true,
      null,
      "md",
    );

    this.item.fromDate = new Date().toDateString();
    this.item.toDate = new Date().toDateString();
    this.item.startTime = "09:00";
    this.item.endTime = "18:00";
    this.item.markAs = "Present";

    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  onModifyAttendanceDateChange(datevalue, fieldName) {
    if (fieldName === 'fromDate') {
      this.item.fromDate = datevalue;
    }
    if (fieldName === 'toDate') {
      this.item.toDate = datevalue;
    }
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  onMarkAsChange(event: any) {
    this.item.markAs = event.value;
  }

  ConfirmModifyAttendanceData() {
    if (!this.item.fromDate) {
      this.formGroup.controls['fromDate'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("TaxConfiguration.FromDateReq")
      );
      return;
    }

    if (!this.item.toDate) {
      this.formGroup.controls['toDate'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("TaxConfiguration.ToDateReq")
      );
      return;
    }

    if (!this.item.startTime) {
      this.formGroup.controls['startTime'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("AttendanceForm.startTimerequired")
      );
      return;
    }

    if (!this.item.endTime) {
      this.formGroup.controls['endTime'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("AttendanceForm.endTimerequired")
      );
      return;
    }

    const fromDate = new Date(this.item.fromDate);
    const toDate = new Date(this.item.toDate);
    // Only validate if both are selected and valid
    if (!isNaN(fromDate.getTime()) && !isNaN(toDate.getTime())) {
      if (fromDate > toDate) {
        this.formValidationService.showFailerToast("Invalid Date!.");
        return;
      }
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'Are you sure ! to modify attendance data',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, confirm it!',
      cancelButtonText: 'No, cancel',
      reverseButtons: true,
      customClass: {
        confirmButton: 'btn btn-primary',
        cancelButton: 'btn btn-primary'
      }
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire(
          'Confirm!',
          'Modify attendance data Confirm .',
          'success'
        );
        console.log("Attendance Modify Data : ", this.item);
        this.item.userId = this.userId;
        this.item.tenantId = this.tenantId;
        this.attendanceService.modifyAttendanceData(this.item)
          .then((response) => {
            this.formValidationService.showSuccessToast("Attendance data moddify successfully");
            this.APICalling();
          }).catch((rejects) => {
            this.formValidationService.showFailerToast("Attendance data moddify faild");
          });

        this.modalReference.close();

      } else if (result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire(
          'Cancelled',
          'Your Modify attendance data is not confirm',
          'info'
        );
      }
    });
  }

  ClearModifyAttendanceData() {
    this.item.fromDate = "";
    this.item.toDate = "";
    this.item.startTime = "";
    this.item.endTime = "";
    this.item.markAs = "Present";
  }

  gotoSalaryPreview() {

    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "GS"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonMethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
    if (
      this.checkSattlementsPermission == true
    ) {
      this.router.navigate(['/hr/salarypreview', this.employeeId]);
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.SallaryPreviewNotAllowed")
      );
    }

    return;
  }

  chosenYearHandler(normalizedYear: Moment) {
    const ctrlValue = this.date.value;
    ctrlValue.year(normalizedYear.year());
    this.date.setValue(ctrlValue);
  }

  chosenMonthHandler(normalizedMonth: Moment, datepicker: MatDatepicker<Moment>) {
    const ctrlValue = this.date.value;
    ctrlValue.month(normalizedMonth.month());
    this.date.setValue(ctrlValue);

    this.viewDate = ctrlValue.toDate();

    datepicker.close();

    // Show SweetAlert loader before fetching the data
    SwalLoaderUtility.showLoader();

    Promise.all([
      this.GetAttendanceDataForMonth(this.employeeId),
      this.setHolidayData(),
    ]).then(() => {
      SwalLoaderUtility.hideLoader();
    }).catch((error) => {
      SwalLoaderUtility.hideLoader();
      console.error("Error during attendance data fetch:", error);
    });
  }

  onKeydown(event: KeyboardEvent): void {
    event.preventDefault(); // Prevent typing into the field
  }

  // Prevent clearing the date input by backspace or delete
  onInput(event: InputEvent): void {
    if (!this.date.value) {
      this.date.setValue(moment()); // Reset if input is cleared
    }
  }

  APICalling() {
    SwalLoaderUtility.showLoader();
    Promise.all([
      this.GetAttendanceDataForMonth(this.employeeId),
      this.setHolidayData(),
    ]).then(() => {
      SwalLoaderUtility.hideLoader();
    }).catch((error) => {
      SwalLoaderUtility.hideLoader();
      console.error("Error during attendance data fetch:", error);
    });
  }


}

