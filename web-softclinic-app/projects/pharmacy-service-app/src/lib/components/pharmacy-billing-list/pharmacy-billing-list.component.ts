import { DatePipe } from '@angular/common';
import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonDropdownModel, CommonMethod, CsvExportService, Filter, FormValidationService, MatSelectComponent, ResourceTranslationService, TableActionColumn, TableColumn, TableComponent } from 'pck-general-components';
import { PharmacyPosService } from "../../services/pharmacypos-service";
import { SharedService } from "../../services/shared.service";
import { CmnBillingFieldComponent } from "accounting-billing-service-app";
import { BillingListModel, BillingMainList, BillingModel } from "../../models/pharmacy-pos-model";
import { PatientInfo } from "patient-service-app";
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
  selector: 'pharmacy-billing-list',
  templateUrl: './pharmacy-billing-list.component.html',
  styleUrls: ['./pharmacy-billing-list.component.scss']
})
export class PharmacyBillingListComponent implements OnInit, OnDestroy {

  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("cmnbill", { static: true }) cmnbill: CmnBillingFieldComponent;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  item: BillingModel = new BillingModel();
  item2: PatientInfo = new PatientInfo();
  billdata: [];
  settlmentdata: [];
  discountdata: [];
  dipositdata: [];


  StatusTypeData: CommonDropdownModel[] = [];
  VisitTypeData: CommonDropdownModel[] = [];
  prefixTypeData: CommonDropdownModel[] = [];
  selectedFacility: string;
  selectedStore: string;
  selectedinvType: string;
  submitted = false;
  RoundOffData: any;
  doctorId: string = "";

  // Component properties for billing field
  isVisitype: boolean = true;
  isStatus: boolean = true;
  isPharmacy: string = '1';
  isConsultant: boolean = true;
  walkinpatientData: any[] = [];
  departmentdata: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[] = [];

  public frmdt: string;
  public todt: string;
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

  patientList: any[] = [];
  referralsData: CommonDropdownModel[];
  directionData: any[];
  doctorData: CommonDropdownModel[];
  preparedByData: CommonDropdownModel[];
  visitEntryData: any[];
  userPrepbyData: any[];
  pharmacyBillData: any[];
  pharmacyRequisitionData: any[];
  pharmacyBillPatientData: any[];
  orderMasterData: any[];
  patType: string = "";
  timezoneData: any;
  timeZone: any;
  configuarationData: any[];
  PharmacyRequisitionsData: any;
  wardData: CommonDropdownModel[];
  roomData: CommonDropdownModel[];
  bedData: CommonDropdownModel[];

