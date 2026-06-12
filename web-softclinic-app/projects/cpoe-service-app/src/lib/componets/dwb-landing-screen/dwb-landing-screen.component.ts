import { DatePipe } from "@angular/common";
import { Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import jwt_decode from "jwt-decode";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
  NgbTypeahead,
} from "@ng-bootstrap/ng-bootstrap";
import momentImported from "moment";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  MatSelectComponent,
  OrderdetailModel,
  PreviewService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  merge,
  switchMap,
  tap,
} from "rxjs/operators";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { DiagnosisdetailModel } from "../../models/diagnosisdetail-model";
import {
  DwbLandingScreenModel,
  ReportItem,
} from "../../models/dwb-landing-screen-model";
import { VitalReportData } from "../../models/patient-vital-sign-recording-and-reviewing-model";
import { AllergenService } from "../../services/allergen-service";
import { DwbLandingScreenService } from "../../services/dwb-landing-screen-service";
import { PatientConsultationSoapNotesService } from "../../services/patient-consultation-soap-notes-service";
import { SharedService } from "../../services/shared.service";
import { AppointmentCalendarComponent } from "../appointment/appointment-calendar/appointment-calendar.component";
import { AppointmentListComponent } from "../appointment/appointment-list/appointment-list.component";
import { DoctorInfoComponent } from "../doctor-info/doctor-info.component";
import { PatientOrderPrintComponent } from "../patientorder/patient-order-print/patient-order-print.component";
import { SummaryReportComponent } from "../summary-report/summary-report.component";
import { DwbActivitiesComponent } from "./dwb-activities/dwb-activities.component";
import { AdmissionListComponent, ThermalPrintPreviewComponent, DirectAdmission, DirectAdmissionService, SharedService as ipdSharedService } from "ipdservice-app";
import { SharedService as PckSharedService } from "pck-general-components";
import {
  QueueTokenService,
  QueueTokenModel,
  normalizeQueueTokenRow,
} from "queue-management-app";


const moment = momentImported;
@Component({
  selector: "cpoe-dwb-landing-screen",
  templateUrl: "./dwb-landing-screen.component.html",
  styleUrls: ["./dwb-landing-screen.component.scss"],
})
export class DwbLandingScreenComponent implements OnInit, OnDestroy {
  @ViewChild("doctorComponent", { static: false })
  public doctorComponent: MatSelectComponent;
  @ViewChild("hospitallist", { static: false })
  public hospitallistComponent: MatSelectComponent;
  @ViewChild("clinclist", { static: false })
  public clinclistComponent: MatSelectComponent;
  @ViewChild("departmentlist", { static: false })
  public departmentlistComponent: MatSelectComponent;
  @ViewChild("DoctorInfoComponent", { static: false })
  public DoctorInfoComponent: DoctorInfoComponent;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("report", { static: true }) report: ElementRef;
  @Input() tableListName: string = "DWB-Landing-Screen-list";
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("printelement", { static: true }) printelement: ElementRef;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  @ViewChild("listTableUnsign", { static: true })
  private tableUnsignComponent: TableComponent;

  @ViewChild("patientorderPrint", { static: true })
  public patientorderPrintComponent: PatientOrderPrintComponent;

  @ViewChild("SummaryReportComponent", { static: false })
  public SummaryReportComponent: SummaryReportComponent;

  @ViewChild("dwbActivites", { static: true })
  public dwbActivitesComponnet: DwbActivitiesComponent;

  @ViewChild("appointmentCalendar", { static: false })
  appointmentCalendar: AppointmentCalendarComponent;
  @ViewChild("appointmentList", { static: false })
  appointmentList: AppointmentListComponent;
  @ViewChild("admissionList", { static: false })
  admissionList: AdmissionListComponent;
  @ViewChild("dischargePatientList", { static: false })
  dischargePatientList: AdmissionListComponent;
  @Input() isDashboard: boolean = false;
  @Input() DoctorId: string;

  item: DwbLandingScreenModel = new DwbLandingScreenModel();
  reportItem: ReportItem = new ReportItem();

  datasource = new MatTableDataSource<DwbLandingScreenModel>([]);
  closeResult: string;
  modalReference: NgbModalRef;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  shortName: string = "";
  public crNo: string;
  public frmdt: string;
  public todt: string;
  billData: any;
  facilityId: any;
  public fid: string;
  public pid: string;
  public dpid: string;
  public cid: string;
  public did: string = "";
  public Page: Date;
  reportConfigData: any;
  pdfSrc: any;
  is64string: any;
  isRunningBillingComplete: boolean;
  userId: string;
  public arrowFlag: boolean = true;
  public hideActivity: boolean = false;
  isSummury: boolean = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  filter = new Filter();

  formGroup = new FormGroup({
    Hospital: new FormControl(null),
    Department: new FormControl(null),
    Clinic: new FormControl(null),
    Doctor: new FormControl(null),
    PatientName: new FormControl(null),
    FromDate: new FormControl(null),
    ToDate: new FormControl(null),
  });
  text: string = "Appointment";
  submitted = false;
  facilityData: any = [];
  // hospitalData: CommonDropdownModel[] = [];
  // clinicData: CommonDropdownModel[] = [];
  // departmentData: CommonDropdownModel[] = [];
  searching = false;
  searchFailed = false;
  statusTypeenumData = [];
  visitTypeenumData = [];
  patientData: any = [];
  prefixTypeData: any = [];
  facilityDataDisplay: any = [];
  doctorDataDisplay: any = [];
  outPatientHeader: string;
  admittedPatientHeader: string;
  dayCarePatientHeader: string;
  doctorItem: any;
  diagnosisDetail: string = "";
  visibility: boolean = false;
  hideAppointment: boolean = false;
  hideDischargeSummary: boolean = true;
  hideUnsign: boolean = true;
  hideShedular: boolean = true;
  hideAllert: boolean = true;
  doctorName: string = "";
  contentdata: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  htmlHeaderData: any;
  htmlFooterdata: any;
  defaultfooter: boolean = true;
  DoctorDashboardAppointmentChanges: boolean;
  DoctorDashboardAdmissionChanges: boolean;
  totalappointmanetcount: any;
  primaryConsultantData: any;
  genderData: CommonDropdownModel[];
  serviceData: CommonDropdownModel[] = [];
  cliniDisplayData: CommonDropdownModel[];
  diagnosisReportData: DiagnosisdetailModel[] = [];
  stageTypeData: CommonDropdownModel[] = [];
  doctorData: CommonDropdownModel[] = [];
  DWBData: DwbLandingScreenService[] = [];
  allergiesDataList: CommonDropdownModel[] = [];
  vitalSignParameterNameData: CommonDropdownModel[];
  appointmentStatusData: CommonDropdownModel[] = [];
  HideVisibilityAddPatient: boolean = false;
  employeeId: string;
  jsonvalue: any;
  billdata: any;
  billtitle: string = this.translationService.translate("calendarview.BILLING");
  htmltopdfstring: any;
  jsonvalueurl: any;

  hideAdmission: boolean = true;
  inPatientAdmission: string;
  admissionStatus: string = "All";
  dischargePatient: string = "PHYSICALDISCHARGE";
  dwblanding: boolean = false;
  NursingDashborad: boolean;
  VisiteStatusForIPD: CommonDropdownModel[] = [];
  visitentriesDataList: any;
  checkSattlementsPermission: boolean = false;

  isDisable: boolean;

