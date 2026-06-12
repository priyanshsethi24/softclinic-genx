import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { DatePipe, DecimalPipe } from "@angular/common";
import {
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CsvExportService,
  Filter,
  CommonMethod,
  ResourceTranslationService,
  PrintpreviewComponent,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { AppointmentCalendarComponent } from "../appointment/appointment-calendar/appointment-calendar.component";
import { BaymanagementModel } from "../../models/bay-management-model";
import { BayManagementService } from "../../services/bay-management-service";
import { SharedService } from "../../services/shared.service";
import { AppointmentdetailModel } from "../../models/appointmentdetail-model";
import { AppointmentDetailService } from "../../services/appointment-detail-service";
import { DwbLandingScreenModel } from "../../models/dwb-landing-screen-model";

import momentImported from "moment";
const moment = momentImported;
import { PatientOrderPrintComponent } from "../patientorder/patient-order-print/patient-order-print.component";
import { SummaryReportComponent } from "../summary-report/summary-report.component";
import { Router } from "@angular/router";
import {
  debounceTime,
  distinctUntilChanged,
  tap,
  switchMap,
  catchError,
  merge,
  count,
} from "rxjs/operators";
import { Observable, Subject } from "rxjs";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cpoe-bay-management",
  templateUrl: "./bay-management.component.html",
  styleUrls: ["./bay-management.component.scss"],
})
export class BayManagementComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("appointmentCalendar", { static: false })
  appointmentCalendar: AppointmentCalendarComponent;
  @Input() tableListName: string = "Bay-Management-list";
  @ViewChild("patientorderPrint", { static: true })
  public patientorderPrintComponent: PatientOrderPrintComponent;
  @ViewChild("printviewdatacontent", { static: true })
  public printviewdatacontent: PrintpreviewComponent;

  @Input() showColumnList: string[] = [];
  @Input() isDashboard: boolean = false;
  @Input() dashboardAppointmentChanges;

  hospitalData: CommonDropdownModel[] = [];
  serviceData: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  departmentData: CommonDropdownModel[] = [];
  patientType: CommonDropdownModel[] = [];
  cityData: CommonDropdownModel[] = [];
  prefixdata: CommonDropdownModel[] = [];
  appointmentStatusData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[] = [];

  datasource = new MatTableDataSource<BaymanagementModel>([]);
  public filterUrl: string;
  selectedPatientId: string = "";
  selectedDoctorId: string = "";
  selectedFacilityId: string = "";
  selectedClinicId: string = "";
  selectedDepartmentId: string = "";
  selectedServiceId: string = "";
  //fromdate: string = "";
  //todate: string = "";
  fromdate = new Date().toDateString();
  todate = new Date().toDateString();
  patientList: any;
  isPagination: boolean = true;
  isVisibleColumn: boolean = true;
  primaryConsultantData: any;
  edit: string = "";
  code: string = "";
  name: any;
  CheckedInbtn: boolean = true;
  NotCheckedInbtn: boolean = false;

  period: string = "TODAY";
  periodData: any = [];
  periodName: string = "Today's ";
  contentdata: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  htmlHeaderData: any;
  htmltopdfstring: any;
  countChecked: number;
  countNotChecked: number;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  filterData: any;
  private isApiInProgress: boolean = false;

  constructor(
    private bayManagementService: BayManagementService,
    private sharedservice: SharedService,
    private datepipe: DatePipe,
    public commonmethod: CommonMethod,
    private csvexportservice: CsvExportService,
    public common: CommonMethod,
    private _decimalPipe: DecimalPipe,
    public translationService: ResourceTranslationService,
    private router: Router
  ) {}

  ngOnInit() {
    this.sharedservice.fetch_Enum("AppointmentPeriod").then((response) => {
      console.log(response);

      this.periodData = response;
    });

    this.prepareDataSource();
    if (this.isDashboard) this.isVisibleColumn = false;
    else {
      this.isVisibleColumn = true;
    }
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          this.ProcessDataMapping(filter).then((response: any) => {
            SwalLoaderUtility.hideLoader();
            this.isApiInProgress = false;
            resolve(response);
          });
        })
    );
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body
      );
    });
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = "";
      //this.fromdate = "";
      //this.todate = "";
      this.isPagination = true;
      /*if(this.isDashboard) {
         this.fromdate = new Date().toDateString();
         this.todate = new Date().toDateString();
      }*/
      console.log(this);

      this.bayManagementService
        .getAppointmentDetailList(
          filter,
          this.code,
          selectedId,
          this.selectedPatientId,
          this.selectedFacilityId,
          this.selectedClinicId,
          this.selectedDoctorId,
          this.selectedServiceId,
          this.selectedDepartmentId,
          this.fromdate,
          this.todate
        )
        .then((response: any) => {
          var list: BaymanagementModel[];
          list = response.body;
          if (this.CheckedInbtn && this.NotCheckedInbtn == false) {
            response.body = response.body.filter(
              (f) =>
                f.appointmentStatus === "SHOW" ||
                f.appointmentStatus === "CONSULTATIONINPROGRESS" ||
                f.appointmentStatus === "CONSULTATIONCOMPLETED" ||
                f.appointmentStatus === "VISITCLOSED"
            );
            this.countChecked = response.body.length;
          } else if (this.CheckedInbtn == false && this.NotCheckedInbtn) {
            response.body = response.body.filter(
              (f) =>
                f.appointmentStatus === "BOOKED" ||
                f.appointmentStatus === "CONFIRMED" ||
                f.appointmentStatus === "NO_SHOW" ||
                f.appointmentStatus === "CANCELLED" ||
                f.appointmentStatus === "MARKEDFORCANCELLATION"
            );
            this.countNotChecked = response.body.length;
          }
          response.body = response.body.filter(
            (f) => f.visitType != "LABORATORY"
          );

          if (this.isDashboard) {
            var count = response.headers.get("TotalCount");
            if (count > 10) this.isPagination = true;
            else this.isPagination = false;
          }

          if (list.length == 0) {
            resolve(response);
            return;
          }
          var appointmentPatientList = list.filter(
            (item, i, arr) =>
              arr.findIndex((t) => t.patientId === item.patientId) === i
          );
          var patientids = appointmentPatientList.map((k) => k.patientId);
          this.BindPatientMasterData(patientids).then(() => {
            response.body.forEach((element: BaymanagementModel) => {
              const appointmentId = element.code;
              const patientName = this.patientList.find(
                (x) => x.id === element.patientId
              );
              if (patientName) {
                if (patientName.patientContactDetails) {
                  const city = this.cityData.find(
                    (x) => x.id === patientName.patientContactDetails[0].cityId
                  );
                  if (city) {
                    element.cityName = city.displayName;
                  }
                  if (patientName.patientContactDetails[0].mobileNo) {
                    element.mobileNo =
                      patientName.patientContactDetails[0].mobileNo;
                  }
                }

                const patientTYPE = this.patientType.find(
                  (x) => x.id === patientName.patienttypeId
                );
                if (patientTYPE) {
                  if (
                    patientTYPE.displayName != null &&
                    patientTYPE.displayName != undefined &&
                    patientTYPE.displayName != ""
                  )
                    element.patientTypee = patientTYPE.displayName;
                  else element.patientTypee = patientTYPE.name;
                }

                const gandar = this.ganderdata.find(
                  (y) => y.id === patientName.gender
                );
                if (gandar) {
                  if (gandar.id == "MALE") {
                    gandar.displayName = "M";
                  } else if (gandar.id == "FEMALE") {
                    gandar.displayName = "F";
                  } else {
                    gandar.displayName = "TG";
                  }
                  element.AgeCalculate = this.commonmethod.CalculateAgeGender(
                    patientName.dob,
                    gandar.displayName
                  );
                }
                const AgeGender = this.commonmethod.CalculateAgeGender(
                  patientName.dob,
                  gandar.displayName
                );
                element.name =
                  patientName.displayName +
                  ", " +
                  AgeGender +
                  ", " +
                  patientName.patientContactDetails[0].mobileNo +
                  ",\n CR No: " +
                  patientName.code +
                  ", Appointment No: " +
                  appointmentId;
              }

              const Doctor = this.primaryConsultantData.find(
                (x) => x.id === element.doctorId
              );
              if (Doctor) {
                if (Doctor.displayName) {
                  element.doctorId = Doctor.displayName;
                } else element.doctorId = Doctor.name;
              } else {
                element.doctorId = "";
              }

              const Facility = this.hospitalData.find(
                (x) => x.id === element.facilityId
              );
              if (Facility) {
                element.facilityId = Facility.name;
              }
              const Department = this.departmentData.find(
                (x) => x.id === element.departmentId
              );
              if (Department) {
                element.departmentId = Department.name;
              }
              const Cilnic = this.clinicData.find(
                (x) => x.id === element.clinicId
              );
              if (Cilnic) {
                element.clinicId = Cilnic.name;
              }

              const service = this.serviceData.find(
                (x) => x.id === element.serviceId
              );
              if (service) {
                element.serviceId = service.name;
              }

              if (element.appointmentDate && !this.isDashboard) {
                element.appoitmentFullDate =
                  this.datepipe.transform(
                    new Date(element.appointmentDate),
                    this.commonmethod.datepipeFormat
                  ) +
                  " " +
                  this.datepipe.transform(
                    new Date("01/01/0001 " + element.startTime),
                    this.commonmethod.timeFormat
                  );
              }

              const appointmentStatus = this.appointmentStatusData.find(
                (x) => x.id == element.appointmentStatus
              );
              if (appointmentStatus)
                element.appointmentStatus = appointmentStatus.displayName;

              if (this.isDashboard)
                element.appoitmentTime = this.datepipe.transform(
                  new Date("01/01/0001 " + element.startTime),
                  this.commonmethod.timeFormat
                );
            });
            resolve(response);
          });
        });
    });
  }

  private BindPatientMasterData(patientIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getPatientListDistinct(patientIds),
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.getFacilityList("", ""),
        this.sharedservice.getDepartmentList("", ""),
        this.sharedservice.getClinicList("", ""),
        this.sharedservice.getServicesList("type eq 'service'", ""),
        this.sharedservice.fetchOdataPatientType("", ""),
        this.sharedservice.getStatetViseCityList("", ""),
        this.sharedservice.fetch_Enum_From_CPOEService("AppointmentStatus"),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
      ]).then(function (response: any) {
        current.patientList = response[0];
        current.primaryConsultantData = response[1];
        current.hospitalData = response[2].value;
        current.departmentData = response[3].value;
        current.clinicData = response[4].value;
        current.serviceData = response[5].value;
        current.patientType = response[6].value;
        current.cityData = response[7].value;
        current.appointmentStatusData = response[8];
        current.ganderdata = response[9];
        resolve();
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedPatientId = selectedColumn.id;
      else this.selectedPatientId = "";
    }
    if (event.columnName === "facilityId") {
      if (selectedColumn) this.selectedFacilityId = selectedColumn.id;
      else this.selectedFacilityId = "";
    }
    if (event.columnName === "doctorId") {
      if (selectedColumn) this.selectedDoctorId = selectedColumn.id;
      else this.selectedDoctorId = "";
    }
    if (event.columnName === "departmentId") {
      if (selectedColumn) this.selectedDepartmentId = selectedColumn.id;
      else this.selectedDepartmentId = "";
    }
    if (event.columnName === "serviceId") {
      if (selectedColumn) this.selectedServiceId = selectedColumn.id;
      else this.selectedServiceId = "";
    }
    if (event.columnName === "clinicId") {
      if (selectedColumn) this.selectedClinicId = selectedColumn.id;
      else this.selectedClinicId = "";
    }
    if (event.columnName === "mobileNo") {
      if (selectedColumn) this.selectedClinicId = selectedColumn.id;
      else this.selectedClinicId = "";
    }
    // this.filterSearch(event.param)
    this.tableComponent.refresh();
  }

  public actionColumnsChecked: TableActionColumn[] = [
    /*{
      icon: "",
      title: this.translationService.translate("BayManagement.Prescription"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.CostEstimation"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.Forms"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.FormsCaseSheet"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.CostEstimationPrinting"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.Orders"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.AppointmentBooking"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.VitalSignsRecording"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.BloodSugarRecording"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.NursingNotes"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.AllergyRecording"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.UploadExternalfacilityreport"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.RequestforPatientfile"),
      click: (row: any) => { },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      title: this.translationService.translate("BayManagement.MarkedpatientasNotArrived"),
      click: (row: any) => { 
    if (this.appointmentCalendar)
          this.appointmentCalendar.OnUpdateStatusAppointment(row.id, 'NO_SHOW');
    },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },*/
    {
      icon: "edit",
      //title: "calendarview.EDITAPPOINTMENT",
      title: this.translationService.translate("calendarview.EDITAPPOINTMENT"),
      click: (row: any) => {
        this.appointmentCalendar.OnEditAppointment(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "calendar_month",
      //title: "BayManagement.Rescheduleappointment",
      title: (this.edit = this.translationService.translate(
        "calendarview.RESCHEDULE"
      )),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnRescheduleAppointment(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "free_cancellation",
      // title: "calendarview.CANCELAPPOINTMENT",
      title: this.translationService.translate(
        "calendarview.CANCELAPPOINTMENT"
      ),
      click: (row: any) => {
        this.appointmentCalendar.OnCancelAppointment(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "medication",
      // title: "calendarview.STARTCONSULTANTAION",
      title: this.translationService.translate(
        "calendarview.STARTCONSULTANTAION"
      ),
      click: (row: any) => {
        this.appointmentCalendar.getAppointment(row.id, "soapnotes", false);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "payment",
      // title: "calendarview.BILLING",
      title: this.translationService.translate("calendarview.BILLING"),
      click: (row: any) => {
        this.appointmentCalendar.onBilling(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.appointmentStatus.toString() === "No-Show" ||
          row.appointmentStatus.toString() === "Cancelled" ||
          row.appointmentStatus.toString() === "Marked for Cancellation"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "calendar_month",
      //title: "BayManagement.ScheduleFollowup",
      title: this.translationService.translate(
        "BayManagement.ScheduleFollowup"
      ),
      click: (row: any) => {
        this.redirectToAppointment(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      //title: "BayManagement.PrintSummary",
      title: this.translationService.translate("BayManagement.PrintSummary"),
      click: (row: any) => {
        this.appointmentCalendar.getAppointment(
          row.id,
          "soapnotesreport",
          false
        );
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "personal_injury",
      //title: "BayManagement.MarkedpatientasNotArrived",
      title: this.translationService.translate(
        "BayManagement.MarkedpatientasNotArrived"
      ),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnUpdateStatusAppointment(row.id, "NO_SHOW");
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  public actionColumnsNotCheckedIn: TableActionColumn[] = [
    {
      icon: "payment",
      //title: "BayManagement.CollectionConsultationFees",
      title: this.translationService.translate("calendarview.BILLING"),
      click: (row: any) => {
        this.appointmentCalendar.onBilling(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.appointmentStatus.toString() === "No-Show" ||
          row.appointmentStatus.toString() === "Cancelled" ||
          row.appointmentStatus.toString() === "Marked for Cancellation"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "personal_injury",
      // title: "BayManagement.MarkPatientasArrived",
      title: this.translationService.translate(
        "BayManagement.MarkPatientasArrived"
      ),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnUpdateStatusAppointment(row.id, "SHOW");
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "receipt",
      //title: "BayManagement.GenerateInvoice",
      title: this.translationService.translate("BayManagement.GenerateInvoice"),
      click: (row: any) => {
        this.appointmentCalendar.onBilling(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.appointmentStatus.toString() === "No-Show" ||
          row.appointmentStatus.toString() === "Cancelled" ||
          row.appointmentStatus.toString() === "Marked for Cancellation"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "calendar_month",
      //title: "BayManagement.Rescheduleappointment",
      title: (this.edit = this.translationService.translate(
        "calendarview.RESCHEDULE"
      )),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnRescheduleAppointment(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "today",
      // title: "BayManagement.MarkasNoShow",
      title: this.translationService.translate("BayManagement.MarkasNoShow"),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnUpdateStatusAppointment(row.id, "NO_SHOW");
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "free_cancellation",
      //title: "calendarview.CANCELAPPOINTMENT",
      title: this.translationService.translate(
        "calendarview.CANCELAPPOINTMENT"
      ),
      click: (row: any) => {
        this.appointmentCalendar.OnCancelAppointment(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      //title: "BayManagement.AllocateDoctor",
      title: this.translationService.translate("BayManagement.AllocateDoctor"),

      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
  ];

  public actionColumnsCommon: TableActionColumn[] = [
    {
      icon: "medication",
      title: "BayManagement.Prescription",
      // title: this.translationService.translate("BayManagement.Prescription"),
      click: (row: any) => {
        // console.log(row);
        // this.redirectToPrint(row.patientId, row.visitNumber, row.orderId);
        this.contentdata = undefined;
        this.patientorderPrintComponent
          .print(row.patientId, row.visitNumber, row.orderId)
          .then((htmlresponse) => {
            this.contentdata = htmlresponse;
            this.htmlHeaderData = this.patientorderPrintComponent.headerData();
            this.htmltopdfstring = this.htmlHeaderData + this.contentdata;
            this.htmltopdfstring = this.htmltopdfstring.replace(
              /\x3C!--.*?-->/gs,
              ""
            );
            this.htmltopdfstring = this.htmltopdfstring.replace(
              "<img ",
              '<img style="height: 100px;"'
            );
            this.htmltopdfstring = this.htmltopdfstring.replace(
              "max-width: 950px; ",
              ""
            );
            this.fileNameOfPdf = row.crNumber + "-" + row.name;
            this.ToUserMail = row.emailId;
          });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "add_card",
      title: "BayManagement.CostEstimation",
      // title: this.translationService.translate("BayManagement.CostEstimation"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "feed",
      title: "BayManagement.Forms",
      //title: this.translationService.translate("BayManagement.Forms"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "note_add",
      title: "BayManagement.FormsCaseSheet",
      //title: this.translationService.translate("BayManagement.FormsCaseSheet"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "payments",
      title: "BayManagement.CostEstimationPrinting",
      //title: this.translationService.translate("BayManagement.CostEstimationPrinting"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "reorder",
      title: "BayManagement.Orders",
      //title: this.translationService.translate("BayManagement.Orders"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "book_online",
      title: "BayManagement.AppointmentBooking",
      //title: this.translationService.translate("BayManagement.AppointmentBooking"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "graphic_eq",
      title: "BayManagement.VitalSignsRecording",
      //  title: this.translationService.translate("BayManagement.VitalSignsRecording"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "music_video",
      title: "BayManagement.BloodSugarRecording",
      //title: this.translationService.translate("BayManagement.BloodSugarRecording"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "description",
      title: "BayManagement.NursingNotes",
      // title: this.translationService.translate("BayManagement.NursingNotes"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "graphic_eq",
      title: "BayManagement.AllergyRecording",
      //title: this.translationService.translate("BayManagement.AllergyRecording"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "report",
      title: "BayManagement.UploadExternalfacilityreport",
      //title: this.translationService.translate("BayManagement.UploadExternalfacilityreport"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "picture_as_pdf",
      title: "BayManagement.RequestforPatientfile",
      //title: this.translationService.translate("BayManagement.RequestforPatientfile"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "note",
      title: "BayManagement.MarkedpatientasNotArrived",
      //title: this.translationService.translate("BayManagement.MarkedpatientasNotArrived"),
      // title: this.translationService.translate("BayManagement.MarkedpatientasNotArrived"),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnUpdateStatusAppointment(row.id, "NO_SHOW");
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "picture_as_pdf",
      title: "BayManagement.CollectionConsultationFees",
      //title: this.translationService.translate("BayManagement.CollectionConsultationFees"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "note",
      title: "BayManagement.MarkPatientasArrived",
      // title: this.translationService.translate("BayManagement.MarkPatientasArrived"),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnUpdateStatusAppointment(row.id, "SHOW");
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "receipt",
      title: "BayManagement.GenerateInvoice",
      // title: this.translationService.translate("BayManagement.GenerateInvoice"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.appointmentStatus.toString() === "No-Show" ||
          row.appointmentStatus.toString() === "Cancelled" ||
          row.appointmentStatus.toString() === "Marked for Cancellation"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "calendar_month",
      title: "BayManagement.Rescheduleappointment",
      // title: this.edit = this.translationService.translate("BayManagement.Rescheduleappointment"),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnRescheduleAppointment(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "preview",
      title: "BayManagement.MarkasNoShow",
      //title: this.translationService.translate("BayManagement.MarkasNoShow"),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnUpdateStatusAppointment(row.id, "NO_SHOW");
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "free_cancellation",
      title: "BayManagement.CancelAppointment",
      // title: this.translationService.translate("BayManagement.CancelAppointment"),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnCancelAppointment(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "supervisor_account",
      title: "BayManagement.AllocateDoctor",
      // title: this.translationService.translate("BayManagement.AllocateDoctor"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      title: "BayManagement.PrintSummary",
      // title: this.translationService.translate("BayManagement.PrintSummary"),
      //title: this.translationService.translate("BayManagement.PrintSummary"),
      click: (row: any) => {
        this.appointmentCalendar.getAppointment(
          row.id,
          "soapnotesreport",
          false
        );
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  public infodetailColumns: TableColumn[] = [
    {
      label: "AppointmentList.PatientDetails",
      name: "name",
      orderBy: "patientId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "appointmentStatus",
      orderBy: "appointmentStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.Appointtime",
      name: "appoitmentTime",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.QueeNo",
      name: "queeNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  create() {
    this.appointmentCalendar.setAppointmentDate(new Date());
  }

  ChildComponentRefresh() {
    this.tableComponent.refresh();
  }

  SelectItem(filterVal: any) {
    var id = filterVal;
  }

  CheckedInfilterClick() {
    this.NotCheckedInbtn = !this.NotCheckedInbtn;
    this.CheckedInbtn = !this.CheckedInbtn;
    this.tableComponent.refresh();
  }

  NotCheckedInfilterClick() {
    this.CheckedInbtn = !this.CheckedInbtn;
    this.NotCheckedInbtn = !this.NotCheckedInbtn;
    this.tableComponent.refresh();
  }

  redirectToAppointment(row: DwbLandingScreenModel) {
    this.appointmentCalendar.setAppointmentDate(
      new Date(),
      "consultationdashboard",
      row.patientId,
      row.doctorId
    );
  }

  redirectToPrint(patientId, visitNumberId, orderId) {
    this.patientorderPrintComponent.print(patientId, visitNumberId, orderId);
  }

  onPeriodSelectedChange(event) {
    console.log(event);
    this.period = event;
    this.widgetsInfoDetail();
  }

  widgetsInfoDetail() {
    let _fromDate = new Date();
    let _toDate = new Date();
    _fromDate.setHours(0, 0, 0, 0);
    _toDate.setHours(0, 0, 0, 0);
    if (this.period === "TODAY") {
      this.periodName = "Today's ";
    } else if (this.period === "YESTERDAY") {
      this.periodName = "Yesterday's ";
      _fromDate.setDate(_fromDate.getDate() - 1);
      _toDate.setDate(_toDate.getDate() - 1);
    } else if (this.period === "TOMORROW") {
      this.periodName = "Tomorrow's ";
      _fromDate.setDate(_fromDate.getDate() + 1);
      _toDate.setDate(_toDate.getDate() + 1);
    } else if (this.period === "LASTSEVENDAYS") {
      this.periodName = "Last Seven Days";
      _fromDate.setDate(_fromDate.getDate() - 7);
    } else if (this.period === "LASTTHIRTYDAYS") {
      this.periodName = "Last Thirty Days";
      _fromDate.setDate(_fromDate.getDate() - 30);
    } else if (this.period === "LASTSIXTYDAYS") {
      this.periodName = "Last Sixty Days";
      _fromDate.setDate(_fromDate.getDate() - 60);
    } else if (this.period === "LASTNINETYDAYS") {
      this.periodName = "Last Ninety Days";
      _fromDate.setDate(_fromDate.getDate() - 90);
    } else if (this.period === "THISWEEK") {
      this.periodName = "This Week's ";
      _fromDate = moment().startOf("week").toDate();
      _toDate = moment().endOf("week").toDate();
    } else if (this.period === "THISMONTH") {
      this.periodName = "This Month's ";
      _fromDate = moment().startOf("month").toDate();
      _toDate = moment().endOf("month").toDate();
    } else if (this.period === "NEXTWEEK") {
      this.periodName = "Next Week's ";
      _fromDate = moment().add(1, "week").startOf("week").toDate();
      _toDate = moment().add(1, "week").endOf("week").toDate();
    } else if (this.period === "NEXTMONTH") {
      this.periodName = "Next Month's ";
      _fromDate = moment().add(1, "month").startOf("month").toDate();
      _toDate = moment().add(1, "month").endOf("month").toDate();
    } else if (this.period === "LASTMONTH") {
      this.periodName = "Last Week's ";
      _fromDate = moment().subtract(1, "month").startOf("month").toDate();
      _toDate = moment().subtract(1, "month").endOf("month").toDate();
    }

    this.fromdate = new Date(_fromDate.toString()).toDateString();
    this.todate = new Date(_toDate.toString()).toDateString();

    document.getElementById("span_2").textContent = this.periodName;

    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.tableComponent.refresh();
    /*this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => { 
      this.ProcessDataMapping(filter)
        .then((response: any) => {
        resolve(response);
        })
      })
    );	*/
  }
}
