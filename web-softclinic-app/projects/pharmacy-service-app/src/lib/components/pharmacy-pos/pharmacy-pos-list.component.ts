import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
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
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "pharmacy-pharmacy-pos-list",
  templateUrl: "./pharmacy-pos-list.component.html",
  styleUrls: ["./pharmacy-pos-list.component.css"],
})
export class PharmacyPosListComponent implements OnInit {
  @Input() tableListName: string = "Pharmacy-POS-list";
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
  private inFlightProcessDataRequest: Promise<void> | null = null;
  private inFlightProcessDataKey: string = "";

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

    this.cmnbill.getFacility().then((data) => {
      this.prepareDataSource();
    });

    this.sharedService
      .fetch_Enum_From_PatientService("Gender")
      .then((response: any) => {
        this.ganderdata = response;
      });

    this.sharedService
      .fetch_Enum_From_BillingService("VisitTypeList")
      .then((response: any) => {
        this.VisitTypeData = response;
      });
    this.sharedService
      .fetch_Enum_From_BillingService("StatusType")
      .then((response: any) => {
        this.StatusTypeData = response;
      });

    this.sharedService.getprefix("", "").then((response: any) => {
      this.prefixTypeData = response.value;
    });

    this.sharedService.getDepartmentList("", "").then((response: any) => {
      this.departmentdata = response.value;
    });