  // Queue Management
  currentToken: QueueTokenModel | null = null;
  queueTokens: QueueTokenModel[] = [];
  queueActionInProgress = false;
  private queueRefreshInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    public sharedservice: SharedService,
    public modalService: NgbModal,
    private dwdLandingService: DwbLandingScreenService,
    private directAdmissionService: DirectAdmissionService,
    private router: Router,
    public datepipe: DatePipe,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private commonMethod: CommonMethod,
    public allergenService: AllergenService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    public previewService: PreviewService,
    public common: CommonMethod,
    private datePipe: DatePipe,
    private pckSharedService: PckSharedService,
    private ipdSharedService: ipdSharedService,
    private queueTokenService: QueueTokenService
  ) { }

  get f() {
    return this.formGroup.controls;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  getDepartment(facilityId) {
    this.commonMethod.getDepartment(facilityId).then((response: any) => {
      this.departmentlistComponent?.setDataSource(response.value);
      if (response.value.length == 1) {
        this.item.departmentId = response.value[0].id;
        if (this.departmentlistComponent) {
          this.departmentlistComponent.selected = this.item.departmentId;
        }
        this.syncDepartmentControlValue(this.item.departmentId);
        this.getClinic(this.item.departmentId);
      }
      if (response.value.length === 0) {
        this.doctorComponent?.setDataSource([]);
        this.departmentlistComponent?.setDataSource([]);
        this.clinclistComponent?.setDataSource([]);
      }
    });
  }

  // getClinic(departmentId) {
  //   this.commonMethod.getClinic(departmentId).then((response: any) => {
  //     response.value = response.value.filter((thing, i, arr) => arr.findIndex(t => t.clinicId === thing.clinicId && t.departmentId == thing.departmentId && t.name) === i);
  //     response.value.forEach(element => {
  //       if (element.clinicId != "00000000-0000-0000-0000-000000000000" && this.cliniDisplayData.length > 0) {
  //         var data = this.cliniDisplayData.find(x => x.id == element.clinicId) ? this.cliniDisplayData.find(x => x.id == element.clinicId).displayName : "";
  //         if(data) {
  //           element.displayName = data;
  //           element.name = data;
  //         }
  //       }
  //     });
  //     this.clinclistComponent.setDataSource(response.value);
  //     if(response.value.length == 1) {
  //       this.item.clinicId = response.value[0].id;
  //       this.clinclistComponent.selected = this.item.clinicId;
  //     }
  //     if(response.value.length > 0) {
  //       this.item.clinicId = response.value[0].id;
  //       if(this.item.clinicId) {
  //         this.selectChangeclinicId(this.item.clinicId);
  //       }
  //     } else if(this.item.clinicId) {
  //       this.selectChangeclinicId(this.item.clinicId);
  //     }
  //     if(response.value.length === 0) {
  //       this.doctorComponent.setDataSource([]);
  //       this.item.doctorId = "";
  //     }
  //   });
  // }

  getClinic(departmentId) {
    this.commonMethod.getClinic(departmentId).then((response: any) => {
      response.value = response.value.filter(
        (thing, i, arr) =>
          arr.findIndex(
            (t) =>
              t.clinicId === thing.clinicId &&
              t.departmentId == thing.departmentId &&
              t.name
          ) === i
      );

      response.value.forEach((element) => {
        if (
          element.clinicId != "00000000-0000-0000-0000-000000000000" &&
          this.cliniDisplayData &&
          this.cliniDisplayData.length > 0
        ) {
          var data = this.cliniDisplayData.find((x) => x.id == element.clinicId)
            ? this.cliniDisplayData.find((x) => x.id == element.clinicId)
              .displayName
            : "";
          if (data) {
            element.displayName = data;
            element.name = data;
          }
        }
      });
      this.clinclistComponent?.setDataSource(response.value);
      if (response.value.length == 1) {
        this.item.clinicId = response.value[0].clinicId;
        this.syncClinicControlValue(this.item.clinicId);
        if (this.item.clinicId) {
          this.selectChangeclinicId(this.item.clinicId);
        }
      } else if (this.item.clinicId) {
        this.selectChangeclinicId(this.item.clinicId);
      }
    });
  }



  // selectChangeclinicId(id) {
  //   this.item.clinicId = id;
  // }

  selectChangeclinicId(id) {
    this.item.clinicId = id;

    if (id != undefined) {
      this.sharedservice
        .getClinicId("clinicId eq(" + id + " )", "*")
        .then((response: any) => {
          var id = response.value.find((x) => x.clinicId);
          this.sharedservice.getDoctoreList(id.clinicId).then((response) => {
            this.primaryConsultantData = response.sort((a, b) =>
              a.displayName.localeCompare(b.displayName)
            );
            if (this.primaryConsultantData)
              if (this.primaryConsultantData.length == 1) {
                this.item.doctorId = this.primaryConsultantData[0].id;
                this.syncDoctorControlValue(this.item.doctorId);
              }
            this.CommonPromiseAll(id.clinicId).then((response) => {
              if (this.primaryConsultantData)
                if (this.primaryConsultantData.length == 1) {
                  this.item.primaryConsultant =
                    this.primaryConsultantData[0].id;
                }
              var alldata = { id: "", name: "All", displayName: "All" };
              this.primaryConsultantData.unshift(alldata);
            });
            // this.doctorComponent.setDataSource(this.doctorData);
          });
        });
    }
  }

  selectChangeDepartmentId(id) {
    this.item.departmentId = id;
    this.syncDepartmentControlValue(this.item.departmentId);
    this.getClinic(id);
  }
  selectChangehospital(id) {
    this.item.facilityId = id;
    this.syncHospitalControlValue(this.item.facilityId);
    this.getDepartment(this.item.facilityId);
  }

  ngOnInit() {
    this.item.userid = this.commonMethod.getTokenValue("UserId");
    if (this.item.userid) {
      this.sharedservice.getSystemSetting(this.item.userid).then((response) => {
        if (response) {
          this.item.facilityId = response.facilityId;
          this.item.departmentId = response.departmentId;
          this.syncHospitalControlValue(this.item.facilityId);
          this.syncDepartmentControlValue(this.item.departmentId);
          // this.item.clinicId = response.clinicId;
          this.getResourceCalendar(response.clinicId).then(clinicId => {
            this.item.clinicId = clinicId;
            this.item.doctorId = response.doctorId;
            this.syncClinicControlValue(this.item.clinicId);
            this.syncDoctorControlValue(this.item.doctorId);
            if (this.item.facilityId) {
              this.getDepartment(this.item.facilityId);
            }
            if (this.item.departmentId) {
              this.getClinic(this.item.departmentId);
            }
            if (response.doctorId) {
              this.item.doctorId = response.doctorId;
              this.syncDoctorControlValue(this.item.doctorId);
            }
          });
        }
      });
    }
    if (this.item.clinicId) {
      this.CommonPromiseAll(this.item.clinicId);
    }
    let response = JSON.parse(
      localStorage.getItem(
        this.translationService.translate(
          "LocalStorageConstant.ClinicDisplayData"
        )
      )
    );
    if (response && response != null) {
      this.cliniDisplayData = response.value;
    } else {
      this.sharedService
        .getClinicList("locationTypeId eq 'CLINIC' ", "")
        .then((response: any) => {
          this.cliniDisplayData = response.value;
          localStorage.setItem(
            this.translationService.translate(
              "LocalStorageConstant.ClinicDisplayData"
            ),
            JSON.stringify(response)
          );
        });
    }
    this.billtitle = this.translationService.translate("calendarview.BILLING");

    //Already in localstorage
    this.commonMethod
      .getFacilityUserRole(this.commonMethod.getTokenValue("UserId"))
      .then((response: any) => {
        // ngOnInit fires before the gc-mat-select #hospitallist instance has
        // resolved under static:false; defer to next macrotask + null-guard.
        setTimeout(() => {
          this.hospitallistComponent?.setDataSource(response);
        }, 0);
      });
    this.outPatientHeader =
      this.translationService.translate("DWB.OutPatients");
    this.admittedPatientHeader = this.translationService.translate(
      "DWB.AdmittedPatients"
    );
    this.dayCarePatientHeader = this.translationService.translate(
      "DWB.DayCarePatients"
    );
    this.item.fromDate = new Date();
    this.item.toDate = new Date();

    this.sharedService.getprefix("", "").then((response: any) => {
      this.prefixTypeData = response.value;
    });
    this.allergenService.fetchOdata("", "").then((response: any) => {
      response.value.forEach((element) => {
        element.displayName = element.name;
      });
      // this.sharedService.geConsultingDoctorList().then((response: any) => {
      //   this.doctorComponent = response;

      //   this.item.doctorId = this.doctorComponent[0].id;
      //   if (this.doctorComponent)
      //     this.employeeId = this.commonMethod.getTokenValue("employeeId");
      //   if(this.employeeId != "00000000-0000-0000-0000-000000000000" && this.employeeId) {
      //     this.item.primaryConsultant = this.employeeId;
      //     this.item.doctorId = this.employeeId;
      //   }
      // });
      this.allergiesDataList = response.value;
    });
    this.sharedService.fetchOdataParameterName("", "").then((response: any) => {
      this.vitalSignParameterNameData = response.value;
    });

    this.sharedService
      .fetch_Enum_From_CPOEService("StageType")
      .then((response) => {
        this.stageTypeData = response;
      });
    this.employeeId = this.common.getTokenValue("employeeId");

    if (
      this.employeeId != "00000000-0000-0000-0000-000000000000" &&
      this.employeeId
    ) {
      if (this.employeeId) {
        this.did = this.employeeId;
        this.item.doctorId = this.employeeId;
        this.syncDoctorControlValue(this.item.doctorId);
        this.getDoctorName(this.employeeId);
      } else {
        this.did = "";
      }
    }
    // this.CommonPromiseAll(this.item.clinicId).then(() => {
    //  this.bindUnsign().then(() => {
    // this.dwbActivitesComponnet.staticdata[1].name = this.translationService.translate("DWB.AdmittedPatients") + " (" + this.tableUnsignComponent.totalCount + ")";
    // this.dwbActivitesComponnet.bindData();
    // });
    // });
    if (this.item.doctorId) {
      this.getDoctorName(this.item.doctorId);
    }

    this.bindUnsign();
    this.loadQueueData();
    this.queueRefreshInterval = setInterval(() => this.loadQueueData(), 10000);

    this.jsonvalueurl = location.origin.toString() + "/login";
    this.inPatientAdmission = this.translationService.translate(
      "AdmissionList.MyAdmission"
    );
  }

  getResourceCalendar(id: string): Promise<string> {
    return this.sharedService.getResourceCalendar(id).then(res => {
      if (res?.id === id) {
        return res?.clinicId;
      } else {
        return id;
      }
    }).catch(err => {
      return id;
    });
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }
  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => (this.searching = true)),
      switchMap((term) =>
        this.sharedService.search(term).pipe(
          tap(() => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          })
        )
      ),
      tap(() => (this.searching = false))
    );

  onselectpatient($event) {
    this.item.patientId = $event.item.id;
  }
  searchAppointment(event) {
    this.submitted = true;
    this.IsValidDate(this.item.fromDate, "FromDate");
    this.IsValidDate(this.item.toDate, "ToDate");
    /* if(this.formGroup.invalid) {
      console.log('Form is invalid, stopping search');
      return;
    } */

    this.fid = event.facilityId;
    this.dpid = event.departmentId;
    this.cid = event.clinicId;
    this.pid = event.patientId;

    // Handle doctor selection - empty string for 'All' option
    this.did =
      event.doctorId == null || event.doctorId === "" ? "" : event.doctorId;

    if (this.did === "" && this.DoctorInfoComponent) {
      this.DoctorInfoComponent.clear();
    }

    this.todt = event.toDate;
    this.frmdt = event.fromDate;

    console.log("Search params:", {
      did: this.did,
      fid: this.fid,
      cid: this.cid,
    });
    console.log("Appointment list exists:", !!this.appointmentList);

    // Update appointment list component
    if (this.appointmentList) {
      this.appointmentList.selectedFacilityId = event.facilityId;
      this.appointmentList.selectedDepartmentId = event.departmentId;
      this.appointmentList.selectedClinicId = event.clinicId;
      this.appointmentList.selectedPatientId = event.patientId;
      this.appointmentList.selectedDoctorId = this.did;
      this.appointmentList.todate = moment(this.item.toDate).format(
        "ddd MMM DD YYYY"
      );
      this.appointmentList.fromdate = moment(event.fromDate).format(
        "ddd MMM DD YYYY"
      );
      this.appointmentList.searchData = false;
      this.appointmentList.ChildComponentRefresh();
      if (this.appointmentList.tableComponent) {
        this.appointmentList.tableComponent.refresh();
      }
    } else {
      console.log("Appointment list component not found");
    }

    // Update admission list component
    if (this.admissionList) {
      this.admissionList.fid = event.facilityId;
      this.admissionList.selectedNameId = event.patientId;
      this.admissionList.todt = moment(this.item.toDate).format(
        "ddd MMM DD YYYY"
      );
      this.admissionList.frmdt = moment(event.fromDate).format(
        "ddd MMM DD YYYY"
      );
      this.DoctorDashboardAdmissionChanges =
        !this.DoctorDashboardAdmissionChanges;
    }

    if (this.dischargePatientList) {
      this.dischargePatientList.fid = event.facilityId;
      this.dischargePatientList.selectedNameId = event.patientId;
      this.dischargePatientList.todt = moment(this.item.toDate).format(
        "ddd MMM DD YYYY"
      );
      this.dischargePatientList.frmdt = moment(event.fromDate).format(
        "ddd MMM DD YYYY"
      );
      this.DoctorDashboardAdmissionChanges =
        !this.DoctorDashboardAdmissionChanges;
    }

    // Refresh the unsigned notes table
    this.tableUnsignComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    // {
    //   icon: "",
    //   title: "Patient Chart",
    //   click: (row: any) => {
    //     // this.redirectToInvoice(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    {
      icon: "medication",
      title: "Start Consultation",
      click: (row: any) => {
        if (
          row.appointmentStatus &&
          row.appointmentStatus.toString() == "Cancelled"
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "showSuccessToast.CanceledAppointment"
            )
          );
          return;
        } else {
          this.redirectToSOAPNotes(row);
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "InActive") {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "",
    //   title: "Doctor's Request for Admission",
    //   click: (row: any) => {
    //     // this.redirectToCancellations(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   }
    // },
    // {
    //   icon: "",
    //   title: "Cost Estimation",
    //   click: (row: any) => {
    //     // this.redirectToInvoice(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "",
    //   title: "CPOE",
    //   click: (row: any) => {
    //     this.redirectToCPOE(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    {
      icon: "",
      title: "calendarview.ScheduleFollowupAppointment",
      click: (row: any) => {
        this.redirectToAppointment(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "InActive") {
          return false;
        } else {
          return true;
        }
      },
    },

    // {
    //   icon: "",
    //   title: "Dianosis/Problem Recording",
    //   click: (row: any) => {
    //     this.redirectToDiagnosis(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "",
    //   title: "Vital Sign Recording",
    //   click: (row: any) => {
    //     this.redirectToVitalSign(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "",
    //   title: "Allergy Recording",
    //   click: (row: any) => {
    //     this.redirectToAllergyRecording(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "",
    //   title: "Request for Cross Consultation",
    //   click: (row: any) => {
    //     // this.redirectToInvoice(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "",
    //   title: "Consultant Transfer",
    //   click: (row: any) => {
    //     // this.redirectToInvoice(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "",
    //   title: "Patient Forms",
    //   click: (row: any) => {
    //     // this.redirectToInvoice(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "",
    //   title: "Electronic Medical Record",
    //   click: (row: any) => {
    //     // this.redirectToInvoice(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "",
    //   title: "Visit Management",
    //   click: (row: any) => {
    //     // this.redirectToInvoice(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "",
    //   title: "Episode Management",
    //   click: (row: any) => {
    //     // this.redirectToInvoice(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    {
      icon: "",
      title: "SOAP Notes",
      click: (row: any) => {
        this.redirectToSoapNotesReport(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "InActive") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "",
      title: "Print Prescription",
      click: (row: any) => {
        // this.redirectToPrint(row.item, row.visitNumberId, row.orderId);
        this.contentdata = undefined;
        this.patientorderPrintComponent
          .print(row.patientId, row.visitNumberId, row.orderId)
          .then((htmlresponse) => {
            this.contentdata = htmlresponse;
            this.htmlHeaderData = this.patientorderPrintComponent.headerData();
            this.htmltopdfstring = this.htmlHeaderData + this.contentdata;
            this.htmltopdfstring = this.htmltopdfstring.replace(
              /\x3C!--.*?-->/gs,
              ""
            );
            this.htmltopdfstring = this.htmltopdfstring.replace(
              'class="qrcode"><img ',
              'class="qrcode"><img style="height: 100px;"'
            );
            this.htmltopdfstring = this.htmltopdfstring.replace(
              "max-width: 950px; ",
              ""
            );

            this.fileNameOfPdf = row.CrNo + "-" + row.name;
            this.ToUserMail = row.emailId;
          });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        // return false;
        if (row.status == "InActive") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "",
      title: this.billtitle,
      click: (row: any) => {
        this.appointmentCalendar.onBilling(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return !row.IsInvoice;
        // if(row.IsInvoice) {
        // } else { return true; }
      },
    },
  ];

  redirectToAppointment(row: DwbLandingScreenModel) {
    this.appointmentCalendar.setAppointmentDate(
      new Date(),
      "consultationdashboard",
      row.patientId,
      row.doctorId
    );
    //this.router.navigate(["/cpoe/appointment-outpatient", row.patientId, row.CrNo, row.visitNumberId]);
  }

  ngAfterViewInit() {
    this.item.userid = this.commonMethod.getTokenValue("UserId");
    if (this.item.userid) {
      this.commonMethod
        .getFacilityUserRole(this.item.userid)
        .then((response) => {
          this.hospitallistComponent?.setDataSource(response);
        });
      this.pckSharedService.DeptListSubject.subscribe((value) => {
        this.departmentlistComponent?.setDataSource(value);
      });
      this.pckSharedService.ClinicListSubject.subscribe((value) => {
        this.clinclistComponent?.setDataSource(value);
        if (this.item.clinicId) {
          this.selectChangeclinicId(this.item.clinicId);
        }
      });
      if (this.item.facilityId) {
        this.getDepartment(this.item.facilityId);
      }
      if (this.item.departmentId) {
        this.getClinic(this.item.departmentId);
      }
    }
  }

  redirectToCPOE(row: DwbLandingScreenModel) {
    this.router.navigate([
      "/cpoe/patientorder",
      row.patientId,
      row.CrNo,
      row.visitNumberId,
    ]);
  }

  redirectToSOAPNotes(row: DwbLandingScreenModel) {
    this.isSummury = false;
    //this.router.navigate(["/cpoe/patient-soap-notes", row.id, row.patientId, row.CrNo, row.visitNumberId, this.isSummury, row.doctorId]);
    this.router.navigate([
      "/cpoe/patient-soap-notes",
      row.id,
      row.patientId,
      row.CrNo,
      row.visitNumberId,
      this.isSummury,
      row.doctorId,
      "OUTPATIENT",
    ]);
  }

  redirectToDiagnosis(row: DwbLandingScreenModel) {
    this.router.navigate([
      "/cpoe/diagnosisproblemrecording",
      row.patientId,
      row.CrNo,
      row.visitNumberId,
    ]);
  }

  redirectToVitalSign(row: DwbLandingScreenModel) {
    this.router.navigate([
      "/cpoe/vital-sign-recording",
      row.patientId,
      row.CrNo,
      row.visitNumberId,
    ]);
  }

  redirectToAllergyRecording(row: DwbLandingScreenModel) {
    this.router.navigate([
      "/cpoe/patientallergymaster",
      row.patientId,
      row.CrNo,
      row.visitNumberId,
    ]);
  }
  redirectToSoapNotesReport(row: DwbLandingScreenModel) {
    this.isSummury = true;
    //this.router.navigate(["/cpoe/patient-soap-notes", row.id, row.patientId, row.CrNo, row.visitNumberId, this.isSummury, row.doctorId]);
    this.router.navigate([
      "/cpoe/patient-soap-notes",
      row.id,
      row.patientId,
      row.CrNo,
      row.visitNumberId,
      this.isSummury,
      row.doctorId,
      "OUTPATIENT",
    ]);
    // this.onPreview(row.patientId, row.id, row.visitNumberId, row.doctorId);
    // // this.bindReportData(row.patientId, row.visitNumber).then(() => {
    // //   this.openSoapNoteReport(this.report, true);
    // // });
  }
  public onPreviewSelect(e) {
    // e.preventDefault();
    // var content = this.printelement.nativeElement.innerHTML;
    // var title = this.translationService.translate("CertificateMaster.Title");
    // this.previewService.show(content, title);
    this.SummaryReportComponent.summaryReportData.patientid =
      this.item.patientId;
    this.SummaryReportComponent.summaryReportData.appointmentId =
      this.item.appointmentId;
    this.SummaryReportComponent.summaryReportData.visitNumberId =
      this.item.visitNumberId;
    this.SummaryReportComponent.summaryReportData.doctorId = this.item.doctorId;
    this.SummaryReportComponent.summaryReportData.showData = true;
    this.SummaryReportComponent.ngOnInit();
    this.jsonvalue = {
      UserDetail: {
        "Patient Id": this.item.patientId,
        Name: this.item.patientName,
        "Visit ID": this.item.visitNumberId,
        "Date & Time": this.datePipe.transform(
          this.item.soapNotesDate,
          this.common.dateTimepipeFormat
        ),
      },
    };
    var content = "";
    setTimeout(() => {
      e.preventDefault();
      var content = this.SummaryReportComponent.getHtmlDataString();
      var title = this.translationService.translate("CertificateMaster.Title");
      this.previewService.show(content, title);
    }, 200);
  }
  public onPreview(patienid, appoinmentId, visitNumber, doctorId?) {
    // e.preventDefault();
    // var content = this.printelement.nativeElement.innerHTML;
    // var title = this.translationService.translate("CertificateMaster.Title");
    // this.previewService.show(content, title);
    this.SummaryReportComponent.summaryReportData.patientid = patienid;
    this.SummaryReportComponent.summaryReportData.appointmentId = appoinmentId;
    this.SummaryReportComponent.summaryReportData.visitNumberId = visitNumber;
    this.SummaryReportComponent.summaryReportData.doctorId = doctorId;
    this.SummaryReportComponent.summaryReportData.showData = true;
    this.SummaryReportComponent.summaryReportData.visible = false;
    this.SummaryReportComponent.bindSummaryData();
    var content = "";
    setTimeout(() => {
      var content = this.SummaryReportComponent.getHtmlDataString();
      var title = this.translationService.translate("CertificateMaster.Title");
      this.previewService.show(content, title);
    }, 800);
  }
  public openSoapNoteReport(report, event) {
    this.modalReference = this.modalService.open(report, {
      size: "xl",
      windowClass: "modal-holder",
      centered: true,
    });
    this.modalReference.result.then(
      () => {
        event = false;
      },
      () => { }
    );
  }

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  public openContact(content) {
    const modal = this.modalService.open(content, {
      size: "lg",
    });
    modal.result.then(
      () => {
        console.log("When user closes");
      },
      () => { }
    );
  }
  onPatientDetailSelect(event: any) {
    this.item.patientName = event.displayName;
    this.item.patientId = event.id;
    this.modalService.dismissAll();
  }

  onCancel() {
    this.modalService.dismissAll();
  }

  ////01-02-21////
  focusOutFunction(event, fcName) {
    if (event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }
  IsValidDate(inputDate, fcName) {
    try {
      if (inputDate) {
        var dateobj = moment(inputDate);
        if (dateobj.isValid() === false) {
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

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.item.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.item.toDate = datevalue;
    }
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard/home"]);
  }
  // selectDepartmentData(event) {
  //   this.item.departmentId = event;
  // }

  selectHospitalData(event) {
    this.item.facilityId = event;
  }

  // selectClinicData(event) {
  //   this.item.clinicId = event;
  // }
  private normalizeDoctorId(input: any): string {
    if (!input) return "";
    if (typeof input === "string") return input;
    if (typeof input === "object" && typeof input.id === "string") return input.id;
    return "";
  }

  private syncHospitalControlValue(facilityId: string) {
    this.formGroup.controls["Hospital"].setValue(facilityId ?? null, { emitEvent: false });
  }

  private syncDepartmentControlValue(departmentId: string) {
    this.formGroup.controls["Department"].setValue(departmentId ?? null, { emitEvent: false });
  }

  private syncClinicControlValue(clinicId: string) {
    this.formGroup.controls["Clinic"].setValue(clinicId ?? null, { emitEvent: false });
  }

  private syncDoctorControlValue(doctorId: string) {
    // Keep reactive form control in sync with `item.doctorId` (ng-select uses formControlName="Doctor")
    this.formGroup.controls["Doctor"].setValue(doctorId ?? "", { emitEvent: false });
  }

  private syncLocationControlsFromItem() {
    this.syncHospitalControlValue(this.item?.facilityId);
    this.syncDepartmentControlValue(this.item?.departmentId);
    this.syncClinicControlValue(this.item?.clinicId);
    this.syncDoctorControlValue(this.item?.doctorId);
  }

  selectDoctorData(event) {
    this.item.doctorId = this.normalizeDoctorId(event);
    this.syncDoctorControlValue(this.item.doctorId);
    console.log("Doctor selected:", event);

    if (!this.item.doctorId || this.item.doctorId === "") {
      this.did = "";
      console.log("All doctors selected");
      return;
    }
    if (this.item.doctorId) {
      this.did = this.item.doctorId;
      this.sharedService.getEmployee(this.item.doctorId).then((response) => {
        this.doctorItem = response;
        this.getDoctorName(this.item.doctorId);
      });
    }
  }

  clear() {
    var clearText = this.translationService.translate(
      "Common.AreYouSureYouWantToClear"
    );
    Swal.fire({
      title: "Warning",
      text: clearText,
      icon: "question",
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok",
    }).then((result) => {
      if (result.value) {
        this.clearAll();
      }
    });
  }

  clearAll() {
    this.item = new DwbLandingScreenModel();
    this.item.fromDate = new Date();
    this.item.toDate = new Date();
    this.item.doctorId = this.primaryConsultantData?.[0]?.id ?? "";
    this.syncLocationControlsFromItem();
    if (this.doctorComponent)
      this.employeeId = this.commonMethod.getTokenValue("employeeId");
    if (
      this.employeeId != "00000000-0000-0000-0000-000000000000" &&
      this.employeeId
    ) {
      this.item.primaryConsultant = this.employeeId;
      this.item.doctorId = this.employeeId;
      this.syncDoctorControlValue(this.item.doctorId);
    }
    // this.tableComponent.dataSource.filteredData = [];
    // this.tableComponent.dataSource.data = [];
    this.tableUnsignComponent.refresh();
  }

  close() {
    this.backToList();
  }

  hideshow() {
    this.arrowFlag = true;
    if (this.arrowFlag) {
      this.hideActivity = true;
    }
  }

  public hideTextArea() {
    if (this.arrowFlag) {
      this.arrowFlag = false;
    } else this.arrowFlag = true;
  }

  redirectToPrint(patientId, visitNumberId, orderId) {
    this.patientorderPrintComponent.print(patientId, visitNumberId, orderId);
  }

  public bindReportData(patientId, appoinmentId): Promise<void> {
    return new Promise((resolve) => {
      //For allergies protlet in data bin

      this.sharedService
        .getAllergiesPatientIdVisitNumber(
          this.filter,
          patientId,
          appoinmentId,
          ""
        )
        .then((response: any) => {
          if (response.length > 0) {
            response.forEach((element) => {
              this.reportItem.allerigiesReportData.push(
                this.allergiesDataList.find((x) => x.id == element.allergen)
                  .name
              );
            });
          }
        });
      //For Diagnosis protlet in data bind
      this.sharedService
        .getdiagnosiPatientIdVisitNumber(
          this.filter,
          patientId,
          appoinmentId,
          ""
        )
        .then((response: any) => {
          if (response.length > 0) {
            response.forEach((element) => {
              this.reportItem.diagnosisReportData.push(element.diagnosisName);
            });
          }
        });
      //For medication in data bind
      this.sharedService
        .getOrderByPatientIdVisitNumber(patientId, appoinmentId)
        .then((response: any) => {
          this.reportItem.medicationData = response;
          if (this.reportItem.medicationData.length != 0) {
            this.reportItem.medicationData =
              this.reportItem.medicationData[0].orderdetails.filter(
                (x) => x.moduleName == "Drugs"
              );
            this.reportItem.medicationdetails = [];
            if (this.reportItem.medicationData.length != 0) {
              this.reportItem.medicationData.forEach(
                (element: OrderdetailModel) => {
                  this.reportItem.medicationdetails.push(
                    JSON.parse(element.otherDetail)
                  );
                }
              );
            } else {
              this.reportItem.medicationdetails = [];
            }
          } else {
            this.reportItem.medicationdetails = [];
          }
        });
      //for vital binding in report
      var startDate = this.datepipe.transform(
        new Date(),
        this.common.inputMomentDateFormat
      );
      var endDate = this.datepipe.transform(
        new Date(),
        this.common.inputMomentDateFormat
      );
      this.sharedService
        .getDataByPatientId(
          patientId,
          appoinmentId,
          "00000000-0000-0000-0000-000000000000",
          startDate,
          endDate
        )
        .then((response) => {
          if (response.item1.length > 0) {
            response.item1.forEach((element) => {
              element.displayDateTime = this.datepipe.transform(
                element.vitalSignChartDate,
                this.common.inputMomentDateFormat
              );
              element.displayDateTime =
                element.displayDateTime + " " + element.vitalSignChartTime;
            });

            var sortData = response.item1.sort((a, b) => {
              return (
                <any>new Date(b.displayDateTime) -
                <any>new Date(a.displayDateTime)
              );
            });

            sortData[0].vitalSignRecordingDetails.forEach((vitals) => {
              let vitalReport = new VitalReportData();
              vitals.vitalSignParameterName =
                this.vitalSignParameterNameData.find(
                  (a) => a.id === vitals.vitalSignParameterId
                ).name;
              vitalReport.vitalName = vitals.vitalSignParameterName;
              vitalReport.vitalValue = vitals.vitalValue;
              this.reportItem.vitalReportData.push(vitalReport);
            });
          }
        });
      //for binding documentData
      const filter = new Filter(1, 50);
      this.sharedService.getfilemanagers(filter, patientId).then((response) => {
        if (response.body.length > 0) {
          response.body.forEach((element) => {
            this.reportItem.documentData.push(element.name);
          });
        }
      });
      resolve();
    });
  }

  bindUnsign(): Promise<void> {
    return new Promise((resolve) => {
      this.tableUnsignComponent.bind(
        (filter) =>
          new Promise((resolve, reject) => {
            const selectedId = this.selectedCodeId
              ? this.selectedCodeId
              : this.selectedNameId;
            if (this.frmdt === undefined && this.todt === undefined) {
              this.frmdt = new Date(this.item.fromDate).toString();
              this.todt = new Date(this.item.toDate).toString();
            }
            this.patientConsultationSoapNotesService
              .getpcsnbyappointmentid(
                filter,
                selectedId,
                this.frmdt,
                this.todt,
                this.fid,
                this.pid,
                this.dpid,
                this.cid,
                this.did
              )
              .then((response: any) => {
                if (response.body.length > 0) {
                  var pateintIds = response.body.map((x) => x.patientId);
                  this.BindMasterData(pateintIds).then(() => {
                    response.body.forEach((element: DwbLandingScreenModel) => {
                      this.sharedService
                        .getPatientregistration(element.patientId)
                        .then((response: any) => {
                          if (response) {
                            var prifix = this.prefixTypeData.find(
                              (x) => x.id === response.patregi.patientprefixId
                            );
                            if (response.patregi.lastName == null)
                              response.patregi.lastName = "";
                            if (prifix)
                              element.name =
                                prifix.name +
                                " " +
                                response.patregi.firstName +
                                " " +
                                response.patregi.lastName;
                            else
                              element.name =
                                response.patregi.firstName +
                                " " +
                                response.patregi.lastName;
                            // element.gender = response.patregi.gender;
                            element.CrNo = response.patregi.code;
                            var genderName = this.genderData.find(
                              (x) => x.id === response.patregi.gender
                            );
                            if (genderName) {
                              // element.gender = response.patregi.gender.disa;
                              element.gender = genderName.displayName;
                            } else {
                              element.gender = "";
                            }
                            var ageDifMs = this.commonMethod.CalculateAge(
                              response.patregi.dob
                            );
                            if (ageDifMs[0] !== 0) {
                              element.ageCalculation =
                                ageDifMs[0] + " Year" + " / " + element.gender;
                            } else if (ageDifMs[1] < 12) {
                              element.ageCalculation =
                                ageDifMs[1] + " Month" + " / " + element.gender;
                            } else {
                              element.ageCalculation =
                                ageDifMs[2] + " Day" + " / " + element.gender;
                            }
                            const facility = this.facilityDataDisplay.find(
                              (x) => x.id == element.facilityId
                            );
                            if (facility)
                              element.facilityName = facility.displayName;

                            if (
                              element.forwardDoctorId ==
                              "00000000-0000-0000-0000-000000000000"
                            ) {
                              element.forwardDoctorId =
                                this.primaryConsultantData.find(
                                  (x) => x.id == this.item.doctorId
                                )
                                  ? this.primaryConsultantData.find(
                                    (x) => x.id == this.item.doctorId
                                  ).displayName
                                  : "";
                            } else {
                              const forwardDoctor =
                                this.primaryConsultantData.find(
                                  (x) => x.id == element.doctorId
                                );
                              if (forwardDoctor)
                                element.forwardDoctorId =
                                  forwardDoctor.displayName;
                              element.soapNotesDateDisplay =
                                this.datepipe.transform(
                                  new Date(element.soapNotesDate),
                                  this.common.datepipeFormat
                                ) +
                                " " +
                                this.datepipe.transform(
                                  new Date(
                                    "01/01/0001 " + element.soapNotesTime
                                  ),
                                  this.common.timeFormat
                                );
                              element.forwardCreartedAtDisplay =
                                this.datepipe.transform(
                                  new Date(element.forwardCreartedAt),
                                  this.common.dateTimepipeFormat
                                );
                            }
                          }
                        });
                    });
                  });
                }
                resolve(response);
                this.dwbActivitesComponnet.staticdata[2].name =
                  this.translationService.translate("DWB.UnsignedNotes") +
                  " (" +
                  response.headers.get("TotalCount") +
                  ")";

                this.dwbActivitesComponnet.bindData();
                if (this.did) this.getDoctorName(this.did);
              })
              .catch((reason) => {
                reject(reason);
              });
          })
      );
      resolve();
    });
  }

  OnSelectClick(event) {
    if (event == "1") {
      //appoitment
      this.hideAppointment = false;
      this.hideUnsign = true;
      this.hideAllert = true;
      this.hideShedular = true;
      this.hideAdmission = true;
      this.hideDischargeSummary = true;
      // this.tableComponent.refresh();
    } else if (event == "2") {
      //Unsign
      this.hideUnsign = false;
      this.hideAppointment = true;
      this.hideShedular = true;
      this.hideAllert = true;
      this.hideDischargeSummary = true;
      //  this.tableUnsignComponent.refresh();
      this.hideAdmission = true;
      if (this.item.doctorId) this.getDoctorName(this.item.doctorId);
    } else if (event == "3") {
      //Discharge Patient
      this.hideAllert = true;
      this.hideUnsign = true;
      this.hideAppointment = true;
      this.hideShedular = true;
      this.hideAdmission = false;
      this.hideDischargeSummary = false;
    } else if (event == "4") {
      //ScheduleAppointment
      this.hideShedular = false;
      this.hideAllert = true;
      this.hideUnsign = true;
      this.hideAppointment = false;
      this.hideAdmission = true;
      this.hideDischargeSummary = true;
      this.appointmentCalendar.setAppointmentDate(
        new Date(),
        "consultationdashboard",
        this.item.patientId,
        this.item.doctorId
      );
      this.appointmentCalendar.setServiceData(this.item.facilityId, "add");
    } else if (event == "5") {
      //Admission List
      this.hideUnsign = true;
      this.hideAppointment = true;
      this.hideShedular = true;
      this.hideAllert = true;
      this.hideAdmission = false;
      this.hideDischargeSummary = true;
      /*this.tableUnsignComponent.refresh();
      if (this.item.doctorId)
        this.getDoctorName(this.item.doctorId);*/
    }
  }

  trimText(value) {
    return value.replace(/\s/g, "").toLowerCase();
  }

  private BindMasterData(patientIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getFacilityList("", ""),
        this.sharedService.getprefix("", ""),
        this.sharedService.fetch_Enum_From_CPOEService("AppointmentStatus"),
        this.sharedService.fetch_Enum_From_PatientService("Gender"),
        this.sharedService.getPatientListDist(patientIds),
      ]).then(function (response: any) {
        current.facilityDataDisplay = response[0].value;
        current.prefixTypeData = response[1].value;
        current.appointmentStatusData = response[2];
        current.genderData = response[3];
        current.patientData = response[4];
        resolve();
      });
    });
  }

  getDoctorName(event) {
    const doctor = this.primaryConsultantData?.find((x) => x.id == event);
    if (doctor) {
      this.doctorName = this.translationService.translate("DWB.UnsignedNoteof");
      this.doctorName +=
        " " +
        doctor.displayName +
        "(" +
        this.tableUnsignComponent.totalCount +
        ")";
    }
  }
  CallBackPatientInfo(event) {
    // this.item = event;
  }

  ChildComponentRefresh() {
    this.tableUnsignComponent.refresh();
    this.DoctorDashboardAppointmentChanges =
      !this.DoctorDashboardAppointmentChanges;
    // this.tableComponent.refresh();
  }

  // getDoctor(): Promise<void> {
  //   return new Promise((resolve) => {
  //     this.sharedService.geConsultingDoctorList().then((response: any) => {
  //       this.doctorData = response;
  //       this.doctorComponent.setDataSource(response);
  //       this.item.doctorId = this.doctorData[0].id;
  //       if (this.doctorComponent)
  //         this.employeeId = this.commonMethod.getTokenValue("employeeId");
  //       if(this.employeeId != "00000000-0000-0000-0000-000000000000" && this.employeeId) {
  //         this.item.primaryConsultant = this.employeeId;
  //         this.item.doctorId = this.employeeId;
  //       }
  //       resolve(response);
  //     });
  //   });
  // }

  CommonPromiseAll(clinicId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getDoctoreList(clinicId),
        this.sharedservice.geConsultingDoctorList(),
      ]).then((response: any) => {
        if (response) {
          current.primaryConsultantData = response[0].filter((instanceB) =>
            response[1].some((instanceA) => instanceB.id === instanceA.id)
          );
        }
        resolve();
      });
    });
  }

  appointmentcount(event) {
    this.totalappointmanetcount = event;
    this.outPatientHeader =
      this.translationService.translate("DWB.OutPatients") +
      " (" +
      this.totalappointmanetcount +
      ")";
    this.dwbActivitesComponnet.staticdata[0].name =
      this.translationService.translate("DWB.MyAppointments") +
      " (" +
      this.totalappointmanetcount +
      ")";
  }

  public admissionactionColumns: TableActionColumn[] = [
    {
      icon: "medication",
      title: "Medical Records",
      click: (row: any) => {
        this.redirectToAdmissionSOAPNotes(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
        /*if(row.status == "InActive") {
          return false;
        }
        else {
          return true;
        }*/
      },
    },

    {
      icon: "medication",
      title: "calendarview.Discharge",
      click: (row: any) => {
        this.movetoDischargePage(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
        /*if(row.status == "InActive") {
          return false;
        }
        else {
          return true;
        }*/
      },
    },
    {
      icon: "medication",
      title: "calendarview.Vital",
      click: (row: any) => {
        this.redirectToVital(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "medication",
      title: "FilterSearchDetails.DischargeSummary",
      click: (row: any) => {
        this.redirectToDischargeSummury(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "payment",
    //   title: "calendarview.BILLING",
    //   click: (row: any) => {
    //     this.redirectToBilling(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    {
      icon: "payment",
      title: "BillAdjustment.BillAdjustment",
      click: (row: any) => {
        this.redirectBillAdjustment(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        // if(row.adjustmentStatus == "ADJUSTMENT_COMPLETED") {
        //   return false;
        // } else {
        return true;
        // }
      },
    },
    {
      icon: "payment",
      title: "IpdBilling.IpdBilling",
      click: (row: any) => {
        this.redirectIpdBillingDetails(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.adjustmentStatus != "ADJUSTMENT_COMPLETED") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "print",
      title: "Common.Billing Print",
      click: (row: any) => {
        this.redirectToBillPrint(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      title: "Common.Running Bill Transaction",
      click: (row: any) => {
        this.redirectToPrintBillling(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    }

  ];

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  checkBillingPrintRights() {
    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "CB" ||
          x.Name == "Billing & Sattlements" ||
          x.Name == "Billing Dashboard"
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
  }

  async redirectToBillPrint(row: DirectAdmission) {
    this.checkBillingPrintRights();
    if (this.checkSattlementsPermission == true) {
      await this.getVisitData(row);

      this.userId = this.commonMethod.getTokenValue("UserId");
      if (this.userId) {
        const response = await this.sharedservice.getSystemSetting(this.userId);

        if (response) {
          this.facilityId = response.facilityId;
        }
      }

      this.ipdSharedService.getreportthermalFacility(this.facilityId).then((response: any) => {
        this.reportConfigData = response;
        console.log("Full response:", this.reportConfigData);

        if (this.reportConfigData?.thermalPrint == true) {
          this.showThermalPrintPreview(row);
        } else {
          if (this.billData.length > 0) {
            var token, decoded;
            token = localStorage.getItem("access_token");
            decoded = jwt_decode(token);
            this.userId = this.commonMethod.getTokenValue("UserId");

            this.directAdmissionService
              .pdfServiceGenerate(row.id, "A4", "SAVE", this.userId)
              .then((htmlresponse) => {
                //this.contentdata = htmlresponse.uiBodyHtml;
                //this.fileNameOfPdf = this.item.invoiceCode + "-" + this.item.firstName + "-" + this.displayDate;
                this.fileNameOfPdf = "IPDBilling-" + htmlresponse.uuid;
                this.pdfSrc =
                  "data:text/html;base64," + htmlresponse.base64String;
                //this.clearAll();
                this.is64string = true;
              });
          } else {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "BillingMain.BillNotGenerated"
              )
            );
            return;
          }
        }
      });
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
    return;
  }

  async redirectToPrintBillling(row: DirectAdmission) {
    this.checkBillingPrintRights();
    if (this.checkSattlementsPermission) {
      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      this.userId = this.commonMethod.getTokenValue("UserId");

      this.userId = this.commonMethod.getTokenValue("UserId");
      if (this.userId) {
        const response = await this.sharedservice.getSystemSetting(this.userId);

        if (response) {
          this.facilityId = response.facilityId;
        }
      }


      this.ipdSharedService.getreportthermalFacility(this.facilityId).then((response: any) => {
        this.reportConfigData = response;
        console.log("Full response:", this.reportConfigData);

        if (this.reportConfigData?.thermalPrint == true) {
          this.showThermalPrintPreview(row);
        } else {
          this.directAdmissionService
            .pdfServiceGenerateRuningBilling(
              row.id,
              "A4",
              "SAVE",
              this.userId
            )
            .then((htmlresponse) => {
              if (htmlresponse.errorMessage) {
                this.formValidationService.showFailerToast(htmlresponse.errorMessage);
                this.fileNameOfPdf = null;
                this.pdfSrc = null;
                this.is64string = false;
              }
              else {
                this.fileNameOfPdf =
                  "'Runing Detail Billing-" + htmlresponse.uuid;
                this.pdfSrc =
                  "data:text/html;base64," + htmlresponse.base64String;
                //this.clearAll();
                this.is64string = true;
              }
            });
        }
      });
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
    return;
  }

  showThermalPrintPreview(row: DirectAdmission) {
    console.log("Opening thermal print preview modal...", row);
    try {
      const modalRef = this.modalService.open(ThermalPrintPreviewComponent, {
        size: "lg",
        backdrop: "static",
      });

      modalRef.componentInstance.rowData = row;
      modalRef.componentInstance.userId = this.userId;
      modalRef.componentInstance.reportConfigData = this.reportConfigData;
    } catch (error) {
      console.error("Error opening modal:", error);
    }
  }

  redirectBillAdjustment(row) {
    this.checkPermission();
    this.getVisitData(row).then(() => {
      if (this.billData.length > 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("BillingMain.BillGenerated")
        );
      } else {
        // var emloyeeId = this.commonmethod.getTokenValue("employeeId");
        if (
          // emloyeeId == "" ||
          // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
          // emloyeeId == row.doctorId ||
          this.checkSattlementsPermission == true
        ) {
          this.router.navigate([
            "accounts/billAdjustment",
            row.id,
            row.patientId,
            row.crNumber,
            row.visitNumber,
            row.visitType,
            row.facilityId,
          ]);
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.BillNotAllowed")
          );
          return;
        }
      }
    });
  }

  redirectIpdBillingDetails(row) {
    this.checkPermission();
    this.getVisitData(row).then(() => {
      if (this.billData.length > 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("BillingMain.BillGenerated")
        );
      } else {
        // var emloyeeId = this.commonmethod.getTokenValue("employeeId");
        if (
          // emloyeeId == "" ||
          // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
          // emloyeeId == row.doctorId ||
          this.checkSattlementsPermission == true
        ) {
          this.router.navigate([
            "accounts/ipd-billing",
            row.id,
            row.patientId,
            row.crNumber,
            row.visitNumber,
            row.visitType,
            row.doctorId,
            row.facilityId,
          ]);
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.BillNotAllowed")
          );
          return;
        }
      }
    });
  }

  movetoDischargePage(row) {
    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "BH" ||
          x.Name == "Discharge" ||
          x.Name == "Patient Discharge"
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
    if (this.checkSattlementsPermission == true) {
      this.router.navigate(["ipdservice/discharge/create", row.id]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
    return;
  }

  checkPermission() {
    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "Billing & Sattlements" ||
          x.Name == "Billing Setup" ||
          x.Name == "Billing Reports" ||
          x.Name == "Discharge" ||
          x.Name == "Patient Discharge" ||
          x.Name == "CB" ||
          x.Name == "BH"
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
  }

  redirectToBilling(row) {
    this.checkPermission();
    if (this.checkSattlementsPermission == true) {
      this.sharedService
        .getVisitData("refId eq " + row.id, "*")
        .then((res: any) => {
          if (res.value.length > 0) {
            this.sharedService
              .invoicemastersfetchOdata(
                "appointmentId eq " + row.id,
                "appointmentId,id"
              )
              .then((billresponse: any) => {
                if (billresponse.value.length > 0) {
                  this.formValidationService.showFailerToast(
                    this.translationService.translate(
                      "BillingMain.BillGenerated"
                    )
                  );
                } else {
                  this.router.navigate([
                    "/accounts/invoice/create",
                    res.value[0].id,
                    res.value[0].patientId,
                    row.crNumber,
                    res.value[0].code,
                    res.value[0].visitType,
                  ]);
                }
              });
          }
        });
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
    return;
  }

  redirectToDischargeSummury(row) {
    this.getVisitData(row).then(() => {
      // var emloyeeId = this.commonMethod.getTokenValue("employeeId");
      // if(//   emloyeeId == "" ||
      //   emloyeeId == "00000000-0000-0000-0000-000000000000" ||
      //   emloyeeId == row.doctorId
      // ) {
      var isSummury = false;
      var value = "dischargeSummaryDWB";
      this.router.navigate([
        "/cpoe/patient-soap-notes",
        row.id,
        row.patientId,
        row.crNumber,
        row.visitNumber,
        isSummury,
        row.doctorId,
        "INPATIENT",
        value,
      ]);
      // }
    });
  }

  redirectToAdmissionSOAPNotes(row: any) {
    var value = "DWB";
    this.sharedservice
      .getVisitData("refId eq " + row.id, "*")
      .then((response: any) => {
        this.visitentriesDataList = response.value[0];
        if (this.visitentriesDataList.id) {
          this.sharedService
            .updatevisitentries(this.visitentriesDataList)
            .then((visitentriesresponse) => {
              if (this.visitentriesDataList) {
                this.isSummury = false;
                this.router.navigate(
                  [
                    "/cpoe/patient-soap-notes",
                    row.id,
                    row.patientId,
                    row.crNumber,
                    this.visitentriesDataList.code,
                    this.isSummury,
                    row.doctorId,
                    "INPATIENT",
                    value,
                  ],
                  { queryParams: { medicationOrders: "medicationOrders" } }
                );
              }
            });
        }
      });
  }

  redirectToVital(row) {
    var value = "vitalsignsreviewandrecording";
    // const patient = this.patientData.find(x => x.id === row.patientId);
    var patient;
    if (row.patientId) {
      this.sharedservice
        .getPacentList("id eq " + row.patientId, "*")
        .then((res) => {
          patient = res.value;
        });
      this.sharedService
        .getVisitData("refId eq " + row.id, "*")
        .then((response: any) => {
          this.visitentriesDataList = response.value[0];
          if (this.visitentriesDataList.id) {
            this.sharedService
              .updatevisitentries(this.visitentriesDataList)
              .then(() => {
                if (this.visitentriesDataList) {
                  this.isSummury = false;
                  this.router.navigate([
                    "/cpoe/patient-soap-notes",
                    row.id,
                    row.patientId,
                    patient[0].code,
                    this.visitentriesDataList.code,
                    this.isSummury,
                    row.doctorId,
                    "INPATIENT",
                    value,
                  ]);
                }
              });
          }
        });
    }
  }

  clearSelection() {
    this.item.patientId = "";
  }

  // ---- Queue Management Methods ----
  async loadQueueData(): Promise<void> {
    const doctorId = this.employeeId || this.item.doctorId;
    if (!doctorId || doctorId === '00000000-0000-0000-0000-000000000000') return;
    try {
      const result = await this.queueTokenService.getDoctorQueue(doctorId, 1, 100);
      this.queueTokens = ((result && result.items) ? result.items : []).map(t => normalizeQueueTokenRow(t));
      this.currentToken = this.queueTokens.find(t => {
        const s = (t.tokenStatus || '').toLowerCase();
        return s === 'called' || s === 'inservice';
      }) || null;
    } catch { }
  }

  async queueCallNext(): Promise<void> {
    if (this.queueActionInProgress) return;
    this.queueActionInProgress = true;
    try {
      if (this.currentToken?.id) {
        try { await this.queueTokenService.completeToken({ tokenId: this.currentToken.id }); } catch { /* ignore; proceed */ }
      }
      const doctorId = this.employeeId || this.item.doctorId;
      const result = await this.queueTokenService.callNext({ doctorId });
      if (result) {
        Swal.fire('Called', `Token ${result.tokenNumber} - ${result.patientName}`, 'success');
        await this.loadQueueData();
      }
    } catch {
      Swal.fire('Info', 'No waiting tokens in queue.', 'info');
    } finally {
      this.queueActionInProgress = false;
    }
  }

  async queueRecall(): Promise<void> {
    if (!this.currentToken || this.queueActionInProgress) return;
    this.queueActionInProgress = true;
    try {
      await this.queueTokenService.recallToken({ tokenId: this.currentToken.id });
      Swal.fire('Recalled', `Token ${this.currentToken.tokenNumber} recalled.`, 'success');
      await this.loadQueueData();
    } catch {
      Swal.fire('Error', 'Failed to recall.', 'error');
    } finally {
      this.queueActionInProgress = false;
    }
  }

  getWaitingCount(): number {
    const queueWaiting = this.queueTokens.filter(t => (t.tokenStatus || '').toLowerCase() === 'waiting').length;
    if (queueWaiting > 0) return queueWaiting;
    const appts = Number(this.totalappointmanetcount) || 0;
    const served = this.queueTokens.filter(t => {
      const s = (t.tokenStatus || '').toLowerCase();
      return s === 'called' || s === 'inservice' || s === 'completed' || s === 'noshow' || s === 'skipped';
    }).length;
    return Math.max(0, appts - served);
  }

  ngOnDestroy(): void {
    if (this.queueRefreshInterval) {
      clearInterval(this.queueRefreshInterval);
    }
  }

  private getVisitData(row): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.sharedservice
        .getVisitData("refId eq " + row.id, "*")
        .then((res: any) => {
          if (res.value.length > 0) {
            row.visitType = res.value[0].visitType;
            row.visitNumber = res.value[0].code;
            return this.sharedservice.invoicemastersfetchOdata(
              "appointmentId eq " + row.id,
              "appointmentId,id"
            );
          } else {
            reject("No visit data found");
          }
        })
        .then((billresponse: any) => {
          this.billData = billresponse.value;
          resolve(); // Resolve after all operations are done
        })
        .catch((error) => {
          reject(error); // Forward any errors
        });
    });
  }
}
