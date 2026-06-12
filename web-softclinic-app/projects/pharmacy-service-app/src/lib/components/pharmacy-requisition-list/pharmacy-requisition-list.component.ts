import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { CmnBillingFieldComponent } from "accounting-billing-service-app";
import { PatientInfo } from "patient-service-app";
//import { BillingModel } from 'accounting-billing-service-app/lib/models/billing-model';
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { DatePipe } from "@angular/common";
import { SharedService } from "../../services/shared.service";
import { PharmacyPosService } from "../../services/pharmacypos-service";
import {
  BillingModel,
  BillingListModel,
  BillingMainList,
  StatusType,
  VisitType,
} from "../../models/pharmacy-pos-model";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: 'pharmacy-pharmacy-requisition-list',
  templateUrl: './pharmacy-requisition-list.component.html',
  styleUrls: ['./pharmacy-requisition-list.component.css']
})
export class PharmacyRequisitionListComponent implements OnInit {
  @Input() tableListName: string = "Pharmacy-requisition-list";
  @ViewChild("cmnbill", { static: true }) cmnbill: CmnBillingFieldComponent;
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  item: BillingModel = new BillingModel();
  item2: PatientInfo = new PatientInfo();
  StatusTypeData: any = [];
  VisitTypeData: any = [];
  prefixTypeData: any = [];
  departmentdata: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[] = [];
  statusTypeenumData = [];
  visitTypeenumData = [];
  selectedFacility: any;
  selectedStore: any;
  selectedinvType: any;
  submitted = false;
  doctorId: string = "";
  walkinpatientData: any[] = [];
  public crNo: string;
  public frmdt: any;
  public todt: any;
  public fid: string;
  public pid: string;
  public sid: string;
  public visittyp: string;
  public ststyp: string;
  public invType: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  firstNameId: string = "";
  shortName: string = "";
  facilityId: any;

  wardData: any;
  roomData: any;
  bedData: any;
  //patientList = [];
  patientList: any[] = [];
  referralsData: any;
  directionData: any;
  doctorData: any;
  preparedByData: any;
  visitEntryData: any;
  userPrepbyData: any;
  pharmacyBillData: any;
  pharmacyRequisitionData: any;
  pharmacyBillPatientData: any;
  orderMasterData: any;
  patType: any = "";
  timezoneData: any;
  timeZone: any;
  configuarationData: any;
  PharmacyRequisitionsData: any;
  private inFlightProcessDataRequest: Promise<any> | null = null;
  private inFlightProcessDataKey: string | null = null;
  private staticLookupRequest: Promise<void> | null = null;
  private bulkInFlight = new Map<string, Promise<any>>();

  private runBulkOnce<T>(key: string, fn: () => Promise<T>): Promise<T> {
    const existing = this.bulkInFlight.get(key);
    if (existing) return existing as Promise<T>;

    const p = fn().finally(() => {
      this.bulkInFlight.delete(key);
    });
    this.bulkInFlight.set(key, p as Promise<any>);
    return p;
  }

  private ensureStaticLookupsLoaded(): Promise<void> {
    if (this.staticLookupRequest) {
      return this.staticLookupRequest;
    }

    // Per-call .catch so one failing dependent never blackholes the list (Bug #5630).
    const safe = <T>(p: Promise<T>, label: string): Promise<T | undefined> =>
      p.catch((err) => {
        console.warn(`pharmacy-requisition-list enrichment '${label}' failed:`, err);
        return undefined;
      });

    this.staticLookupRequest = Promise.all<any>([
      safe(this.sharedService.geConsultingDoctorList(), "geConsultingDoctorList"),
      safe(
        this.sharedService.getLocationListExpan(
          "locationtypeId  eq 'WARD'",
          "id,name,displayName",
          false,
          "locationHierarchy"
        ),
        "getLocationListExpan(WARD)"
      ),
      safe(
        this.sharedService.getLocationList("locationtypeId  eq 'ROOM'", ""),
        "getLocationList(ROOM)"
      ),
      safe(this.sharedService.fetchOdataBedData("", ""), "fetchOdataBedData"),
      safe(
        this.sharedService.getReferralss("", "name,displayName,id,referredBy"),
        "getReferralss"
      ),
    ])
      .then((response: any[]) => {
        this.preparedByData = response[0] ?? [];
        this.doctorData = response[0] ?? [];
        this.wardData = response[1]?.value ?? [];
        this.roomData = response[2]?.value ?? [];
        this.bedData = response[3]?.value ?? [];
        this.referralsData = response[4]?.value ?? [];
      })
      .finally(() => {
        this.staticLookupRequest = null;
      });

    return this.staticLookupRequest;
  }

