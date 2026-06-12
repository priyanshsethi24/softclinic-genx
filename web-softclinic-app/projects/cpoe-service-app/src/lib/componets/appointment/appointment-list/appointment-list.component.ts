import { DatePipe } from "@angular/common";
import {
  AfterViewInit,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { DomSanitizer } from "@angular/platform-browser";
import { Router } from "@angular/router";
import jwt_decode from "jwt-decode";
import { PatientInfo, PatientinfoSearchComponent } from "patient-service-app";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  FormValidationService,
  MatSelectComponent,
  PrintpreviewComponent,
  QrCodeViewerModel,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
  SharedService as PckSharedService,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { SearchModel } from "../../../models/appointment-list-model";
import { AppointmentdetailModel } from "../../../models/appointmentdetail-model";
import { AppointmentDetailService } from "../../../services/appointment-detail-service";
import { PatientorderService } from "../../../services/patientorder-service";
import { SharedService } from "../../../services/shared.service";
import { PatientOrderPrintComponent } from "../../patientorder/patient-order-print/patient-order-print.component";
import { AppointmentCalendarComponent } from "../appointment-calendar/appointment-calendar.component";
import { faFileExport } from "@fortawesome/free-solid-svg-icons";
import { RejectedResponse } from "pck-api";
import {
  QueueTokenService,
  QueueTokenModel,
  normalizeQueueTokenRow,
} from "queue-management-app";

@Component({
  selector: "psa-appointment-list",
  templateUrl: "./appointment-list.component.html",
  styleUrls: ["./appointment-list.component.scss"],
})
export class AppointmentListComponent
  implements OnInit, OnChanges, OnDestroy, AfterViewInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("appointmentCalendar", { static: false })
  appointmentCalendar: AppointmentCalendarComponent;
  @ViewChild("patientOrderPrint", { static: false })
  public patientOrderPrint: PatientOrderPrintComponent;
  @ViewChild("printviewdatacontent", { static: true })
  public printviewdatacontent: PrintpreviewComponent;
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  @ViewChild("clinclist") public clinclistComponent: MatSelectComponent;
  @ViewChild("departmentlist")
  public departmentlistComponent: MatSelectComponent;
  @ViewChild("Doctormodal", { static: true }) Doctormodal: TemplateRef<any>;
  @Input() tableListName: string = "Appointment-list";
  @ViewChild("patientInfoComponent", { static: true })
  public patientInfoComponent: PatientinfoSearchComponent;
  patientInfo: PatientInfo = new PatientInfo();

  @ViewChild('primaryDDL', { static: false }) primaryDDL: any;

  @Input() isDashboard: boolean = false;
  @Input() dashboardAppointmentChanges;
  @Input() isDoctorDashboard: boolean = false;
  @Input() DoctorDashboardAppointmentChanges;
  @Input() DoctorId: string;
  @Input() facilityId: string;
  @Output() appointmentcount = new EventEmitter<any>();

  @Input() ModuleName;
  isAppointment: boolean = false;

  //@Input() fromdate: string;

  item: SearchModel = new SearchModel();
  textString: string = "AppointmentList";
  hospitalData: CommonDropdownModel[] = [];
  serviceData: CommonDropdownModel[] = [];
  clinicData: any[] = [];
  departmentData: CommonDropdownModel[] = [];
  patientType: CommonDropdownModel[] = [];
  cityData: CommonDropdownModel[] = [];
  prefixdata: CommonDropdownModel[] = [];
  appointmentStatusData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[] = [];
  // primaryConsultantData: CommonDropdownModel[] = [];
  serviceTypeMaster: CommonDropdownModel[] = [];
  cliniDisplayData: CommonDropdownModel[];
  AppointmentStatus: CommonDropdownModel[] = [];

  datasource = new MatTableDataSource<AppointmentdetailModel>([]);
  onload = true;
  public filterUrl: string;
  selectedPatientId: string = "";
  selectedDoctorId: string = "";
  selectedFacilityId: string = "";
  selectedClinicId: string = "";
  selectedDepartmentId: string = "";
  selectedPatientTrackingId: string = "";
  selectedServiceId: string = "";
  selectedStatus: string = "";
  //fromdate: string = "";
  selectedFileNo: string = "";
  selectedGender: string = "";
  selectedCrNo: string = "";
  selectedIdentification: string = "";
  selectContact: string = "";
  fromdate: string = "";
  todate: string = "";
  patientList: any;
  isPagination: boolean = true;
  isVisibleColumn: boolean = true;
  checkSattlementsPermission: boolean = false;
  primaryConsultantData: any;
  edit: string = "";
  column: boolean = true;
  searchData: boolean = true;
  isSummury: boolean = false;
  docId: string;
  appointStatusId: string;
  colorConfiguration: any;
  contentdata: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  htmlHeaderData: any;
  htmltopdfstring: any;
  doctorData: any;
  footerstring: string;
  pageCss: string;
  printBy: any;
  currentdate: any;
  pdfFileName: any;
  mainreportviewerComponentPath: string;
  jsonvalue: any;
  modulename: string;
  usertenantid = this.commonmethod.getTokenValue("TenantId");
  text: string = "Appointment";
  qrcodeviewer: QrCodeViewerModel;
  crNumber: string;
  reEntered: string;
  reCertified: string;
  clearCard: string = "";
  employeeId: string;
  formGroup = new FormGroup({
    Hospital: new FormControl(),
    FacilityId: new FormControl(null),
    Department: new FormControl(null),
    Clinic: new FormControl(null),
    Service: new FormControl(),
    SelectionType: new FormControl(),
    Primary: new FormControl(null),
    fromdate: new FormControl(null),
    todate: new FormControl(null),
    AppointmentStatus: new FormControl(null),
  });
  billingStatusData: any;
  footerImage: any;
  patientTrackingData: CommonDropdownModel[] = [];
  referralsData: any;
  identificationData: any;
  appointmentList: any;
  private isProcessing: boolean = false;
  private pageSize: any = 0;
  faFileExport = faFileExport;
  serviceList: any;
  userPreferencesFacilityId: any;
  userPreferencesDepartmentId: any;
  userPreferencesClinicId: any;
  userPreferencesDoctorId: any;

  // Silent background refresh (dashboard only). Polls the same list API, diffs rows by id,
  // and patches the MatTableDataSource in place so unchanged rows keep their DOM nodes
  // via the table's existing trackById — scroll position and row identity are preserved.
  private static readonly AUTO_REFRESH_INTERVAL_MS = 60000;
  private autoRefreshHandle: any = null;
  private isSilentRefreshing: boolean = false;
  private queueTokens: QueueTokenModel[] = [];

  constructor(
    private appointmentDetailService: AppointmentDetailService,
    private sharedservice: SharedService,
    private datepipe: DatePipe,
    public commonmethod: CommonMethod,
    private csvexportservice: CsvExportService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private router: Router,
    public sanitizer: DomSanitizer,
    public PatientorderService: PatientorderService,
    private pckSharedService: PckSharedService,
    private queueTokenService: QueueTokenService,
  ) {
    this.csvexportservice.autoRefresh.subscribe(() => {
      // this.tableComponent.refresh();
    });
    this.isAppointment = true;
  }

  ngAfterViewInit() {
    if (this.facilityId) {
      this.selectedFacilityId = this.facilityId;
    }
  }

  async ngOnInit() {
    //  this.getDocor().then(() => {

    // if (!this.isDashboard) {
    //   var employeeId = this.commonmethod.getTokenValue("employeeId");
    //   if (employeeId && employeeId != "00000000-0000-0000-0000-000000000000") {
    //     this.selectedDoctorId = employeeId;
    //   } else {
    //     this.selectedDoctorId = "";
    //   }
    // } else {
    //   this.selectedDoctorId = "";
    // }

    // }
    //  });

    this.fromdate = new Date().toDateString();
    this.todate = new Date().toDateString();
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.item.userId = this.commonmethod.getTokenValue("UserId");
    this.employeeId = this.commonmethod.getTokenValue("employeeId");

    // Restore filter selections from the in-memory cache so in-session navigation
    // (e.g. to Add Appointment and back) preserves the user's choices. Cache clears on refresh.
    // Skipped for the doctor dashboard since that mode is driven by a parent-supplied DoctorId.
    const cachedFilters = !this.isDoctorDashboard ? this.sharedservice.appointmentListFilterCache : null;

    if (this.item.userId) {
      // this.pckSharedService.preferenceSubject.subscribe((response: any) => {
      //   if(response.facilityId) {
      //     this.item.facilityId = response.facilityId;
      //     this.item.departmentId = response.departmentId;
      //     this.item.clinicId = response.clinicId;
      //     this.item.doctorId = response.doctorId;
      //   } else {

      await this.commonmethod
        .getFacilityUserRole(this.item.userId)
        .then((response) => {
          this.hospitalComponent.setDataSource(response);
        });

      await this.sharedservice
        .getuserpreferences(this.item.userId)
        .then(async (response) => {
          if (response) {
            // Cached selections (if any) take precedence over stored preferences so filter
            // state survives in-session navigation. userPreferences* is the cascade source
            // of truth used by getDepartment/getClinic/selectChangeclinicId.
            this.userPreferencesFacilityId = cachedFilters?.facilityId ?? response.facilityId;
            this.userPreferencesDepartmentId = cachedFilters?.departmentId ?? response.departmentId;
            this.userPreferencesClinicId = cachedFilters?.clinicId ?? response.clinicId;
            this.userPreferencesDoctorId = cachedFilters?.doctorId ?? response.doctorId;
            this.item.facilityId = this.userPreferencesFacilityId;
            this.selectedFacilityId = this.item.facilityId;
            this.formGroup.controls["FacilityId"].setValue(this.item.facilityId, {
              emitEvent: false,
            });
            if (this.item.facilityId) {
              await this.getDepartment(this.item.facilityId);
            }
            // Priority: in-session cache → saved user preferences → "ALL".
            // Saved preference must win on fresh load so doctors saved in User
            // Preferences are honored (#5418 reopen).
            this.item.doctorId = cachedFilters?.doctorId ?? response.doctorId ?? "ALL";
            this.selectedDepartmentId = this.item.departmentId;
            this.selectedClinicId = this.item.clinicId;
            this.selectedDoctorId = this.item.doctorId || "ALL";
            // if (this.item.departmentId) {
            //   this.getClinic(this.item.departmentId);
            //   console.log("displayClinic2");
            // }
            // if (response.doctorId) {
            //   this.item.doctorId = response.doctorId;
            // }
          }
        });

      this.item.fromdate = new Date();
      this.item.todate = new Date();

      // this.sharedservice.getSystemSetting(this.item.userId).then((response) => {
      //   if(response) {
      //     this.item = response;
      //     if(this.employeeId != "00000000-0000-0000-0000-000000000000" && this.employeeId) {
      //       this.selecprimaryConsultant(this.employeeId);
      //     }
      //     if(this.item.facilityId) {
      //       this.getDepartment(this.item.facilityId);
      //     }
      //     if(this.item.departmentId) {
      //       this.getClinic(this.item.departmentId);
      //     }
      //     this.item.fromdate = new Date();
      //     this.item.todate = new Date();
      //   }

      // });
    }

    if (this.isDashboard) this.isVisibleColumn = false;
    else {
      this.isVisibleColumn = true;
    }
    if (this.isDoctorDashboard) this.column = false;
    else this.column = true;

    fetch("/assets/images/pdfcss/pdfGeneration.scss")
      .then((response) => response.text())
      .then((data) => {
        var css = data.split(/\r\n/);
        this.pageCss = css.join("");
      });

    if (!this.isDoctorDashboard) {
      this.sharedservice
        .getClinicList("locationTypeId eq 'CLINIC' ", "")
        .then((response: any) => {
          this.cliniDisplayData = response.value;
        });

      this.sharedservice.geConsultingDoctorList().then((response: any) => {
        this.primaryConsultantData = response.sort((a, b) =>
          a.displayName.localeCompare(b.displayName)
        );

        // Add "All" option at the beginning
        var alldata = { id: "ALL", name: "All", displayName: "All" };
        this.primaryConsultantData.unshift(alldata);

        if (this.primaryConsultantData && this.primaryConsultantData.length > 0)
          this.employeeId = this.commonmethod.getTokenValue("employeeId");
        if (cachedFilters?.doctorId) {
          // Honor the previously-selected doctor when returning to the dashboard
          // within the same session, instead of snapping back to the logged-in doctor.
          this.item.doctorId = cachedFilters.doctorId;
          this.selectedDoctorId = cachedFilters.selectedDoctorId || cachedFilters.doctorId;
        } else if (this.userPreferencesDoctorId) {
          // Saved user preference is honored on fresh load (#5418 reopen).
          this.item.doctorId = this.userPreferencesDoctorId;
          this.selectedDoctorId = this.userPreferencesDoctorId;
        } else {
          this.item.doctorId = "ALL";
          this.selectedDoctorId = "ALL";
        }
        if (this.appointmentCalendar) {
          this.appointmentCalendar.OnSelectionChangeData();
        }
      });
    }

    this.appointmentDetailService
      .fetch_Enum("AppointmentStatus")
      .then((response) => {
        this.AppointmentStatus = response;
        // if(!this.item.id && this.AppointmentStatus && this.AppointmentStatus.length > 0) {
        //   this.AppointmentStatus = response.filter(f => f.id === "BOOKED" || f.id === "CONFIRMED");
        // }
      });
    this.appointmentDetailService
      .fetchOdataPatientTracking("", "")
      .then((response) => {
        this.patientTrackingData = response;
      });

    this.item.fromdate = new Date();
    this.item.todate = new Date();

    if (cachedFilters) {
      if (cachedFilters.fromdate) this.item.fromdate = cachedFilters.fromdate;
      if (cachedFilters.todate) this.item.todate = cachedFilters.todate;
      if (cachedFilters.appointmentStatus !== undefined) {
        this.item.appointmentStatus = cachedFilters.appointmentStatus;
        this.formGroup.controls["AppointmentStatus"].setValue(
          cachedFilters.appointmentStatus,
          { emitEvent: false }
        );
      }
    }

    this.prepareDataSource();
    this.startAutoRefresh();
  }

  ngOnDestroy() {
    this.stopAutoRefresh();
    if (!this.isDoctorDashboard) {
      this.sharedservice.appointmentListFilterCache = {
        facilityId: this.item.facilityId,
        departmentId: this.item.departmentId,
        clinicId: this.item.clinicId,
        doctorId: this.item.doctorId,
        selectedDoctorId: this.selectedDoctorId,
        appointmentStatus: this.item.appointmentStatus,
        fromdate: this.item.fromdate,
        todate: this.item.todate,
      };
    }
  }

  private startAutoRefresh() {
    if (!this.isDashboard || this.autoRefreshHandle) return;
    this.autoRefreshHandle = setInterval(
      () => this.trySilentRefresh(),
      AppointmentListComponent.AUTO_REFRESH_INTERVAL_MS
    );
  }

  private stopAutoRefresh() {
    if (this.autoRefreshHandle) {
      clearInterval(this.autoRefreshHandle);
      this.autoRefreshHandle = null;
    }
  }

  private trySilentRefresh() {
    // Gate on signals that make a background refresh unsafe or pointless.
    if (this.isSilentRefreshing || this.isProcessing) return;
    if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
    // Skip while any modal/dialog is on screen — avoids disturbing in-flight user work.
    if (typeof document !== "undefined") {
      if (document.querySelector(".swal2-container")) return;
      if (document.querySelector(".mat-dialog-container, .mat-mdc-dialog-container")) return;
    }
    if (!this.tableComponent || !this.tableComponent.dataSource) return;
    this.silentRefresh();
  }

  private silentRefresh() {
    const tableFilter: Filter = (this.tableComponent as any).filter;
    if (!tableFilter) return;
    this.isSilentRefreshing = true;
    this.ProcessDataMapping(tableFilter, true)
      .then((response: any) => {
        if (!response || !response.body || !this.tableComponent?.dataSource) return;
        const current = this.tableComponent.dataSource.data || [];
        this.mergeAppointmentRows(current, response.body);
        // Reassign to a fresh array reference so MatTableDataSource re-emits.
        // Row references are preserved for unchanged rows, so trackById keeps their DOM.
        this.tableComponent.dataSource.data = current.slice();
      })
      .catch((err) => {
        // Don't surface to the user (foreground interactions will), but leave a breadcrumb
        // so a failing backend during auto-refresh is visible in the console/telemetry.
        console.warn("[appointment-list] silent refresh failed", err);
      })
      .then(() => {
        this.isSilentRefreshing = false;
      });
  }

  // Centralized key accessor — one place to change if the row key ever needs to become
  // composite (e.g. tenantId + id). Confirmed primary key: AppointmentdetailModel.id.
  private getRowKey(row: any): string | null {
    return row && row.id ? row.id : null;
  }

  // Prefer a cheap timestamp compare when the backend provides one; fall back to a full
  // JSON compare. Avoids JSON.stringify's order-sensitivity and cost on every tick.
  private hasRowChanged(oldRow: any, newRow: any): boolean {
    if (oldRow === newRow) return false;
    if (oldRow && newRow && oldRow.lastModifiedAt && newRow.lastModifiedAt) {
      return oldRow.lastModifiedAt !== newRow.lastModifiedAt;
    }
    return JSON.stringify(oldRow) !== JSON.stringify(newRow);
  }

  private mergeAppointmentRows(existingList: any[], incomingList: any[]): void {
    if (!Array.isArray(existingList) || !Array.isArray(incomingList)) return;
    const existingByKey = new Map<string, any>();
    for (const row of existingList) {
      const key = this.getRowKey(row);
      if (key) existingByKey.set(key, row);
    }
    const seenKeys = new Set<string>();
    for (const incoming of incomingList) {
      const key = this.getRowKey(incoming);
      if (!key) continue;
      seenKeys.add(key);
      const existing = existingByKey.get(key);
      if (!existing) {
        existingList.push(incoming);
      } else if (this.hasRowChanged(existing, incoming)) {
        Object.assign(existing, incoming);
      }
    }
    for (let i = existingList.length - 1; i >= 0; i--) {
      const key = this.getRowKey(existingList[i]);
      if (key && !seenKeys.has(key)) {
        existingList.splice(i, 1);
      }
    }
  }

  // ngAfterViewInit() {
  //   this.item.userId = this.commonmethod.getTokenValue("UserId");
  //   if (this.item.userId) {
  //     this.commonmethod
  //       .getFacilityUserRole(this.item.userId)
  //       .then((response) => {
  //         this.hospitalComponent.setDataSource(response);
  //       });
  //     this.pckSharedService.DeptListSubject.subscribe((value) => {
  //       this.departmentlistComponent.setDataSource(value);
  //     });
  //     this.pckSharedService.ClinicListSubject.subscribe((value) => {
  //       this.clinclistComponent.setDataSource(value);
  //       // if (this.item.clinicId) {
  //       //   this.selectChangeclinicId(this.item.clinicId);
  //       // }
  //     });
  //     if (this.item.facilityId) {
  //       this.getDepartment(this.item.facilityId);
  //     }
  //     if (this.item.departmentId) {
  //       this.getClinic(this.item.departmentId);
  //       console.log("displayClinic2");
  //     }
  //   }
  // }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.dashboardAppointmentChanges) {
      this.isProcessing = false;
      var filter = new Filter();
      filter.page = 1;
      if (this.tableComponent.totalCount != 0)
        filter.perPage = this.tableComponent.totalCount;
      this.tableComponent.bind(
        (filter) =>
          new Promise((resolve, reject) => {
            this.ProcessDataMapping(filter).then((response: any) => {
              resolve(response);
            });
          })
      );
      this.tableComponent.refresh();
    }
    if (changes.DoctorDashboardAppointmentChanges) {
      this.isProcessing = false;
      var filter = new Filter();
      filter.page = 1;
      if (this.tableComponent.totalCount != 0)
        filter.perPage = this.tableComponent.totalCount;
      this.tableComponent.bind(
        (filter) =>
          new Promise((resolve, reject) => {
            this.ProcessDataMapping(filter).then((response: any) => {
              resolve(response);
            });
          })
      );
      this.tableComponent.refresh();
    }
  }

  private prepareDataSource() {
    SwalLoaderUtility.showLoader();

    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            SwalLoaderUtility.hideLoader();
            resolve(response);
          });
        })
    );
    this.tableComponent.refresh();
  }

  ExportCSV(event: any) {
    this.isProcessing = false;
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

  public ProcessDataMapping(filter: Filter, silent: boolean = false): Promise<void> {
    this.sharedservice.getReferralss("", "name,displayName,id,referredBy,location").then((response) => {
      this.referralsData = response.value;
    });


    this.pageSize = filter.perPage;
    if (!silent) SwalLoaderUtility.showLoader();
    return new Promise((resolve, reject) => {
      const selectedId = "";
      const patientId = this.selectContact
        ? this.selectContact
        : this.selectedIdentification
          ? this.selectedIdentification
          : this.selectedPatientId
            ? this.selectedPatientId
            : this.selectedCrNo
              ? this.selectedCrNo
              : this.selectedFileNo
                ? this.selectedFileNo
                : "";
      // this.fromdate = "";
      // this.todate = "";
      this.isPagination = true;
      filter.orderBy = "appointmentDate,startTime";
      if (this.onload == true) {
        filter.direction = "desc";
        this.onload = false;
      }
      if (this.isDashboard) {
        this.fromdate = new Date().toDateString();
        this.todate = new Date().toDateString();
      }

      // if(this.isDoctorDashboard) {
      if (this.isDoctorDashboard && this.searchData) {
        this.fromdate = new Date().toDateString();
        this.todate = new Date().toDateString();
        this.selectedDoctorId = this.DoctorId;
      }

      // if (this.item.facilityId) {
      //   this.getDepartment(this.item.facilityId);
      // }
      // if (this.item.departmentId) {
      //   this.getClinic(this.item.departmentId);
      // }

      this.appointmentDetailService
        .getAppointmentDetailList(
          filter,
          selectedId,
          patientId,
          this.selectedFacilityId,
          this.selectedClinicId == 'ALL' ? '' : this.selectedClinicId,
          this.selectedDoctorId == 'ALL' ? '' : this.selectedDoctorId,
          this.selectedServiceId,
          this.selectedDepartmentId == 'ALL' ? '' : this.selectedDepartmentId,
          this.selectedPatientTrackingId,
          this.selectedStatus,
          this.fromdate,
          this.todate
        )
        .then(
          (response: any) => {
            var list: AppointmentdetailModel[];
            list = response.body ?? [];
            if (this.isDashboard) {
              var count = response.headers.get("TotalCount");
              if (count > 10) this.isPagination = true;
              else this.isPagination = false;
            }

            if (list.length == 0) {
              if (!silent) SwalLoaderUtility.hideLoader();
              this.isProcessing = false;
              resolve(response);
              return;
            }
            var appointmentId = response.body.map((x) => x.id);
            var appointmentPatientList = list.filter(
              (item, i, arr) =>
                arr.findIndex((t) => t.patientId === item.patientId) === i
            );

            this.appointmentDetailService
              .getStatusColors(
                "facilityId eq " + this.selectedFacilityId,
                "confirmedCode,showCode,cancelledCode,bookedCode,noShowCode,startedCode,markCancellationCode,completedCode,visitClosedCode,requestedCode,isAppointmentBasedOnInsurance,insuranceDetails"
              )
              .then((colorResponse) => {
                this.colorConfiguration = colorResponse.value;
              });

            var patientids = appointmentPatientList.map((k) => k.patientId);
            this.BindPatientMasterData(patientids, appointmentId).then(() => {
              // Load queue tokens for doctor to show token numbers in grid
              const doctorId = this.selectedDoctorId && this.selectedDoctorId !== 'ALL' ? this.selectedDoctorId : this.employeeId;
              const tokenPromise = (doctorId && doctorId !== '00000000-0000-0000-0000-000000000000')
                ? this.queueTokenService.getDoctorQueue(doctorId, 1, 200)
                  .then(r => { this.queueTokens = ((r && r.items) ? r.items : []).map(t => normalizeQueueTokenRow(t)); })
                  .catch(() => { this.queueTokens = []; })
                : Promise.resolve();
              tokenPromise.then(() => {
                response.body.forEach((element: AppointmentdetailModel) => {
                  const patientName = this.patientList.find(
                    (x) => x.patregi.id === element.patientId
                  );
                  if (patientName) {
                    // const gandar = this.ganderdata.find(
                    //   (y) => y.id === patientName.gender
                    // );
                    // if(gandar) {
                    if (patientName.patregi.gender == "MALE") {
                      element.gender = "Male";
                    } else if (patientName.patregi.gender == "FEMALE") {
                      element.gender = "Female";
                    } else {
                      element.gender = "Transgender";
                    }
                    const ageArray = this.commonmethod.CalculateAge(
                      patientName.patregi.dob
                    );
                    if (ageArray[0] > 0) {
                      element.age = ageArray[0] + " Yrs";
                    } else if (ageArray[1] > 0) {
                      element.age = ageArray[1] + " Months";
                    } else {
                      element.age = ageArray[2] + " Days";
                    }
                    // }

                    if (this.appointmentList && element.patientId) {

                      // 1. Filter all appointments of this patient
                      let patientAppointments = this.appointmentList
                        .filter(x => x.patientId === element.patientId);

                      // 2. Sort by created time (ascending → oldest first)
                      patientAppointments = patientAppointments.sort((a, b) =>
                        new Date(a.ceatedAt).getTime() - new Date(b.ceatedAt).getTime()
                      );

                      // 3. Identify the first-ever appointment
                      const firstAppointment = patientAppointments[0];

                      // 4. Set VisitType
                      if (element.id === firstAppointment.id) {
                        element.visitType2 = "NEW";   // First-ever appointment
                      }
                      else {
                        element.visitType2 = "OLD";   // All other appointments
                      }
                    }


                    element.name = patientName.displayName;

                    element.crNumber = patientName.code;

                    if (patientName.patientContactDetail != null) {
                      const city = this.cityData.find(
                        (x) => x.id === patientName.patientContactDetail.cityId
                      );
                      if (city) {
                        element.cityName = city.displayName;
                      }
                      if (patientName.patientContactDetail.mobileNo) {
                        element.mobileNo =
                          patientName.patientContactDetail.mobileNo;
                      }
                    }

                    if (element.referralDetailsModel?.referredByName && this.referralsData) {
                      const referralData = this.referralsData?.find((x) => x.id === element.referralDetailsModel?.referredByName)
                      if (referralData) {
                        element.referedBy = referralData.location
                          ? (referralData.displayName || referralData.name) + " -  (" + referralData.location + ")"
                          : (referralData.displayName || referralData.name);
                      }
                    }
                    else {
                      element.referedBy = "";
                    }

                    if (
                      element?.patienteligibilitydetailModel?.eligibilityName
                    ) {
                      let insuranceName = element?.patienteligibilitydetailModel?.eligibilityName;
                      if (insuranceName) {
                        element.organisationName = insuranceName;
                      }
                    } else {
                      element.organisationName = "";
                    }

                    if (
                      patientName.patientFertilityInformationDetail &&
                      patientName.patientFertilityInformationDetail != null
                    ) {
                      element.fileNo =
                        patientName.patientFertilityInformationDetail.fileNo;
                    }

                    if (
                      patientName.patientPersonalIdentificationDetails.length > 0
                    ) {
                      const identificationNameFound =
                        this.identificationData.find(
                          (x) =>
                            x.id ===
                            patientName.patientPersonalIdentificationDetails[0]
                              .identificationTypeId
                        );
                      if (identificationNameFound) {
                        element.patientIdentificationName =
                          identificationNameFound.displayName;
                      }
                      if (
                        patientName.patientPersonalIdentificationDetails[0]
                          .identificationNo
                      ) {
                        element.patientIdentificationNo =
                          patientName.patientPersonalIdentificationDetails[0].identificationNo;
                      }
                      element.patientIdentification =
                        element.patientIdentificationName +
                        "-" +
                        element.patientIdentificationNo;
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
                    if (
                      this.billingStatusData &&
                      this.billingStatusData.length > 0
                    ) {
                      const appointmentId = this.billingStatusData.find(
                        (x) => x.appointmentId == element.id
                      );
                      if (appointmentId) {
                        element.billingStatus = "Invoiced";
                      } else {
                        element.billingStatus = "Pending for Invoice";
                      }
                    } else {
                      element.billingStatus = "Pending for Invoice";
                    }
                  }

                  const patientTracking = this.patientTrackingData.find(
                    (x) => x.id == element.patientTrackingId
                  );
                  if (patientTracking) {
                    element.patientTrackingName = patientTracking.name;
                    element.patientTrackingDisplay = this.formatPatientTrackingDisplay(element, patientTracking.name);
                  } else {
                    element.patientTrackingDisplay = "";
                    //element.patientTrackingDisplay = this.formatPatientTrackingDisplay(element, patientTracking.name);
                  }

                  const Doctor = this.primaryConsultantData.find(
                    (x) => x.id === element.doctorId
                  );
                  if (Doctor) {
                    if (Doctor.displayName) {
                      this.docId = element.doctorId;
                      element.doctorId = Doctor.displayName;
                    } else {
                      this.docId = element.doctorId;
                      element.doctorId = Doctor.name;
                    }
                  } else {
                    element.doctorId = "";
                  }

                  //element.appointmentStatusDisplay = element.appointmentStatus
                  const appointmentStatus = this.appointmentStatusData.find(
                    (x) => x.id == element.appointmentStatus
                  );
                  if (appointmentStatus) {
                    this.appointStatusId = element.appointmentStatus;
                    element.appointmentStatusDisplay =
                      appointmentStatus.displayName;
                  } else {
                    this.appointStatusId = element.appointmentStatus;
                    element.appointmentStatusDisplay = "";
                  }
                  // element.rowColor = element.appointmentStatus
                  //   .toLowerCase()
                  //   .replace(/\s/g, "");
                  if (this.colorConfiguration?.length) {
                    this.colorConfiguration.forEach((ele) => {
                      if (ele.isAppointmentBasedOnInsurance) {
                        try {
                          if (element?.patienteligibilitydetailModel?.organisationId &&
                            element?.patienteligibilitydetailModel?.organisationId != '00000000-0000-0000-0000-000000000000') {
                            let organizationId = element?.patienteligibilitydetailModel?.organisationId;
                            const insuranceDetails = JSON.parse(ele.insuranceDetails || '[]');
                            const matchedInsurance = insuranceDetails.find(ins =>
                              ins?.InsuranceId === organizationId && ins?.IsChecked === true
                            );
                            if (matchedInsurance?.ColorCode) {
                              element.colorCode = matchedInsurance.ColorCode;
                            }
                          }
                        } catch (error) {
                          console.warn('Insurance color configuration error:', error);
                        }
                      }
                      else {
                        if (element.appointmentStatus === "BOOKED") {
                          element.colorCode = ele.bookedCode;
                        }
                        if (element.appointmentStatus === "CONFIRMED") {
                          element.colorCode = ele.confirmedCode;
                        }
                        if (element.appointmentStatus === "SHOW") {
                          element.colorCode = ele.showCode;
                        }
                        if (element.appointmentStatus === "NO_SHOW") {
                          element.colorCode = ele.noShowCode;
                        }
                        if (element.appointmentStatus === "CANCELLED") {
                          element.colorCode = ele.cancelledCode;
                        }
                        if (element.appointmentStatus === "MARKEDFORCANCELLATION") {
                          element.colorCode = ele.markCancellationCode;
                        }
                        if (element.appointmentStatus === "CONSULTATIONCOMPLETED") {
                          element.colorCode = ele.completedCode;
                        }
                        if (element.appointmentStatus === "VISITCLOSED") {
                          element.colorCode = ele.visitClosedCode;
                        }
                        if (
                          element.appointmentStatus === "CONSULTATIONINPROGRESS"
                        ) {
                          element.colorCode = ele.startedCode;
                        }
                        if (element.appointmentStatus === "REQUESTED") {
                          element.colorCode = ele.requestedCode;
                        }
                      }
                    });
                  }

                  const Facility = this.hospitalData.find(
                    (x) => x.id === element.facilityId
                  );
                  if (Facility) {
                    element.originalFacilityId = element.facilityId;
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

                  // const service = this.serviceData.find(
                  //   (x) => x.id === element.serviceId
                  // );
                  // if(service) {
                  //   element.serviceId = service.name;
                  // }
                  const service = this.serviceList.find(
                    (x) => x.serviceId == element.serviceId
                  );
                  if (service) {
                    element.serviceId = service.serviceId;
                    element.serviceName =
                      service.displayName != null
                        ? service.displayName
                        : service.name;
                  }

                  if (element.appointmentDate && !this.isDashboard) {
                    element.appointmentDate =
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

                  const appointmentStatusDisplay =
                    this.appointmentStatusData.find(
                      (x) => x.id == element.appointmentStatus
                    );
                  if (appointmentStatusDisplay)
                    element.appointmentStatusDisplay =
                      appointmentStatusDisplay.displayName;

                  if (this.isDashboard)
                    element.startTime = this.datepipe.transform(
                      new Date("01/01/0001 " + element.startTime),
                      this.commonmethod.timeFormat
                    );

                  // Set token number from queue — match by appointmentId for accuracy
                  const queueToken = this.queueTokens.find(t => t.appointmentId === element.id);
                  element.tokenNumber = queueToken ? queueToken.tokenNumber : '';
                  element.queueTokenId = queueToken ? (queueToken.id || queueToken.tokenId || '') : '';
                  element.queueTokenStatus = queueToken ? queueToken.tokenStatus : '';
                });
                this.appointmentcount.emit(response.body.length);
                SwalLoaderUtility.hideLoader();
                this.isProcessing = false;
                resolve(response);
              }); // end tokenPromise.then
            });
          },
          (rejected: RejectedResponse) => {
            if (rejected && !silent) {
              SwalLoaderUtility.hideLoader();
            }
            this.isProcessing = false;
            reject(rejected);
          }
        );
    });
  }

  private BindPatientMasterData(
    patientIds: string[],
    appointmentId: string[]
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getPatientListDist(patientIds),
        this.sharedservice.geConsultingDoctorList(),
        // this.sharedservice.getFacilityList("", ""),
        // this.sharedservice.getDepartmentList("", ""),
        // this.sharedservice.getClinicList("", ""),
        this.commonmethod.getFacility(),
        this.commonmethod.getDepartment(),
        this.commonmethod.getClinic(),
        // this.sharedservice.getServicesList("type eq 'service'", ""),
        this.sharedservice.fetctOdataServicesTenantMaster(
          "",
          "id,name,displayName,serviceId"
        ),
        this.sharedservice.fetchOdataPatientType("", ""),
        this.sharedservice.getStatetViseCityList("", ""),
        this.sharedservice.fetch_Enum_From_CPOEService("AppointmentStatus"),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
        // this.sharedservice.getInvoiceMastersOdata(
        //   "appointmentId in (" + appointmentId + ")",
        //   "id,name,displayName,appointmentId"
        // ),
        this.sharedservice.getInvoiceDetailsByAppointmentIds(appointmentId),
        this.appointmentDetailService.fetchOdataPatientTracking("", ""),
        this.sharedservice.getIdentificationType("", ""),
        this.appointmentDetailService.getAppointmentDetailsByTenantId()
      ]).then(function (response: any) {
        current.patientList = response[0];
        current.primaryConsultantData = response[1];
        // Add "All" option at the beginning
        var alldata = { id: "", name: "All", displayName: "All" };
        current.primaryConsultantData.unshift(alldata);
        current.hospitalData = response[2].value;
        current.departmentData = response[3].value;
        current.clinicData = response[4].value;
        current.serviceData = response[5].value;
        current.serviceList = response[5].value;
        current.patientType = response[6].value;
        current.cityData = response[7].value;
        current.appointmentStatusData = response[8];
        current.ganderdata = response[9];
        current.billingStatusData = response[10];
        current.patientTrackingData = response[11].value;
        current.identificationData = response[12].value;
        current.appointmentList = response[13];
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
    if (event.columnName === "serviceName") {
      if (selectedColumn) this.selectedServiceId = selectedColumn.id;
      else this.selectedServiceId = "";
    }
    if (event.columnName === "clinicId") {
      if (selectedColumn) this.selectedClinicId = selectedColumn.id;
      else this.selectedClinicId = "";
    }
    if (event.columnName === "mobileNo") {
      if (selectedColumn) this.selectContact = selectedColumn.id;
      else this.selectContact = "";
    }
    if (event.columnName === "appointmentStatusDisplay") {
      if (selectedColumn) this.selectedStatus = selectedColumn.id;
      else this.selectedStatus = "";
    }

    if (event.columnName === "ganderdata") {
      if (selectedColumn) this.selectedGender = selectedColumn.id;
      else this.selectedGender = "";
    }

    if (event.columnName === "crNumber") {
      if (selectedColumn) this.selectedCrNo = selectedColumn.id;
      else this.selectedCrNo = "";
    }

    if (event.columnName === "patientIdentification") {
      if (selectedColumn) this.selectedIdentification = selectedColumn.id;
      else this.selectedIdentification = "";
    }

    if (event.columnName === "patientTrackingName") {
      if (selectedColumn) this.selectedPatientTrackingId = selectedColumn.id;
      else this.selectedPatientTrackingId = "";
    }

    if (event.columnName === "fileNo") {
      if (selectedColumn) this.selectedFileNo = selectedColumn.id;
      else this.selectedFileNo = "";
    }

    this.isProcessing = false;
    this.tableComponent.refresh();
  }

  public appointmentActionColumns: TableActionColumn[] = [
    {
      icon: "person_add",
      title: "Common.Registerpatient",
      click: (row: any) => {
        this.registerPatient(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return !this.isPatientRegistered(row);
      },
    },
    {
      icon: "edit",
      title: "calendarview.EDITAPPOINTMENT",
      //title: this.edit = this.translationService.translate("calendarview.EDITAPPOINTMENT"),
      click: (row: any) => {
        this.appointmentCalendar.OnEditAppointment(row.id, row.billingStatus);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return this.isPatientRegistered(row);
      },
    },
    {
      icon: "calendar_month",
      title: (this.edit = "calendarview.RESCHEDULE"),
      //title: this.edit = this.translationService.translate("calendarview.RESCHEDULE"),
      click: (row: any) => {
        this.appointmentCalendar.OnRescheduleAppointment(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return this.isPatientRegistered(row);
      },
    },
    {
      icon: "free_cancellation",
      title: "calendarview.CANCELAPPOINTMENT",
      //title: this.edit = this.translationService.translate("calendarview.CANCELAPPOINTMENT"),
      click: (row: any) => {
        if (this.appointmentCalendar)
          this.appointmentCalendar.OnCancelAppointment(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return this.isPatientRegistered(row);
      },
    },
    {
      icon: "medication",
      title: "calendarview.STARTCONSULTANTAION",
      click: (row: any) => {
        this.checkPermission();
        if (this.checkSattlementsPermission == true) {
          this.commonmethod
            .externalToInternal(row.patientId)
            .then((patientResponce) => {
              this.commonmethod
                .createVisitEntry(row.id)
                .then((visitEntryResponce) => {
                  this.appointmentCalendar.getAppointment(
                    row.id,
                    "soapnotes",
                    false
                  );
                });
            });
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.BillNotAllowed")
          );
        }

        return;
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.appointmentStatus == "NO_SHOW" ||
          row.appointmentStatus == "CANCELLED" ||
          row.appointmentStatus == "MARKEDFORCANCELLATION" ||
          !this.isPatientRegistered(row)
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "payment",
      title: (this.edit = "calendarview.BILLING"),
      //title: this.edit = this.translationService.translate("calendarview.BILLING"),
      click: (row: any) => {
        this.commonmethod
          .externalToInternal(row.patientId)
          .then((patientResponce) => {
            this.commonmethod
              .createVisitEntry(row.id)
              .then((visitEntryResponce) => {
                this.appointmentCalendar.onBilling(row.id);
              });
          });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.appointmentStatus == "NO_SHOW" ||
          row.appointmentStatus == "CANCELLED" ||
          row.appointmentStatus == "MARKEDFORCANCELLATION" ||
          row.billingStatus == "Invoiced" ||
          !this.isPatientRegistered(row)
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "file_copy",
      title: "Common.filemanager",
      //title: this.edit = this.translationService.translate("calendarview.EDITAPPOINTMENT"),
      click: (row: any) => {
        this.appointmentCalendar.OnselectileManager(row.patientId, row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return this.isPatientRegistered(row);
      },
    },
    {
      icon: "print",
      title: "Common.PrintCaseSheet",
      click: (row: any) => {
        this.printCaseSheetDownload(row.id, row.name);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return this.isPatientRegistered(row);
      },
    },

  ];

  checkPermission() {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "AP" || x.Name == "CPOE"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
  }

  printCaseSheetDownload(appointmentId: string, name: string) {
    this.appointmentDetailService
      .getPrintCaseSheet(appointmentId)
      .then((patientResponce) => {
        const source = "data:image/.pdf;base64," + patientResponce.base64String;
        const link = document.createElement("a");
        link.href = source;
        link.download = name + ".pdf";
        link.click();
      });
  }

  async callOrRecallQueue(row: any): Promise<void> {
    const doctorId = (this.selectedDoctorId && this.selectedDoctorId !== 'ALL'
      ? this.selectedDoctorId : this.employeeId) || '';
    const rowToken = row ? this.queueTokens.find(t => t.appointmentId === row.id) : undefined;
    const rowStatus = (rowToken?.tokenStatus || '').toLowerCase();
    const rowTokenId = (rowToken?.id || rowToken?.tokenId || '') as string;
    const currentlyServing = this.queueTokens.find(t => {
      const s = (t.tokenStatus || '').toLowerCase();
      return s === 'called' || s === 'inservice';
    });
    try {
      if (rowToken && (rowStatus === 'called' || rowStatus === 'inservice')) {
        await this.queueTokenService.recallToken({ tokenId: rowTokenId });
        this.formValidationService.showSuccessToast('Patient recalled');
      } else if (rowToken && rowStatus === 'waiting') {
        if (currentlyServing) {
          const cid = (currentlyServing.id || currentlyServing.tokenId || '') as string;
          if (cid && cid !== rowTokenId) {
            try { await this.queueTokenService.completeToken({ tokenId: cid }); } catch { /* ignore */ }
          }
        }
        await this.queueTokenService.callSpecific({ tokenId: rowTokenId });
        this.formValidationService.showSuccessToast('Patient called');
      } else if (currentlyServing) {
        const tokenId = (currentlyServing.id || currentlyServing.tokenId || '') as string;
        await this.queueTokenService.recallToken({ tokenId });
        this.formValidationService.showSuccessToast('Patient recalled');
      } else {
        if (!doctorId || doctorId === '00000000-0000-0000-0000-000000000000') {
          this.formValidationService.showFailerToast('No doctor selected');
          return;
        }
        await this.queueTokenService.callNext({ doctorId });
        this.formValidationService.showSuccessToast('Next patient called');
      }
      // Refresh tokens so the next click reflects updated status
      if (doctorId && doctorId !== '00000000-0000-0000-0000-000000000000') {
        const r = await this.queueTokenService.getDoctorQueue(doctorId, 1, 200);
        this.queueTokens = ((r && r.items) ? r.items : []).map(t => normalizeQueueTokenRow(t));
        // Sync status back to each row in the current table
        (this.tableComponent?.dataSource?.data || []).forEach((r: any) => {
          const qt = this.queueTokens.find(t => t.appointmentId === r.id);
          r.queueTokenStatus = qt ? qt.tokenStatus : '';
          r.queueTokenId = qt ? (qt.id || qt.tokenId || '') : '';
        });
      }
    } catch {
      this.formValidationService.showFailerToast('Queue action failed');
    }
  }

  public doctorDashboardActionColumns: TableActionColumn[] = [
    {
      icon: "person_add",
      title: "Common.Registerpatient",
      click: (row: any) => {
        this.registerPatient(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return !this.isPatientRegistered(row);
      },
    },
    {
      icon: "medication",
      title: "calendarview.STARTCONSULTANTAION",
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
          this.commonmethod
            .externalToInternal(row.patientId)
            .then((patientResponce) => {
              this.commonmethod
                .createVisitEntry(row.id)
                .then((visitEntryResponce) => {
                  if (this.ModuleName == "NursingDashboard") {
                    this.appointmentCalendar.getAppointment(
                      row.id,
                      "Nursingsoapnotes",
                      false
                    );
                  } else {
                    this.appointmentCalendar.getAppointment(
                      row.id,
                      "soapnotes",
                      false
                    );
                  }
                });
            });
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.appointmentStatus == "NO_SHOW" ||
          row.appointmentStatus == "CANCELLED" ||
          row.appointmentStatus == "MARKEDFORCANCELLATION" ||
          !this.isPatientRegistered(row)
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "calendar_month",
      title: "calendarview.ScheduleFollowupAppointment",
      click: (row: any) => {
        this.appointmentCalendar.setAppointmentDate(
          new Date(),
          "consultationdashboard",
          row.patientId,
          row.doctorId,
          row.originalFacilityId || this.item.facilityId
        );
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "InActive" || !this.isPatientRegistered(row)) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "supervisor_account",
      title: "Common.CPOE",
      click: (row: any) => {
        this.redirectToCPOE(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "InActive" || !this.isPatientRegistered(row)) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "supervisor_account",
      title: "DWB.SoapNote",
      click: (row: any) => {
        if (this.ModuleName == "NursingDashboard") {
          this.appointmentCalendar.getAppointment(
            row.id,
            "Nursingsoapnotesreport",
            false
          );
        } else {
          this.appointmentCalendar.getAppointment(
            row.id,
            "soapnotesreport",
            false
          );
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "InActive" || !this.isPatientRegistered(row)) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "print",
      title: "calendarview.PrintPrescription",
      click: (row: any) => {
        this.mainreportviewerComponentPath = "/reportviewer/mainreport/";
        this.decodeURI(row.patientId, row.id, row.orderId).then(
          (qrresponse) => {
            qrresponse.moduleId = this.jsEncode(qrresponse.moduleId);
            qrresponse.reportId = this.jsEncode(qrresponse.reportId);
            qrresponse.tenantId = this.jsEncode(qrresponse.tenantId);
            var url =
              location.origin.toString() +
              this.mainreportviewerComponentPath +
              qrresponse.moduleId +
              "/" +
              qrresponse.reportId +
              "/" +
              qrresponse.tenantId;
            this.jsonvalue = url;
            this.patientOrderPrint.jsonvalue = this.jsonvalue;
          }
        );
        this.contentdata = undefined;
        this.sharedservice
          .getFacility(this.item.facilityId)
          .then((facilityinfo) => {
            if (facilityinfo.base64FooterHead) {
              this.footerImage = this.sanitizer.bypassSecurityTrustUrl(
                facilityinfo.base64FooterHead
              );
            } else {
              this.footerImage = "";
            }
          });
        this.patientOrderPrint
          .print(row.patientId, row.id, row.orderId)
          .then((htmlresponse) => {
            // if (htmlresponse.includes("Medicine Name")) {
            this.contentdata = htmlresponse;
            this.htmlHeaderData = this.patientOrderPrint.headerData();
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
            this.currentdate = this.datepipe.transform(
              new Date(),
              this.commonmethod.dateTimepipeFormat
            );
            var token, decoded;
            token = localStorage.getItem("access_token");
            decoded = jwt_decode(token);
            this.printBy = decoded.idp;
            this.footerstring = this.printBy + "," + this.currentdate;

            this.PatientorderService.pdfGenerate(
              this.contentdata,
              row.id,
              this.htmlHeaderData,
              this.footerstring,
              this.pageCss
            ).then((data) => {
              this.pdfFileName = data;
              // this.isPreview = preview;
              // this.openview = true;
            });
            // });
            // if(lastName) {
            //   this.fileNameOfPdf = this.itemInvoice.code + "-" + firstName + "-" + lastName + "-" + displayDate;
            // } else {
            //   this.fileNameOfPdf = this.itemInvoice.code + "-" + firstName + "-" + displayDate;
            // }
            // } else {
            //   this.contentdata = undefined;
            //   this.formValidationService.showFailerToast(this.translationService.translate("DWB.NoPrintPrescription"));
            //   return;
            // }
          });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        // return false;
        if (row.status == "InActive" || row.appointmentStatus == "Cancelled" || !this.isPatientRegistered(row)) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "payment",
      title: "calendarview.BILLING",
      click: (row: any) => {
        this.commonmethod
          .externalToInternal(row.patientId)
          .then((patientResponce) => {
            this.commonmethod
              .createVisitEntry(row.id)
              .then((visitEntryResponce) => {
                this.appointmentCalendar.onBilling(row.id);
              });
          });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.appointmentStatus == "NO_SHOW" ||
          row.appointmentStatus == "CANCELLED" ||
          row.appointmentStatus == "MARKEDFORCANCELLATION" ||
          row.billingStatus == "Invoiced" ||
          !this.isPatientRegistered(row)
        ) {
          return false;
        } else {
          return true;
        }
      },
      // if(row.IsInvoice) {
      // } else { return true; }
    },
    {
      icon: 'call',
      title: 'DepartmentQueue.CallRecall',
      click: (row: any) => this.callOrRecallQueue(row),
      checkActionEnabled: true,
      enabled: (row: any) => {
        const token = this.queueTokens.find(t => t.appointmentId === row.id);
        return !!token && ['Waiting', 'Called', 'InService'].includes(token.tokenStatus);
      },
    },
  ];

  redirectToCPOE(row: any) {
    this.router.navigate(["/cpoe/patient-cpoe", row.patientId, row.id]);
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "AppointmentList.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.appointmentDate",
      name: "appointmentDate",
      orderBy: "appointmentDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.patientName",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.Mo",
      name: "mobileNo",
      //// orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Service.ServiceName",
      name: "serviceName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    // {
    //   label: "AppointmentList.doctorName",
    //   name: "doctorId",
    //   orderBy: "doctorId",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "AppointmentList.doctorName",
      name: "doctorId",
      orderBy: "doctorId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    // {
    //   label: "Common.Status",
    //   name: "appointmentStatus",
    //   orderBy: "appointmentStatus",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "AppointmentList.AgeGender",
      name: "gender",
      //// orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.City",
      name: "cityName",
      ////orderBy: "cityName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    // {
    //   label: "AppointmentList.Mo",
    //   name: "mobileNo",
    //   //// orderBy: "name",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "Common.Status",
      name: "appointmentStatus",
      orderBy: "appointmentStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.billingStatus",
      name: "billingStatus",
      orderBy: "billingStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.PatientType",
      name: "patientTypee",
      ////orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentMetaData.ReferredBy",
      name: "referedBy",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.VisitType",
      name: "visitType2",
      ////orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  create() {
    this.item.facilityId = this.item.facilityId == 'ALL' ? null : this.item.facilityId;
    this.item.departmentId = this.item.departmentId == 'ALL' ? null : this.item.departmentId;
    this.item.clinicId = this.item.clinicId == 'ALL' ? null : this.item.clinicId;
    this.item.doctorId = this.item.doctorId == 'ALL' ? null : this.item.doctorId;

    this.appointmentCalendar.setAppointmentDate(
      new Date(),
      "",
      "",
      this.item.doctorId,
      this.item.facilityId
    );
  }

  ChildComponentRefresh() {
    this.isProcessing = false;
    this.tableComponent.refresh();
  }

  redirectToSOAPNotes(row) {
    this.isSummury = true;
    this.router.navigate([
      "/cpoe/patient-soap-notes",
      row.id,
      row.patientId,
      row.crNumber,
      row.visitNumber,
      this.isSummury,
      this.docId,
      "OUTPATIENT",
    ]);
  }

  getDocor(): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice.geConsultingDoctorList().then((response: any) => {
        this.doctorData = response;
        resolve(response);
      });
    });
  }

  onMenuClick(event) {
    // Only update the specific consultation action title based on appointment status
    if (this.isDoctorDashboard) {
      // Find the consultation action in doctor dashboard (index 1 - Start Consultation)
      const consultationActionIndex = this.doctorDashboardActionColumns.findIndex(col => col.icon === "medication");

      if (consultationActionIndex !== -1) {
        if (event.element.appointmentStatus == "CONSULTATIONINPROGRESS") {
          this.doctorDashboardActionColumns[consultationActionIndex].title =
            this.translationService.translate(
              "calendarview.ContinueConsultation"
            );
        } else if (
          event.element.appointmentStatus == "CONSULTATIONCOMPLETED" ||
          event.element.appointmentStatus == "VISITCLOSED"
        ) {
          this.doctorDashboardActionColumns[consultationActionIndex].title =
            this.translationService.translate("calendarview.ViewConsultation");
        } else {
          this.doctorDashboardActionColumns[consultationActionIndex].title =
            this.translationService.translate("calendarview.STARTCONSULTANTAION");
        }
      }
    } else {
      // Find the consultation action in appointment list (index 4 - Start Consultation)
      const consultationActionIndex = this.appointmentActionColumns.findIndex(col => col.icon === "medication");

      if (consultationActionIndex !== -1) {
        if (event.element.appointmentStatus == "CONSULTATIONINPROGRESS") {
          this.appointmentActionColumns[consultationActionIndex].title =
            this.translationService.translate(
              "calendarview.ContinueConsultation"
            );
        } else if (
          event.element.appointmentStatus == "CONSULTATIONCOMPLETED" ||
          event.element.appointmentStatus == "VISITCLOSED"
        ) {
          this.appointmentActionColumns[consultationActionIndex].title =
            this.translationService.translate("calendarview.ViewConsultation");
        } else {
          this.appointmentActionColumns[consultationActionIndex].title =
            this.translationService.translate("calendarview.STARTCONSULTANTAION");
        }
      }
    }
  }

  decodeURI(patientId, visitNumber, orderId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "cpoe";
      var reportId = patientId + ";" + visitNumber + ";" + orderId;
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedservice
        .getEncodeDatareportdata(
          this.modulename,
          reportId,
          this.usertenantid,
          "false"
        )
        .then((reportresponse) => {
          this.qrcodeviewer = reportresponse;
          resolve(this.qrcodeviewer);
        });
    });
  }

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }

  async getDepartment(facilityId) {
    await this.commonmethod
      .getDepartment(facilityId)
      .then(async (response: any) => {
        // Add "All" option at the beginning
        var alldata = { id: "ALL", name: "All", displayName: "All" };
        response.value.unshift(alldata);
        this.departmentlistComponent.setDataSource(response.value);
        if (response.value.length > 0) {
          // Check user preferences first, then default to first department
          if (this.item.userId && this.userPreferencesDepartmentId) {
            const preferredDept = response.value.find(
              (dept) => dept.id === this.userPreferencesDepartmentId
            );
            if (preferredDept) {
              this.item.departmentId = this.userPreferencesDepartmentId;
            } else {
              this.item.departmentId = response.value[0].id;
            }
          } else {
            this.item.departmentId = response.value[0].id;
          }
          this.formGroup.controls["Department"].setValue(this.item.departmentId, {
            emitEvent: false,
          });
          await this.getClinic(this.item.departmentId);
        } else {
          this.primaryConsultantData = null;
          this.departmentlistComponent.setDataSource([]);
          this.clinclistComponent.setDataSource([]);
          this.item.departmentId = "";
          this.item.clinicId = "";
          this.item.doctorId = "";
          this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
          this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
        }
        this.appointmentCalendar.OnSelectionChangeData();
      });
  }

  async getClinic(departmentId) {
    await this.commonmethod
      .getClinic(departmentId)
      .then(async (response: any) => {
        response.value = await response.value.filter(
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
            var data = this.cliniDisplayData.find(
              (x) => x.id == element.clinicId
            )
              ? this.cliniDisplayData.find((x) => x.id == element.clinicId)
                .displayName
              : "";
            if (data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });
        // Add "All" option at the beginning
        var alldata = { clinicId: "ALL", name: "All", displayName: "All" };
        response.value.unshift(alldata);
        this.clinclistComponent.setDataSource(response.value);
        if (response.value.length > 0) {
          // Check user preferences first, then default to first clinic
          if (this.item.userId && this.userPreferencesClinicId) {
            const preferredClinic = response.value.find(
              (clinic) => (clinic.clinicId === this.userPreferencesClinicId || clinic.id === this.userPreferencesClinicId)
            );
            if (preferredClinic) {
              this.item.clinicId = preferredClinic?.clinicId;
            } else {
              this.item.clinicId = response?.value[1]?.clinicId;
            }
          } else {
            this.item.clinicId = response.value[0].clinicId;
          }

          // if (this.item.clinicId) {
          //   this.selectChangeclinicId(this.item.clinicId);
          // }
        }

        if (this.item.clinicId) {
          await this.selectChangeclinicId(this.item.clinicId);
        }
      });
  }

  async getClinicByFacility() {
    await this.sharedservice
      .getClinicId("facilityId eq(" + this.item.facilityId + " )", "*").then(async (response: any) => {
        response.value = await response.value.filter(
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
            var data = this.cliniDisplayData.find(
              (x) => x.id == element.clinicId
            )
              ? this.cliniDisplayData.find((x) => x.id == element.clinicId)
                .displayName
              : "";
            if (data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });
        // Add "All" option at the beginning
        var alldata = { clinicId: "ALL", name: "All", displayName: "All" };
        response.value.unshift(alldata);
        this.clinclistComponent.setDataSource(response.value);
        if (response.value.length > 0) {
          // Check user preferences first, then default to first clinic
          if (this.item.userId && this.userPreferencesClinicId) {
            const preferredClinic = response.value.find(
              (clinic) => clinic.clinicId === this.userPreferencesClinicId
            );
            if (preferredClinic) {
              this.item.clinicId = this.userPreferencesClinicId;
            } else {
              this.item.clinicId = response?.value[1]?.clinicId;
            }
          } else {
            this.item.clinicId = response.value[0].clinicId;
          }

          // if (this.item.clinicId) {
          //   this.selectChangeclinicId(this.item.clinicId);
          // }
        }

        if (this.item.clinicId) {
          await this.selectChangeclinicId(this.item.clinicId);
        }
      });
  }


  async selectChangehospital(id) {
    this.item.facilityId = id;
    if (id === null || id === undefined) {
      this.primaryConsultantData = null;
      this.departmentlistComponent.setDataSource([]);
      this.clinclistComponent.setDataSource([]);
      this.item.facilityId = "";
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.doctorId = "";
      this.formGroup.controls["FacilityId"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    } else {
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.doctorId = "";
      this.primaryConsultantData = null;
      this.departmentlistComponent.setDataSource([]);
      this.clinclistComponent.setDataSource([]);
      this.formGroup.controls["FacilityId"].setValue(id, { emitEvent: false });
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
      await this.getDepartment(id);
    }

    this.sharedservice
      .getFacilityBaseService(id, "Consultations", "service")
      .then((response: any) => {
        response.forEach((element) => {
          element.name = element.serviceName;
          element.displayName = element.serviceSynonymName;
          element.serviceSynonymName = element.serviceSynonymName;
        });
        this.serviceData = response;
        this.appointmentCalendar.OnSelectionChangeData();
      });
    if (this.appointmentCalendar) {
      this.appointmentCalendar.setServiceData(id);
    }
  }
  // selectChangehospital(id) {
  //   this.item.facilityId = id;
  //   this.getDepartment(id);
  // }

  async selectChangeDepartmentId(id) {
    this.item.departmentId = id;
    if (id === null || id === undefined) {
      this.primaryConsultantData = null;
      this.clinclistComponent.setDataSource([]);
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.doctorId = "";
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    } else if (id == 'ALL') {
      this.item.clinicId = "";
      this.item.doctorId = "";
      this.primaryConsultantData = null;
      this.clinclistComponent.setDataSource([]);
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
      await this.getClinicByFacility();
    } else {
      this.item.clinicId = "";
      this.item.doctorId = "";
      this.primaryConsultantData = null;
      this.clinclistComponent.setDataSource([]);
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
      await this.getClinic(id);
    }
    // this.getClinic(id);
    this.appointmentCalendar.OnSelectionChangeData();
  }

  async selectChangeclinicId(id) {
    if (id && id != undefined) {
      this.item.clinicId = id;
      this.formGroup.controls["Clinic"].setValue(id, { emitEvent: false });
      if (id == 'ALL') {
        // Get all clinic IDs from current clinic data and fetch doctors for all clinics
        const clinicList = this.clinclistComponent.dataSource || [];
        const allClinicIds = clinicList
          .filter(clinic => clinic.clinicId !== "" && clinic.clinicId !== "ALL")
          .map(clinic => clinic.clinicId);

        if (allClinicIds.length > 0) {
          this.sharedservice.getDoctorNamesByIds(allClinicIds).then((response) => {
            this.primaryConsultantData = response.sort((a, b) =>
              a.displayName.localeCompare(b.displayName)
            );

            // Add "All" option at the beginning
            var alldata = { id: "ALL", name: "All", displayName: "All" };
            this.primaryConsultantData.unshift(alldata);

            if (this.userPreferencesDoctorId) {
              const preferredDoctor = this.primaryConsultantData.find(
                (doctor) => doctor.id === this.userPreferencesDoctorId
              );
              if (preferredDoctor) {
                this.item.doctorId = this.userPreferencesDoctorId;
              } else {
                this.item.doctorId = "";
              }
            } else {
              this.item.doctorId = "";
            }
          });
        } else {
          this.primaryConsultantData = [{ id: "ALL", name: "All", displayName: "All" }];
          this.item.doctorId = "";
        }
      } else {
        await this.sharedservice
          .getClinicId("clinicId eq(" + id + " )", "*")
          .then(async (response: any) => {
            const clinicRec = response.value.find((x) => x.clinicId);
            if (clinicRec?.clinicId) {
              this.item.clinicId = clinicRec.clinicId;
              this.formGroup.controls["Clinic"].setValue(this.item.clinicId, {
                emitEvent: false,
              });
            }
            this.sharedservice.getDoctoreList(clinicRec?.clinicId).then((response) => {
              this.primaryConsultantData = response.sort((a, b) =>
                a.displayName.localeCompare(b.displayName)
              );
              var alldata = { id: "ALL", name: "All", displayName: "All" };
              this.primaryConsultantData.unshift(alldata);
              if (
                this.primaryConsultantData &&
                this.primaryConsultantData.length > 0
              ) {
                if (this.userPreferencesDoctorId) {
                  const preferredDoctor = this.primaryConsultantData.find(
                    (doctor) => doctor.id === this.userPreferencesDoctorId
                  );
                  if (preferredDoctor) {
                    this.item.doctorId = this.userPreferencesDoctorId;
                  } else {
                    this.item.doctorId = this.primaryConsultantData[0].id;
                  }
                } else {
                  this.item.doctorId = this.primaryConsultantData[0].id;
                }
              } else {
                this.item.doctorId = "";
              }
              // var alldata = { id: "ALL", name: "All", displayName: "All" };
              // this.primaryConsultantData.unshift(alldata);
            });
            this.appointmentCalendar.OnSelectionChangeData();
          });
      }
    } else {
      this.primaryConsultantData = null;
      this.item.doctorId = "";
      this.item.clinicId = "";
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    }
    // this.appointmentCalendar.OnSelectionChangeData();
  }

  selecprimaryConsultant(id) {
    this.item.doctorId = id.id;
    if (this.appointmentCalendar) {
      this.appointmentCalendar.OnSelectionChangeData();
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromdate") {
      this.item.fromdate = datevalue;
    } else if (fieldName === "todate") {
      this.item.todate = datevalue;
    } else {
      this.item.fromdate = null;
      this.item.todate = null;
    }
  }

  appointmentStatusChangeHandler(field: any) {
    this.item.appointmentStatus = field;
  }

  CallBackPatientInfo(event) {
    //this.patientId = event.patientId;
  }

  clearSelection(args) {
    if (args === "clearCard") {
      //this.patientInfo = new PatientInfo();
    }
  }

  searchAdmission(event) {
    this.selectedFacilityId = event.facilityId;
    this.selectedDepartmentId = event.departmentId;
    this.selectedClinicId = event.clinicId;
    this.selectedDoctorId = event?.doctorId || "";
    this.selectedPatientId = this.patientInfo.patientId;
    this.fromdate =
      this.searchData == false && this.isDoctorDashboard == true
        ? event.fromdate
        : new Date(event.fromdate).toDateString();
    this.todate =
      this.searchData == false && this.isDoctorDashboard == true
        ? event.todate
        : new Date(event.todate).toDateString();
    this.selectedStatus = event.appointmentStatus;
    this.isProcessing = false;
    this.prepareDataSource();
    this.tableComponent.refresh();
  }

  // clear() {
  //   Swal.fire({
  //     title: 'Warning',
  //     text: 'Are you sure you want to Clear ?',
  //     icon: 'question',
  //     cancelButtonText: "<label>Cancel</label>",
  //     showCancelButton: true,
  //     confirmButtonColor: '#d33',
  //     cancelButtonColor: '#3085d6',
  //     confirmButtonText: "Ok",
  //   }).then((result) => {
  //     if(result.value) {
  //       this.clearAll();
  //     }
  //   });
  // }

  async clearAll() {
    this.sharedservice.appointmentListFilterCache = null;
    this.item = new SearchModel();
    this.patientInfo = new PatientInfo();
    this.selectedServiceId = "";
    this.selectedPatientTrackingId = "";
    this.selectedStatus = "";
    this.selectedPatientId = "";
    this.reCertified = "";
    this.reEntered = "";
    this.isProcessing = false;
    this.fromdate = new Date().toDateString();
    this.todate = new Date().toDateString();
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.item.userId = this.commonmethod.getTokenValue("UserId");
    this.employeeId = this.commonmethod.getTokenValue("employeeId");
    if (this.item.userId) {
      this.commonmethod
        .getFacilityUserRole(this.item.userId)
        .then((response) => {
          this.hospitalComponent.setDataSource(response);
        });

      await this.sharedservice
        .getSystemSetting(this.item.userId)
        .then(async (response) => {
          if (response) {
            this.userPreferencesFacilityId = response.facilityId;
            this.userPreferencesDepartmentId = response.departmentId;
            this.userPreferencesClinicId = response.clinicId;
            this.userPreferencesDoctorId = response.doctorId;
            this.item.facilityId = response.facilityId;
            if (this.item.facilityId) {
              await this.getDepartment(this.item.facilityId);
            }
            // Ensure "All" option is preserved after clearing
            if (this.primaryConsultantData && this.primaryConsultantData.length > 0) {
              const hasAllOption = this.primaryConsultantData.find(x => x.id === "" && x.name === "All");
              if (!hasAllOption) {
                var alldata = { id: "ALL", name: "All", displayName: "All" };
                this.primaryConsultantData.unshift(alldata);
              }
            }
          }
        });
      this.item.fromdate = new Date();
      this.item.todate = new Date();
    }
    this.clearSelection("clearCard");
    this.tableComponent.refresh();
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === 'E' || event.key === 'e')) {
      event.preventDefault();
      this.ExportCSV(event);
    }
    if (event.altKey && event.shiftKey && (event.key === 'S' || event.key === 's')) {
      event.preventDefault();
      this.searchAdmission(this.item);
    }
    if (event.altKey && event.shiftKey && (event.key === 'C' || event.key === 'c')) {
      event.preventDefault();
      this.close();
    }
    if (event.altKey && event.shiftKey && (event.key === 'A' || event.key === 'a')) {
      event.preventDefault();
      this.create();
    }
    if (event.altKey && event.shiftKey && (event.key === 'F' || event.key === 'f')) {
      event.preventDefault();
      if (!this.isDashboard && !this.isDoctorDashboard) {
        setTimeout(() => {
          const searchInput = document.getElementById('CRNumber') as HTMLInputElement;
          if (searchInput) {
            searchInput.focus();
          }
        }, 100);
      }
    }
  }

  isPatientRegistered(row: any): boolean {
    // Check if patient is properly registered by verifying essential patient data
    const patientData = this.patientList?.find(p => p.id === row.patientId);
    return !!(patientData && patientData.patregi && patientData.displayName);
  }

  registerPatient(row: any): void {
    // Call API to import patient from CPOE
    SwalLoaderUtility.showLoader();
    this.sharedservice.registerPatientFromCpoe(row.patientId)
      .then((result) => {
        SwalLoaderUtility.hideLoader();
        if (result) {
          // Show success message
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.PatientRegisteredSuccessfully")
          );
          // Refresh the table to update patient registration status
          this.tableComponent.refresh();
        }
      })
      .catch((error) => {
        SwalLoaderUtility.hideLoader();
        console.error('Error registering patient from CPOE:', error);
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ErrorRegisteringPatient")
        );
      });
  }
  // Format patient tracking display with status and time
  formatPatientTrackingDisplay(appointment: any, status: string): string {

    console.log("Json", appointment, status);


    if (!status) return '';

    let timeField = '';

    // Map status to corresponding time field
    switch (status) {
      case 'Arrived':
        timeField = appointment.arrivedTime;
        console.log("Time", timeField);

        break;
      case 'Billing Ready':
        timeField = appointment.billingReadyTime;
        break;
      case 'Checked Out':
        timeField = appointment.checkoutTime;
        break;
      case 'Consult In Progress ':
        timeField = appointment.consultInProgressTime;
        break;
      case 'Consult Ready':
        timeField = appointment.consultReadyTime;
        break;
      case 'Dispensary in Progress':
        timeField = appointment.dispensaryInProgressTime;
        break;
      case 'Dispensary Ready':
        timeField = appointment.dispensaryReadyTime;
        break;
      case 'Imaging in Progress':
        timeField = appointment.imagingInProgressTime;
        break;
      case 'Imaging Ready':
        timeField = appointment.imagingTime;
        break;
      case 'Lab In Progress ':
        timeField = appointment.labInProcessTime;
        break;
      case 'Lab Ready':
        timeField = appointment.labReadyTime;
        break;
      case 'Nurse Ready':
        timeField = appointment.nurseReadyTime;
        break;
      case 'Nursing In Progress':
        timeField = appointment.nursingInProgressTime;
        break;
      case 'Shots in Progress':
        timeField = appointment.shotsInProcessTime;
        break;
      case 'Shots Ready':
        timeField = appointment.shotsReadyTime;
        break;
      case 'Triage Ready':
        timeField = appointment.triageReadyTime;
        break;
      default:
        return status;
    }

    if (timeField) {
      try {
        // Handle time format like "12:28:35.4263520"
        const timeStr = timeField.toString();
        const timeParts = timeStr.split(':');

        if (timeParts.length >= 2) {
          const hours = timeParts[0].padStart(2, '0');
          const minutes = timeParts[1].padStart(2, '0');
          return `${status} ${hours}:${minutes}`;
        }
      } catch (error) {
        console.warn('Error parsing time:', timeField, error);
      }
    }

    return status;
  }
}