    this.sharedService.getlocationList("", "").then((response: any) => {
      this.clinicData = response.value;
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

  // async timezone() {
  //   if (this.item.facilityId)
  //     this.sharedService.getApplicationConfigurationList("facilityId eq " + this.item.facilityId, "timezoneId").then((res) => {
  //       this.configuarationData = res;
  //       const timeZone = res.find(x => x.TimezoneId)
  //       this.sharedService.getTimeZoneData(timeZone.TimezoneId).then((timezone) => {
  //         this.timezoneData = timezone;
  //       })
  //     });
  // }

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

    (this.tableComponent as { skipNextAfterContentInitRefresh?: () => void })
      .skipNextAfterContentInitRefresh?.();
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

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      //title: "Invoice",
      title: "Common.View",
      click: (row: any) => {
        //this.redirectToInvoice(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
    {
      icon: "payment",
      // title: "Settlement",
      title: "Common.CreateInvoice",
      click: (row: any) => {
        if (row.statusType != "Invoiced") {
          this.redirecToInvoice(row);
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.dispenseType == "IPD" || row.dispenseType == "IPDCR") {
          this.tableComponent.actionColumnsList[1].title = "Dispense";
        } else {
          this.tableComponent.actionColumnsList[1].title = "Create Invoice";
        }
        if (row.statusType != "Invoiced") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "print",
      title: "Common.Print",
      click: (row: any) => {
        this.PharmacyPosService.pdfServiceGenerate(
          row["id"],
          "A4",
          "SAVE"
        ).then((htmlresponse) => {
          this.fileNameOfPdf = "Pharmacyr-" + htmlresponse.uuid;
          this.pdfSrc = "data:text/html;base64," + htmlresponse.base64String;
        });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.statusType == "Invoiced") {
          return true;
        } else {
          return false;
        }
      },
    },
  ];

  public redirecToInvoice(row) {
    console.log(row);
    this.router.navigate([
      "pharmacy/pharmacypos/",
      row.patientId,
      row.appointmentId,
      row.id,
      "Signed",
      row.entryFrom,
      row.dispenseType,
    ]);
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
        console.warn(`pharmacy-pos-list enrichment '${label}' failed:`, err);
        return undefined;
      });
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        safe(this.sharedService.getVisitByAppointmentIds(appointmentId), 'getVisitByAppointmentIds'),
        safe(this.sharedService.geConsultingDoctorList(), 'geConsultingDoctorList'),
        safe(this.sharedService.getAdmissionByAppointmentIds(appointmentId), 'getAdmissionByAppointmentIds'),
        safe(this.sharedService.getLocationListExpan(
          "locationtypeId  eq 'WARD'",
          "id,name,displayName",
          false,
          "locationHierarchy"
        ), 'getLocationListExpan(WARD)'),
        safe(this.sharedService.getLocationList("locationtypeId  eq 'ROOM'", ""), 'getLocationList(ROOM)'),
        safe(this.sharedService.fetchOdataBedData("", ""), 'fetchOdataBedData'),
        //this.sharedService.getPatientListDistinct(patientIds),
        safe(this.sharedService.getPatientListDist(patientIds), 'getPatientListDist'),
        safe(this.sharedService.getReferralss("", "name,displayName,id,referredBy"), 'getReferralss'),
        safe(this.sharedService.getUserDetailsByIds(userIds), 'getUserDetailsByIds'),
        safe(this.sharedService.getPharmacyBillingList(appointmentId), 'getPharmacyBillingList'),
        safe(this.sharedService.getDispensDetailsByIds(appointmentId), 'getDispensDetailsByIds'),
        // this.sharedService.getPharmacyByPatient(patientIds),
        safe(this.sharedService.getPharmacyByPatientData(patientIds), 'getPharmacyByPatientData'),
        safe(this.sharedService.getOrderDetailsBasedOnId(orderids), 'getOrderDetailsBasedOnId'),
        safe(this.sharedService.getbyPatientIds(patientIds), 'getbyPatientIds'),
      ]).then(function (response: any) {
        current.visitEntryData = response[0] ?? [];
        current.preparedByData = response[1] ?? [];
        current.doctorData = response[1] ?? [];
        current.directionData = response[2] ?? [];
        current.wardData = response[3]?.value ?? [];
        current.roomData = response[4]?.value ?? [];
        current.bedData = response[5]?.value ?? [];
        current.patientList = response[6] ?? [];
        current.referralsData = response[7]?.value ?? [];
        current.userPrepbyData = response[8] ?? [];
        current.pharmacyBillData = response[9] ?? [];
        current.pharmacyRequisitionData = response[10] ?? [];
        current.pharmacyBillPatientData = response[11] ?? [];
        current.orderMasterData = response[12] ?? [];
        current.walkinpatientData = response[13] ?? [];
        resolve();
      }).catch((err) => {
        console.error('pharmacy-pos-list getVisitEntry unexpected failure:', err);
        reject(err);
      });
    });
  }

  create() {
    this.router.navigate(["pharmacy/pharmacypos"]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey) {
      switch (event.code) {
        case 'KeyA':
          event.preventDefault();
          this.create();
          break;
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
        case 'KeyF':
          event.preventDefault();
          const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
          if (searchInput) { searchInput.focus(); searchInput.select(); }
          break;
      }
    }
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "PharmacyRequisition.CRNO",
      name: "CrNo",
      orderBy: "CrNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionList.AdmissionNo",
      name: "AdmissionNo",
      orderBy: "AdmissionNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyRequisition.RequestNumber",
      name: "RequestNumber",
      orderBy: "RequestNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyRequisition.RequestDate",
      name: "RequestDate",
      orderBy: "RequestDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyRequisition.RequestTime",
      name: "RequestTime",
      orderBy: "RequestTime",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.Age",
      name: "ageCalculation",
      orderBy: "ageCalculation",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusType",
      orderBy: "statusType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.VisitType",
      name: "visitType",
      orderBy: "visitType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.VisitDate",
      name: "appointmentDate",
      orderBy: "appointmentDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.VisitNumber",
      name: "visitNumber",
      orderBy: "visitNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.Ward",
      name: "departmentId",
      orderBy: "departmentId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Location",
      name: "clinicId",
      orderBy: "clinicId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.ConsultantName",
      name: "consultantName",
      orderBy: "consultantName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.DispenseType",
      name: "dispenseType",
      orderBy: "dispenseType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Payment.billId",
      name: "inoviceCode",
      orderBy: "inoviceCode",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Properblity",
      name: "doctorName",
      orderBy: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.EntryFrom",
      name: "entryFrom",
      orderBy: "entryFrom",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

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
      page: filter.page,
      perPage: filter.perPage,
      orderBy: filter.orderBy,
      direction: filter.direction,
      searchValue: filter.searchValue,
      searchColumns: filter.searchColumns || [],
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
      console.log(this.invType);
      this.PharmacyPosService.getDispEntryList(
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
        this.getVisitEntry(appids, patientids, userids, dispids, orderids)
          .then(() => {
            responseVisitList.body.forEach((element) => {
              var order = this.orderMasterData?.find(
                (x) => x.id == element.orderId
              );
              if (order) {
                const offset = this.timezoneData?.value?.split(":");
                if (offset) {
                  const utcDateTime = new Date(order.createdAt);
                  const offsetHours = offset[0];
                  const offsetMinutes = offset[1];
                  const selectedTimeZoneDateTime = this.convertToTimeZone(
                    utcDateTime,
                    parseInt(offsetHours),
                    parseInt(offsetMinutes)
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
                  ? this.visitEntryData.find(
                      (x) => x.refId == element.patientAdmissionNo
                    )
                  : this.visitEntryData.find(
                      (x) => x.refId == element.appointmentId
                    );
              if (visit) {
                this.patType = visit.visitType;
                element.visitNumber = visit.code;
                element.departmentId = this.departmentdata.find(
                  (x) => x.id == visit.departmentId
                )
                  ? this.departmentdata.find((x) => x.id == visit.departmentId)
                      .displayName
                  : "";
                element.clinicId = this.clinicData.find(
                  (x) => x.id == visit.clinicId
                )
                  ? this.clinicData.find((x) => x.id == visit.clinicId)
                      .displayName
                  : "";
                element.visitType = this.VisitTypeData.find(
                  (x) => x.id.toLowerCase() == visit.visitType.toLowerCase()
                )
                  ? this.VisitTypeData.find(
                      (x) => x.id.toLowerCase() == visit.visitType.toLowerCase()
                    ).displayName
                  : "";
              } else {
                element.departmentId = "";
              }
              element.appointmentDate = this.datepipe.transform(
                element.createdAt,
                this.common.datepipeFormat
              );
              element.code = element.code;
              var invPharmaData = this.pharmacyBillData.find(
                (x) => x.appointmentId == element.appointmentId
              );
              var found;
              if (invPharmaData) {
                found = this.pharmacyBillPatientData.find(
                  (x) =>
                    x.visitTypeId == "PHARMACY" &&
                    x.id == invPharmaData.invoiceId
                );
              }
              console.log(invPharmaData);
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
                var direction = this.directionData.find(
                  (x) => x.id == visit.refId
                );
                if (direction) {
                  const wardinfo = this.wardData.find(
                    (x) => x.id === direction.wardId
                  );
                  if (wardinfo) {
                    element.departmentId = wardinfo.displayName;
                  } else {
                    element.departmentId = "";
                  }
                  var location = "";
                  const roomInfo = this.roomData.find(
                    (x) => x.id === direction.roomId
                  );
                  if (roomInfo && roomInfo.displayName) {
                    location = roomInfo.displayName;
                  }

                  const bedinfo = this.bedData.find(
                    (x) => x.id === direction.bedId
                  );
                  if (bedinfo) {
                    location = " " + bedinfo.displayName;
                  }
                  element.clinicId = location;
                }
              }
              console.log("PatientDatalist", this.patientList);
              // var patientData = this.patientList.find(
              //   (x) => x.patregi.id == element.patientId
              // );

              console.log("PatientData", patientData);
              if (element.dispenseType == "WalkIn") {
                var walkinpatientData = this.walkinpatientData.find(
                  (x) => x.id == element.patientId
                );
                if (walkinpatientData) {
                  var prifix = this.prefixTypeData.find(
                    (x) => x.id === walkinpatientData.patientprefixId
                  );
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

                  const gandar = this.ganderdata.find(
                    (y) => y.id === walkinpatientData.gender
                  );
                  if (gandar) {
                    element.ageCalculation = this.common.CalculateAgeGender(
                      walkinpatientData.dob,
                      gandar.displayName
                    );
                  }
                }
              } else {
                var patientData = this.patientList.find(
                  (x) => x.id == element.patientId
                );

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
                  var prifix = this.prefixTypeData.find(
                    (x) => x.id === patientData.patregi.patientprefixId
                  );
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

                  const StatusType = this.StatusTypeData.find(
                    (x) => x.id === element.statusType
                  );
                  if (StatusType) {
                    element.statusType = StatusType.displayName;
                  }
                  const gandar = this.ganderdata.find(
                    (y) => y.id === patientData.patregi.gender
                  );
                  if (gandar) {
                    element.ageCalculation = this.common.CalculateAgeGender(
                      patientData.patregi.dob,
                      gandar.displayName
                    );
                  }

                  if (element.visitTypeId?.toLowerCase() === "outpatient") {
                    const doctorref = this.referralsData.find(
                      (x) => x.id == element.doctorId
                    );
                    if (doctorref) {
                      element.consultantName = doctorref?.displayName;
                    } else {
                      const doctorref = this.doctorData.find(
                        (x) => x.id == element.doctorId
                      );
                      if (doctorref) {
                        element.consultantName = doctorref?.displayName;
                      }
                    }
                  } else {
                    const doctorref = this.doctorData.find(
                      (x) => x.id == element.doctorId
                    );
                    if (doctorref) {
                      element.consultantName = doctorref?.displayName;
                    }
                  }

                  const doctor = this.userPrepbyData.find(
                    (x) => x.id == element.createdBy
                  );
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
    });

    this.inFlightProcessDataRequest.finally(() => {
      if (this.inFlightProcessDataKey === requestKey) {
        this.inFlightProcessDataRequest = null;
        this.inFlightProcessDataKey = "";
      }
    });

    return this.inFlightProcessDataRequest;
  }

  ExportToCSV(event) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        this.PharmacyRequisitionsData.body
      );
    });
  }
}