  clinicId: string;
  serviceId: string;
  depId: string;
  statusTypeData = StatusType;
  visitTypeData = VisitType;
  pdfSrc: any;
  fileNameOfPdf: any;
  formGroup = new FormGroup({
    PatientName: new FormControl(null),
    FacilityName: new FormControl("", Validators.required),
    FromDate: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required),
    VisitType: new FormControl(null),
    StatusType: new FormControl(null),
  });

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private csvexportservice: CsvExportService,
    public datepipe: DatePipe,
    private sharedService: SharedService,
    private PharmacyPosService: PharmacyPosService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) {
    this.statusTypeenumData = Object.keys(this.statusTypeData).filter(
      (f) => !isNaN(Number(f))
    );
    this.visitTypeenumData = Object.keys(this.visitTypeData).filter(
      (f) => !isNaN(Number(f))
    );
  }

  selectedfacilityid(response) {
    this.selectedFacility = response;
  }

  selectedstoreid(response) {
    this.selectedStore = response;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey) {
      switch (event.code) {
        case 'KeyS':
          event.preventDefault();
          this.searchAppointment(this.item);
          break;
        case 'KeyX':
          event.preventDefault();
          this.item = new BillingModel();
          this.item.fromDate = new Date();
          this.item.toDate = new Date();
          this.tableComponent.refresh();
          break;
        case 'KeyE':
          event.preventDefault();
          this.ExportCSV(event);
          break;
        case 'KeyF':
          event.preventDefault();
          const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
          if (searchInput) { searchInput.focus(); searchInput.select(); }
          break;
      }
    }
  }

  selectedinvtype(response) {
    this.invType = response;
    console.log(this.invType);
  }

  CallBackPatientInfo(event) {
    this.item2 = event;
  }



  async ngOnInit() {
    this.item.fromDate = new Date();
    this.item.toDate = new Date();

    // Start static lookups ASAP (doctor/ward/room/bed/referrals). Do not block UI.
    this.ensureStaticLookupsLoaded().catch(() => undefined);

    // Parallelize independent startup calls (enums + masters).
    Promise.all<any>([
      this.cmnbill.getFacility().catch(() => undefined),
      this.sharedService.fetch_Enum_From_PatientService("Gender").catch(() => undefined),
      this.sharedService.fetch_Enum_From_BillingService("VisitTypeList").catch(() => undefined),
      this.sharedService.fetch_Enum_From_BillingService("StatusType").catch(() => undefined),
      this.sharedService.getprefix("", "").catch(() => undefined),
      this.sharedService.getDepartmentList("", "").catch(() => undefined),
      this.sharedService.getlocationList("", "").catch(() => undefined),
    ]).then((results) => {
      // cmnbill facility already populates internally; just bind after it resolves.
      this.prepareDataSource();
      this.tableComponent.refresh();

      if (results[1]) this.ganderdata = results[1];
      if (results[2]) this.VisitTypeData = results[2];
      if (results[3]) this.StatusTypeData = results[3];
      if (results[4]?.value) this.prefixTypeData = results[4].value;
      if (results[5]?.value) this.departmentdata = results[5].value;
      if (results[6]?.value) this.clinicData = results[6].value;
    });

    this.item.userId = this.common.getTokenValue("UserId");
    if (this.item.userId) {
      const response = await this.sharedService.getSystemSetting(
        this.item.userId
      );

      if (response) {
        this.item.facilityId = response.facilityId;
        await this.timezone();
      }
    }
  }

  getFacility(): Promise<void> {
    return new Promise((resolve) => {
      this.sharedService.getFacilityInfo("", "").then((response: any) => {
        //this.facilityData = response.value;
        this.FacilityNameComponent.setDataSource(response.value);
        this.item.facilityId = response.value[0].id;
        resolve(response.value);
      });
    });
  }

  async timezone() {
    try {
      if (!this.item.facilityId) {
        console.error("facilityId is not available");
        return;
      }
      const res = await this.sharedService.getApplicationConfigurationList(
        "facilityId eq " + this.item.facilityId,
        "timezoneId"
      );
      this.configuarationData = res;
      if (res && res.length > 0) {
        this.timeZone = this.configuarationData.find((x) => x.TimezoneId);
        console.log("this.timeZone ", this.timeZone);
        console.log("this.timeZone.TimezoneId ", this.timeZone?.TimezoneId);

        if (!this.timeZone?.TimezoneId) {
          console.log("Using default server time - TimezoneId not found");
          this.timezoneData = { offsetHours: 0, offsetMinutes: 0 };
        } else {
          this.timezoneData = await this.sharedService.getTimeZoneData(
            this.timeZone.TimezoneId
          );
        }
      } else {
        // Set default server time when no timezone configuration found
        this.timezoneData = { offsetHours: 0, offsetMinutes: 0 };
        console.log("No timezone configuration found, using server time");
      }

      console.log("Timezone data:", this.timezoneData);
    } catch (error) {
      console.error("Error in timezone function:", error);
      // Fallback to server time on error
      this.timezoneData = { offsetHours: 0, offsetMinutes: 0 };
    }
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "name") {
      if (selectedColumn) this.firstNameId = selectedColumn.id;
      else this.firstNameId = "";
    }
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
      if (event.columnName === "displayName") {
        if (selectedColumn) this.selectedNameId = selectedColumn.id;
        else this.selectedNameId = "";
      }
    }
    if (event.columnName === "shortName") {
      if (selectedColumn) this.shortName = selectedColumn.name;
      else this.shortName = "";
    }
    if (event.columnName === "statusString") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
    if (event.columnName === "preparedBy") {
      if (selectedColumn) this.doctorId = selectedColumn.id;
      else this.doctorId = "";
    }
    this.tableComponent.refresh();
  }

  convertToTimeZone(
    utcDateTime: Date,
    offsetHours: number,
    offsetMinutes: number
  ): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }

  private prepareDataSource() {
    SwalLoaderUtility.showLoader();

    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        this.ProcessDataMapping(filter).then((response: any) => {
          SwalLoaderUtility.hideLoader();
          resolve(response);
        });
      }).catch((reason) => {
        SwalLoaderUtility.hideLoader();
      })
    );
    this.tableComponent.refresh();
  }

  searchAppointment(event) {
    this.submitted = true;
    this.frmdt = event.fromDate;
    this.todt = event.toDate;
    this.item.fromDate = event.fromDate;
    this.item.toDate = event.toDate;
    this.fid = event.facilityId;
    this.sid = event.storeId;
    this.pid = this.item2.patientId ? this.item2.patientId : "";
    //  this.pid = this.item.patientName ? event.patientId : "";
    this.visittyp = event.visitType;
    this.ststyp = event.statusType;
    this.doctorId = event.consultentdoctorname;
    this.selectedFacility = this.fid;
    this.selectedStore = this.sid;
    this.invType = event.invoiceType;
    this.tableComponent.refresh();
  }

  mapCommanModel(object: any, isAppointmentCall: boolean) {
    var roleItems = [];
    if (isAppointmentCall) {
      object.forEach((element) => {
        var modal = new BillingListModel();
        modal.appointmentIdRefId = element.id;
        modal.departmentId = element.departmentId;
        modal.clinicId = element.clinicId;
        modal.facilityId = element.facilityId;
        modal.serviceId = "00000000-0000-0000-0000-000000000000";
        modal.createdAt = element.appointmentDate;
        modal.visitType = element.visitType ? element.visitType : "";
        modal.statusType = element.statusType ? element.statusType : "";
        modal.patientId = element.patientId;
        modal.code = element.code;
        modal.doctorId = element.doctorId;
        modal.createdBy = element.createdBy;
        roleItems.push(modal);
      });
    } else {
      object.forEach((element) => {
        var modal = new BillingListModel();
        modal.requisitionId = element.id;
        modal.appointmentIdRefId = element.appointmentId;
        modal.departmentId = element.departmentId;
        modal.clinicId = element.clinicId;
        modal.facilityId = element.facilityId;
        modal.serviceId = "00000000-0000-0000-0000-000000000000";
        modal.createdAt = element.createdAt;
        modal.visitType = element.visitType ? element.visitType : "";
        modal.statusType = element.statusType ? element.statusType : "";
        modal.patientId = element.patientId;
        modal.code = element.code;
        modal.doctorId = element.doctorId;
        modal.createdBy = element.createdBy;
        roleItems.push(modal);
      });
    }
    return roleItems;
  }

  getVisitEntry(
    appointmentId: any,
    patientIds: any,
    userIds: any,
    dispIds: any,
    orderids: any
  ): Promise<void> {
    // Per-call .catch so one failing dependent never blackholes the list (Bug #5630).
    const safe = <T>(p: Promise<T>, label: string): Promise<T | undefined> =>
      p.catch((err) => {
        console.warn(`pharmacy-requisition-list enrichment '${label}' failed:`, err);
        return undefined;
      });

    return new Promise((resolve, reject) => {
      let current = this;
      const appKey = Array.isArray(appointmentId) ? appointmentId.join(",") : String(appointmentId ?? "");
      const patientKey = Array.isArray(patientIds) ? patientIds.join(",") : String(patientIds ?? "");
      const userKey = Array.isArray(userIds) ? userIds.join(",") : String(userIds ?? "");
      const orderKey = Array.isArray(orderids) ? orderids.join(",") : String(orderids ?? "");

      Promise.all<any>([
        this.ensureStaticLookupsLoaded(),
        safe(
          this.runBulkOnce(`visitByAppointment:${appKey}`, () =>
            this.sharedService.getVisitByAppointmentIds(appointmentId)
          ),
          "getVisitByAppointmentIds"
        ),
        safe(
          this.runBulkOnce(`admissionByAppointment:${appKey}`, () =>
            this.sharedService.getAdmissionByAppointmentIds(appointmentId)
          ),
          "getAdmissionByAppointmentIds"
        ),
        safe(
          this.runBulkOnce(`patientList:${patientKey}`, () =>
            this.sharedService.getPatientListDist(patientIds)
          ),
          "getPatientListDist"
        ),
        safe(
          this.runBulkOnce(`userDetails:${userKey}`, () =>
            this.sharedService.getUserDetailsByIds(userIds)
          ),
          "getUserDetailsByIds"
        ),
        safe(
          this.runBulkOnce(`pharmacyBilling:${appKey}`, () =>
            this.sharedService.getPharmacyBillingList(appointmentId)
          ),
          "getPharmacyBillingList"
        ),
        safe(
          this.runBulkOnce(`dispensDetails:${appKey}`, () =>
            this.sharedService.getDispensDetailsByIds(appointmentId)
          ),
          "getDispensDetailsByIds"
        ),
        safe(
          this.runBulkOnce(`pharmacyByPatient:${patientKey}`, () =>
            this.sharedService.getPharmacyByPatientData(patientIds)
          ),
          "getPharmacyByPatientData"
        ),
        safe(
          this.runBulkOnce(`orderDetails:${orderKey}`, () =>
            this.sharedService.getOrderDetailsBasedOnId(orderids)
          ),
          "getOrderDetailsBasedOnId"
        ),
        safe(
          this.runBulkOnce(`walkinByPatient:${patientKey}`, () =>
            this.sharedService.getbyPatientIds(patientIds)
          ),
          "getbyPatientIds"
        ),
      ]).then(function (response: any) {
        current.visitEntryData = response[1] ?? [];
        current.directionData = response[2] ?? [];
        current.patientList = response[3] ?? [];
        current.userPrepbyData = response[4] ?? [];
        current.pharmacyBillData = response[5] ?? [];
        current.pharmacyRequisitionData = response[6] ?? [];
        current.pharmacyBillPatientData = response[7] ?? [];
        current.orderMasterData = response[8] ?? [];
        current.walkinpatientData = response[9] ?? [];
        resolve();
      }).catch((err) => {
        console.error('pharmacy-requisition-list getVisitEntry unexpected failure:', err);
        reject(err);
      });
    });
  }


  private ProcessDataMapping(filter: Filter): Promise<void> {
    const selectedId = this.selectedCodeId
      ? this.selectedCodeId
      : this.selectedNameId
        ? this.selectedNameId
        : this.firstNameId
          ? this.firstNameId
          : "";
    this.frmdt = new Date(this.item.fromDate).toDateString();
    this.todt = new Date(this.item.toDate).toDateString();
    this.fid = this.item.facilityId
      ? this.item.facilityId
      : this.cmnbill.item.facilityId;

    const requestKey = JSON.stringify({
      page: filter?.page,
      perPage: filter?.perPage,
      query: filter?.getQueryString ? filter.getQueryString() : "",
      selectedId,
      pid: this.pid,
      fid: this.fid,
      clinicId: this.clinicId,
      doctorId: this.doctorId,
      serviceId: this.serviceId,
      depId: this.depId,
      visittyp: this.visittyp,
      frmdt: this.frmdt,
      todt: this.todt,
      sid: this.sid,
      invType: this.invType,
    });

    if (
      this.inFlightProcessDataRequest &&
      this.inFlightProcessDataKey === requestKey
    ) {
      return this.inFlightProcessDataRequest;
    }

    this.inFlightProcessDataKey = requestKey;
    this.inFlightProcessDataRequest = new Promise((resolve, reject) => {
      SwalLoaderUtility.showLoader();
      // Start static lookups immediately in parallel with the main list call.
      // (They are independent of appids/patientIds and often dominate perceived latency.)
      this.ensureStaticLookupsLoaded().catch(() => undefined);
      const executeLegacyFlow = () => this.PharmacyPosService.getDispEntryList(
        filter,
        selectedId,
        this.pid,
        this.fid,
        this.clinicId,
        this.doctorId,
        this.serviceId,
        this.depId,
        this.visittyp,
        this.frmdt,
        this.todt,
        this.sid,
        this.invType
      ).then((responseVisitList: any) => {
        var data = new BillingMainList();
        data.filter = filter;
        data.Status = this.ststyp;
        data.visitEntriesList = responseVisitList.body
          ? this.mapCommanModel(responseVisitList.body, false)
          : [];

        var appids =
          responseVisitList.body.length > 0
            ? responseVisitList.body.map((x) => x.appointmentId)
            : ["00000000-0000-0000-0000-000000000000"];
        var appointmentPatientList = responseVisitList.body.filter(
          (item, i, arr) =>
            arr.findIndex((t) => t.patientId === item.patientId) === i
        );
        var patientids =
          appointmentPatientList.length > 0
            ? appointmentPatientList.map((k) => k.patientId)
            : ["00000000-0000-0000-0000-000000000000"];
        var userids =
          responseVisitList.body.length > 0
            ? responseVisitList.body.map((x) => x.createdBy)
            : ["00000000-0000-0000-0000-000000000000"];
        var dispids =
          responseVisitList.body.length > 0
            ? responseVisitList.body.map((x) => x.id)
            : ["00000000-0000-0000-0000-000000000000"];
        var orderids =
          responseVisitList.body.length > 0
            ? responseVisitList.body.map((x) => x.orderId)
            : ["00000000-0000-0000-0000-000000000000"];
        var admissionIds;
        if (this.invType.toLowerCase() === "invoice") {
          admissionIds =
            responseVisitList.body.length > 0
              ? responseVisitList.body
                .filter((x) => x.visitTypeId === "INPATIENT")
                .map((x) => x.patientAdmissionNo)
              : ["00000000-0000-0000-0000-000000000000"];
          //this.getAdmission(admissionIds)
        }

        if (admissionIds) {
          appids = [...new Set(appids), ...new Set(admissionIds)];
        }
        patientids = [...new Set(patientids)];
        userids = [...new Set(userids)];
        orderids = [...new Set(orderids)];
        this.getVisitEntry(appids, patientids, userids, dispids, orderids)
          .then(() => {
            const toMap = (list: any[] = [], keySelector: (item: any) => string) => {
              const map = new Map<string, any>();
              list.forEach((item) => {
                const key = keySelector(item);
                if (key && !map.has(key)) {
                  map.set(key, item);
                }
              });
              return map;
            };
            const toDisplayNameMap = (list: any[] = []) => {
              const map = new Map<string, string>();
              list.forEach((item) => {
                if (item?.id) {
                  map.set(item.id.toString().toLowerCase(), item.displayName || "");
                }
              });
              return map;
            };

            const orderMap = toMap(this.orderMasterData || [], (x) => x?.id?.toString());
            const visitByAppointmentMap = toMap(this.visitEntryData || [], (x) => x?.refId?.toString());
            const visitByAdmissionMap = toMap(this.visitEntryData || [], (x) => x?.refId?.toString());
            const departmentMap = toDisplayNameMap(this.departmentdata || []);
            const clinicMap = toDisplayNameMap(this.clinicData || []);
            const visitTypeMap = toDisplayNameMap(this.VisitTypeData || []);
            const invoiceByAppointmentMap = toMap(this.pharmacyBillData || [], (x) => x?.appointmentId?.toString());
            const pharmacyInvoiceMap = toMap(
              (this.pharmacyBillPatientData || []).filter((x) => x?.visitTypeId == "PHARMACY"),
              (x) => x?.id?.toString()
            );
            const directionMap = toMap(this.directionData || [], (x) => x?.id?.toString());
            const wardMap = toMap(this.wardData || [], (x) => x?.id?.toString());
            const roomMap = toMap(this.roomData || [], (x) => x?.id?.toString());
            const bedMap = toMap(this.bedData || [], (x) => x?.id?.toString());
            const walkinPatientMap = toMap(this.walkinpatientData || [], (x) => x?.id?.toString());
            const patientMap = toMap(this.patientList || [], (x) => x?.id?.toString());
            const prefixMap = toMap(this.prefixTypeData || [], (x) => x?.id?.toString());
            const genderMap = toMap(this.ganderdata || [], (x) => x?.id?.toString());
            const statusTypeMap = toMap(this.StatusTypeData || [], (x) => x?.id?.toString());
            const referralMap = toMap((this.referralsData || []), (x) => x?.id?.toString());
            const doctorMap = toMap(this.doctorData || [], (x) => x?.id?.toString());
            const userPreparedByMap = toMap(this.userPrepbyData || [], (x) => x?.id?.toString());
            const timezoneOffset = this.timezoneData?.value?.split(":");
            const offsetHours = timezoneOffset ? parseInt(timezoneOffset[0], 10) : 0;
            const offsetMinutes = timezoneOffset ? parseInt(timezoneOffset[1], 10) : 0;

            responseVisitList.body.forEach((element) => {
              var order = orderMap.get(element.orderId?.toString());
              if (order) {
                if (timezoneOffset) {
                  const utcDateTime = new Date(order.createdAt);
                  const selectedTimeZoneDateTime = this.convertToTimeZone(
                    utcDateTime,
                    offsetHours,
                    offsetMinutes
                  );
                  const formattedDateTime = this.datepipe.transform(
                    selectedTimeZoneDateTime,
                    this.common.dateTimepipeFormat
                  );
                  const timeOnly =
                    formattedDateTime.split(" ")[1] +
                    " " +
                    formattedDateTime.split(" ")[2];
                  element.RequestTime = timeOnly;
                } else {
                  const dateTimeParts = order.createdAt.split("T");
                  element.RequestTime = dateTimeParts[1]?.split(".")[0];
                }
                element.RequestNumber = order.code;
                element.RequestDateTime = order.createdAt;
                const dateTimeParts = order.createdAt.split("T");
                element.RequestDate = dateTimeParts[0];
                //element.RequestTime = dateTimeParts[1]?.split('.')[0];
              }

              var visit =
                element.visitTypeId == "INPATIENT" &&
                  this.invType?.toLowerCase() == "invoice"
                  ? visitByAdmissionMap.get(element.patientAdmissionNo?.toString())
                  : visitByAppointmentMap.get(element.appointmentId?.toString());
              if (visit) {
                this.patType = visit.visitType;
                element.visitNumber = visit.code;
                element.departmentId = departmentMap.get(visit.departmentId?.toString().toLowerCase()) || "";
                element.clinicId = clinicMap.get(visit.clinicId?.toString().toLowerCase()) || "";
                element.visitType = visitTypeMap.get(visit.visitType?.toString().toLowerCase()) || "";
              } else {
                element.departmentId = "";
              }
              element.appointmentDate = this.datepipe.transform(
                element.createdAt,
                this.common.datepipeFormat
              );
              element.code = element.code;
              var invPharmaData = invoiceByAppointmentMap.get(element.appointmentId?.toString());
              var found;
              if (invPharmaData) {
                found = pharmacyInvoiceMap.get(invPharmaData.invoiceId?.toString());
              }
              if (found) {
                element.inoviceCode = found.code;
                element.statusType = "Invoiced";
                element.invoiceId = found.id;
              } else {
                element.statusType = "Pending for Invoice";
              }

              // Pharacy Requsitiion Code for Inpatient
              if (
                element.visitTypeId == "INPATIENT" &&
                this.invType?.toLowerCase() == "invoice"
              ) {
                element.inoviceCode = element.code;
                element.statusType = "Invoiced";
              }

              if (element.visitTypeId == "INPATIENT") element.departmentId = "";

              if (visit?.visitType == "INPATIENT") {
                var direction = directionMap.get(visit.refId?.toString());
                if (direction) {
                  const wardinfo = wardMap.get(direction.wardId?.toString());
                  if (wardinfo) {
                    element.departmentId = wardinfo.displayName;
                  } else {
                    element.departmentId = "";
                  }
                  var location = "";
                  const roomInfo = roomMap.get(direction.roomId?.toString());
                  if (roomInfo && roomInfo.displayName) {
                    location = roomInfo.displayName;
                  }

                  const bedinfo = bedMap.get(direction.bedId?.toString());
                  if (bedinfo) {
                    location = " " + bedinfo.displayName;
                  }
                  element.clinicId = location;
                }
              }
              // var patientData = this.patientList.find(
              //   (x) => x.patregi.id == element.patientId
              // );

              if (element.dispenseType == "WalkIn") {
                var walkinpatientData = walkinPatientMap.get(element.patientId?.toString());
                if (walkinpatientData) {
                  var prifix = prefixMap.get(walkinpatientData.patientprefixId?.toString());
                  if (prifix == undefined) {
                    var prifixname = "";
                  } else {
                    prifixname = prifix.name;
                  }
                  walkinpatientData.displayName =
                    walkinpatientData.firstName +
                    " " +
                    (walkinpatientData.middleName
                      ? walkinpatientData.middleName + " "
                      : "") +
                    (walkinpatientData.lastName
                      ? walkinpatientData.lastName
                      : "");
                  element.name =
                    prifixname + " " + walkinpatientData.displayName;
                  element.firstName = walkinpatientData.firstName;
                  element.email = walkinpatientData.emailId;
                  element.gender = walkinpatientData.gender;
                  element.CrNo = walkinpatientData.code;

                  const gandar = genderMap.get(walkinpatientData.gender?.toString());
                  if (gandar) {
                    element.ageCalculation = this.common.CalculateAgeGender(
                      walkinpatientData.dob,
                      gandar.displayName
                    );
                  }
                }
              } else {
                var patientData = patientMap.get(element.patientId?.toString());

                // if (patientData) {
                //   var prifix = this.prefixTypeData.find((x) => x.id === patientData.patientprefixId);
                //   if (prifix == undefined) {
                //     var prifixname = "";
                //   }
                //   else {
                //     prifixname = prifix.name;
                //   }
                //   element.name = prifixname + " " + patientData.displayName;
                //   element.firstName = patientData.firstName;
                //   element.email = patientData.patientContactDetails[0].emailId;
                //   element.gender = patientData.gender;
                //   element.CrNo = patientData.code;

                //   const gandar = this.ganderdata.find(
                //     (y) => y.id === patientData.gender
                //   );
                //   if (gandar) {
                //     element.ageCalculation = this.common.CalculateAgeGender(patientData.dob, gandar.displayName);
                //   }
                // }
                if (patientData) {
                  var prifix = prefixMap.get(patientData.patregi.patientprefixId?.toString());
                  if (prifix == undefined) {
                    var prifixname = "";
                  } else {
                    prifixname = prifix.name;
                  }
                  element.name =
                    prifixname + " " + patientData.patregi.displayName;
                  element.firstName = patientData.patregi.firstName;
                  element.email = patientData.patientContactDetail.emailId;
                  element.gender = patientData.patregi.gender;
                  element.CrNo = patientData.patregi.code;

                  const StatusType = statusTypeMap.get(element.statusType?.toString());
                  if (StatusType) {
                    element.statusType = StatusType.displayName;
                  }
                  const gandar = genderMap.get(patientData.patregi.gender?.toString());
                  if (gandar) {
                    element.ageCalculation = this.common.CalculateAgeGender(
                      patientData.patregi.dob,
                      gandar.displayName
                    );
                  }

                  if (element.visitTypeId?.toLowerCase() === "outpatient") {
                    const doctorref = referralMap.get(element.doctorId?.toString());
                    if (doctorref) {
                      element.consultantName = doctorref?.displayName;
                    } else {
                      const doctorref = doctorMap.get(element.doctorId?.toString());
                      if (doctorref) {
                        element.consultantName = doctorref?.displayName;
                      }
                    }
                  } else {
                    const doctorref = doctorMap.get(element.doctorId?.toString());
                    if (doctorref) {
                      element.consultantName = doctorref?.displayName;
                    }
                  }

                  const doctor = userPreparedByMap.get(element.createdBy?.toString());
                  element.doctorName = doctor?.name;
                  element.cash = "Cash";
                }
              }
            });
            responseVisitList.body.sort((a, b) => {
              const dateA = a.RequestDateTime
                ? new Date(a.RequestDateTime)
                : new Date(0); // Treat null as the latest date
              const dateB = b.RequestDateTime
                ? new Date(b.RequestDateTime)
                : new Date(0); // Treat null as the latest date
              return dateB.getTime() - dateA.getTime(); // Descending order
            });
            SwalLoaderUtility.hideLoader();
            this.PharmacyRequisitionsData = responseVisitList;
            resolve(responseVisitList);
          })
          .catch((reason) => {
            reject(reason);
            SwalLoaderUtility.hideLoader();
          });
      });

      executeLegacyFlow().finally(() => {
        this.inFlightProcessDataRequest = null;
        this.inFlightProcessDataKey = null;
      });
    });

    return this.inFlightProcessDataRequest;
  }

  async ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        "PharmacyRequisitionList"
      );
    });
  }

  public infodetailColumns: TableColumn[] = [
    { label: "BillingMain.CRNO", name: "CrNo", isDefaultColumn: true, visible: true },
    { label: "AdmissionList.AdmissionNo", name: "AdmissionNo", isDefaultColumn: false, visible: false },
    { label: "Common.PatientName", name: "name", isDefaultColumn: true, visible: true, isFilterAllowed: true },
    { label: "PharmacyRequisition.RequestNumber", name: "RequestNumber", isDefaultColumn: true, visible: true },
    { label: "PharmacyRequisition.RequestDate", name: "RequestDate", isDefaultColumn: true, visible: true },
    { label: "PharmacyRequisition.RequestTime", name: "RequestTime", isDefaultColumn: true, visible: true },
    { label: "BillingMain.Age", name: "ageCalculation", isDefaultColumn: true, visible: true },
    { label: "Common.Status", name: "statusType", isDefaultColumn: true, visible: true },
    { label: "BillingMain.VisitType", name: "visitType", isDefaultColumn: false, visible: false },
    { label: "BillingMain.VisitDate", name: "appointmentDate", isDefaultColumn: true, visible: true },
    { label: "mainBilling.DispenseType", name: "dispenseType", isDefaultColumn: true, visible: false },
    { label: "Common.VisitNumber", name: "visitNumber", isDefaultColumn: true, visible: true },
    { label: "BillingMain.Ward", name: "departmentId", isDefaultColumn: true, visible: true },
    { label: "Common.Location", name: "clinicId", isDefaultColumn: false, visible: false },
    { label: "mainBilling.ConsultantName", name: "consultantName", isDefaultColumn: true, visible: false },
    { label: "Payment.billId", name: "inoviceCode", isDefaultColumn: true, visible: true },
    { label: "mainBilling.Properblity", name: "doctorName", isDefaultColumn: true, visible: true, orderBy: "doctorId" },
    { label: "mainBilling.EntryFrom", name: "entryFrom", isDefaultColumn: true, visible: true, orderBy: "doctorId" }
  ];
}