  clinicId: string;
  serviceId: string;
  depId: string;
  // statusTypeData = StatusType;
  // visitTypeData = VisitType;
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

  ) { }

  async ngOnInit() {

    this.item.fromDate = new Date();
    this.item.toDate = new Date();

    this.cmnbill.getFacility().then((data) => {
      this.prepareDataSource();
      this.tableComponent.refresh();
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

    await this.sharedService.getRoundOffValue(this.item.facilityId).then((response) => {
      this.RoundOffData = response;
    });

    console.log("this.RoundOffData", this.RoundOffData)
  }

  selectedfacilityid(response: string) {
    this.selectedFacility = response;
  }

  selectedstoreid(response: string) {
    this.selectedStore = response;
  }

  selectedinvtype(response: string) {
    this.invType = response;
  }

  CallBackPatientInfo(event: PatientInfo) {
    this.item2 = event;
  }

  Getvisittypedata(event: any) {
    // Handle visit type data callback
    console.log('Visit type data received:', event);
  }

  onCloseprintpreviewClick(event: any) {
    this.pdfSrc = undefined;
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
        if (!this.timeZone?.TimezoneId) {
          this.timezoneData = { offsetHours: 0, offsetMinutes: 0 };
        } else {
          this.timezoneData = await this.sharedService.getTimeZoneData(
            this.timeZone.TimezoneId
          );
        }
      } else {
        this.timezoneData = { offsetHours: 0, offsetMinutes: 0 };
      }
    } catch (error) {
      console.error("Error in timezone function:", error);
      // Fallback to server time on error
      this.timezoneData = { offsetHours: 0, offsetMinutes: 0 };
    }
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
        console.error('Error in prepareDataSource:', reason);
        SwalLoaderUtility.hideLoader();
      })
    );
    this.tableComponent.refresh();
  }


  private ProcessDataMapping(filter: Filter): Promise<any> {
    const emptyGuid = "00000000-0000-0000-0000-000000000000";
    SwalLoaderUtility.showLoader();
    const selectedId =
      this.selectedCodeId ||
      this.selectedNameId ||
      this.firstNameId ||
      "";
    this.frmdt = new Date(this.item.fromDate).toDateString();
    this.todt = new Date(this.item.toDate).toDateString();
    this.fid = this.item.facilityId
      ? this.item.facilityId
      : this.cmnbill.item.facilityId;

    return this.PharmacyPosService.getDispEntryList(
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
      ""
    )
      .then(async (responseVisitList: any) => {
        const body = responseVisitList.body || [];
        const data = new BillingMainList();
        data.filter = filter;
        data.Status = this.ststyp;
        data.visitEntriesList = body.length
          ? this.mapCommanModel(body, false)
          : [];

        let appids =
          body.length > 0
            ? body.map((x) => x.appointmentId)
            : [emptyGuid];
        const appointmentPatientList = body.filter(
          (item, i, arr) =>
            arr.findIndex((t) => t.patientId === item.patientId) === i
        );
        const patientids =
          appointmentPatientList.length > 0
            ? appointmentPatientList.map((k) => k.patientId)
            : [emptyGuid];
        const userids =
          body.length > 0 ? body.map((x) => x.createdBy) : [emptyGuid];
        const dispids = body.length > 0 ? body.map((x) => x.id) : [emptyGuid];
        const orderids =
          body.length > 0 ? body.map((x) => x.orderId) : [emptyGuid];
        const admissionIds =
          body.length > 0
            ? body
              .filter((x) => x.visitTypeId === "INPATIENT")
              .map((x) => x.patientAdmissionNo)
            : [emptyGuid];

        if (admissionIds?.length > 0) {
          appids = [...new Set(appids), ...new Set(admissionIds)];
        }

        await this.getVisitEntry(appids, patientids, userids, dispids, orderids);

        let settlementResults: any[] | null = null;
        try {
          settlementResults = await Promise.all(
            body.map((el) =>
              this.sharedService
                .getSettlementPaymentdata(el.patientId, el.appointmentId)
                .catch(() => ({ value: [] }))
            )
          );
        } catch (settlementError) {
          console.error("Error fetching settlement data:", settlementError);
        }

        const settlementFailed = settlementResults === null;

        for (let i = 0; i < body.length; i++) {
          const element = body[i];
          if (!settlementFailed) {
            element.inovicePaidAmount = this.calculatePaidAmount(
              settlementResults[i]
            );
          } else {
            element.inovicePaidAmount = 0;
          }
          await this.resolveDispenseElementAmounts(element, settlementFailed);
          this.enrichDispenseRowElement(element);
        }

        this.sortDispenseBodyByRequestDate(body);
        SwalLoaderUtility.hideLoader();
        this.PharmacyRequisitionsData = responseVisitList;
        return responseVisitList;
      })
      .catch((reason) => {
        console.error("Error in ProcessDataMapping:", reason);
        SwalLoaderUtility.hideLoader();
        throw reason;
      });
  }

  private sortDispenseBodyByRequestDate(body: any[]): void {
    body.sort((a, b) => {
      const dateA = a.RequestDateTime
        ? new Date(a.RequestDateTime)
        : new Date(0);
      const dateB = b.RequestDateTime
        ? new Date(b.RequestDateTime)
        : new Date(0);
      return dateB.getTime() - dateA.getTime();
    });
  }

  private sumSettlementPaymentsReceived(settlementResponse: any): number {
    if (
      !settlementResponse?.settlementPayment ||
      !Array.isArray(settlementResponse.settlementPayment)
    ) {
      return 0;
    }
    return settlementResponse.settlementPayment.reduce(
      (total: number, payment: any) =>
        total + (parseFloat(payment.receivedAmount) || 0),
      0
    );
  }

  private async applyInpatientInvoiceAmounts(element: any): Promise<void> {
    try {
      const admissionResponse: any = await this.sharedService.getadmissiondata(
        element.patientId,
        element.patientAdmissionNo
      );
      this.billdata = admissionResponse;

      if (!admissionResponse?.length) {
        this.calculateInventoryAmounts(element);
        return;
      }

      const admission = admissionResponse[0];
      const settlementId = admission.settlementId;
      const invoiceid = admission.id;

      const toOutcome = <T>(p: Promise<T>) =>
        p.then((value) => ({ ok: true as const, value })).catch((reason) => ({
          ok: false as const,
          reason,
        }));

      const [depositOutcome, discountOutcome, settlementOutcome] =
        await Promise.all([
          toOutcome(this.sharedService.getdipositdata(invoiceid)),
          toOutcome(this.sharedService.getdiscountdata(invoiceid)),
          toOutcome(this.sharedService.getsettlemtndata(settlementId)),
        ]);

      let dipoitamount = 0;
      if (depositOutcome.ok) {
        this.dipositdata = depositOutcome.value;
        const dr = depositOutcome.value;
        if (dr && Array.isArray(dr) && dr.length > 0) {
          dipoitamount = parseFloat(dr[0].utilizedAmount) || 0;
        }
      }
      if (depositOutcome.ok === false) {
        console.warn(
          "Failed to fetch deposit data for invoice:",
          invoiceid,
          depositOutcome.reason
        );
      }

      let discountamount = 0;
      if (discountOutcome.ok) {
        this.discountdata = discountOutcome.value;
        const dr = discountOutcome.value;
        if (dr && Array.isArray(dr) && dr.length > 0) {
          discountamount = parseFloat(dr[0].discountAmount) || 0;
        }
      }
      if (discountOutcome.ok === false) {
        console.warn(
          "Failed to fetch discount data for invoice:",
          invoiceid,
          discountOutcome.reason
        );
      }

      let receivedamount = 0;
      if (settlementOutcome.ok) {
        this.settlmentdata = settlementOutcome.value;
        receivedamount = this.sumSettlementPaymentsReceived(
          settlementOutcome.value
        );
      }

      this.calculateInvoiceAmounts(
        element,
        admission,
        receivedamount,
        discountamount,
        dipoitamount
      );
    } catch {
      this.calculateInventoryAmounts(element);
    }
  }

  private async resolveDispenseElementAmounts(
    element: any,
    settlementFailed: boolean
  ): Promise<void> {
    if (settlementFailed) {
      this.calculateInventoryAmounts(element);
      return;
    }
    if (element.visitTypeId === "INPATIENT") {
      await this.applyInpatientInvoiceAmounts(element);
    } else {
      this.calculateInventoryAmounts(element);
    }
  }

  private enrichDispenseRowElement(element: any): void {
    const order = this.orderMasterData?.find((x) => x.id == element.orderId);
    if (order) {
      const offset = this.timezoneData?.value?.split(":");
      if (offset) {
        const utcDateTime = new Date(order.createdAt);
        const offsetHours = offset[0];
        const offsetMinutes = offset[1];
        const selectedTimeZoneDateTime = this.convertToTimeZone(
          utcDateTime,
          parseInt(offsetHours, 10),
          parseInt(offsetMinutes, 10)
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
    }

    const visit = this.visitEntryData.find(
      (x) => x.refId == element.appointmentId
    );
    if (visit) {
      this.patType = visit.visitType;
      element.visitNumber = visit.code;
      const dept = this.departmentdata.find((x) => x.id == visit.departmentId);
      element.departmentId = dept ? dept.displayName : "";
      const clinic = this.clinicData.find((x) => x.id == visit.clinicId);
      element.clinicId = clinic ? clinic.displayName : "";
      const vt = this.VisitTypeData.find(
        (x) => x.id.toLowerCase() == visit.visitType.toLowerCase()
      );
      element.visitType = vt ? vt.displayName : "";
    } else {
      element.departmentId = "";
    }
    element.appointmentDate = this.datepipe.transform(
      element.createdAt,
      this.common.datepipeFormat
    );
    element.code = element.code;
    const invPharmaData = this.pharmacyBillData.find(
      (x) => x.appointmentId == element.appointmentId
    );
    let found;
    if (invPharmaData) {
      found = this.pharmacyBillPatientData.find(
        (x) =>
          x.visitTypeId == "PHARMACY" && x.id == invPharmaData.invoiceId
      );
    }

    if (found) {
      element.inoviceCode = found.code;
      element.statusType = "Invoiced";
      element.invoiceId = found.id;
    } else {
      element.statusType = "Pending for Invoice";
    }

    if (element.visitTypeId == "INPATIENT") element.departmentId = "";

    if (visit?.visitType == "INPATIENT") {
      const direction = this.directionData.find((x) => x.id == visit.refId);
      if (direction) {
        const wardinfo = this.wardData.find((x) => x.id === direction.wardId);
        element.departmentId = wardinfo ? wardinfo.displayName : "";
        let location = "";
        const roomInfo = this.roomData.find((x) => x.id === direction.roomId);
        if (roomInfo?.displayName) {
          location = roomInfo.displayName;
        }
        const bedinfo = this.bedData.find((x) => x.id === direction.bedId);
        if (bedinfo) {
          location = " " + bedinfo.displayName;
        }
        element.clinicId = location;
      }
    }

    if (element.dispenseType == "WalkIn") {
      const walkinpatientData = this.walkinpatientData.find(
        (x) => x.id == element.patientId
      );
      if (walkinpatientData) {
        const prifix = this.prefixTypeData.find(
          (x) => x.id === walkinpatientData.patientprefixId
        );
        const prifixname = prifix == undefined ? "" : prifix.name;
        walkinpatientData.displayName =
          walkinpatientData.firstName +
          " " +
          (walkinpatientData.middleName
            ? walkinpatientData.middleName + " "
            : "") +
          (walkinpatientData.lastName ? walkinpatientData.lastName : "");
        element.name = prifixname + " " + walkinpatientData.displayName;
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
      const patientData = this.patientList.find((x) => x.id == element.patientId);

      if (patientData) {
        const prifix = this.prefixTypeData.find(
          (x) => x.id === patientData.patregi.patientprefixId
        );
        const prifixname = prifix == undefined ? "" : prifix.name;
        element.name = prifixname + " " + patientData.patregi.displayName;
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
            const doc = this.doctorData.find((x) => x.id == element.doctorId);
            if (doc) {
              element.consultantName = doc?.displayName;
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
  }

  searchAppointment(event) {
    this.submitted = true;
    this.frmdt = event.fromDate;
    this.todt = event.toDate;
    this.item.fromDate = event.fromDate;
    this.item.toDate = event.toDate;
    this.fid = event.facilityId;
    this.sid = event.storeId;
    this.visittyp = event.visitType;
    this.ststyp = event.statusType;
    this.doctorId = event.consultentdoctorname;
    this.selectedFacility = this.fid;
    this.selectedStore = this.sid;
    this.tableComponent.refresh();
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
        console.warn(`pharmacy-billing-list enrichment '${label}' failed:`, err);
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
        console.error('pharmacy-billing-list getVisitEntry unexpected failure:', err);
        reject(err);
      });
    });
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

  ngOnDestroy() {
    // Cleanup any subscriptions or resources if needed
  }

  private calculateInvoiceAmounts(element: any, invoiceData: any, receivedamount: number, discountamount: number, dipoitamount: number): void {
    if (!invoiceData || !invoiceData.invoiceServiceDetails || !Array.isArray(invoiceData.invoiceServiceDetails)) {
      element.serviceAmount = 0;
      element.inoviceDiscount = 0;
      element.inoviceNetAmount = 0;
      element.inoviceDueAmount = 0;
      return;
    }

    let totalServiceAmount = 0;
    let totalDiscount = 0;

    // Calculate from invoiceServiceDetails array
    invoiceData.invoiceServiceDetails.forEach((serviceDetail: any) => {
      if (serviceDetail.invoiceServiceItemDetails && Array.isArray(serviceDetail.invoiceServiceItemDetails)) {
        serviceDetail.invoiceServiceItemDetails.forEach((item: any) => {
          const amount = parseFloat(item.amount) || 0;
          const discount = parseFloat(item.discount) || 0;

          totalServiceAmount += amount;
        });
      }
    });

    // Set calculated values with proper rounding
    element.serviceAmount = Math.round(totalServiceAmount * 100) / 100;
    element.inoviceDiscount = discountamount;
    element.inoviceNetAmount = Math.round((totalServiceAmount - discountamount) * 100) / 100;
    element.inoviceNetAmount = this.calculateRoundOffAmount(element.inoviceNetAmount);
    element.inovicePaidAmount = receivedamount;
    element.inoviceDueAmount = Math.round((element.inoviceNetAmount - (receivedamount || 0) - (dipoitamount || 0)) * 100) / 100;
    if (element.inoviceDueAmount < 0) element.inoviceDueAmount = 0;
  }
  private calculateInventoryAmounts(element: any): void {
    if (!element.inventoryItems || !Array.isArray(element.inventoryItems)) {
      element.serviceAmount = 0;
      element.inoviceDiscount = 0;
      element.inoviceNetAmount = 0;
      element.inoviceDueAmount = 0;
      return;
    }

    let totalServiceAmount = 0;
    let totalDiscount = 0;

    // Calculate from inventoryItems array
    element.inventoryItems.forEach((item: any) => {
      const quantity = parseFloat(item.quantity) || 0;
      const rate = parseFloat(item.rate) || 0;
      const discount = parseFloat(item.discount) || 0;

      // serviceAmount = quantity * rate
      const itemServiceAmount = quantity * rate;
      totalServiceAmount += itemServiceAmount;

      // Total discount
      totalDiscount += discount;
    });

    // Set calculated values with proper rounding
    element.serviceAmount = Math.round(totalServiceAmount * 100) / 100;
    element.inoviceDiscount = Math.round(totalDiscount * 100) / 100;
    element.inoviceNetAmount = Math.round((totalServiceAmount - totalDiscount) * 100) / 100;
    element.inoviceNetAmount = this.calculateRoundOffAmount(element.inoviceNetAmount);
    element.inoviceDueAmount = Math.round((element.inoviceNetAmount - (element.inovicePaidAmount || 0)) * 100) / 100;
    if (element.inoviceDueAmount < 0) element.inoviceDueAmount = 0;
  }

  calculateRoundOffAmount(constTotalAmount) {
    //const constTotalAmount = Math.round(ele.serviceItemAmt * 100) / 100;
    const fraction = parseFloat((constTotalAmount - Math.floor(constTotalAmount)).toFixed(2));
    let dispencetype = "IPDCASH";
    let roundNames = [];

    if (this.RoundOffData != null) {
      this.RoundOffData.forEach((item1) => {
        const roundName = item1["roundName"]?.toString();
        if (roundName && !roundNames.includes(roundName)) {
          roundNames.push(roundName);
        }
      });
    }

    let sumAmt = 0;
    if (roundNames.includes(dispencetype)) {
      let roundingType = null;
      this.RoundOffData.forEach((item1) => {
        if (item1["roundName"]?.toString() === dispencetype) {
          roundingType = item1["roundType"]?.toString();
          return;
        }
      });
      let displayTotalAmount = constTotalAmount;

      switch (roundingType) {
        case "LOWER":
          displayTotalAmount = Math.floor(constTotalAmount); // Go to previous integer
          break;
        case "UPPER":
          displayTotalAmount = Math.ceil(constTotalAmount); // Standard round up
          break;
        case "NRCURRENCY":
          if (fraction >= 0.00 && fraction <= 0.49) {
            displayTotalAmount = Math.floor(constTotalAmount); // Treat as LOWER
          } else if (fraction >= 0.50 && fraction <= 0.99) {
            displayTotalAmount = Math.ceil(constTotalAmount);
          }
          break;
        case "NOROUND":
        default:
          displayTotalAmount = constTotalAmount;
          break;
      }
      sumAmt = displayTotalAmount;
    } else {
      sumAmt = constTotalAmount;
    }

    return sumAmt;
  }

  private calculatePaidAmount(settlementData: any): number {
    if (!settlementData) {
      return 0;
    }

    let totalPaidAmount = 0;

    try {
      // Handle settlement payment array - this is the main structure from your API
      if (settlementData.settlementPayment && Array.isArray(settlementData.settlementPayment)) {
        settlementData.settlementPayment.forEach((payment: any) => {
          if (payment.receivedAmount) {
            const amount = parseFloat(payment.receivedAmount) || 0;
            totalPaidAmount += amount;
          }
        });
        return Math.round(totalPaidAmount * 100) / 100;
      }

      // Handle different response structures as fallback
      let settlements = [];

      if (settlementData.value && Array.isArray(settlementData.value)) {
        settlements = settlementData.value;
      } else if (Array.isArray(settlementData)) {
        settlements = settlementData;
      } else if (settlementData.value) {
        settlements = [settlementData.value];
      } else if (settlementData.receivedAmount !== undefined) {
        return parseFloat(settlementData.receivedAmount) || 0;
      }

      // Calculate total paid amount from settlement data
      settlements.forEach((settlement: any) => {
        if (settlement.receivedAmount) {
          totalPaidAmount += parseFloat(settlement.receivedAmount) || 0;
        }
        else if (settlement.paidAmount) {
          totalPaidAmount += parseFloat(settlement.paidAmount) || 0;
        }
        else if (settlement.amount) {
          totalPaidAmount += parseFloat(settlement.amount) || 0;
        }

        if (settlement.paymentDetails && Array.isArray(settlement.paymentDetails)) {
          settlement.paymentDetails.forEach((payment: any) => {
            if (payment.receivedAmount) {
              totalPaidAmount += parseFloat(payment.receivedAmount) || 0;
            } else if (payment.amount) {
              totalPaidAmount += parseFloat(payment.amount) || 0;
            } else if (payment.paidAmount) {
              totalPaidAmount += parseFloat(payment.paidAmount) || 0;
            }
          });
        }

        if (settlement.settlementPayment && Array.isArray(settlement.settlementPayment)) {
          settlement.settlementPayment.forEach((payment: any) => {
            if (payment.receivedAmount) {
              totalPaidAmount += parseFloat(payment.receivedAmount) || 0;
            }
          });
        }
      });
    } catch (error) {
      console.error('Error calculating paid amount:', error);
      return 0;
    }

    return Math.round(totalPaidAmount * 100) / 100;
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

  ExportCSV(event: any, type: string) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      if (type === 'summary') {
        this.csvexportservice.exportFileData(
          this.infodetailColumns,
          this.PharmacyRequisitionsData.body
        );
      }
    });
  }

  generateReport(event: any, type: string) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      if (type === 'summary') {
        this.generateSummaryReport();
      } else if (type === 'details') {
        this.generateDetailsReport();
      }
    });
  }

  private generateSummaryReport() {
    // Generate summary PDF report
    const reportData = {
      title: 'Pharmacy Billing Summary Report',
      data: this.PharmacyRequisitionsData.body,
      columns: this.infodetailColumns.filter(col => col.visible)
    };
    // Add your PDF generation logic here
    console.log('Generating summary report:', reportData);
  }

  private generateDetailsReport() {
    // Generate detailed PDF report
    const reportData = {
      title: 'Pharmacy Billing Details Report',
      data: this.PharmacyRequisitionsData.body,
      columns: this.infodetailColumns
    };
    // Add your PDF generation logic here
    console.log('Generating details report:', reportData);
  }

  public actionColumns: TableActionColumn[] = [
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
    // {
    //   label: "Common.VisitNumber",
    //   name: "visitNumber",
    //   orderBy: "visitNumber",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    // {
    //   label: "BillingMain.Ward",
    //   name: "departmentId",
    //   orderBy: "departmentId",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    // {
    //   label: "Common.Location",
    //   name: "clinicId",
    //   orderBy: "clinicId",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    // {
    //   label: "mainBilling.ConsultantName",
    //   name: "consultantName",
    //   orderBy: "consultantName",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "mainBilling.DispenseType",
      name: "dispenseType",
      orderBy: "dispenseType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    // {
    //   label: "Payment.billId",
    //   name: "inoviceCode",
    //   orderBy: "inoviceCode",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },

    {
      label: "mainBilling.ServiceAmount",
      name: "serviceAmount",
      orderBy: "serviceAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "mainBilling.Discount",
      name: "inoviceDiscount",
      orderBy: "inoviceDiscount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "mainBilling.NetAmount",
      name: "inoviceNetAmount",
      orderBy: "inoviceNetAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "mainBilling.Paid",
      name: "inovicePaidAmount",
      orderBy: "inovicePaidAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "mainBilling.DueAmount",
      name: "inoviceDueAmount",
      orderBy: "inoviceDueAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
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

}
