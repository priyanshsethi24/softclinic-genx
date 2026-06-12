import { DatePipe, DecimalPipe } from "@angular/common";
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  NgZone,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { AppointmentdetailModel } from "../../models/appointmentdetail-model";
import {
  PatientinfoSearchComponent,
  PatientregistrationService,
} from "patient-service-app";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  InlineEditableTableComponent,
  ResourceTranslationService,
  CommonDropdownModel,
  InvoiceServiceGroupComponent,
  ModeOfPayment,
  CommonMethod,
  PaymentModeComponent,
  PaymentwithOptionComponent,
  PaymentService,
  LabordersModel,
  OrdermasterModel,
  OrderdetailModel,
  PrintpreviewComponent,
  Filter,
} from "pck-general-components";
import {
  InvoicePayment,
  ButtonDropdownModel,
  QrCodeViewerModel,
} from "pck-general-components";
import {
  CommonDropdownWithModuleIdModel,
  InvoiceMaster,
} from "../../models/invoice-master";
import { InvoiceMasterDetail } from "../../models/invoice-master-detail";
import { InvoiceServiceDetail } from "../../models/invoice-service-detail";
import { InvoiceServiceItemDetail } from "../../models/invoice-service-item-detail";
import { BillingService } from "../../services/billing-service";
import { SettlementService } from "../../services/settlement-service";
import { SharedService } from "../../services/shared.service";
import { TaxConfigurationService } from "../../services/tax-configuration-service";
import { BillingItemComponent } from "../billing-item/billing-item.component";
import jwt_decode from "jwt-decode";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { BankService } from "../../services/bank-service";
import { MatAccordion } from "@angular/material/expansion";
import { InvoicePrintComponent } from "./invoice-print/invoice-print.component";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { JwtHelperService } from "@auth0/angular-jwt";
import { generatePdfModel } from "../../models/generatePdf-model";
import { DepositService } from "../../services/deposit-service";
import { OrganisationService } from "../../services/organisation-service";
import { DoctorShareRewardService } from "../../services/doctor-share-reward-service";
import { AddBillAdjustmentServicesModel } from "../../models/bill-adjustment-model";
import { Guid } from "guid-typescript";
import { OrganisationRatePlanService } from "../../services/organisation-rateplan-service";

@Component({
  selector: "acc-billing-detail",
  templateUrl: "./billing-detail.component.html",
  styleUrls: ["./billing-detail.component.scss"],
})
export class BillingDetailComponent implements OnInit {
  @ViewChild("paymentComponent", { static: true })
  paymentComponent: PaymentwithOptionComponent;
  @ViewChild("Invoices", { static: true })
  public Invoices: InlineEditableTableComponent;
  @ViewChild("allAccordion", { static: true }) allAccordion: MatAccordion;
  @ViewChild("invoiceServiceGroupComponent", { static: false })
  invoiceServiceGroupComponent: InvoiceServiceGroupComponent;
  @ViewChild("billingItemComponent", { static: true })
  billingItemComponent: BillingItemComponent;
  @ViewChild("paymentModeComponent", { static: true })
  paymentmodeComponent: PaymentModeComponent;
  @ViewChild("bankcontent", { static: true }) bankcontent: TemplateRef<any>;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("previewcontent", { static: true }) previewcontent: ElementRef;
  @ViewChild("printbtn", { static: true }) printbtn: ElementRef;
  @ViewChild("serviceNameInput") serviceNameInput: ElementRef;
  @ViewChild("addServiceBtn") addServiceBtn: ElementRef;
  @ViewChild("printinvoiceorder", { static: true })
  printinvoiceorder: InvoicePrintComponent;
  @ViewChild("patientInfoComponent", { static: false })
  public patientInfoComponent: PatientinfoSearchComponent;
  private printviewdatacontent: PrintpreviewComponent;
  @ViewChild("loadmodalContent", { static: true })
  loadmodalContent: TemplateRef<any>;
  investigationValid: boolean = true;
  OrganisationData: any;
  selfOrgnisationData: any;
  @ViewChild("printviewdatacontent") set printpreviewContent(
    content: PrintpreviewComponent,
  ) {
    if (content && !this.printviewdatacontent) {
      this.printviewdatacontent = content;
    }
  }
  previewcontentRecord: NgbModalRef;
  @Input() itemInvoice: InvoiceMaster = new InvoiceMaster();
  @Output() onSavePrintBilling = new EventEmitter<any>();
  @Output() onCancelBilling = new EventEmitter();
  @Input() visitTypeId: string;
  @Input() employeeId: string;
  text: string = "Invoice";
  bankName: string;
  modalReference: NgbModalRef;
  GetInvoiceDetailByAppId: InvoiceMaster[];
  appointmentDetail: AppointmentdetailModel;
  invoiceServiceItemList: InvoiceServiceItemDetail[] = [];
  invoiceOrderPandingServiceItemList: InvoiceServiceItemDetail[] = [];
  laboratoryModel: LabordersModel = new LabordersModel();
  itemOrder: OrdermasterModel = new OrdermasterModel();
  totalAmount: number = 0;
  amountPaid: number = 0;
  age: number = 0;
  currentdate: any;
  doctor: string;
  facilityPrintRecord: any;
  paymentType: string;
  receiptNo: string;
  receiptDateTime: string;
  settlementPayment: ModeOfPayment[] = [];
  orderNumber: string = "";
  invoiceByDisplay: string;
  statusIdsdisabled: boolean = true;
  pageCss: string;
  ItemOrderdetailModel: OrderdetailModel[] = [];
  isOptionBtnDisable: boolean = false;
  isDepositeResponse: boolean = true;
  visitdata: any;
  serviceMinAmount: number = 0;
  serviceMaxAmount: number = 0;
  servicerateInValidate: boolean = false;
  isLabConfigBasic: boolean = true;
  routType: string;
  servicesData: any;
  btnAddDisable: boolean = false;
  btnSaveDisable: boolean = false;
  isLoading = false;
  formGroup = new FormGroup({
    Code: new FormControl(null),
    hospital: new FormControl(null),
    department: new FormControl(null),
    clinic: new FormControl(null),
    InvoiceDate: new FormControl(null),
    InvoiceBy: new FormControl(""),
    Location: new FormControl(null),
    primaryConsultant: new FormControl(null),

    IsSettlement: new FormControl(true),
    SettlementType: new FormControl("FullSettlement"),
    PartialSettlementReason: new FormControl(""),
    investigationSearch: new FormControl(""),
    referredBy: new FormControl(""),
    ShrDoctorId: new FormControl(null),
    OpdBedClassId: new FormControl(null),
    discountFormGroup: new FormGroup({
      DiscountMethodId: new FormControl(""),
      DiscountTypeId: new FormControl(""),
      DiscountValue: new FormControl(""),
      DiscountAmount: new FormControl(""),
      RecommendedBy: new FormControl(""),
      EmpNumber: new FormControl(""),
      DiscountReason: new FormControl(""),
      DiscountMasterId: new FormControl(""),
      AuthorizedBy: new FormControl(""),
      TotalBillAmount: new FormControl(""),
      Status: new FormControl(null),
      Remarks: new FormControl(""),
      employeeDependentDetail: new FormGroup({
        crnumber: new FormControl(),
      }),
    }),
    settlementformGroup: new FormGroup({
      TotalInvoiceAmount: new FormControl(""),
      TotalPayableAmount: new FormControl(""),
      TotalDepositeAmount: new FormControl(""),
      TotalAdjustDeposiAmount: new FormControl(""),
      AdjustDeposiAmount: new FormControl(""),
      NetPayableAmount: new FormControl(""),
      RefundAmount: new FormControl(""),
      AdjustAmount: new FormControl(null),
      PartiaSettlementReason: new FormControl(""),
    }),
  });

  private syncHospitalControlValue(facilityId: string) {
    this.formGroup.controls["hospital"].setValue(facilityId ?? null, {
      emitEvent: false,
    });
  }

  private syncDepartmentControlValue(departmentId: string) {
    this.formGroup.controls["department"].setValue(departmentId ?? null, {
      emitEvent: false,
    });
  }

  private syncClinicControlValue(clinicId: string) {
    this.formGroup.controls["clinic"].setValue(clinicId ?? null, {
      emitEvent: false,
    });
  }

  private syncLocationControlsFromInvoice() {
    this.syncHospitalControlValue(this.itemInvoice?.facilityId);
    this.syncDepartmentControlValue(this.itemInvoice?.invoiceLocation);
    this.syncClinicControlValue(this.itemInvoice?.clinicId);
  }

  private _locationMastersLoadPromise: Promise<void> | null = null;
  private ensureLocationMastersLoaded(): Promise<void> {
    if (this._locationMastersLoadPromise) return this._locationMastersLoadPromise;

    this._locationMastersLoadPromise = Promise.all([
      // Used to resolve clinic display names in `getClinic()`
      this.sharedservice
        .getClinicList("locationTypeId eq 'CLINIC' ", "")
        .then((response: any) => {
          this.clinicDisplayData = response?.value ?? [];
        })
        .catch(() => {
          // Keep existing behavior even if this lookup fails
          this.clinicDisplayData = this.clinicDisplayData ?? [];
        }),
      // Required for hospital dropdown selection & base currency
      this.sharedservice
        .getFacilityList("", "basecurrencyId,displayName,id,name")
        .then((response: any) => {
          this.hospitalData = response?.value ?? [];
        })
        .catch(() => {
          this.hospitalData = this.hospitalData ?? [];
        }),
    ]).then(() => undefined);

    return this._locationMastersLoadPromise;
  }

  private normalizeVisitTypeId(value: string): string {
    if (!value) return value;
    const trimmed = value.toString().trim();
    const compactUpper = trimmed.replace(/\s+/g, "").toUpperCase();

    // Normalize common variations so downstream comparisons and default selections work.
    if (compactUpper === "OUTPATIENT") return "OUTPATIENT";
    if (compactUpper === "DIRECTINVOICE") return "DIRECTINVOICE";
    if (compactUpper === "RADIOLOGY") return "RADIOLOGY";
    return compactUpper;
  }

  submitted = false;
  disabledpatientinfo: boolean;
  module: string = "INVOICEMASTER";
  appointmentListDataByPatient: any = [];
  locationData: CommonDropdownModel[] = [];
  invoiceByData: CommonDropdownModel[] = [];
  OtherService: any = [];
  DoctorItems: CommonDropdownModel[] = [];
  ServiceGroupItems: CommonDropdownModel[] = [];
  laboratoryData: CommonDropdownModel[] = [];
  IsPatientData: any;
  RegistrationtypeId: any;
  ChargeRegistrationFee: any;
  registrationService: any;
  step = 0;
  multi = true;
  hideToggle = false;
  invoiceServiceDetail: InvoiceServiceDetail;
  invoiceServiceItemDetail: InvoiceServiceItemDetail;
  serviceTax: any;
  ServiceChargePaid: boolean;
  optionArray: Array<ButtonDropdownModel> = [];
  openPreview: boolean = false;
  previewclick: boolean = false;
  generatedAppointmentid: string = undefined;
  contentdata: string;
  fileNameOfPdf: string;
  appointedDoctorId: string = "00000000-0000-0000-0000-000000000000";
  invoiceWitoutPayment: boolean = false;
  jsonvalue: any;
  invoiceNetAmount: number = 0;
  htmlHeaderData: any;
  serviceName: any;
  searching: boolean;
  searchFailed: boolean;
  servicesList: any;
  servicesMasterList: any;
  isAddService: boolean = false;
  servicesTenantMasterList: any;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  pdfSrc: any;
  back: boolean = false;
  roundOff: any = "NoRoundOFF";
  @Input() isFromBilling: boolean = true;
  @Input() isViewMode: boolean = false;
  @Input() invoiceId: string;
  htmltopdfstring: string;
  qrcodeviewer: QrCodeViewerModel;
  usertenantid = this.common.getTokenValue("TenantId");
  mainreportviewerComponentPath: string;
  modulename: string;
  pdfFileName: any;
  displayPreview: boolean = false;
  htmlFooterData: any;
  openview: boolean = false;
  isPreview: boolean;
  printBy: any;
  footerstring: string;
  headerarray: any;
  htmltstylestring: string;
  Masg: any;
  isRemoveInvioce: boolean = false;
  visitEntryData: any;
  isServiceOrderWithInvoice: boolean = true;
  InvestigationItems: any;
  isPopupOpen: boolean = false;
  hostUrl: string;
  footerImage: any;
  isVariable: boolean = false;
  isAllowMultiple: boolean = false;
  isAllowDuplicateService: boolean = false;
  CloseButton: boolean = false;
  CloseCancel: boolean = true;
  isLineWiseDiscount: boolean = false;
  isLineWiseDiscountWithPercentage: boolean = false;
  bedClassId: string;
  organisationId: string;
  isCreateInvoiceMode: string;
  isCreateInvoice: boolean = false;
  discountData: any[] = [];
  isDiscountApplicable: boolean = false;
  isSave: boolean = true;
  allServiceData: any;

  hospitalData: any;
  departmentData: any;
  clinicData: any;
  clinicDisplayData: CommonDropdownModel[];
  primaryConsultantData: CommonDropdownModel[] = [];
  appointmentDetails: any;
  organisationData: any;
  patientorder: any;
  invoiceServiceItemData: any;
  @Input() isViewEnable: boolean = false;
  referredByData: CommonDropdownModel[] = [];
  referredByName: string;
  doctorData: any;
  isDoctorRequired: boolean;
  shrDoctorId: string;
  doctorShareRewardMasterData: any;
  selectedServiceDetatils: any;
  additem: AddBillAdjustmentServicesModel =
    new AddBillAdjustmentServicesModel();
  opdBedClassId: any;
  opdBedClassData: any;
  opdBedClassAllData: any;
  isTariff: boolean = false;
  rateDetails: any;
  testPrice: number = 0;
  disabledDiv: boolean = false;
  orderWithoutInvoiceEnable: boolean = false;
  headerDiscountAmount: number = 0;
  facilityId: string;
  isDashboard = false;

  constructor(
    public translationService: ResourceTranslationService,
    public billingService: BillingService,
    public datepipe: DatePipe,
    private formValidationService: FormValidationService,
    private route: ActivatedRoute,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    public modalService: NgbModal,
    private sharedservice: SharedService,
    private settlementService: SettlementService,
    private taxConfigurationService: TaxConfigurationService,
    public common: CommonMethod,
    public commonmethod: CommonMethod,
    private router: Router,
    private bankservice: BankService,
    private paymentService: PaymentService,
    public jwtHelperService: JwtHelperService,
    private _decimalPipe: DecimalPipe,
    private depositService: DepositService,
    private DoctorShareRewardService: DoctorShareRewardService,
    private organisationrateplanService: OrganisationRatePlanService,
    private zone: NgZone,
    private cdr: ChangeDetectorRef,
  ) {
    this.hostUrl = window.location.origin;
  }

  get f() {
    return this.formGroup.controls;
  }

  async ngOnInit(): Promise<void> {
    // Open loader synchronously to prevent race conditions
    SwalLoaderUtility.showLoader(
      this.translationService.translate("Common.Loading") || "Loading...",
    );

    try {
      // Handle query parameters first
      this.route.queryParamMap.subscribe(q => {
        this.isDashboard = q.get('isDashboard') === 'true';
      });

      // Get basic configuration
      var labConf = this.common.getTokenValue("LabConf");
      this.isLabConfigBasic = labConf && labConf != null && labConf == "BASIC";

      // Ensure location master lists are available for deep links/edit mode
      await this.ensureLocationMastersLoaded();

      // ⚡ MASTER FIX: Identify route type explicitly BEFORE processing
      const paramMap = this.route.snapshot.paramMap;
      // Direct create = has isCreate param but no appointment (appId) or edit (invoiceId)
      // Covers both /invoice/create/true (1 param) and /invoice/create/laboratory/true (2 params)
      const isDirectCreate = paramMap.has('isCreate') && !paramMap.has('appId') && !paramMap.has('invoiceId');
      const isAppointmentFlow = paramMap.has('appId');
      const isEditMode = paramMap.has('invoiceId');

      // ⚡ CRITICAL: Handle Direct Billing (no appointment) - EARLY RETURN
      if (isDirectCreate) {
        this.itemInvoice = new InvoiceMaster();
        this.disabledpatientinfo = false;

        this.routType = paramMap.get('type');
        this.isCreateInvoiceMode = paramMap.get('isCreate');

        // Initialize invoice sub-objects and set dates
        this.modelAssign();

        // Load default facility/department/clinic from user system settings
        // This sets isCreateInvoice=true, itemInvoice.isCreateInvoice=true, and calls getSystemSetting
        this.bindDataForCreateInvoice();

        // Initialize basic data and return
        await this.initializeBasicData();
        return;
      }

      // ⚡ Handle Appointment-Based & Edit Flows
      this.route.paramMap.subscribe(async params => {
        const appId = params.get('appId');                    // ✅ FIXED: correct parameter name
        const patientId = params.get('patientId');
        const crNo = params.get('crNo');
        const visitNumberId = params.get('visitNumberId');    // ✅ FIXED: correct parameter name
        const visitTypeId = params.get('visitTypeId');
        const invoiceId = params.get('invoiceId');
        const isViewMode = params.get('isViewMode');
        const type = params.get('type');
        const bedClassId = params.get('bedClassId');
        const organisationId = params.get('organisationId');
        const entryFrom = params.get('entryFrom');

        console.log('📋 Route Params:', {
          appId, patientId, crNo, visitNumberId, visitTypeId,
          invoiceId, isViewMode, type, bedClassId, organisationId, entryFrom
        });

        // Set route type
        this.routType = type;
        this.bedClassId = bedClassId;
        this.organisationId = organisationId;

        // ⚡ Initialize invoice model for appointment flow
        if (patientId) {
          this.itemInvoice = new InvoiceMaster();
          this.itemInvoice.patientId = patientId;
          this.itemInvoice.visitNumberId = visitNumberId;
          this.itemInvoice.motherCrNo = crNo;
          this.itemInvoice.appointmentId = appId;
          this.itemInvoice.visitTypeId = this.normalizeVisitTypeId(visitTypeId);
          this.itemInvoice.entryFrom = entryFrom;
        }

        // ⚡ Load appointment and visit data ONLY for appointment flow
        if (isAppointmentFlow && appId) {
          console.log('📦 Loading appointment data for appId:', appId);

          await Promise.all([
            this.getAppointmentData(appId),
            this.getVisitEntry(appId)
          ]);

          // Populate facility/department/clinic/doctor from visit entry data
          if (this.visitEntryData && this.visitEntryData.length > 0) {
            const ve = this.visitEntryData.find((x) => x.refId === appId) ?? this.visitEntryData[0];
            if (ve) {
              this.itemInvoice.facilityId = ve.facilityId;
              this.itemInvoice.invoiceLocation = ve.departmentId;
              this.itemInvoice.clinicId = ve.clinicId;
              if (ve.doctorId && ve.doctorId !== '00000000-0000-0000-0000-000000000000') {
                this.itemInvoice.doctorId = ve.doctorId;
              }
              this.syncLocationControlsFromInvoice();
              if (ve.facilityId) {
                this.getDepartment(ve.facilityId);
                this.getRoundOffSettings(ve.facilityId);
              }
              console.log('✅ Appointment data loaded - facilityId:', ve.facilityId);
            }
          }
        }

        // ⚡ Handle invoice loading for edit mode
        if (isEditMode && invoiceId) {
          console.log('✏️ Edit Mode: Loading invoice', invoiceId);

          this.invoiceId = invoiceId;
          this.isRemoveInvioce = isViewMode === 'true';
          this.disabledpatientinfo = true;

          this.billingService.getInvoice(this.invoiceId).then((response) => {
            this.itemInvoice = response;
            this.itemInvoice.motherCrNo = crNo;
            this.syncLocationControlsFromInvoice();
            this.ensureLocationMastersLoaded().then(() => {
              if (this.itemInvoice?.facilityId) {
                this.getDepartment(this.itemInvoice.facilityId);
              }
            });
            this.modelAssign();
          });
        } else if (!isEditMode) {
          // New invoice mode (appointment-based)
          this.disabledpatientinfo = appId ? true : false;
          this.modelAssign();
        }

        // Load patient details if available
        if (this.itemInvoice?.patientId) {
          this.GetPatientDetail(this.itemInvoice.patientId);
        }
      });

      // Initialize basic data
      await this.initializeBasicData();

    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  private async initializeBasicData(): Promise<void> {
    var tenantId = this.common.getTokenValue("TenantId");
    var filter = new Filter();

    // Load business account details
    this.sharedservice.getBussinessAcctountDetailsByTenantId(tenantId).then((res) => {
      if (res.tariffType.toLowerCase() == "tariff") {
        this.isTariff = true;
        if (this.opdBedClassAllData && this.opdBedClassAllData.length > 0) {
          this.opdBedClassId = this.opdBedClassAllData[0].id;
          this.formGroup.patchValue({ OpdBedClassId: this.opdBedClassId }, { emitEvent: false });
          this.cdr.detectChanges();
        }
      }
      this.orderWithoutInvoiceEnable = res.orderWithoutInvoiceEnable;
    });

    // Load CSS for PDF generation
    fetch("/assets/images/pdfcss/pdfGeneration.scss")
      .then((response) => response.text())
      .then((data) => {
        var css = data.split(/\r\n/);
        this.pageCss = css.join("");
      });

    // Setup option array
    this.optionArray.push({
      text: this.translationService.translate("Common.Save"),
    });
    if (this.orderWithoutInvoiceEnable == true) {
      this.optionArray.push({
        text: this.translationService.translate("Common.Bill"),
      });
    }

    // Load master data in parallel
    await Promise.all([
      this.sharedservice.geaccoutingList("ACCOUNTSANDBILLINGSTAFF").then((response: any) => {
        this.invoiceByData = response;
        if (response.length > 0) {
          this.itemInvoice.invoiceBy = response[0].id;
        }
      }),
      this.sharedservice.getAllDiscountMaster(filter, "").then((res) => {
        var data = res.body;
        data.forEach((ele) => {
          if (ele.tenantId === this.usertenantid) {
            this.isDiscountApplicable = true;
            this.discountData.push(ele);
          }
          this.itemInvoice.discountData = this.discountData;
        });
      }),
      this.sharedservice.geaccoutingList("DOCTOR").then((response: any) => {
        this.DoctorItems = response;
      }),
      this.sharedservice.fetchOdataBedClass("classtype eq 'OPD'", "facilityId,displayName,id,name").then((response: any) => {
        this.opdBedClassAllData = response.value;
        if (this.isTariff && this.opdBedClassAllData.length > 0) {
          this.opdBedClassId = this.opdBedClassAllData[0].id;
          this.formGroup.patchValue({ OpdBedClassId: this.opdBedClassId }, { emitEvent: false });
          this.cdr.detectChanges();
        }
        this.opdBedClassData = response.value;
      }),
      this.sharedservice.getserviceslist("type eq 'servicegroup'", "").then((response: any) => {
        this.ServiceGroupItems = response.value;
      }),
      this.sharedservice.getLaboratoryList("locationtypeId  eq 'LABORETORY'", "").then((response: any) => {
        this.laboratoryData = response.value;
      }),
      this.sharedservice.getReferralss("", "name,displayName,id,referredBy").then((response: any) => {
        this.referredByData = response.value;
      }),
      this.sharedservice.getorganizations("", "*").then((orgData) => {
        this.OrganisationData = orgData.value.filter((org) => !org.baseRateOrganization);
        this.selfOrgnisationData = orgData.value.find((org) => org.baseRateOrganization);
      })
    ]);
  }

  async getorganisationData() {
    if (this.itemInvoice.organisationId) {
      const rateData = await this.sharedservice.getorganisationById(
        this.itemInvoice.organisationId,
      );
      if (rateData.organisationAgreementTariffsClaimPatternsDtls.length > 0) {
        const data =
          rateData.organisationAgreementTariffsClaimPatternsDtls.find(
            (x) => x.organisationRatePlanId,
          );
        if (data) {
          this.rateDetails = await this.organisationrateplanService.getRatePlan(
            data.organisationRatePlanId,
          );
        }
      }
    }
  }

  async getbaseRatebyService(serviceId: string) {
    this.testPrice = 0;
    if (this.itemInvoice.organisationId && this.isTariff) {
      await this.getorganisationData();
      if (
        this.rateDetails &&
        this.rateDetails.organisationRatePlanDetails &&
        this.rateDetails.organisationRatePlanDetails.length > 0
      ) {
        var found = this.rateDetails.organisationRatePlanDetails.find(
          (x) =>
            x.serviceId === serviceId &&
            x.billClassId === this.opdBedClassId &&
            x.facilityId === this.itemInvoice.facilityId,
        );
        if (found) {
          this.testPrice = found.defaultRate;
          this.serviceMaxAmount = found.maximumRate;
          this.serviceMinAmount = found.minimumRate;
        }
      }
    }
  }

  onselectReferralchange(item) {
    this.itemInvoice.isReferral = !item.isReferral;
    if (this.itemInvoice.isReferral == true) {
      this.formGroup.controls["referredBy"].setValidators(Validators.required);
    } else {
      this.formGroup.controls["referredBy"].setValidators(null);
    }
    this.formGroup.controls["referredBy"].updateValueAndValidity();
  }

  onSave(referredName) {
    this.sharedservice.getReferralss("", "").then((response: any) => {
      this.referredByData = response.value;
      this.itemInvoice.doctorId = referredName.id;
    });
    this.modalReference.close();
  }

  onCancel() {
    this.modalReference.close();
  }

  public addCustomUser(name: string) {
    this.referredByName = name;
    this.itemInvoice.referredByName = name;
    let element: HTMLElement = document.getElementById(
      "btnopen",
    ) as HTMLElement;
    element.click();
  }

  onReferredBySelection(event) {
    this.itemInvoice.referralId = event;
    this.itemInvoice.referredBy = event;
  }

  openLarge(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
      windowClass: "appointment-custom",
      centered: true,
    });
  }

  bindDataForCreateInvoice() {
    if (this.routType === "radiology") {
      this.itemInvoice.visitTypeId = "RADIOLOGY";
    } else if (this.routType === "laboratory") {
      this.itemInvoice.visitTypeId = "DIRECTINVOICE";
    } else {
      this.itemInvoice.visitTypeId = "DIRECTINVOICE";
    }
    this.isCreateInvoice = true;
    this.itemInvoice.isCreateInvoice = true;
    let userId = this.commonmethod.getTokenValue("UserId");

    this.sharedservice
      .getClinicList("locationTypeId eq 'CLINIC' ", "")
      .then((response: any) => {
        this.clinicDisplayData = response.value;
      });

    if (
      this.isTariff &&
      !this.itemInvoice.organisationId &&
      this.selfOrgnisationData
    ) {
      this.itemInvoice.organisationId = this.selfOrgnisationData.id;
      this.itemInvoice.organizationName = this.selfOrgnisationData.displayName;
    }
    if (userId) {
      this.sharedservice.getSystemSetting(userId).then(async (response) => {
        this.sharedservice
          .getFacilityList("", "basecurrencyId,displayName,id,name")
          .then(async (facilityResponse: any) => {
            if (response) {
              this.itemInvoice.facilityId = response.facilityId;
              this.itemInvoice.invoiceLocation = response.departmentId;
              this.itemInvoice.clinicId = response.clinicId;
              // Patch form controls BEFORE setting hospitalData so that
              // gc-mat-select sees the correct fControl.value when its
              // [dataSource] binding fires and evaluates which option to select.
              this.syncLocationControlsFromInvoice();
            }
            this.hospitalData = facilityResponse.value;
            if (response) {
              if (this.itemInvoice.facilityId) {
                var obj = this.hospitalData.find(
                  (x) => x.id == this.itemInvoice.facilityId,
                );
                if (obj) {
                  this.itemInvoice.facilityId = obj.id;
                  this.syncHospitalControlValue(this.itemInvoice.facilityId);

                  if (this.itemInvoice.facilityId) {
                    const OpdBeddataByFacilityID =
                      this.opdBedClassAllData.filter(
                        (x) => x.facilityId == this.itemInvoice.facilityId,
                      );
                    this.opdBedClassData = OpdBeddataByFacilityID;
                  }
                }
                this.paymentService.setCurrencyIdOnPaymentSection.next(
                  obj.basecurrencyid,
                );
              }
              this.getDepartment(this.itemInvoice.facilityId);
              await this.getRoundOffSettings(this.itemInvoice.facilityId);

              if (this.itemInvoice.patientId != undefined) {
                this.GetPatientDetail(this.itemInvoice.patientId);
              }

              if (this.isTariff && this.itemInvoice.organisationId) {
                this.getorganisationData();
              }

              /* if(this.isTariff) {
                this.sharedservice
                  .getRetePlanByFacilityId(this.itemInvoice.facilityId)
                  .then((res) => {
                    this.rateDetails = res;
                  });
              } */
              // this.sharedservice.getDoctoreList(this.itemInvoice.clinicId).then(
              //   (response) => {
              //     this.primaryConsultantData = response;
              //     if (this.primaryConsultantData)
              //       if(this.primaryConsultantData.length == 1) {
              //         this.itemInvoice.doctorId = this.primaryConsultantData[0].id;
              //       }
              //   });

              // this.CommonPromiseAll(this.itemInvoice.clinicId).then(
              //   (response) => {
              //     if (this.primaryConsultantData)
              //       if(this.primaryConsultantData.length == 1) {
              //         this.itemInvoice.doctorId = this.primaryConsultantData[0].id;
              //       }
              //   });
              // this.CommonPromiseAll(this.itemInvoice.clinicId).then(
              //   (response) => {
              if (this.DoctorItems)
                if (this.DoctorItems.length == 1) {
                  this.itemInvoice.doctorId = this.DoctorItems[0].id;
                }
              // });
            }
          });
      });
    }
    // this.sharedservice.getFacilityList("", "basecurrencyId,displayName,id,name").then((response: any) => {
    //   this.hospitalData = response.value;
    // });
  }

  CommonPromiseAll(clinicId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getDoctoreList(clinicId),
        this.sharedservice.geConsultingDoctorList(),
      ]).then((response: any) => {
        if (response) {
          // current.primaryConsultantData = response[0].filter(instanceB => response[1].some(instanceA => instanceB.id === instanceA.id));
          current.primaryConsultantData = response[1];
        }
        resolve();
      });
    });
  }

  OnloadModalClose(event) {
    this.modalReference.close("invoiceServiceItemData");
    this.updateInvoiceTable(event);
  }

  async OnLoadPreviousData() {
    if (this.itemInvoice.patientId != undefined) {
      if (this.isTariff) {
        if (!this.opdBedClassId) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Billing.OpdClassReq"),
          );
        } else if (!this.itemInvoice.organisationId) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Billing.EligibilityReq"),
          );
        } else {
          this.invoiceOrderPandingServiceItemList = [];
          this.invoiceServiceItemData = new Array<InvoiceServiceItemDetail>();
          // this.itemInvoice.invoiceServiceDetails = new Array<InvoiceServiceDetail>();

          this.modalReference = this.common.OpenNgbModal(
            this.loadmodalContent,
            false,
            true,
            null,
            "lg",
          );
        }
      } else {
        this.invoiceOrderPandingServiceItemList = [];
        this.invoiceServiceItemData = new Array<InvoiceServiceItemDetail>();

        this.modalReference = this.common.OpenNgbModal(
          this.loadmodalContent,
          false,
          true,
          null,
          "lg",
        );
      }
    }
  }

  updateInvoiceTable(services: InvoiceServiceItemDetail[]) {
    const existingservices = [];
    services.forEach((data) => {
      let serviceGroupItemIndex =
        this.itemInvoice.invoiceServiceDetails.findIndex(
          (el) => el.serviceGroupId === data.serviceGroupId,
        );
      if (serviceGroupItemIndex === -1) {
        const newServiceDetail = new InvoiceServiceDetail();
        newServiceDetail.serviceGroupId = data.serviceGroupId;
        newServiceDetail.serviceGroupName = data.serviceGroupName;
        newServiceDetail.totalAmount = data.amount;
        newServiceDetail.invoiceServiceItemDetails = [data];
        this.itemInvoice.invoiceServiceDetails.push(newServiceDetail);
      } else {
        if (
          !this.itemInvoice.invoiceServiceDetails[serviceGroupItemIndex]
            .invoiceServiceItemDetails
        ) {
          this.itemInvoice.invoiceServiceDetails[
            serviceGroupItemIndex
          ].invoiceServiceItemDetails = [];
        }

        const existingservice = this.itemInvoice.invoiceServiceDetails[
          serviceGroupItemIndex
        ].invoiceServiceItemDetails.find((x) => x.serviceId == data.serviceId);
        if (!existingservice) {
          this.itemInvoice.invoiceServiceDetails[
            serviceGroupItemIndex
          ].invoiceServiceItemDetails.push(data);
        } else {
          existingservices.push(data.serviceName);
        }
        for (
          let i = this.itemInvoice.invoiceServiceDetails.length - 1;
          i >= 0;
          i--
        ) {
          const detail = this.itemInvoice.invoiceServiceDetails[i];
          if (
            detail.invoiceServiceItemDetails == null ||
            detail.invoiceServiceItemDetails.length === 0
          ) {
            this.itemInvoice.invoiceServiceDetails.splice(i, 1);
          }
        }

        this.itemInvoice.invoiceServiceDetails[
          serviceGroupItemIndex
        ].totalAmount += data.amount;
        this.addServicePayItem(
          this.itemInvoice.invoiceServiceDetails[serviceGroupItemIndex],
        );
      }
      this.invoiceServiceItemDetail = data;
      this.invoiceOrderPandingServiceItemList.push(data);
    });
    if (existingservices.length > 0) {
      this.formValidationService.showFailerToast(
        `${this.translationService.translate(
          "Billing.ServiceExist",
        )}: ${Array.from(existingservices).join(", ")}`,
      );
    }
    const onTimeAddServicewithData =
      this.invoiceOrderPandingServiceItemList.filter(
        (item, i, arr) =>
          arr.findIndex(
            (t) =>
              t.serviceId === item.serviceId &&
              (t.orderingConsultantId ===
                "00000000-0000-0000-0000-000000000000" ||
                t.orderingConsultantId !==
                "00000000-0000-0000-0000-000000000000"),
          ) === i,
      );
    onTimeAddServicewithData.forEach((newItem) => {
      const exists = this.billingItemComponent.item.some(
        (existingItem) => existingItem.serviceId === newItem.serviceId,
      );
      if (!exists) {
        this.billingItemComponent.item.push(newItem);
      }
    });
    // this.billingItemComponent.item = onTimeAddServicewithData;
    setTimeout(() => {
      this.billingItemComponent.Invoices.refresh();
      SwalLoaderUtility.hideLoader();
    }, 100);
    this.getInvoiceTotalAmount();
  }

  private async bindDepositPaymentDetails(patientId, appointmentId) {
    if (this.isDepositeResponse) {
      await this.depositService
        .getDepositPaymentDetailsByPatient(patientId, appointmentId)
        .then((depositResponse) => {
          var totalDepositAmount: number = 0;
          this.isDepositeResponse = false;
          depositResponse.forEach((element) => {
            element.depositPaymentDetails.forEach((depositPayment) => {
              totalDepositAmount =
                totalDepositAmount + depositPayment.receivedAmount;
            });
          });
          console.log("total Deposit Amount is :", totalDepositAmount);
          this.itemInvoice.invoiceMasterDetail.totalDepositAmount =
            totalDepositAmount;

          if (this.itemInvoice.invoiceMasterDetail.totalDepositAmount > 0) {
            if (
              this.itemInvoice.invoiceMasterDetail.totalDepositAmount >
              this.itemInvoice.invoicePayment.toBeCollected
            ) {
              if (!this.itemInvoice.invoiceMasterDetail.adjustingDepositAmount)
                this.itemInvoice.invoiceMasterDetail.adjustingDepositAmount = 0;

              this.itemInvoice.invoiceMasterDetail.refundAmount =
                this.itemInvoice.invoiceMasterDetail.totalDepositAmount -
                this.itemInvoice.invoiceMasterDetail.adjustingDepositAmount;
            } else this.itemInvoice.invoiceMasterDetail.refundAmount = 0;
          } else {
            this.itemInvoice.invoiceMasterDetail.refundAmount = 0;
          }

          this.itemInvoice.invoiceMasterDetail.totalAdjustedDepositAmount =
            this.itemInvoice.invoiceMasterDetail.totalDepositAmount;
        });
    }
  }
  private BindInvestigationData(invIds: any): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        // this.sharedservice.getInvestigationList("id in( " + invIds + ")", "id,name,displayName,serviceCode"),
        this.sharedservice.fetchOdataServices(
          "id in(" + invIds + ")",
          "id,name,displayName",
        ),
      ]).then(function (response: any) {
        // current.InvestigationItems = response[0].value;
        current.OtherService = response[0].value;
        resolve(undefined as void);
      });
    });
  }

  GetInvoiceByAppointmentId(appId: string) {
    this.settlementService
      .getsettlementbyinvoice(appId)
      .then((response: any) => {
        this.GetInvoiceDetailByAppId = response;
      });
  }

  settlementValidate() {
    const { value: SettlementType } = this.formGroup.controls["SettlementType"];
    const matchingControl = this.formGroup.controls["PartialSettlementReason"];
    matchingControl.setValue({ value: "" });
    if (
      SettlementType === "PartialSettlement" &&
      (matchingControl.value === undefined ||
        matchingControl.value.length === 0)
    ) {
      matchingControl.setErrors({ mustMatch: true });
    } else {
      matchingControl.setErrors(null);
      matchingControl.setValue({ value: "" });
      matchingControl.setValidators(null);
    }
    matchingControl.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  GetPatientDetail(patientId: string) {
    this.sharedservice.getPatientregistration(patientId).then((response) => {
      // this.itemInvoice.organisationId = response?.patientInsuranceDetail?.organizationName;
      this.itemInvoice.mobileNo = response?.patientContactDetail.mobileNo;
      var invoiceData = new ModeOfPayment();
      invoiceData.phoneNumber = this.itemInvoice.mobileNo;
      this.paymentService.setpatientPhoneNo.next(invoiceData.phoneNumber);

      if (
        this.itemInvoice.isCreateInvoice &&
        !this.isViewMode &&
        !this.disabledpatientinfo &&
        (!this.itemInvoice.doctorId ||
          this.itemInvoice.doctorId ===
          "00000000-0000-0000-0000-000000000000")
      ) {
        this.tryApplyDefaultDoctorFromAppointments(patientId);
      }
    });
  }

  public onPatientSelectedForDefaultDoctor(patientId: string): void {
    this.tryApplyDefaultDoctorFromAppointments(patientId);
  }

  private tryApplyDefaultDoctorFromAppointments(patientId: string): void {
    if (
      !patientId ||
      patientId === "00000000-0000-0000-0000-000000000000" ||
      this.isViewMode ||
      this.disabledpatientinfo ||
      !this.itemInvoice?.isCreateInvoice
    ) {
      return;
    }

    this.resolveFacilityIdForAppointmentLookup().then((facilityId) => {
      if (!facilityId || facilityId === "00000000-0000-0000-0000-000000000000") {
        return;
      }

      const filter = new Filter();
      filter.page = 1;
      filter.perPage = 100;

      (
        this.patientregistrationService as PatientregistrationService & {
          getAdminAppointmentDetailsByPatient(
            f: Filter,
            facilityId: string,
            patientId: string,
          ): Promise<any>;
        }
      ).getAdminAppointmentDetailsByPatient(filter, facilityId, patientId)
        .then((response: any) => {
          const body = response?.body;
          const rows = Array.isArray(body) ? body : [];
          const row = rows.find(
            (r: any) => {
              const id = this.extractDoctorIdFromAppointmentRow(r);
              return (
                id && id !== "00000000-0000-0000-0000-000000000000"
              );
            },
          );
          if (!row) {
            return;
          }
          const docId = this.extractDoctorIdFromAppointmentRow(row);
          if (docId) {
            this.applyPrimaryConsultantDoctorId(docId);
          }
        })
        .catch(() => { });
    });
  }

  private extractDoctorIdFromAppointmentRow(row: any): string | null {
    if (!row) {
      return null;
    }
    const id = row.docId ?? row.doctorId ?? row.doctorID;
    if (id == null || id === "") {
      return null;
    }
    return String(id);
  }

  private resolveFacilityIdForAppointmentLookup(): Promise<string | null> {
    const fid = this.itemInvoice?.facilityId;
    if (fid && fid !== "00000000-0000-0000-0000-000000000000") {
      return Promise.resolve(fid);
    }
    const userId = this.commonmethod.getTokenValue("UserId");
    if (!userId) {
      return Promise.resolve(null);
    }
    return this.sharedservice
      .getSystemSetting(userId)
      .then((s: any) => s?.facilityId ?? null);
  }

  private applyPrimaryConsultantDoctorId(docId: string): void {
    if (!docId || docId === "00000000-0000-0000-0000-000000000000") {
      return;
    }
    const apply = () => {
      if (!this.DoctorItems?.some((d) => d.id === docId)) {
        return;
      }
      this.itemInvoice.doctorId = docId;
      this.formGroup.controls["primaryConsultant"].setValue(docId);
      this.cdr.detectChanges();
    };
    if (this.DoctorItems?.length) {
      apply();
    } else {
      this.sharedservice.geaccoutingList("DOCTOR").then((list: any) => {
        this.DoctorItems = list;
        apply();
      });
    }
  }

  modelAssign() {
    if (this.itemInvoice == undefined) {
      this.itemInvoice = new InvoiceMaster();
    }
    if (
      this.itemInvoice.invoiceMasterDetail == undefined ||
      this.itemInvoice.invoiceMasterDetail == null
    ) {
      this.itemInvoice.invoiceMasterDetail = new InvoiceMasterDetail();
      this.itemInvoice.invoiceMasterDetail.isSettlement = true;
    }
    if (
      this.itemInvoice.invoicePaymentDetails == undefined ||
      this.itemInvoice.invoicePaymentDetails == null
    ) {
      this.itemInvoice.invoicePaymentDetails = [];
    }
    if (
      this.itemInvoice.invoiceServiceDetails == undefined ||
      this.itemInvoice.invoiceServiceDetails == null
    ) {
      this.itemInvoice.invoiceServiceDetails = [];
    }
    if (
      this.itemInvoice.invoicePayment == undefined ||
      this.itemInvoice.invoicePayment == null
    ) {
      this.itemInvoice.invoicePayment = new InvoicePayment();
    }
    this.itemInvoice.invoiceDatetime = new Date();
    this.itemInvoice.displayInvoiceDate = this.datepipe.transform(
      new Date(),
      this.common.datepipeFormat,
    );
    //  this.itemInvoice.allPay = false;
    // this.itemInvoice.invoiceDatetime = this.datepipe.transform(
    //   new Date(),
    //   "dd-MM-yyyy hh:mm:ss"
    // );
    this.itemInvoice.displayInvoiceDate = this.datepipe.transform(
      new Date(),
      "dd-MM-yyyy hh:mm",
    );
    this.itemInvoice.allPay = false;
  }

  OnAllPay(value: boolean) {
    this.itemInvoice.invoiceServiceDetails.forEach((element) => {
      element.isPay = value;
      this.addServicePayItem(element);
    });

    this.getInvoiceTotalAmount();
  }

  public getData() {
    return this.Invoices.dataSource.data;
  }

  saveBillingClick(event, isNext?) {
    this.save(false, false);
  }
  onCancelBillingClick(event) {
    this.onCancelBilling.emit("billing");
  }

  private syncInvoicePaymentDetailsFromUi(): void {
    const uiRows =
      this.paymentComponent?.paymentmodeComponent?.tableComponent?.dataSource
        ?.data;

    if (!Array.isArray(uiRows)) return;

    // Ensure the model (`itemInvoice.invoicePaymentDetails`) reflects what's shown
    // in the payment table before we validate & save.
    const normalized = uiRows
      .filter((r) => r != null)
      .map((r: any) => {
        const received = Number(r.receivedAmount ?? 0);
        return {
          ...r,
          receivedAmount: Number.isFinite(received) ? received : 0,
        };
      })
      // Keep rows the user actually filled in: either a payment mode was selected,
      // or a non-zero amount was entered. A zero-amount row with a chosen mode is
      // valid for 0-collect partial settlements (full-due bills) — Bug 5497.
      // `paymentType` is the field used by the ModeOfPayment model (e.g. "Cash").
      .filter((r: any) => {
        const hasPaymentMode =
          r.paymentType ||
          r.paymentModeId ||
          r.paymentMode ||
          r.modeOfPaymentId ||
          r.modeOfPayment;
        const hasAmount = Number(r.receivedAmount ?? 0) > 0;
        return hasPaymentMode || hasAmount;
      });

    this.itemInvoice.invoicePaymentDetails = normalized;
  }

  save(preview: boolean, isPrint: boolean) {
    // Disable save button to prevent double-clicks
    const domEvent = (window as any)?.event;
    const button = domEvent?.target || domEvent?.srcElement;
    if (button && (button as HTMLElement).setAttribute) {
      (button as HTMLElement).setAttribute("disabled", "true");
    }
    var tokenValue = this.jwtHelperService.decodeToken(
      localStorage.getItem("access_token"),
    );
    if (tokenValue) {
      var permission = tokenValue.Permission;
      permission = JSON.parse(permission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "Billing & Sattlements" || x.Name == "CB",
      );
      var count = parseInt(getfilterPermistion.permission);
      if (this.common.getRights(count, 2)) {
        // Keep payment details in sync with what's entered in the UI.
        this.syncInvoicePaymentDetailsFromUi();

        if (
          !this.itemInvoice.patientId ||
          this.itemInvoice.patientId == "00000000-0000-0000-0000-000000000000"
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.MsgForSelectPatient"),
          );
          this.isOptionBtnDisable = false;
          if (button && (button as HTMLElement).removeAttribute) {
            (button as HTMLElement).removeAttribute("disabled");
          }
          return;
        }
        if (
          (!this.itemInvoice.appointmentId ||
            this.itemInvoice.appointmentId ==
            "00000000-0000-0000-0000-000000000000") &&
          this.isCreateInvoiceMode != "true"
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.MsgForSelectAppoitment"),
          );
          this.isOptionBtnDisable = false;
          if (button && (button as HTMLElement).removeAttribute) {
            (button as HTMLElement).removeAttribute("disabled");
          }
          return;
        }

        if (this.servicerateInValidate) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Billing.ServiceAmountInvalid"),
          );
          if (button && (button as HTMLElement).removeAttribute) {
            (button as HTMLElement).removeAttribute("disabled");
          }
          return;
        }

        if (
          this.itemInvoice.invoiceMasterDetail.settlementType ==
          "PartialSettlement"
        ) {
          this.invoiceWitoutPayment = true;
          this.itemInvoice.invoiceMasterDetail.totalInvoiceAmount =
            this.itemInvoice.invoicePayment.totalBillAmount;
          this.itemInvoice.invoiceMasterDetail.totalPayableAmount =
            this.itemInvoice.invoicePayment.totalAmount;
          this.itemInvoice.invoiceMasterDetail.netPayableAmount =
            this.itemInvoice.invoicePayment.totalBillAmount -
            this.itemInvoice.invoicePayment.totalAmount;

          if (
            !this.itemInvoice.invoiceMasterDetail.partialSettlementReason ||
            this.itemInvoice.invoiceMasterDetail.partialSettlementReason ==
            "" ||
            this.itemInvoice.invoiceMasterDetail.partialSettlementReason == null
          ) {
            this.formGroup
              .get("PartialSettlementReason")
              .setErrors({ require: true });
            this.formValidationService.showFailerToast(
              this.translationService.translate("BillingMain.PartialReasonReq"),
            );
            this.isOptionBtnDisable = false;
            if (button && (button as HTMLElement).removeAttribute) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            return;
          } else {
            this.itemInvoice.invoiceMasterDetail.partialSettlementReason =
              this.itemInvoice.invoiceMasterDetail.partialSettlementReason;
            this.formGroup.get("PartialSettlementReason").setErrors(null);
          }
          if (this.itemInvoice.invoicePayment.toBeCollected < 1) {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "BillingMain.ToBeCollectedValidate",
              ),
            );
            this.isOptionBtnDisable = false;
            if (button && (button as HTMLElement).removeAttribute) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            return;
          }
          if (
            this.itemInvoice.invoicePaymentDetails == undefined ||
            this.itemInvoice.invoicePaymentDetails.length === 0
          ) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Billing.PaymentMsg"),
            );
            this.isOptionBtnDisable = false;
            if (button && (button as HTMLElement).removeAttribute) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            return;
          }
        }
        this.formGroup.updateValueAndValidity();

        this.itemInvoice.code = "Auto generated";
        var token, decoded;
        this.itemInvoice.invoiceBy =
          this.common.getTokenValue("employeeId") != ""
            ? this.common.getTokenValue("employeeId")
            : "00000000-0000-0000-0000-000000000000";
        if (
          this.itemInvoice.invoiceBy === "00000000-0000-0000-0000-000000000000"
        ) {
          this.itemInvoice.invoiceBy = this.appointedDoctorId;
        }

        for (
          let i = this.itemInvoice.invoiceServiceDetails.length - 1;
          i >= 0;
          i--
        ) {
          const detail = this.itemInvoice.invoiceServiceDetails[i];
          if (
            detail.invoiceServiceItemDetails == null ||
            detail.invoiceServiceItemDetails.length === 0
          ) {
            this.itemInvoice.invoiceServiceDetails.splice(i, 1);
          }
        }
        token = localStorage.getItem("access_token");
        decoded = jwt_decode(token);
        //this.invoiceByDisplay = decoded.idp;
        this.formGroup.markAllAsTouched();
        this.submitted = true;
        var token, decoded;
        token = localStorage.getItem("access_token");
        decoded = jwt_decode(token);
        this.invoiceByDisplay = decoded.idp;
        if (this.formGroup.invalid) {
          this.isOptionBtnDisable = false;
          if (button && (button as HTMLElement).removeAttribute) {
            (button as HTMLElement).removeAttribute("disabled");
          }
          return;
        }
        if (
          this.itemInvoice.motherCrNo == undefined ||
          this.itemInvoice.appointmentId == ""
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "PatientOrder.PatientRequiredValidation",
            ),
          );
          this.isOptionBtnDisable = false;
          if (button && (button as HTMLElement).removeAttribute) {
            (button as HTMLElement).removeAttribute("disabled");
          }
          return;
        } else {
          if (this.itemInvoice.invoiceServiceDetails.length <= 0) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("BillingMain.ServicesNotFound"),
            );
            this.isOptionBtnDisable = false;
            if (button && (button as HTMLElement).removeAttribute) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            return;
          }
        }

        const { value: IsSettlement } = this.formGroup.controls["IsSettlement"];
        if (IsSettlement && this.invoiceWitoutPayment == false) {
          if (
            this.itemInvoice.invoicePaymentDetails == undefined ||
            this.itemInvoice.invoicePaymentDetails.length === 0
          ) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Billing.PaymentMsg"),
            );
            this.isOptionBtnDisable = false;
            if (button && (button as HTMLElement).removeAttribute) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            return;
          }
        } else if (
          this.itemInvoice.invoiceMasterDetail.settlementType !=
          "PartialSettlement"
        ) {
          this.itemInvoice.invoiceMasterDetail = new InvoiceMasterDetail();
          this.itemInvoice.invoiceMasterDetail.isSettlement = false;
          this.itemInvoice.invoiceMasterDetail.settlementType = "NoSettlement";
        }

        this.itemInvoice.invoicePaymentDetails.forEach((element) => {
          element.facilityId = this.itemInvoice.facilityId;
        });

        for (
          let index = 0;
          index < this.itemInvoice.invoiceServiceDetails.length;
          index++
        ) {
          const element = this.itemInvoice.invoiceServiceDetails[index];
          if (element.isPay == false) {
            this.itemInvoice.invoiceServiceDetails.splice(index, 1);
          }
        }

        if (
          this.itemInvoice.invoiceServiceDetails != undefined &&
          this.itemInvoice.invoiceServiceDetails != null &&
          this.itemInvoice.invoiceServiceDetails.length > 0
        ) {
          if (
            this.itemInvoice.invoiceServiceDetails.filter(
              (f) => f.isPay == false,
            ).length > 0
          ) {
            this.itemInvoice.invoiceMasterDetail.isSettlement = true;
            this.itemInvoice.invoiceMasterDetail.settlementType =
              "PartialSettlement";
          }
        }
        //for zero comment
        // if(this.itemInvoice.invoiceMasterDetail.isSettlement === true && this.itemInvoice.invoicePayment.toBeCollected != 0 && this.invoiceWitoutPayment == false) {
        if (
          this.itemInvoice.invoiceMasterDetail.settlementType ==
          "FullSettlement" &&
          this.itemInvoice.invoicePayment.toBeCollected != 0 &&
          this.invoiceWitoutPayment == false
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Billing.AmountNotMatch"),
          );
          this.isOptionBtnDisable = false;
          if (button && (button as HTMLElement).removeAttribute) {
            (button as HTMLElement).removeAttribute("disabled");
          }
          return;
        } else if (
          this.invoiceWitoutPayment == true &&
          this.itemInvoice.invoiceMasterDetail.settlementType !=
          "PartialSettlement"
        ) {
          this.itemInvoice.invoicePayment.toBeCollected =
            this.itemInvoice.invoicePayment.totalBillAmount;
          this.itemInvoice.invoicePayment.totalAmount = 0;
          this.itemInvoice.invoicePaymentDetails = [];
        }
        this.itemInvoice.inovicePaidAmount =
          this.itemInvoice.invoicePayment.totalAmount;

        if (this.invoiceWitoutPayment == true) {
          this.itemInvoice.invoiceMasterDetail.isSettlement == false;
        }
        if (
          this.itemInvoice.invoiceMasterDetail.isSettlement == false &&
          this.itemInvoice.invoiceMasterDetail.isSummaryInvoice == false
        ) {
          this.itemInvoice.invoicePaymentDetails = [];
        }

        if (
          this.itemInvoice.invoiceMasterDetail.isSettlement == false &&
          this.itemInvoice.invoiceMasterDetail.isSummaryInvoice == false
        ) {
          this.itemInvoice.invoicePaymentDetails = [];
        }

        if (
          this.itemInvoice.invoiceMasterDetail.isSettlement == false &&
          this.itemInvoice.invoiceMasterDetail.settlementType == "NoSettlement"
        ) {
          this.itemInvoice.invoicePaymentDetails = [];
        }

        if (
          this.itemInvoice.invoiceMasterDetail.settlementType ==
          "FullSettlement"
        ) {
          this.itemInvoice.invoiceMasterDetail.isSettlement = true;
        }
        if (this.itemInvoice.lastName)
          this.itemInvoice.name =
            this.itemInvoice.firstName + " " + this.itemInvoice.lastName;
        else this.itemInvoice.name = this.itemInvoice.firstName;
        if (this.itemInvoice.id) {
          this.billingService
            .update(this.itemInvoice, this.itemInvoice.id)
            .then(
              (response) => {
                this.formValidationService.showSuccessToast(
                  this.translationService.translate("Common.UpdateMsg"),
                );
                this.isOptionBtnDisable = false;

                if (
                  this.itemInvoice.invoiceMasterDetail.isSettlement === true &&
                  this.itemInvoice.invoiceMasterDetail.isGenerateInvoice ===
                  true
                ) {
                  this.statusIdsdisabled = false;
                }
              },
              (rejected: RejectedResponse) => {
                this.formValidationService.BindServerErrors(
                  this.formGroup,
                  rejected,
                );
              },
            );
        } else {
          var firstName = this.itemInvoice.firstName
            ? "-" + this.itemInvoice.firstName
            : "";
          var lastName = this.itemInvoice.lastName
            ? "-" + this.itemInvoice.lastName
            : "";

          this.itemInvoice.invoiceMasterDetail.isSettlement = true;
          // if(this.invoiceServiceItemDetail) {
          this.itemInvoice.taxAmount = this.invoiceServiceItemDetail.taxAmount;
          // Round off amount to 2 decimal places
          if (this.itemInvoice.invoicePayment.roundOffAmount) {
            this.itemInvoice.invoicePayment.roundOffAmount = parseFloat(
              this.itemInvoice.invoicePayment.roundOffAmount.toFixed(2),
            );
          }
          this.itemInvoice.roundoff =
            this.itemInvoice.invoicePayment.roundOffAmount;
          // }
          // Assign orderNumber to invoice before saving
          this.itemInvoice.orderNumber = this.orderNumber;
          this.billingService.create(this.itemInvoice).then(
            async (response) => {
              this.mainreportviewerComponentPath = "/reportviewer/mainreport/";
              this.decodeURI(response.id).then((qrresponse) => {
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
              });

              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg"),
              );

              await this.updateOrderStatusToBilled();

              // this.onCloseClick();
              this.isOptionBtnDisable = false;

              this.clearAll();
              if (
                this.itemInvoice.invoiceMasterDetail.isSettlement === true ||
                this.itemInvoice.invoiceMasterDetail.isGenerateInvoice === true
              ) {
                this.itemInvoice.code = response.code;
                var code = response.code ? response.code : "";
                this.generatedAppointmentid = response.appointmentId;
                this.itemInvoice.settlementId = response.settlementId;
                this.statusIdsdisabled = false;
                var date = this.datepipe.transform(
                  new Date(),
                  this.common.datepipeFormat,
                );
                var disDate = date.toString().replace("/", "");
                var displayDate = disDate.toString().replace("/", "")
                  ? "-" + disDate.toString().replace("/", "")
                  : "";
                if (response.id && preview == true) {
                  var tokenValue = this.jwtHelperService.decodeToken(
                    localStorage.getItem("access_token"),
                  );
                  if (tokenValue) {
                    var permission = tokenValue.Permission;
                    permission = JSON.parse(permission);
                    var getfilterPermistion = permission.find(
                      (x) => x.Name == "Billing Reports" || x.Name == "CB",
                    );
                    var count = parseInt(getfilterPermistion.permission);
                    this.invoiceId = response.id;
                    if (this.common.getRights(count, 16)) {
                      SwalLoaderUtility.showLoader(
                        this.translationService.translate("Common.Loading") || "Loading...",
                      );
                      this.printinvoiceorder
                        .invoiceData(response.id, "A4", "PREVIEW", "")
                        .then((htmlresponse) => {
                          this.contentdata = htmlresponse.uiBodyHtml;
                          this.pdfSrc =
                            "data:text/html;base64," +
                            htmlresponse.base64String;

                          this.fileNameOfPdf =
                            code + firstName + lastName + displayDate;
                          if (!this.isFromBilling) {
                            this.onSavePrintBilling.emit({
                              contentdata: this.contentdata,
                              htmlHeaderData: this.htmlHeaderData,
                              htmlFooterData: this.htmlFooterData,
                              fileNameOfPdf: this.fileNameOfPdf,
                            });
                          }

                          this.headerarray =
                            this.printinvoiceorder.facilityAddress;
                          var token, decoded;
                          token = localStorage.getItem("access_token");
                          decoded = jwt_decode(token);
                          this.printBy = decoded.idp;
                          this.currentdate = this.datepipe.transform(
                            new Date(),
                            this.commonmethod.dateTimepipeFormat,
                          );

                          this.isPreview = preview;
                          this.openview = true;
                          var pdfData = new generatePdfModel();
                          pdfData.uniqueId = response.id;
                          pdfData.bodyHtml = this.contentdata;
                          pdfData.footerHtml = this.footerstring;
                          pdfData.headerHtml = this.htmlHeaderData;
                          pdfData.pageCss = this.pageCss;
                          if (preview) {
                            this.isPopupOpen = true;
                          }
                          SwalLoaderUtility.hideLoader();

                          this.billingService
                            .pdfServiceGenerate(
                              response.id,
                              "A4",
                              "SAVE",
                              "BILLWITHRECEIPT",
                            )
                            .then((data) => {
                              this.pdfFileName = data.pdfbase64;
                              this.isPreview = preview;
                              this.openview = true;
                            });
                          // });
                          if (lastName) {
                            this.fileNameOfPdf =
                              this.itemInvoice.code +
                              "-" +
                              firstName +
                              "-" +
                              lastName +
                              "-" +
                              displayDate;
                          } else {
                            this.fileNameOfPdf =
                              this.itemInvoice.code +
                              "-" +
                              firstName +
                              "-" +
                              displayDate;
                          }
                        });
                    } else {
                      this.formValidationService.showFailerToast(
                        this.translationService.translate(
                          "Common.RoleRightsMsg",
                        ),
                      );
                    }
                  }
                } else if (
                  response.id &&
                  preview == false &&
                  this.isPopupOpen == false
                ) {
                  var tokenValue = this.jwtHelperService.decodeToken(
                    localStorage.getItem("access_token"),
                  );
                  if (tokenValue) {
                    var permission = tokenValue.Permission;
                    permission = JSON.parse(permission);
                    var getfilterPermistion = permission.find(
                      (x) => x.Name == "Billing Reports" || x.Name == "CB",
                    );
                    var count = parseInt(getfilterPermistion.permission);
                    if (this.common.getRights(count, 16)) {
                      SwalLoaderUtility.showLoader(
                        this.translationService.translate("Common.Loading") || "Loading...",
                      );
                      this.printinvoiceorder
                        .invoiceData(
                          response.id,
                          "A4",
                          "PREVIEW",
                          "BILLWITHRECEIPT",
                        )
                        .then((htmlresponse) => {
                          this.contentdata = htmlresponse.uiBodyHtml;

                          this.fileNameOfPdf =
                            code + firstName + lastName + displayDate;
                          if (!this.isFromBilling) {
                            this.onSavePrintBilling.emit({
                              contentdata: this.contentdata,
                              htmlHeaderData: this.htmlHeaderData,
                              htmlFooterData: this.htmlFooterData,
                              fileNameOfPdf: this.fileNameOfPdf,
                            });
                          }

                          this.headerarray =
                            this.printinvoiceorder.facilityAddress;
                          var token, decoded;
                          token = localStorage.getItem("access_token");
                          decoded = jwt_decode(token);
                          this.printBy = decoded.idp;
                          this.currentdate = this.datepipe.transform(
                            new Date(),
                            this.commonmethod.dateTimepipeFormat,
                          );

                          this.isPreview = false;
                          this.openview = false;
                          var pdfData = new generatePdfModel();
                          pdfData.uniqueId = response.id;
                          pdfData.bodyHtml = this.contentdata;
                          pdfData.footerHtml = this.footerstring;
                          pdfData.headerHtml = this.htmlHeaderData;
                          pdfData.pageCss = this.pageCss;
                          this.billingService
                            .pdfServiceGenerate(
                              response.id,
                              "A4",
                              "SAVE",
                              "BILLWITHRECEIPT",
                            )
                            .then((data) => {
                              this.pdfFileName = data.pdfbase64;
                              this.isPreview = false;
                              this.openview = false;
                              this.isPopupOpen = false;
                            });
                          SwalLoaderUtility.hideLoader();
                          if (lastName) {
                            this.fileNameOfPdf =
                              this.itemInvoice.code +
                              "-" +
                              firstName +
                              "-" +
                              lastName +
                              "-" +
                              displayDate;
                          } else {
                            this.fileNameOfPdf =
                              this.itemInvoice.code +
                              "-" +
                              firstName +
                              "-" +
                              displayDate;
                          }
                        });
                      // Component stays open after save
                    } else {
                      this.formValidationService.showFailerToast(
                        this.translationService.translate(
                          "Common.RoleRightsMsg",
                        ),
                      );
                    }
                  }
                }
              }
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected,
              );
            },
          );
        }

        // });
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.RoleRightsMsg"),
        );
      }
    }
  }

  private async updateOrderStatusToBilled(): Promise<void> {
    try {
      // Extract service IDs from the invoice service details
      const invoiceServiceIds = new Set<string>(
        this.itemInvoice.invoiceServiceDetails.reduce<string[]>(
          (acc, detail) => {
            if (detail.invoiceServiceItemDetails) {
              acc.push(
                ...detail.invoiceServiceItemDetails.map(
                  (item) => item.serviceId,
                ),
              );
            }
            return acc;
          },
          [],
        ),
      );
      this.patientorder = await this.sharedservice.getOrderByPatientId(
        this.itemInvoice.patientId,
      );
      // Filter pending or signed orders
      const pendingOrSignedOrders = this.patientorder.filter(
        (a) =>
          (a.orderStatus.toLowerCase() === "pending" ||
            a.orderStatus.toLowerCase() === "signed") &&
          a.visitTypeId.toLowerCase() === "outpatient",
      );

      // Update billedStatus for relevant order details
      for (const orderItem of pendingOrSignedOrders) {
        let needsUpdate = false;

        for (const detail of orderItem.orderdetails) {
          if (
            (detail.moduleName === "laboratory" ||
              detail.moduleName === "otherServices") &&
            detail.otherDetail != null &&
            detail.billedStatus !== "BILLED"
          ) {
            const otherDetail = JSON.parse(detail.otherDetail);
            if (invoiceServiceIds.has(otherDetail.serviceId)) {
              detail.billedStatus = "BILLED";
              needsUpdate = true;
            }
          }
        }
        if (needsUpdate) {
          await this.sharedservice.updateOtherOrder(orderItem);
        }
      }

      console.log("Order status updated to BILLED successfully.");
    } catch (error) {
      console.error("Error updating order status to BILLED:", error);
    }
  }

  downloadPdf(base64String, fileName) {
    const source = `data:application/pdf;base64,${base64String}`;
    const link = document.createElement("a");
    link.href = source;
    link.download = `${fileName}.pdf`;
    link.click();
  }

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }

  decodeURI(invoiceId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "bill";
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedservice
        .getEncodeDatareportdata(
          this.modulename,
          invoiceId,
          this.usertenantid,
          "false",
        )
        .then((reportresponse) => {
          this.qrcodeviewer = reportresponse;
          resolve(this.qrcodeviewer);
        });
    });
  }

  public async onVisitNumberchange(event) {
    if (!this.opdBedClassId && this.isTariff) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.OpdClassReq"),
      );
      // return;
    }
    this.visitdata = event;
    this.appointedDoctorId = event?.doctorId;
    if (
      event.visitNumberId == undefined ||
      event.visitNumberId == "" ||
      event.visitNumberId == null
    ) {
      this.itemInvoice.invoicePayment = new InvoicePayment();
    }

    if (!this.disabledpatientinfo) {
      this.itemInvoice.invoicePayment = new InvoicePayment();
      this.itemInvoice.invoiceServiceDetails = [];
      this.invoiceOrderPandingServiceItemList = [];
      this.getPateintOrder();
      this.paymentComponent.setItemPaymentValue(
        this.itemInvoice.invoicePayment.toBeCollected,
      );
    } else {
      this.taxConfigurationService
        .gettax(this.itemInvoice.facilityId)
        .then((response) => {
          this.serviceTax = response ? response.serviceTax : 0;
          this.getPateintOrder();
        });
    }

    if (event.appointmentId) {
      await this.getVisitEntry(event.appointmentId);
    }

    if (!this.isRemoveInvioce && this.visitEntryData) {
      await this.getAppointmentData(this.visitEntryData[0].refId);
      this.billingItemComponent.clearItem();
      this.itemInvoice.invoiceLocation = this.visitEntryData[0].departmentId;

      if (this.appointmentDetails && !this.itemInvoice.organisationId) {
        this.itemInvoice.organisationId =
          this.appointmentDetails.patienteligibilitydetailModel.organisationId;
        this.itemInvoice.organizationName =
          this.appointmentDetails.patienteligibilitydetailModel.eligibilityName;
      }
      if (!this.itemInvoice.organisationId && this.isTariff) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Billing.EligibilityReq"),
        );
      }
      if (this.isTariff) this.getorganisationData();
      console.log(this.itemInvoice);

      this.itemInvoice.invoiceServiceDetails = [];
      this.itemInvoice.invoicePaymentDetails = [];

      this.billingService
        .fetchOdata(
          "patientId eq " + this.itemInvoice.patientId,
          "appointmentId",
        )
        .then((response: any) => {
          this.IsPatientData = response.value;
          if (this.IsPatientData.length === 0) {
            this.sharedservice
              .getpatientlist(
                "id eq " + this.itemInvoice.patientId,
                "registrationtypeId",
              )
              .then((response: any) => {
                this.RegistrationtypeId = response.value[0].registrationtypeId;
                this.sharedservice
                  .getRegistrationtype(this.RegistrationtypeId)
                  .then((response) => {
                    this.registrationService = response;
                    if (
                      this.registrationService.chargeRegistrationFee != false
                    ) {
                      const sid =
                        this.registrationService.patientRegistrationFeeDetail
                          .length > 0
                          ? this.registrationService
                            .patientRegistrationFeeDetail[0].serviceId
                          : "";
                      if (sid && !this.IsServiceChargePaid(sid)) {
                        this.taxConfigurationService
                          .gettax(this.itemInvoice.facilityId)
                          .then((response) => {
                            this.serviceTax = response
                              ? response.serviceTax
                              : 0;
                            if (this.isTariff) {
                              if (
                                this.itemInvoice.organisationId &&
                                this.opdBedClassId
                              ) {
                                if (!this.IsServiceChargePaid(sid)) {
                                  this.GetServiceData(sid);
                                }
                              }
                            } else {
                              if (!this.IsServiceChargePaid(sid)) {
                                this.GetServiceData(sid);
                              }
                            }
                          })
                          .catch((reason) => {
                            if (this.isTariff) {
                              if (
                                this.itemInvoice.organisationId &&
                                this.opdBedClassId
                              ) {
                                if (!this.IsServiceChargePaid(sid)) {
                                  this.GetServiceData(sid);
                                }
                              }
                            } else {
                              if (!this.IsServiceChargePaid(sid)) {
                                this.GetServiceData(sid);
                              }
                            }
                          });
                      }
                    }
                  });
              });
          }
        });

      this.sharedservice
        .getOrderByPatientIdVisitNumber(
          this.itemInvoice.patientId,
          this.itemInvoice.appointmentId,
          "Signed",
        )
        .then((response: any) => {
          this.GetTaxData(this.itemInvoice.facilityId).then(async () => {
            if (response != null && response) {
              if (!response.length) {
                response.length = 1;
              }
              if (
                response.orderStatus.toLowerCase() == "pending" &&
                !this.isRemoveInvioce
              ) {
                response.length = 0;
              }

              const serviceIds = new Set<string>();

              for (let index = 0; index < response.length; index++) {
                const servicegroupitem = response.orderdetails.filter(
                  (f) =>
                    (f.moduleName == "laboratory" ||
                      f.moduleName == "otherServices") &&
                    f.otherDetail != null &&
                    f.billedStatus != "BILLED",
                );

                this.itemInvoice.facilityId = response.facilityId;
                for (let child = 0; child < servicegroupitem.length; child++) {
                  const servicegroup = JSON.parse(
                    servicegroupitem[child].otherDetail,
                  );
                  const serviceId = servicegroup.serviceId;

                  serviceIds.add(serviceId);
                  if (this.isTariff) {
                    await this.getbaseRatebyService(serviceId);
                    if (this.testPrice > 0) {
                      var servicegrouptotalamount = 0;
                      if (!servicegroup.totalPrice) {
                        servicegroup.totalPrice = 0;
                      }
                      if (this.isTariff && this.itemInvoice.organisationId) {
                        servicegrouptotalamount = this.testPrice;
                      } else {
                        servicegrouptotalamount = servicegroup.totalPrice;
                      }

                      let serviceGroupName = "";

                      if (this.ServiceGroupItems.length > 0) {
                        const serviceGroupItem = this.ServiceGroupItems.find(
                          (x) => x.id === servicegroup.serviceGroupId,
                        );
                        if (serviceGroupItem != undefined) {
                          serviceGroupName = serviceGroupItem.displayName;
                        }
                      }

                      if (!this.itemInvoice.invoiceServiceDetails) {
                        this.itemInvoice.invoiceServiceDetails = [];
                      }

                      this.invoiceServiceDetail = new InvoiceServiceDetail();
                      this.invoiceServiceDetail.serviceGroupId =
                        servicegroup.serviceGroupId;
                      this.invoiceServiceDetail.serviceGroupName =
                        serviceGroupName;
                      this.invoiceServiceDetail.totalAmount =
                        servicegrouptotalamount;
                      this.invoiceServiceDetail.isPay = true;

                      const isPresent =
                        this.itemInvoice.invoiceServiceDetails.some(
                          (el) =>
                            el.serviceGroupId === servicegroup.serviceGroupId,
                        );

                      if (
                        isPresent == false &&
                        servicegroup.serviceGroupId &&
                        serviceGroupName != ""
                      ) {
                        this.invoiceServiceGroupComponent.addItem(
                          this.invoiceServiceDetail,
                        );
                      }
                    }
                  } else {
                    const found = await this.checkChargeble(serviceId);
                    if (found) {
                      var servicegrouptotalamount = 0;
                      if (!servicegroup.totalPrice) {
                        servicegroup.totalPrice = 0;
                      } else {
                        servicegrouptotalamount = servicegroup.totalPrice;
                      }

                      let serviceGroupName = "";

                      if (this.ServiceGroupItems.length > 0) {
                        const serviceGroupItem = this.ServiceGroupItems.find(
                          (x) => x.id === servicegroup.serviceGroupId,
                        );
                        if (serviceGroupItem != undefined) {
                          serviceGroupName = serviceGroupItem.displayName;
                        }
                      }

                      if (!this.itemInvoice.invoiceServiceDetails) {
                        this.itemInvoice.invoiceServiceDetails = [];
                      }

                      this.invoiceServiceDetail = new InvoiceServiceDetail();
                      this.invoiceServiceDetail.serviceGroupId =
                        servicegroup.serviceGroupId;
                      this.invoiceServiceDetail.serviceGroupName =
                        serviceGroupName;
                      this.invoiceServiceDetail.totalAmount =
                        servicegrouptotalamount;
                      this.invoiceServiceDetail.isPay = true;

                      const isPresent =
                        this.itemInvoice.invoiceServiceDetails.some(
                          (el) =>
                            el.serviceGroupId === servicegroup.serviceGroupId,
                        );

                      if (
                        isPresent == false &&
                        servicegroup.serviceGroupId &&
                        serviceGroupName != ""
                      ) {
                        this.invoiceServiceGroupComponent.addItem(
                          this.invoiceServiceDetail,
                        );
                      }
                    }
                  }
                }

                for (
                  let index = 0;
                  index < this.itemInvoice.invoiceServiceDetails.length;
                  index++
                ) {
                  const serviceGroupId =
                    this.itemInvoice.invoiceServiceDetails[index]
                      .serviceGroupId;
                  for (
                    let child = 0;
                    child < servicegroupitem.length;
                    child++
                  ) {
                    const otherDetail = JSON.parse(
                      servicegroupitem[child].otherDetail,
                    );
                    let serviceitemId = otherDetail.serviceId;
                    let serviceItemName = "Not found";
                    let doctorName = "Not found";
                    let doctorId = "00000000-0000-0000-0000-000000000000";
                    let serviceGroupPrice = 0;
                    if (this.isTariff)
                      await this.getbaseRatebyService(otherDetail.serviceId);
                    if (this.OtherService.length > 0) {
                      const investigation = this.OtherService.find(
                        (x) => x.id === serviceitemId,
                      );
                      if (investigation != undefined) {
                        serviceItemName = investigation.displayName;
                        serviceitemId = investigation.id;
                      }
                    }
                    if (this.isTariff) {
                      if (this.testPrice > 0) {
                        if (
                          this.OtherService.length > 0 &&
                          servicegroupitem[child].moduleName.toLowerCase() ==
                          "otherservices"
                        ) {
                          const investigation = this.OtherService.find(
                            (x) => x.id === serviceitemId,
                          );
                          if (investigation != undefined) {
                            serviceItemName = investigation.displayName;
                            serviceitemId = investigation.id;
                          }
                        }

                        if (this.DoctorItems.length > 0) {
                          const doctor = this.DoctorItems.find(
                            (x) => x.id === response.doctorId,
                          );
                          if (doctor != undefined) {
                            doctorName = doctor.displayName;
                            doctorId = doctor.id;
                          }
                        }
                        const servicegroup = JSON.parse(
                          servicegroupitem[child].otherDetail,
                        );
                        const serviceGroupItemIndex =
                          this.itemInvoice.invoiceServiceDetails.findIndex(
                            (x) => x.serviceGroupId == serviceGroupId,
                          );
                        this.invoiceServiceItemDetail =
                          new InvoiceServiceItemDetail();
                        if (!servicegroup.testPrice) {
                          servicegroup.testPrice = 0;
                        }
                        if (this.isTariff && this.itemInvoice.organisationId) {
                          servicegroup.testPrice = this.testPrice;
                        }
                        if (servicegroup.serviceGroupId != serviceGroupId) {
                          continue;
                        }

                        this.invoiceServiceItemDetail.isCancel = false;
                        this.invoiceServiceItemDetail.rendered = false;
                        this.invoiceServiceItemDetail.isPay = false;
                        this.invoiceServiceItemDetail.discount = 0.0;
                        this.invoiceServiceItemDetail.taxAmount = 0.0;
                        this.invoiceServiceItemDetail.requisitionNumber =
                          response.code;
                        this.invoiceServiceItemDetail.serviceDate =
                          response.orderDate;
                        this.invoiceServiceItemDetail.displayserviceDate =
                          new Date(response.orderDate);
                        const otherdetail = JSON.parse(
                          servicegroupitem[child].otherDetail,
                        );
                        this.invoiceServiceItemDetail.serviceName =
                          serviceItemName;
                        this.invoiceServiceItemDetail.serviceId = serviceitemId;
                        this.invoiceServiceItemDetail.quantity =
                          servicegroup.quantity ? servicegroup.quantity : 1;
                        this.invoiceServiceItemDetail.price =
                          servicegroup.testPrice;
                        this.invoiceServiceItemDetail.price =
                          Math.round(
                            (this.invoiceServiceItemDetail.price +
                              Number.EPSILON) *
                            100,
                          ) / 100;
                        this.invoiceServiceItemDetail.netamonunt =
                          Math.round(
                            (this.invoiceServiceItemDetail.price *
                              this.invoiceServiceItemDetail.quantity +
                              Number.EPSILON) *
                            100,
                          ) / 100;
                        this.invoiceServiceItemDetail.investigationId =
                          servicegroupitem[child].moduleId;
                        this.invoiceServiceItemDetail.orderId =
                          servicegroupitem[child].orderId;
                        this.invoiceServiceItemDetail.isVariableService =
                          this.isVariable;
                        this.invoiceServiceItemDetail.isServiceDisable =
                          this.isAllowMultiple;

                        if (
                          this.serviceTax != undefined &&
                          this.serviceTax != 0
                        ) {
                          this.invoiceServiceItemDetail.taxAmount =
                            Math.round(
                              ((this.invoiceServiceItemDetail.netamonunt *
                                this.serviceTax) /
                                100 +
                                Number.EPSILON) *
                              100,
                            ) / 100;
                        }

                        this.invoiceServiceItemDetail.amount =
                          Math.round(
                            (this.invoiceServiceItemDetail.netamonunt +
                              this.invoiceServiceItemDetail.taxAmount +
                              Number.EPSILON) *
                            100,
                          ) / 100;
                        this.invoiceServiceItemDetail.orderingConsultantId = doctorId;
                        this.invoiceServiceItemDetail.serviceDoctorName = doctorName;
                        this.invoiceServiceItemDetail.serviceGroupId =
                          servicegroup.serviceGroupId;

                        this.invoiceServiceItemDetail.docShrAppFlag = "NO";
                        this.invoiceServiceItemDetail.docShrAmtPrcntFlag = null;
                        this.invoiceServiceItemDetail.docShrPrcnt = 0;
                        this.invoiceServiceItemDetail.docShrAmtSingleService = 0;
                        this.invoiceServiceItemDetail.docShrAmt = 0;
                        this.invoiceServiceItemDetail.shrDocId = null;
                        if (
                          !this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].invoiceServiceItemDetails
                        ) {
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].invoiceServiceItemDetails = [];
                        }
                        const foundService =
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].invoiceServiceItemDetails.find(
                            (x) => x.serviceId == serviceitemId,
                          );
                        if (
                          (!foundService &&
                            this.itemInvoice.invoiceServiceDetails[
                              serviceGroupItemIndex
                            ].serviceGroupName.toLowerCase() ==
                            servicegroupitem[
                              child
                            ].moduleName.toLowerCase()) ||
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].serviceGroupId == otherdetail.serviceGroupId
                        ) {
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].invoiceServiceItemDetails.push(
                            this.invoiceServiceItemDetail,
                          );
                          for (
                            let i =
                              this.itemInvoice.invoiceServiceDetails.length - 1;
                            i >= 0;
                            i--
                          ) {
                            const detail =
                              this.itemInvoice.invoiceServiceDetails[i];
                            if (
                              detail.invoiceServiceItemDetails?.length === 0
                            ) {
                              this.itemInvoice.invoiceServiceDetails.splice(
                                i,
                                1,
                              );
                            }
                          }
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].totalAmount =
                            serviceGroupPrice +
                            this.invoiceServiceItemDetail.amount;
                          this.addServicePayItem(
                            this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                            ],
                          );
                        }
                      }
                    } else {
                      const found = await this.checkChargeble(serviceitemId);
                      if (found) {
                        if (
                          this.OtherService.length > 0 &&
                          servicegroupitem[child].moduleName.toLowerCase() ==
                          "otherservices"
                        ) {
                          const investigation = this.OtherService.find(
                            (x) => x.id === serviceitemId,
                          );
                          if (investigation != undefined) {
                            serviceItemName = investigation.displayName;
                            serviceitemId = investigation.id;
                          }
                        }

                        if (this.DoctorItems.length > 0) {
                          const doctor = this.DoctorItems.find(
                            (x) => x.id === response.doctorId,
                          );
                          if (doctor != undefined) {
                            doctorName = doctor.displayName;
                            doctorId = doctor.id;
                          }
                        }
                        const servicegroup = JSON.parse(
                          servicegroupitem[child].otherDetail,
                        );
                        const serviceGroupItemIndex =
                          this.itemInvoice.invoiceServiceDetails.findIndex(
                            (x) => x.serviceGroupId == serviceGroupId,
                          );
                        this.invoiceServiceItemDetail =
                          new InvoiceServiceItemDetail();
                        if (!servicegroup.testPrice) {
                          servicegroup.testPrice = 0;
                        }
                        if (servicegroup.serviceGroupId != serviceGroupId) {
                          continue;
                        }

                        this.invoiceServiceItemDetail.isCancel = false;
                        this.invoiceServiceItemDetail.rendered = false;
                        this.invoiceServiceItemDetail.isPay = false;
                        this.invoiceServiceItemDetail.discount = 0.0;
                        this.invoiceServiceItemDetail.taxAmount = 0.0;
                        this.invoiceServiceItemDetail.requisitionNumber =
                          response.code;
                        this.invoiceServiceItemDetail.serviceDate =
                          response.orderDate;
                        this.invoiceServiceItemDetail.displayserviceDate =
                          new Date(response.orderDate);
                        const otherdetail = JSON.parse(
                          servicegroupitem[child].otherDetail,
                        );
                        this.invoiceServiceItemDetail.serviceName =
                          serviceItemName;
                        this.invoiceServiceItemDetail.serviceId = serviceitemId;
                        this.invoiceServiceItemDetail.quantity =
                          servicegroup.quantity ? servicegroup.quantity : 1;
                        this.invoiceServiceItemDetail.price =
                          servicegroup.testPrice;
                        this.invoiceServiceItemDetail.price =
                          Math.round(
                            (this.invoiceServiceItemDetail.price +
                              Number.EPSILON) *
                            100,
                          ) / 100;
                        this.invoiceServiceItemDetail.netamonunt =
                          Math.round(
                            (this.invoiceServiceItemDetail.price *
                              this.invoiceServiceItemDetail.quantity +
                              Number.EPSILON) *
                            100,
                          ) / 100;
                        this.invoiceServiceItemDetail.investigationId =
                          servicegroupitem[child].moduleId;
                        this.invoiceServiceItemDetail.orderId =
                          servicegroupitem[child].orderId;
                        this.invoiceServiceItemDetail.isVariableService =
                          this.isVariable;
                        this.invoiceServiceItemDetail.isServiceDisable =
                          this.isAllowMultiple;

                        if (
                          this.serviceTax != undefined &&
                          this.serviceTax != 0
                        ) {
                          this.invoiceServiceItemDetail.taxAmount =
                            Math.round(
                              ((this.invoiceServiceItemDetail.netamonunt *
                                this.serviceTax) /
                                100 +
                                Number.EPSILON) *
                              100,
                            ) / 100;
                        }

                        this.invoiceServiceItemDetail.amount =
                          Math.round(
                            (this.invoiceServiceItemDetail.netamonunt +
                              this.invoiceServiceItemDetail.taxAmount +
                              Number.EPSILON) *
                            100,
                          ) / 100;
                        this.invoiceServiceItemDetail.orderingConsultantId =
                          doctorId;
                        this.invoiceServiceItemDetail.serviceDoctorName =
                          doctorName;
                        this.invoiceServiceItemDetail.serviceGroupId =
                          servicegroup.serviceGroupId;

                        this.invoiceServiceItemDetail.docShrAppFlag = "NO";
                        this.invoiceServiceItemDetail.docShrAmtPrcntFlag = null;
                        this.invoiceServiceItemDetail.docShrPrcnt = 0;
                        this.invoiceServiceItemDetail.docShrAmtSingleService = 0;
                        this.invoiceServiceItemDetail.docShrAmt = 0;
                        this.invoiceServiceItemDetail.shrDocId = null;
                        if (
                          !this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].invoiceServiceItemDetails
                        ) {
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].invoiceServiceItemDetails = [];
                        }
                        const foundService =
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].invoiceServiceItemDetails.find(
                            (x) => x.serviceId == serviceitemId,
                          );
                        if (
                          (!foundService &&
                            this.itemInvoice.invoiceServiceDetails[
                              serviceGroupItemIndex
                            ].serviceGroupName.toLowerCase() ==
                            servicegroupitem[
                              child
                            ].moduleName.toLowerCase()) ||
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].serviceGroupId == otherdetail.serviceGroupId
                        ) {
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].invoiceServiceItemDetails.push(
                            this.invoiceServiceItemDetail,
                          );
                          for (
                            let i =
                              this.itemInvoice.invoiceServiceDetails.length - 1;
                            i >= 0;
                            i--
                          ) {
                            const detail =
                              this.itemInvoice.invoiceServiceDetails[i];
                            if (
                              detail.invoiceServiceItemDetails?.length === 0
                            ) {
                              this.itemInvoice.invoiceServiceDetails.splice(
                                i,
                                1,
                              );
                            }
                          }
                          this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                          ].totalAmount =
                            serviceGroupPrice +
                            this.invoiceServiceItemDetail.amount;
                          this.addServicePayItem(
                            this.itemInvoice.invoiceServiceDetails[
                            serviceGroupItemIndex
                            ],
                          );
                        }
                      }
                    }
                  }
                }
              }

              const serviceIdsString = Array.from(serviceIds).join(",");

              await this.BindInvestigationData(serviceIdsString);
            }
          });
        });

      this.itemInvoice.facilityId = this.visitEntryData[0].facilityId;
      this.sharedservice
        .getfacilitylist(
          "id eq " + this.itemInvoice.facilityId,
          "basecurrencyId,displayName,id,name",
        )
        .then((response: any) => {
          this.paymentService.setCurrencyIdOnPaymentSection.next(
            response.value[0].basecurrencyid,
          );
        });

      this.taxConfigurationService
        .gettax(this.itemInvoice.facilityId)
        .then((response) => {
          this.serviceTax = response ? response.serviceTax : 0;
          if (this.isTariff) {
            if (this.itemInvoice.organisationId && this.opdBedClassId) {
              if (
                this.appointmentDetail &&
                this.appointmentDetail.serviceId &&
                !this.IsServiceChargePaid(this.appointmentDetail.serviceId)
              ) {
                this.GetServiceData(
                  this.appointmentDetail.serviceId,
                  false,
                  true,
                );
              }
            }
          } else {
            if (
              this.appointmentDetail &&
              this.appointmentDetail.serviceId &&
              !this.IsServiceChargePaid(this.appointmentDetail.serviceId)
            ) {
              this.GetServiceData(
                this.appointmentDetail.serviceId,
                false,
                true,
              );
            }
          }
        })
        .catch((reason) => {
          if (this.isTariff) {
            if (this.itemInvoice.organisationId && this.opdBedClassId) {
              if (
                this.appointmentDetail &&
                this.appointmentDetail.serviceId &&
                !this.IsServiceChargePaid(this.appointmentDetail.serviceId)
              ) {
                this.GetServiceData(
                  this.appointmentDetail.serviceId,
                  false,
                  true,
                );
              }
            }
          } else {
            if (
              this.appointmentDetail &&
              this.appointmentDetail.serviceId &&
              !this.IsServiceChargePaid(this.appointmentDetail.serviceId)
            ) {
              this.GetServiceData(
                this.appointmentDetail.serviceId,
                false,
                true,
              );
            }
          }
        });
    }
  }

  IsServiceChargePaid(serviceId: string) {
    var IsServicepaid = false;
    if (this.GetInvoiceDetailByAppId.length > 0) {
      this.GetInvoiceDetailByAppId.forEach((invoice) => {
        invoice.invoiceServiceDetails.forEach((sgdetail) => {
          sgdetail.invoiceServiceItemDetails.forEach((element) => {
            if (serviceId === element.serviceId) {
              IsServicepaid = true;
            }
          });
        });
      });
    }
    return IsServicepaid;
  }
  async getInvoiceTotalAmount(isQty: boolean = false, event?: any) {

    var invoicetotalAmount = 0.0;
    this.itemInvoice.invoiceServiceDetails.forEach((element) => {
      var grouptotal = 0.0;

      if (element.invoiceServiceItemDetails) {
        element.invoiceServiceItemDetails.forEach((x: any) => {
          if (isQty) {
            this.paymentComponent.paymentmodeComponent.tableComponent.dataSource.data =
              [];
            this.itemInvoice.invoicePaymentDetails = [];
            if (event && event.serviceId == x.serviceId) {
              x.quantity = event.quantity;
            }
            x.netamonunt = x.price * x.quantity;
            x.amount =
              Math.round((x.netamonunt + x.taxAmount + Number.EPSILON) * 100) /
              100;
            x.displaynetamonunt = this._decimalPipe.transform(
              Number(x.netamonunt),
              "1.2-2",
            );
            x.displayamount = this._decimalPipe.transform(
              Number(x.amount),
              "1.2-2",
            );


            if (x.docShrAmtPrcntFlag === "Percentage" && x.docShrPrcnt > 0) {
              x.docShrAmt = (x.netamonunt * x.docShrPrcnt) / 100;
            } else if (x.docShrAmtPrcntFlag === "Amount" && x.docShrAmtSingleService > 0) {
              x.docShrAmt = x.quantity * x.docShrAmtSingleService;
            }

            if (x.docShrAmt && x.docShrAmt > 0) {
              x.displayDocShrAmt = this._decimalPipe.transform(
                Number(x.docShrAmt),
                "1.2-2",
              );
            } else {
              x.docShrAmt = 0;
              x.displayDocShrAmt = "0.00";
            }
          }
          invoicetotalAmount =
            parseFloat(invoicetotalAmount.toString()) +
            parseFloat(x.amount.toString());
          grouptotal =
            parseFloat(grouptotal.toString()) + parseFloat(x.amount.toString());

        });
      }
      element.totalAmount = grouptotal;
    });
    var toBeCollected = invoicetotalAmount;
    this.invoiceNetAmount = invoicetotalAmount;
    this.itemInvoice.invoicePayment.totalBillAmount = invoicetotalAmount;
    var receivedAmount = 0;
    if (
      this.itemInvoice.invoicePaymentDetails != undefined &&
      this.itemInvoice.invoicePaymentDetails.length > 0
    ) {
      this.itemInvoice.invoicePaymentDetails.forEach((element) => {
        ((receivedAmount = receivedAmount + element.receivedAmount),
          (element.facilityId = this.itemInvoice.facilityId));
      });
    }

    if (
      this.itemInvoice.invoiceDiscount &&
      this.itemInvoice.invoiceDiscount.discountAmount
    ) {
      toBeCollected =
        toBeCollected - this.itemInvoice.invoiceDiscount.discountAmount;
    }
    this.itemInvoice.invoicePayment.discountAmount =
      this.itemInvoice.invoiceDiscount.discountAmount;
    this.itemInvoice.invoicePayment.totalAmount = receivedAmount;
    this.itemInvoice.invoicePayment.toBeCollected =
      toBeCollected - receivedAmount;

    if (
      this.paymentComponent &&
      this.paymentComponent.paymentmodeComponent &&
      receivedAmount > 0
    ) {
      const originalToBeCollected = toBeCollected;
      const roundedAmount =
        this.paymentComponent.paymentmodeComponent.applyRoundOffToAmount(
          originalToBeCollected,
        );
      const roundOffDifference = roundedAmount - originalToBeCollected;
      this.itemInvoice.invoicePayment.roundOffAmount = roundOffDifference;
    }

    this.paymentComponent.setItemPaymentValue(
      this.itemInvoice.invoicePayment.totalBillAmount,
    );
    if (this.itemInvoice.appointmentId) {
      await this.bindDepositPaymentDetails(
        this.itemInvoice.patientId,
        this.itemInvoice.appointmentId,
      );
    }

  }

  addServicePayItem(event: InvoiceServiceDetail) {
    for (var i = 0; i < event.invoiceServiceItemDetails.length; i++) {
      const serviceItem = event.invoiceServiceItemDetails[i];

      console.log('Adding service item to billing grid:', {
        serviceName: serviceItem.serviceName,
        shrDocId: serviceItem.shrDocId,
        consultantdocid: serviceItem.consultantdocid,
        serviceDoctorName: serviceItem.serviceDoctorName,
        orderingConsultantId: serviceItem.orderingConsultantId,
        additemDoctorId: this.additem.doctorId,
        primaryConsultantId: this.itemInvoice.doctorId,
        docShrAppFlag: serviceItem.docShrAppFlag,
        docShrAmtPrcntFlag: serviceItem.docShrAmtPrcntFlag,
        docShrPrcnt: serviceItem.docShrPrcnt,
        docShrAmt: serviceItem.docShrAmt,
        netAmount: serviceItem.netamonunt
      });

      if (this.billingItemComponent)
        this.billingItemComponent.addItem(serviceItem);

      this.itemInvoice.invoiceMasterDetail.settlementType = "FullSettlement";
    }
    this.getInvoiceTotalAmount();

    setTimeout(() => {
      this.refreshDoctorShareAmounts();
    }, 100);

  }

  OnAddBankfun(event) {
    this.bankName = event;
    this.modalReference = this.modalService.open(this.bankcontent, {
      size: "lg",
    });
  }

  fetchData(event) {
    this.allServiceData = event;
    this.itemInvoice.allService = this.allServiceData;
    this.itemInvoice.invoiceDiscount.discountAmount =
      this.allServiceData.reduce(
        (sum, item) => sum + parseFloat(item.discount),
        0,
      );
  }

  onCodeChange(code) {
    this.itemInvoice.code = code;
  }
  modalClose() {
    this.modalReference.close();
  }

  seteligibilityData() {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { },
    );
  }

  async OnModalContentClose() {
    this.modalReference.close("modalsection");
    this.billingItemComponent.clearItem();
    this.itemInvoice.invoiceServiceDetails = [];
    await this.getorganisationData();
    this.onVisitNumberchange(this.visitdata);
  }

  OnBankSubmitCancelClick(event: any) {
    this.bankservice.fetchOdata("", "").then((response: any) => {
      this.paymentComponent.paymentmodeComponent.bankData = response.value;
      this.paymentComponent.paymentmodeComponent.setBankName(
        this.paymentComponent.paymentmodeComponent.bankData,
      );
    });
  }

  getpatientcode(patid) {
    this.sharedservice.getPatientregistration(patid).then((response) => {
      this.itemInvoice.patientcode = response.code;
    });
  }

  GetServiceData(
    id: string,
    isAddServise?,
    isAppoinmentService?,
    investigationId?,
    selectedDoctorId?: string,
    doctorShareData?: any
  ) {
    console.log('GetServiceData - Start:', {
      serviceId: id,
      additemDoctorId: this.additem.doctorId,
      primaryConsultantId: this.itemInvoice.doctorId,
      isAddServise: isAddServise
    });

    if (this.itemInvoice.invoiceServiceDetails?.length > 0) {
      var isfound = this.checkService(id);
      if (isfound) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.NameExist"),
        );
        return;
      }
    }
    this.sharedservice.getService(id).then(async (response: any) => {
      var serviceTypeArray = JSON.parse(response.serviceInformation.serviceIds);
      const hasVariableTariff =
        Array.isArray(serviceTypeArray) &&
        serviceTypeArray.some(
          (x) =>
            x?.id != null &&
            x.id.toString().toUpperCase() === "VARIABLETARIFFPRICE",
        );
      if (serviceTypeArray != null) {
        var isChargable = serviceTypeArray.filter(
          (x) => x.id.toString().toUpperCase() == "CHARGEABLE",
        );

        var isALLOWMULTIPLE = serviceTypeArray.filter(
          (x) => x.id.toString().toUpperCase() == "ALLOWMULTIPLE",
        );
        var isDefaultRendered = serviceTypeArray.filter(
          (x) => x.id.toString().toUpperCase() == "DEFAULTRENDERED",
        );

        if (isALLOWMULTIPLE?.length <= 0) {
          this.isAllowDuplicateService = true;
        } else {
          this.isAllowDuplicateService = false;
        }

        if (isChargable.length > 0) {
          var servicegrouptotalamount = 0;
          this.itemInvoice.allPay = true;
          if (
            this.itemInvoice.invoiceServiceDetails == undefined ||
            this.itemInvoice.invoiceServiceDetails == null
          ) {
            this.itemInvoice.invoiceServiceDetails = [];
          }
          var serviceGroupName = "";
          if (this.ServiceGroupItems.length > 0) {
            var serviceGroupItem = this.ServiceGroupItems.find(
              (x) => x.id === response.serviceGroupId,
            );
            if (serviceGroupItem != undefined) {
              serviceGroupName = serviceGroupItem.displayName;
            }
          }
          if (this.isTariff) await this.getbaseRatebyService(id);
          let tarrifprince = 0;
          if (response.doctorWiseTarrif?.length > 0) {
            if (this.appointmentDetail) {
              tarrifprince = response.doctorWiseTarrif.find(
                (x) => x.doctorId == this.appointmentDetail.doctorId,
              )
                ? response.doctorWiseTarrif.find(
                  (x) => x.doctorId == this.appointmentDetail.doctorId,
                ).tariffAmount
                : 0;
            } else {
              tarrifprince = response.doctorWiseTarrif.find(
                (x) => x.doctorId == this.itemInvoice.doctorId,
              )
                ? response.doctorWiseTarrif.find(
                  (x) => x.doctorId == this.itemInvoice.doctorId,
                ).tariffAmount
                : 0;
            }
          }
          this.invoiceServiceDetail = new InvoiceServiceDetail();
          this.invoiceServiceDetail.serviceGroupId = response.serviceGroupId;
          this.invoiceServiceDetail.serviceGroupName = serviceGroupName;

          if (tarrifprince > 0) {
            this.invoiceServiceDetail.totalAmount = tarrifprince;
          } else if (
            this.isTariff &&
            this.itemInvoice.organisationId &&
            this.testPrice > 0
          ) {
            this.invoiceServiceDetail.totalAmount = this.testPrice;
          } else {
            this.invoiceServiceDetail.totalAmount =
              response.serviceTariff == null
                ? 0
                : response.serviceTariff.standardTariff;
          }

          this.invoiceServiceDetail.isPay = true;
          let doctorName = "not found";
          let doctorId = "00000000-0000-0000-0000-000000000000";

          const serviceDoctorId = selectedDoctorId || this.additem.doctorId;

          if (serviceDoctorId) {

            if (this.doctorData && this.doctorData.length > 0) {
              const selectedDoctor = this.doctorData.find(doctor => doctor.id === serviceDoctorId);
              if (selectedDoctor) {
                doctorName = selectedDoctor.displayName || selectedDoctor.name;
                doctorId = serviceDoctorId;
              }
            } else if (this.DoctorItems && this.DoctorItems.length > 0) {
              const selectedDoctor = this.DoctorItems.find(doctor => doctor.id === serviceDoctorId);
              if (selectedDoctor) {
                doctorName = selectedDoctor.displayName || selectedDoctor.name;
                doctorId = serviceDoctorId;
              }
            }
          } else if (this.itemInvoice.doctorId && this.DoctorItems.length > 0) {

            const mainDoctor = this.DoctorItems.find(doctor => doctor.id === this.itemInvoice.doctorId);
            if (mainDoctor) {
              doctorName = mainDoctor.displayName || mainDoctor.name;
              doctorId = this.itemInvoice.doctorId;
            }
          } else if (this.appointmentDetail?.doctorId && this.DoctorItems.length > 0) {

            const appointmentDoctor = this.DoctorItems.find(doctor => doctor.id === this.appointmentDetail.doctorId);
            if (appointmentDoctor) {
              doctorName = appointmentDoctor.displayName || appointmentDoctor.name;
              doctorId = this.appointmentDetail.doctorId;
            }
          }

          this.invoiceServiceItemDetail = new InvoiceServiceItemDetail();
          this.invoiceServiceItemDetail.isCancel = false;
          this.invoiceServiceItemDetail.rendered = false;
          this.invoiceServiceItemDetail.isPay = true;
          this.invoiceServiceItemDetail.discount = 0.0;
          this.invoiceServiceItemDetail.taxAmount = 0.0;
          this.invoiceServiceItemDetail.requisitionNumber = response.code;

          if (this.isCreateInvoiceMode == "true") {
            this.invoiceServiceItemDetail.serviceDate = new Date();
          } else {
            this.invoiceServiceItemDetail.serviceDate =
              this.appointmentDetail && this.appointmentDetail?.appointmentDate
                ? this.appointmentDetail.appointmentDate
                : this.visitEntryData[0].createdAt;
          }
          this.invoiceServiceItemDetail.displayserviceDate = new Date(
            this.invoiceServiceItemDetail.serviceDate,
          );
          this.invoiceServiceItemDetail.serviceName = response.serviceTenantName
            ? response.serviceTenantName
            : response.serviceName;
          this.invoiceServiceItemDetail.serviceId = response.id;
          this.invoiceServiceItemDetail.investigationId = investigationId;
          this.invoiceServiceItemDetail.quantity = 1;
          this.invoiceServiceItemDetail.isDefaultRendered =
            isDefaultRendered.length > 0 ? true : false;

          if (tarrifprince > 0) {
            this.invoiceServiceItemDetail.price = tarrifprince;
          } else if (
            this.isTariff &&
            this.itemInvoice.organisationId &&
            this.testPrice > 0
          ) {
            this.invoiceServiceItemDetail.price = this.testPrice;
          } else {
            this.invoiceServiceItemDetail.price =
              response.serviceTariff == null
                ? 0
                : response.serviceTariff.standardTariff;
          }

          if (this.bedClassId) {
            if (
              response.serviceTariff.isOrganizationBedWishTariff &&
              response.serviceTariffByOrganisationbedwise.length > 0
            ) {
              var organisationBedWiseTarrif =
                response.serviceTariffByOrganisationbedwise.find(
                  (x) =>
                    x.bedId == this.bedClassId &&
                    x.organisationId == this.organisationId,
                );
              if (organisationBedWiseTarrif) {
                this.invoiceServiceItemDetail.price =
                  organisationBedWiseTarrif.tariffAmount;
              }
            } else if (
              response.serviceTariff.isBedWiseTariff &&
              response.bedWiseTarrif.length > 0
            ) {
              var bedWiseTarrif = response.bedWiseTarrif.find(
                (x) => x.bedId == this.bedClassId,
              );
              if (bedWiseTarrif) {
                this.invoiceServiceItemDetail.price =
                  bedWiseTarrif.tariffAmount;
              }
            } else {
              if (this.isTariff && this.itemInvoice.organisationId)
                this.invoiceServiceItemDetail.price = this.testPrice;
              else
                this.invoiceServiceItemDetail.price =
                  response.serviceTariff == null
                    ? 0
                    : response.serviceTariff.standardTariff;
            }
          }

          this.invoiceServiceItemDetail.price =
            Math.round(
              (this.invoiceServiceItemDetail.price + Number.EPSILON) * 100,
            ) / 100;
          this.invoiceServiceItemDetail.netamonunt =
            Math.round(
              (this.invoiceServiceItemDetail.price *
                this.invoiceServiceItemDetail.quantity +
                Number.EPSILON) *
              100,
            ) / 100;
          if (isAddServise) {
            this.invoiceServiceItemDetail.isServiceDisable = true;
            if (!this.isAddService) {
              this.isAddService = true;
              this.paymentComponent.isAddService = true;
            }
          } else {
            this.invoiceServiceItemDetail.isServiceDisable = false;
          }
          this.invoiceServiceItemDetail.isVariableService =
            hasVariableTariff || (!!isAddServise && this.isVariable);

          if (this.isAllowDuplicateService) {
            this.invoiceServiceItemDetail.isServiceDisable = false;
          } else {
            this.invoiceServiceItemDetail.isServiceDisable = true;
          }

          if (this.serviceTax != undefined && this.serviceTax != 0) {
            this.invoiceServiceItemDetail.taxAmount =
              Math.round(
                ((this.invoiceServiceItemDetail.netamonunt * this.serviceTax) /
                  100 +
                  Number.EPSILON) *
                100,
              ) / 100;
          }
          this.invoiceServiceItemDetail.amount =
            Math.round(
              (this.invoiceServiceItemDetail.netamonunt +
                this.invoiceServiceItemDetail.taxAmount +
                Number.EPSILON) *
              100,
            ) / 100;


          this.invoiceServiceItemDetail.orderingConsultantId = doctorId;
          this.invoiceServiceItemDetail.serviceDoctorName = doctorName;

          this.invoiceServiceItemDetail.consultantdocid = doctorId;

          if (this.additem.doctorId && doctorName) {
            this.invoiceServiceItemDetail.serviceDoctorName = doctorName;
          }

          if (serviceDoctorId) {
            this.invoiceServiceItemDetail.docShrAppFlag = this.additem.docShrAppFlag;
            this.invoiceServiceItemDetail.docShrAmtPrcntFlag = this.additem.docShrAmtPrcntFlag;
            this.invoiceServiceItemDetail.docShrPrcnt = this.additem.docShrPrcnt;
            this.invoiceServiceItemDetail.docShrAmtSingleService = this.additem.docShrAmtSingleService;
            this.invoiceServiceItemDetail.shrDocId = serviceDoctorId;

            if (this.additem.docShrAmtPrcntFlag === "Percentage" && this.additem.docShrPrcnt > 0) {
              this.invoiceServiceItemDetail.docShrAmt = (this.invoiceServiceItemDetail.netamonunt * this.additem.docShrPrcnt) / 100;
            } else if (this.additem.docShrAmtPrcntFlag === "Amount") {
              this.invoiceServiceItemDetail.docShrAmt = this.additem.docShrAmt;
            } else {
              this.invoiceServiceItemDetail.docShrAmt = 0;
            }
          }

          console.log('GetServiceData - After setting doctor properties:', {
            serviceName: response.serviceName,
            doctorId: doctorId,
            doctorName: doctorName,
            serviceDoctorId: serviceDoctorId,
            selectedDoctorIdParam: selectedDoctorId,
            additemDoctorId: this.additem.doctorId,
            primaryConsultantId: this.itemInvoice.doctorId,
            consultantdocid: this.invoiceServiceItemDetail.consultantdocid,
            shrDocId: this.invoiceServiceItemDetail.shrDocId,
            orderingConsultantId: this.invoiceServiceItemDetail.orderingConsultantId,
            serviceDoctorName: this.invoiceServiceItemDetail.serviceDoctorName
          });

          if (selectedDoctorId && doctorShareData) {
            this.invoiceServiceItemDetail.docShrAppFlag = doctorShareData.docShrAppFlag;
            this.invoiceServiceItemDetail.docShrAmtPrcntFlag = doctorShareData.docShrAmtPrcntFlag;
            this.invoiceServiceItemDetail.docShrPrcnt = doctorShareData.docShrPrcnt;
            this.invoiceServiceItemDetail.docShrAmtSingleService = doctorShareData.docShrAmtSingleService;
            this.invoiceServiceItemDetail.shrDocId = selectedDoctorId;

            console.log('Setting doctor share details in GetServiceData:', {
              serviceDoctorId: selectedDoctorId,
              docShrAppFlag: doctorShareData.docShrAppFlag,
              docShrAmtPrcntFlag: doctorShareData.docShrAmtPrcntFlag,
              docShrPrcnt: doctorShareData.docShrPrcnt,
              docShrAmtSingleService: doctorShareData.docShrAmtSingleService,
              netAmount: this.invoiceServiceItemDetail.netamonunt
            });

            if (doctorShareData.docShrAmtPrcntFlag === "Percentage" && doctorShareData.docShrPrcnt > 0) {
              this.invoiceServiceItemDetail.docShrAmt = (this.invoiceServiceItemDetail.netamonunt * doctorShareData.docShrPrcnt) / 100;
              console.log('Calculated percentage-based doctor share:', this.invoiceServiceItemDetail.docShrAmt);
            } else if (doctorShareData.docShrAmtPrcntFlag === "Amount") {
              this.invoiceServiceItemDetail.docShrAmt = doctorShareData.docShrAmt;
              console.log('Set amount-based doctor share:', this.invoiceServiceItemDetail.docShrAmt);
            } else {
              this.invoiceServiceItemDetail.docShrAmt = 0;
              console.log('No valid share type - set doctor share to 0');
            }
          } else {

            this.invoiceServiceItemDetail.docShrAppFlag = "NO";
            this.invoiceServiceItemDetail.docShrAmtPrcntFlag = null;
            this.invoiceServiceItemDetail.docShrPrcnt = 0;
            this.invoiceServiceItemDetail.docShrAmtSingleService = 0;
            this.invoiceServiceItemDetail.docShrAmt = 0;
            this.invoiceServiceItemDetail.shrDocId = null;
            console.log('No service-specific doctor or doctor share data - reset doctor share details');
          }

          if (
            this.invoiceServiceDetail.invoiceServiceItemDetails === undefined
          ) {
            this.invoiceServiceDetail.invoiceServiceItemDetails =
              new Array<InvoiceServiceItemDetail>();
          }
          this.invoiceServiceDetail.invoiceServiceItemDetails.push(
            this.invoiceServiceItemDetail,
          );
          for (
            let i = this.itemInvoice.invoiceServiceDetails.length - 1;
            i >= 0;
            i--
          ) {
            const detail = this.itemInvoice.invoiceServiceDetails[i];
            if (
              detail.invoiceServiceItemDetails == null ||
              detail.invoiceServiceItemDetails.length === 0
            ) {
              this.itemInvoice.invoiceServiceDetails.splice(i, 1);
            }
          }
          this.invoiceServiceDetail.totalAmount =
            this.invoiceServiceItemDetail.amount;
          var isPresent = this.itemInvoice.invoiceServiceDetails.some(
            function (el) {
              return el.serviceGroupId === response.serviceGroupId;
            },
          );
          if (isPresent == false) {
            this.invoiceServiceGroupComponent.addItem(
              this.invoiceServiceDetail,
            );
          } else {
            var data = this.itemInvoice.invoiceServiceDetails.filter(
              function (el) {
                return el.serviceGroupId === response.serviceGroupId;
              },
            );
            if (!data[0].invoiceServiceItemDetails) {
              data[0].invoiceServiceItemDetails =
                new Array<InvoiceServiceItemDetail>();
            }
            data[0].invoiceServiceItemDetails.push(
              this.invoiceServiceItemDetail,
            );
          }
          if (isAppoinmentService) {
            this.invoiceServiceItemDetail.isInBillingServiceAdded = false;
            this.invoiceOrderPandingServiceItemList.push(
              this.invoiceServiceItemDetail,
            );
          } else {
            this.invoiceServiceDetail.invoiceServiceItemDetails[0].isInBillingServiceAdded = true;
          }

          this.addServicePayItem(this.invoiceServiceDetail);

          setTimeout(() => {
            if (this.billingItemComponent && this.billingItemComponent.Invoices) {
              this.billingItemComponent.Invoices.refresh();
              console.log('Billing grid refreshed after service addition');
            }
          }, 100);
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.selectChargebleService"),
          );
        }
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.selectChargebleService"),
        );
      }
    });
    this.btnAddDisable = false;
    SwalLoaderUtility.hideLoader();
  }

  CallBackGetCrNo(event: any) {
    this.itemInvoice = new InvoiceMaster();
    ////this.itemInvoice = event;
    this.appointmentDetail = new AppointmentdetailModel();
    this.invoiceServiceItemList = [];
  }
  CallBackPatientInfo(event) {
    this.itemInvoice = event;
  }

  CallBackOptionBtnClick(event) {
    this.isOptionBtnDisable = true;
    const btnText = event.btnText;
    const saveAndPrintText = this.translationService.translate("Common.SaveandPrint");
    const saveText = this.translationService.translate("Common.Save");
    const billText = this.translationService.translate("Common.Bill");

    if (btnText === saveAndPrintText) {
      this.invoiceWitoutPayment = false;
      this.save(true, false);
    } else if (btnText === saveText) {
      this.CloseButton = true;
      this.CloseCancel = false;
      this.invoiceWitoutPayment = false;
      this.save(false, false);
    } else if (btnText === billText) {
      this.itemInvoice.invoiceMasterDetail.isSettlement = false;
      this.invoiceWitoutPayment = true;
      this.save(true, false);
    } else {
      this.save(false, false);
    }
  }

  onClearSelect(isPopup?) {
    if (isPopup) {
      this.clearAll();
    } else {
      var clearText = this.translationService.translate(
        "Common.AreYouSureYouWantToClear",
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
  }

  clearAll() {
    this.itemInvoice = new InvoiceMaster();
    this.itemInvoice.appointmentId = "";
    this.appointmentDetail = new AppointmentdetailModel();
    this.patientInfoComponent.visitNumberData = [];

    //this.invoiceServiceGroupComponent.clearItem();
    this.billingItemComponent.clearItem();
    this.paymentComponent.clearItem();
    //this.paymentComponent.paymentmodeComponent.clearItem();
    //this.onVisitNumberchange(this.appointmentDetail.id);
    this.disabledpatientinfo = false;
    this.itemInvoice.visitTypeId = "OUTPATIENT";
    if (
      this.itemInvoice.invoiceLocation == undefined ||
      this.itemInvoice.invoiceLocation == null
    ) {
      // this.itemInvoice.invoiceLocation = this.locationData[0].id;
      this.itemInvoice.invoiceLocation = "00000000-0000-0000-0000-000000000000";
    }
  }

  onBackClick() {
    var cancelText = this.translationService.translate(
      "Common.youSureWanttoAreCancel",
    );
    Swal.fire({
      title: "Warning",
      text: cancelText,
      icon: "question",
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok",
    }).then((result) => {
      if (result.value) {
        this.backToList();
      }
    });
  }
  private backToList() {
    if (this.isFromBilling) {
      if (this.isDashboard) {
        this.router.navigate(["/dashboard"]);
      } else {
        this.router.navigate(["/accounts/billing-main"]);
      }
    }
    if (this.routType === "radiology") {
      this.router.navigate(["/laboratory/radiologyrequisitions"]);
    }
    if (this.routType === "laboratory") {
      this.router.navigate(["/laboratory/labrequisitions"]);
    }
  }

  private GetTaxData(facilityId: any): Promise<void> {
    return new Promise((resolve, reject) => {
      this.taxConfigurationService
        .gettax(facilityId)
        .then((response) => {
          this.serviceTax = response ? response.serviceTax : 0;
          resolve();
        })
        .catch(
          (reason) => {
            this.serviceTax = 0;
            resolve();
          },
          // .then((response) => {

          //   this.serviceTax = response.serviceTax;
          //   resolve();
          // }
        );
    });
  }

  private CheckInvoiceCreated(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.settlementService
        .getInviceCreatedOrNot(
          this.itemInvoice.patientId,
          this.itemInvoice.appointmentId,
        )
        .then((response: any) => {
          if (response == "COMPLETED") {
            resolve(false);
          } else {
            resolve(true);
          }
        });
    });
  }

  clearSelection(args) {
    if (args === "clearCard") {
      this.itemInvoice = new InvoiceMaster();
      this.patientInfoComponent.visitNumberData = [];
      this.clearAll();
    }
  }

  formatter(value: any) {
    if (value.name) return value.name;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 2
          ? []
          : new Promise((resolve, reject) => {
            if (this.routType === "radiology") {
              this.getServiceDataForRadiology(term).then(() => {
                resolve(this.servicesList);
                if (this.servicesList.length > 0) return this.servicesList; // <-- used to show dropdown as radiology services
              });
            } else if (this.routType === "laboratory") {
              this.getServiceDataForLaboratory(term).then(() => {
                resolve(this.servicesList);
                if (this.servicesList.length > 0) return this.servicesList; // <-- used to show dropdown as laboratory services
              });
            } else {
              this.BindMasterData(term).then(() => {
                resolve(this.servicesList);
                if (this.servicesList.length > 0) return this.servicesList;
                else {
                  this.formValidationService.showFailerToast(
                    this.translationService.translate("Common.NodataFound"),
                  );
                  return;
                }
              });
            }
          }),
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      }),
    );
  BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        // this.sharedservice.fetchOdataServices(
        //   "contains(tolower((name)),tolower('" + term + "'))",
        //   "id,name,displayName"
        // ),
        // this.sharedservice.fetctOdataServicesTenantMaster(
        //   "",
        //   "id,name,displayName,serviceId",
        //   false,
        //   "serviceTariff,serviceInformation"
        // ),
        //this.sharedservice.getConsumableFilterList("startswith(tolower(name), '" + term + "')" + " and contains(tolower((name)),tolower('" + term + "'))" + " and(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')", "", false, null, 20),
        /** ServiceTypeId ne d62b981b-133f-484b-a225-c8d4cbe4d64d and ServiceTypeId ne 8dcaa3dc-de93-4e1c-a780-1bd1ad387fbb and ServiceTypeId ne 6007ef27-a43a-489a-baaf-92f88e432338 and ServiceTypeId ne 8d067440-f188-4d5a-8601-bb2279ce6357 and ServiceTypeId ne f9a5df85-d9f4-4638-8d37-1a6817c6e151 for other on service get only condition */
        // this.sharedservice.getInvestigationOdata("startswith(tolower(name),tolower('" + term + "'))" + " and contains(tolower((name)),tolower('" + term + "')) or contains(tolower((shortName)),tolower('" + term + "'))", "id,Code,name,shortName,serviceCode", true, null, 20),
        this.sharedservice.investigationsearchOtherOrderData(term),
        // this.sharedservice.getServicelist("startswith(tolower(name),tolower('" + term + "'))" + " and contains(tolower((name)),tolower('" + term + "'))", "id,Code,name,displayName", true, null, 20),
        this.sharedservice.servicesearchOtherOrderData(term),
        //this.sharedservice.fetctOdataServicesTenantMaster("", "id,name,displayName,serviceId", false, "serviceTariff,serviceInformation")
      ]).then((response: any) => {
        current.servicesList = [];
        current.servicesMasterList = response[1];

        const lab = response[0];

        lab.forEach((element: any) => {
          var data = new CommonDropdownWithModuleIdModel();
          data.displayName = "laboratory";
          data.name = element.name;
          data.moduleId = element.id;
          data.id = element.serviceCode;
          data.serviceGroupName = element.serviceGroupName;
          data.serviceTypeName = element.serviceTypeName;
          current.servicesList.push(data);
        });

        const otherServices = response[1];
        let index = 0;
        otherServices.forEach((element) => {
          index++;
          var found = lab.find((x) => x.serviceCode == element.id);
          if (found) {
            otherServices.splice(index - 1, 1);
          }
        });
        otherServices.forEach((element: CommonDropdownWithModuleIdModel) => {
          element.displayName = "otherServices";
          element.moduleId = element.id;
          current.servicesList.push(element);
        });
        resolve();
      });
    });
  }

  getServiceDataForRadiology(term: string): Promise<any[]> {
    return this.sharedservice
      .investigationsearchOtherOrderData(term)
      .then((response: any[]) => {
        if (!Array.isArray(response)) {
          console.error("Expected an array but got:", response);
          return [];
        }

        const filteredData = response.filter(
          (item) =>
            // item.serviceGroupId === "0cb072c8-a462-4861-a0f1-ca4919a45999"
            item.serviceGroupId === "c26927b7-f3a9-4d09-a209-832ab842588f",
        );

        this.servicesData = filteredData;
        this.servicesList = []; // clear before pushing

        filteredData.forEach((element: any) => {
          const data = new CommonDropdownWithModuleIdModel();
          data.displayName = "laboratory";
          data.name = element.name;
          data.moduleId = element.id;
          data.id = element.serviceCode;
          data.serviceGroupName = element.serviceGroupName;
          data.serviceTypeName = element.serviceTypeName;
          this.servicesList.push(data);
        });

        console.log("Filtered Radiology Services:", filteredData);
        return this.servicesList;
      })
      .catch((error) => {
        console.error("Error in getServiceDataForRadiology:", error);
        return [];
      });
  }

  getServiceDataForLaboratory(term): Promise<any> {
    return this.sharedservice
      .investigationsearchOtherOrderData(term)
      .then((response: any[]) => {
        if (!Array.isArray(response)) {
          return [];
        }

        const filteredData = response.filter(
          (item) =>
            item.serviceGroupId === "b5f38102-e2fb-4563-8476-c8f227c7cac5",
        );

        this.servicesData = filteredData;
        this.servicesList = []; // clear before pushing

        filteredData.forEach((element: any) => {
          const data = new CommonDropdownWithModuleIdModel();
          data.displayName = "laboratory";
          data.name = element.name;
          data.moduleId = element.id;
          data.id = element.serviceCode;
          data.serviceGroupName = element.serviceGroupName;
          data.serviceTypeName = element.serviceTypeName;
          this.servicesList.push(data);
        });
        console.log("Filtered laboratory Services:", filteredData);
        return this.servicesList;
      })
      .catch((error) => {
        console.error("Error in getServiceDataForLaboratory:", error);
        return [];
      });
  }

  onOpdBedClassIdChanges(event) {
    this.opdBedClassId = event;
    this.onVisitNumberchange(this.visitdata);
  }

  onDoctorOnChange(event) {
    // ✅ Set service-specific doctor ID
    this.additem.doctorId = event?.id || event;

    // ✅ Debug: Log the doctor selection
    console.log('onDoctorOnChange - Doctor selected:', {
      event: event,
      selectedDoctorId: this.additem.doctorId,
      eventId: event?.id,
      eventValue: event,
      serviceId: this.additem.serviceId,
      opdBedClassId: this.opdBedClassId
    });

    // Existing doctor share reward logic
    let doctorDetails = this.doctorShareRewardMasterData
      ?.find((x) => x.doctorId == (event?.id || event))
      ?.doctorShareRewardMasterDetails?.find(
        (a) =>
          a.serviceItemId == this.additem.serviceId &&
          a.classId == this.opdBedClassId,
      );

    console.log('Doctor share reward details found:', {
      doctorShareRewardMasterData: this.doctorShareRewardMasterData,
      doctorDetails: doctorDetails,
      serviceId: this.additem.serviceId,
      classId: this.opdBedClassId
    });

    if (doctorDetails) {
      this.additem.docShrAppFlag = "YES";
      this.additem.docShrAmtPrcntFlag = doctorDetails.shareType;

      if (doctorDetails.shareType === "Percentage") {
        this.additem.docShrPrcnt = doctorDetails.value || 0;
        this.additem.docShrAmtSingleService = 0;
        this.additem.docShrAmt = 0; // Will be calculated when service is added
        console.log('Set percentage share:', this.additem.docShrPrcnt);
      } else if (doctorDetails.shareType === "Amount") {
        this.additem.docShrPrcnt = 0;
        this.additem.docShrAmtSingleService = doctorDetails.value || 0;
        this.additem.docShrAmt = doctorDetails.value || 0;
        console.log('Set amount share:', this.additem.docShrAmt);
      }
    } else {
      // Reset if no doctor details found
      this.additem.docShrAppFlag = "NO";
      this.additem.docShrAmtPrcntFlag = null;
      this.additem.docShrPrcnt = 0;
      this.additem.docShrAmtSingleService = 0;
      this.additem.docShrAmt = 0;
      console.log('No doctor share details found - reset to defaults');
    }

    console.log('Final additem state:', {
      docShrAppFlag: this.additem.docShrAppFlag,
      docShrAmtPrcntFlag: this.additem.docShrAmtPrcntFlag,
      docShrPrcnt: this.additem.docShrPrcnt,
      docShrAmtSingleService: this.additem.docShrAmtSingleService,
      docShrAmt: this.additem.docShrAmt
    });
  }




  async AddService() {
    this.btnAddDisable = true;

    // ✅ Debug: Log the state at the beginning of AddService
    console.log('AddService - Start:', {
      additemDoctorId: this.additem.doctorId,
      additemServiceId: this.additem.serviceId,
      primaryConsultantId: this.itemInvoice.doctorId
    });

    if (
      this.itemInvoice.invoicePaymentDetails &&
      this.itemInvoice.invoicePaymentDetails.length > 0
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.ClearPaymentDetails"),
      );
      this.btnAddDisable = false;
      return;
    }

    if (!this.itemInvoice.doctorId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.DoctorReq"),
      );
      this.btnAddDisable = false;
      return;
    }

    if (!this.itemInvoice.patientId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.MsgForSelectPatient"),
      );
      this.btnAddDisable = false;
      return;
    }

    if (!this.additem.serviceId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.ServiceReq"),
      );
      this.btnAddDisable = false;
      return;
    }

    if (!this.opdBedClassId && this.isTariff) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.OpdClassReq"),
      );
      this.btnAddDisable = false;
      return;
    }

    if (!this.itemInvoice.organisationId && this.isTariff) {
      // Auto-set self organisation if available
      if (this.selfOrgnisationData && !this.itemInvoice.organisationId) {
        this.itemInvoice.organisationId = this.selfOrgnisationData.id;
        this.itemInvoice.organizationName = this.selfOrgnisationData.displayName;
        console.log('Auto-set self organisation for service addition:', this.selfOrgnisationData.displayName);
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Billing.EligibilityReq"),
        );
        this.btnAddDisable = false;
        return;
      }
    }

    if (this.isDoctorRequired && !this.additem.doctorId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.DoctorReq"),
      );
      this.btnAddDisable = false;
      return;
    }

    if (!this.investigationValid) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.investigationValid"),
      );
      this.btnAddDisable = false;
      return;
    }

    if (this.isTariff && this.itemInvoice.organisationId) {
      await this.getbaseRatebyService(this.additem.serviceId);
    }

    // Store the selected doctor ID before resetting
    const selectedDoctorId = this.additem.doctorId;
    const doctorShareData = {
      docShrAppFlag: this.additem.docShrAppFlag,
      docShrAmtPrcntFlag: this.additem.docShrAmtPrcntFlag,
      docShrPrcnt: this.additem.docShrPrcnt,
      docShrAmtSingleService: this.additem.docShrAmtSingleService,
      docShrAmt: this.additem.docShrAmt
    };

    this.GetServiceData(
      this.additem.serviceId,
      true,
      null,
      this.additem.moduleId,
      selectedDoctorId,  // Pass the selected doctor ID
      doctorShareData    // Pass the doctor share data
    );
    if (
      this.additem.moduleName &&
      (this.additem.moduleName.toLowerCase() == "laboratory" ||
        this.additem.moduleName.toLowerCase() == "otherservices")
    ) {
      // Store doctor share data before calling labOrder
      const labDoctorShareData = {
        docShrAppFlag: doctorShareData?.docShrAppFlag || "NO",
        docShrAmtPrcntFlag: doctorShareData?.docShrAmtPrcntFlag || null,
        docShrPrcnt: doctorShareData?.docShrPrcnt || 0,
        docShrAmtSingleService: doctorShareData?.docShrAmtSingleService || 0,
        docShrAmt: doctorShareData?.docShrAmt || 0
      };

      // Restore the doctor ID before calling labOrder
      this.additem.doctorId = selectedDoctorId;
      this.labOrder(this.additem, labDoctorShareData);
      this.serviceName = [];
      // event.item.displayName = "";
      // event.item.name = "";
    }

    // ✅ Debug: Log before resetting additem
    console.log('AddService - Before reset:', {
      selectedDoctorId: selectedDoctorId,
      additemDoctorId: this.additem.doctorId
    });

    this.additem = new AddBillAdjustmentServicesModel();
    this.formGroup.get('ShrDoctorId')?.setValue(null);
    this.formGroup.get('ShrDoctorId')?.updateValueAndValidity();
    this.disabledDiv = true;
    this.btnAddDisable = false;
    this.focusServiceNameInput();
  }

  async bindDoctorData(serviceId: string) {
    await Promise.all([
      this.sharedservice.geConsultingDoctorList(),
      this.DoctorShareRewardService.getDoctorDetailsBasedOnService(
        serviceId,
        this.itemInvoice.organisationId,
      ),
    ]).then((response) => {
      let doctorData = response[0];
      this.doctorShareRewardMasterData = response[1];
      let doctorList = this.doctorShareRewardMasterData.map((x) => x.doctorId);
      this.doctorData = doctorData.filter((item) =>
        doctorList.includes(item.id),
      );
      if (this.doctorData.length == 0) {
        this.additem.docShrAppFlag = "NO";
      }
    });
  }

  async onServiceSelectChange(event: any) {
    /*   if(this.routType === 'radiology' || this.routType === 'laboratory') {
      console.log("event.item.serviceCode", event.item);
      this.additem.serviceId = event?.item?.serviceCode;
    } else {
      */ this.additem.serviceId = event.item.id;
    // }

    this.additem.serviceName = event.item.name;
    this.additem.moduleId = event.item.moduleId;
    this.additem.moduleName = event.item.displayName;
    this.btnAddDisable = false;

    if (this.isTariff && this.itemInvoice.organisationId) {
      this.bindDoctorData(event.item.id);
      await this.getbaseRatebyService(this.additem.serviceId);
    }

    // if(!this.isLabConfigBasic) {
    //   this.investigationValid = await this.findInvestigation(event.item.moduleId);
    //   if(!this.investigationValid) {
    //     this.formValidationService.showFailerToast(
    //       this.translationService.translate("Common.investigationValid")
    //     );
    //     return;
    //   }
    // }
  }

  onDeleteService(event: any) {
    var order = this.invoiceOrderPandingServiceItemList.find(
      (x) => x.serviceId == event,
    );
    if (order) {
      var index = this.invoiceOrderPandingServiceItemList.indexOf(order);
      this.invoiceOrderPandingServiceItemList.splice(index, 1);
    }

    var modal = this.ItemOrderdetailModel.find((x) => x.moduleId == event);
    if (modal) {
      var index = this.ItemOrderdetailModel.indexOf(modal);
      this.ItemOrderdetailModel.splice(index, 1);
    }
    this.itemInvoice.invoiceServiceDetails.forEach((element) => {
      if (element.invoiceServiceItemDetails) {
        var item = element.invoiceServiceItemDetails.find(
          (x) => x.serviceId == event,
        );
        if (item) {
          var index = element.invoiceServiceItemDetails.indexOf(item);
          element.invoiceServiceItemDetails.splice(index, 1);
        }
      }
    });
    var ischeck =
      this.invoiceServiceDetail &&
        this.invoiceServiceDetail.invoiceServiceItemDetails
        ? this.invoiceServiceDetail.invoiceServiceItemDetails.some(
          (x) => x.isServiceDisable == true,
        )
        : undefined;
    if (!ischeck) {
      this.paymentComponent.isAddService = false;
    }
    this.getInvoiceTotalAmount();
  }
  checkService(id): boolean {
    if (this.itemInvoice.invoiceServiceDetails?.length > 0) {
      var serviceItem = this.itemInvoice.invoiceServiceDetails.map(
        (o) => o.invoiceServiceItemDetails,
      );
      const serviceItemCollection = [].concat(...serviceItem);
      if (serviceItemCollection.length > 0) {
        return serviceItemCollection.some((x) => x.serviceId == id);
      }
    }
    return false;
  }

  ischargebale(id) {
    var dataFindServiceIds = this.servicesTenantMasterList.filter(
      (item, i) => item.serviceId == id,
    );

    if (dataFindServiceIds.length > 0) {
      dataFindServiceIds.forEach((element) => {
        if (
          element.serviceInformation &&
          element.serviceInformation.serviceIds
        ) {
          var serviceTypeArray = JSON.parse(
            element.serviceInformation.serviceIds,
          );
          var isChargable = serviceTypeArray
            ? serviceTypeArray.filter(
              (x) => x.id.toString().toUpperCase() == "CHARGEABLE",
            )
            : [];
          if (isChargable.length == 0) {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "Common.selectChargebleService",
              ),
            );
            return;
          }
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.selectChargebleService"),
          );
          return;
        }
      });
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.selectChargebleService"),
      );
      return;
    }
  }

  getBillingItems() { }

  async onChangeQty(event: any) {
    this.getInvoiceTotalAmount(true, event);
    this.changeRadioButton(this.isServiceOrderWithInvoice);
    if (this.isTariff) {
      await this.getbaseRatebyService(event.serviceId);
      if (
        event.price < this.serviceMinAmount ||
        event.price > this.serviceMaxAmount
      ) {
        let error = this.translationService.translate(
          "AddServices.minMaxAmountValidation",
        );
        error += this.serviceMinAmount + " - " + this.serviceMaxAmount;
        this.formValidationService.showFailerToast(error);
        this.servicerateInValidate = true;
      } else {
        this.servicerateInValidate = false;
      }
    }
    //this.billingItemComponent.Invoices.refresh();
  }

  // Method to handle doctor share amount changes
  onDoctorShareAmountChange(event: any) {
    // Find the service item in the billing grid
    const serviceItem = this.billingItemComponent.item.find(item => item.serviceId === event.serviceId);
    if (serviceItem) {
      // Update the doctor share amount
      serviceItem.docShrAmt = parseFloat(event.docShrAmt) || 0;

      // If it's a percentage-based share, recalculate the percentage
      if (serviceItem.docShrAmtPrcntFlag === "Percentage" && serviceItem.netamonunt > 0) {
        serviceItem.docShrPrcnt = (serviceItem.docShrAmt / serviceItem.netamonunt) * 100;
      }

      // Refresh the grid to show updated values
      this.billingItemComponent.Invoices.refresh();
    }
  }

  // Method to format doctor share amount for display
  formatDoctorShareAmount(item: any) {
    if (item.docShrAmt && item.docShrAmt > 0) {
      return this._decimalPipe.transform(
        Number(item.docShrAmt),
        "1.2-2",
      );
    }
    return "0.00";
  }

  // Method to ensure doctor share amounts are properly calculated and displayed
  refreshDoctorShareAmounts() {
    console.log('refreshDoctorShareAmounts called');
    if (this.billingItemComponent && this.billingItemComponent.item) {
      console.log('Processing items for doctor share refresh:', this.billingItemComponent.item.length);
      this.billingItemComponent.item.forEach(item => {
        console.log('Processing item:', {
          serviceName: item.serviceName,
          docShrAmtPrcntFlag: item.docShrAmtPrcntFlag,
          docShrPrcnt: item.docShrPrcnt,
          docShrAmtSingleService: item.docShrAmtSingleService,
          netamonunt: item.netamonunt,
          quantity: item.quantity,
          currentDocShrAmt: item.docShrAmt
        });

        // Recalculate doctor share amount based on current values
        if (item.docShrAmtPrcntFlag === "Percentage" && item.docShrPrcnt > 0) {
          item.docShrAmt = (item.netamonunt * item.docShrPrcnt) / 100;
          console.log('Recalculated percentage-based share:', item.docShrAmt);
        } else if (item.docShrAmtPrcntFlag === "Amount" && item.docShrAmtSingleService > 0) {
          item.docShrAmt = item.quantity * item.docShrAmtSingleService;
          console.log('Recalculated amount-based share:', item.docShrAmt);
        } else {
          item.docShrAmt = 0;
          console.log('No valid share configuration - set to 0');
        }

        // Format for display
        item.displayDocShrAmt = this.formatDoctorShareAmount(item);
        console.log('Final formatted amount:', item.displayDocShrAmt);
      });

      // Refresh the grid
      this.billingItemComponent.Invoices.refresh();
      console.log('Grid refreshed');
    } else {
      console.log('No billing item component or items to process');
    }
  }

  bindMasterDataViewMode(serviceids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.fetchOdataServices(
          "id in(" + serviceids + ")",
          "id,name,displayName",
        ),
        this.sharedservice.fetctOdataServicesTenantMaster(
          "serviceId in (" + serviceids + ")",
          "id,serviceId",
          false,
          "serviceTariff,serviceInformation",
        ),
      ]).then(function (response: any) {
        current.servicesMasterList = response[0].value;
        var servicesTenantMasterList = response[1].value;
        resolve();
      });
    });
  }

  getAppointmentData(appoitnmentId: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getAppointment(appoitnmentId),
        this.settlementService.getsettlementbyinvoice(appoitnmentId),
      ]).then(function (response: any) {
        current.appointmentDetail = response[0];
        current.appointmentDetails = response[0];
        current.GetInvoiceDetailByAppId = response[1];
        current.facilityId = response[0].facilityId;
        current.getRoundOffSettings(current.facilityId);
        resolve();
      });
    });
  }

  getVisitEntry(appointmentId: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getVisitEntryOdata(
          "refId eq " + appointmentId,
          "id,visitType,refId,patientId,facilityId,departmentId,clinicId,doctorId,createdAt",
        ),
      ]).then(function (response: any) {
        console.log("response 111>>>>>>>>>>>>", response);
        current.visitEntryData = response[0].value;
        current.employeeId = current.visitEntryData.find(
          (x) => x.refId == appointmentId,
        )?.doctorId;
        resolve();
      });
    });
  }

  async changeRadioButton(event: any) {
    this.isServiceOrderWithInvoice =
      event == "true" || event == true ? true : false;
    if (!this.isServiceOrderWithInvoice) {
      this.billingItemComponent.item = this.invoiceOrderPandingServiceItemList;
      this.billingItemComponent.Invoices.refresh();
    } else {
      var serviceItem = this.itemInvoice.invoiceServiceDetails.map(
        (o) => o.invoiceServiceItemDetails,
      );
      var serviceItems = [].concat(...serviceItem);
      this.billingItemComponent.item = serviceItems;
      this.billingItemComponent.Invoices.refresh();
    }
  }

  async saveOrder() {
    this.btnSaveDisable = true;
    try {
      if (!this.itemOrder.id) {
        this.itemOrder.patientId = this.itemInvoice.patientId;
        this.itemOrder.appointmentId = this.itemInvoice.appointmentId;
        this.itemOrder.status = "ACTIVE";
        this.itemOrder.code = "Auto Generated";
        this.itemOrder.doctorId = this.itemInvoice.doctorId;
        this.itemOrder.facilityId = this.itemInvoice.facilityId;
        this.itemOrder.visitNumberId = this.itemInvoice.visitNumberId;
        this.itemOrder.visitTypeId = this.itemInvoice.visitTypeId;
        this.itemOrder.orderDate = this.datepipe.transform(
          new Date(),
          "yyyy-MM-dd",
        );
        this.itemOrder.orderTime = this.datepipe.transform(
          this.itemOrder.orderDate,
          "hh:mm",
        );
        this.itemOrder.orderStatus = "Pending";
        this.itemOrder.orderAmount = this.laboratoryModel.totalPrice;
        this.itemOrder.orderdetails = [];
        var count = 0;

        var serviceItem = this.itemInvoice.invoiceServiceDetails.map(
          (o) => o.invoiceServiceItemDetails,
        );
        var serviceItems = [].concat(...serviceItem);

        this.ItemOrderdetailModel.forEach((element) => {
          let orderdetailModel = new OrderdetailModel();
          this.laboratoryModel = new LabordersModel();
          orderdetailModel.moduleName = element.moduleName;
          orderdetailModel.moduleId = element.moduleId;
          orderdetailModel.isDefaultRendered = element.isDefaultRendered;

          this.laboratoryModel = JSON.parse(element.otherDetail);
          var foundNewQty = serviceItems.find(
            (x) => x.serviceId == element.moduleId,
          );
          if (foundNewQty) {
            this.laboratoryModel.quantity = foundNewQty.quantity;
            this.laboratoryModel.testPrice = foundNewQty.price;
            this.laboratoryModel.totalPrice = foundNewQty.netamonunt;
            orderdetailModel.otherDetail = JSON.stringify(this.laboratoryModel);
          } else orderdetailModel.otherDetail = element.otherDetail;
          orderdetailModel.taperingDose = null;
          orderdetailModel.deleteflag = 0;

          if (!this.itemOrder.id) {
            this.itemOrder.orderdetails.push(orderdetailModel);
            /*await this.sharedservice.createOtherOrder(this.itemOrder).then(async (respone: any) => {
              if(respone) {
                count++;
                if(count == this.ItemOrderdetailModel.length) {
                  this.formValidationService.showSuccessToast(
                    this.translationService.translate("Common.SaveMsg")
                  );
                  await this.getPateintOrder();
                  this.onClearSelect(true);
                }
              }
            },(rejected: RejectedResponse) => {
                this.formValidationService.BindServerErrors(this.formGroup, rejected);
              });*/
          }
        });
        await this.sharedservice.createOtherOrder(this.itemOrder).then(
          async (respone: any) => {
            if (respone) {
              count++;
              // if(count == this.ItemOrderdetailModel.length) {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg"),
              );
              await this.getPateintOrder();
              this.onClearSelect(true);
              // }
            }
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        if (this.itemOrder.orderStatus) {
          var count = 0;
          this.ItemOrderdetailModel.forEach(async (element) => {
            let orderdetailModel = new OrderdetailModel();
            orderdetailModel.moduleName = element.moduleName;
            orderdetailModel.moduleId = element.moduleId;
            orderdetailModel.otherDetail = element.otherDetail;
            orderdetailModel.taperingDose = null;
            orderdetailModel.deleteflag = 0;

            var found = this.itemOrder.orderdetails.find(
              (x) => x.moduleId == element.moduleId,
            );
            if (!found) {
              this.itemOrder.orderdetails.push(orderdetailModel);
              /* this.sharedservice.updateOtherOrder(this.itemOrder).then(async (respone: any) => {
                 if(respone) {
                   count++;
                   if(count == this.ItemOrderdetailModel.length) {
                     this.formValidationService.showSuccessToast(
                       this.translationService.translate("Common.UpdateMsg")
                     );
                     await this.getPateintOrder();
                     this.onClearSelect(true);
                   }
                 }
               })*/
            }
          });
          this.sharedservice
            .updateOtherOrder(this.itemOrder)
            .then(async (respone: any) => {
              if (respone) {
                count++;
                // if(count == this.ItemOrderdetailModel.length) {
                this.formValidationService.showSuccessToast(
                  this.translationService.translate("Common.UpdateMsg"),
                );
                await this.getPateintOrder();
                this.onClearSelect(true);
                // }
              }
            });
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.MsgForOrderSign"),
          );
        }
      }
    } catch (error) {
      console.error("Error occurred:", error);
    } finally {
      // Re-enable the button after the operation completes (success or failure)
      this.btnSaveDisable = false;
    }
  }

  labOrder(event: any, doctorShareData?: any): Promise<void> {
    var isDefaultRendered;
    return new Promise(async (resolve) => {
      if (this.ItemOrderdetailModel.length == 0) {
        this.ItemOrderdetailModel = new Array<OrderdetailModel>();
      }
      let orderdetailModel = new OrderdetailModel();
      orderdetailModel.moduleName = event.moduleName;
      orderdetailModel.moduleId = event.moduleId;
      this.laboratoryModel = new LabordersModel();
      if (event.moduleName.toLowerCase() == "laboratory") {
        this.laboratoryModel.priority = "ROUTINE";
        this.laboratoryModel.durationDays = 1;
        this.laboratoryModel.quantity = 1;
        this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
      } else if (event.moduleName.toLowerCase() == "otherservices") {
        this.laboratoryModel.quantity = 1;
      }

      this.sharedservice
        .getService(event.serviceId)
        .then(async (serviceResponse: any) => {
          if (
            serviceResponse != null &&
            serviceResponse["serviceTariff"] != null
          ) {
            if (this.isTariff && this.itemInvoice.organisationId) {
              await this.getbaseRatebyService(event.serviceId);
              this.laboratoryModel.testPrice = this.testPrice;
            } else {
              var testPrice = serviceResponse["serviceTariff"].standardTariff;
              this.laboratoryModel.testPrice = testPrice;
            }
            this.laboratoryModel.totalPrice =
              testPrice * this.laboratoryModel.quantity;
            this.laboratoryModel.serviceGroupId =
              serviceResponse.serviceGroupId;
            this.laboratoryModel.serviceId = serviceResponse.id;
            this.laboratoryModel.serviceName = serviceResponse.displayName;
            orderdetailModel.moduleId = event.moduleId;

            orderdetailModel.otherDetail = JSON.stringify(this.laboratoryModel);
            orderdetailModel.taperingDose = null;
            orderdetailModel.deleteflag = 0;

            var serviceTypeArray = JSON.parse(
              serviceResponse.serviceInformation.serviceIds,
            );
            const hasVariableTariff =
              Array.isArray(serviceTypeArray) &&
              serviceTypeArray.some(
                (x: any) =>
                  x?.id != null &&
                  x.id.toString().toUpperCase() === "VARIABLETARIFFPRICE",
              );
            if (serviceTypeArray != null) {
              // var isDefaultRendered = serviceTypeArray.filter((x) => x.id.toString().toUpperCase() == "DEFAULTRENDERED");
              serviceTypeArray
                ? serviceTypeArray.forEach((x) => {
                  if (x.id === undefined) {
                    isDefaultRendered = serviceTypeArray
                      ? serviceTypeArray.filter(
                        (x) => x.toUpperCase() == "DEFAULTRENDERED",
                      )
                      : [];
                  } else {
                    isDefaultRendered = serviceTypeArray
                      ? serviceTypeArray.filter(
                        (x) =>
                          x.id.toString().toUpperCase() ==
                          "DEFAULTRENDERED",
                      )
                      : [];
                  }
                })
                : [];
              orderdetailModel.isDefaultRendered =
                Array.isArray(isDefaultRendered) && isDefaultRendered.length > 0
                  ? true
                  : false;
            }

            this.ItemOrderdetailModel.push(orderdetailModel);
            this.formGroup.controls["investigationSearch"].reset();
            var servicegrouptotalamount = serviceResponse.totalPrice;

            var serviceGroupName = "";
            var serviceItemName = "";
            let doctorName = "";
            var serviceitemId = "";
            let doctorId = "00000000-0000-0000-0000-000000000000";
            this.invoiceServiceDetail = new InvoiceServiceDetail();
            this.invoiceServiceDetail.serviceGroupId =
              serviceResponse.serviceGroupId;
            this.invoiceServiceDetail.serviceGroupName = serviceGroupName;
            this.invoiceServiceDetail.totalAmount = servicegrouptotalamount;
            this.invoiceServiceDetail.isPay = true;

            await this.BindInvestigationData(this.laboratoryModel.serviceId);
            if (this.OtherService.length > 0) {
              var investigation = this.OtherService.find(
                (x) => x.id === this.laboratoryModel.serviceId,
              );
              if (investigation != undefined) {
                serviceItemName = investigation.displayName;
                serviceitemId = investigation.id;
              }
            }
            if (this.OtherService.length > 0 && !serviceitemId) {
              var investigation = this.OtherService.find(
                (x) => x.id === this.laboratoryModel.serviceId,
              );
              if (investigation != undefined) {
                serviceItemName = investigation.displayName;
                serviceitemId = investigation.id;
              }
            }
            // });
            // ✅ Doctor selection priority: ShrDoctorId -> primaryConsultant -> appointmentDoctor
            if (this.additem.doctorId) {
              // Service-specific doctor is selected
              if (this.doctorData && this.doctorData.length > 0) {
                const selectedDoctor = this.doctorData.find(doctor => doctor.id === this.additem.doctorId);
                if (selectedDoctor) {
                  doctorName = selectedDoctor.displayName || selectedDoctor.name;
                  doctorId = this.additem.doctorId;
                }
              }
              // If not found, check in all doctors
              else if (this.DoctorItems && this.DoctorItems.length > 0) {
                const selectedDoctor = this.DoctorItems.find(doctor => doctor.id === this.additem.doctorId);
                if (selectedDoctor) {
                  doctorName = selectedDoctor.displayName || selectedDoctor.name;
                  doctorId = this.additem.doctorId;
                }
              }
            }
            // ✅ FALLBACK: Use primary consultant or appointment doctor
            else {
              var docId = this.itemInvoice.doctorId
                ? this.itemInvoice.doctorId
                : this.appointmentDetail?.doctorId;

              if (this.DoctorItems.length > 0) {
                var doctor = this.DoctorItems.find((x) => x.id === docId);
                if (doctor != undefined) {
                  doctorName = doctor.displayName;
                  doctorId = docId;
                }
              }
            }
            this.invoiceServiceItemDetail = new InvoiceServiceItemDetail();
            this.invoiceServiceItemDetail.serviceName = serviceItemName;
            this.invoiceServiceItemDetail.serviceId = serviceitemId;
            this.invoiceServiceItemDetail.quantity = 1;
            this.invoiceServiceItemDetail.isAddedService = true;
            this.invoiceServiceItemDetail.isServiceDisable = true;
            this.invoiceServiceItemDetail.isVariableService = hasVariableTariff;
            // this.invoiceServiceItemDetail.isInBillingServiceAdded = true;

            this.invoiceServiceItemDetail.displayserviceDate = new Date();
            this.invoiceServiceItemDetail.price =
              this.laboratoryModel.testPrice;
            this.invoiceServiceItemDetail.price =
              Math.round(
                (this.invoiceServiceItemDetail.price + Number.EPSILON) * 100,
              ) / 100;
            this.invoiceServiceItemDetail.netamonunt =
              Math.round(
                (this.invoiceServiceItemDetail.price *
                  this.invoiceServiceItemDetail.quantity +
                  Number.EPSILON) *
                100,
              ) / 100;

            if (this.serviceTax != undefined && this.serviceTax != 0) {
              this.invoiceServiceItemDetail.taxAmount =
                Math.round(
                  ((this.invoiceServiceItemDetail.netamonunt *
                    this.serviceTax) /
                    100 +
                    Number.EPSILON) *
                  100,
                ) / 100;
            } else {
              this.invoiceServiceItemDetail.taxAmount = 0;
            }
            this.invoiceServiceItemDetail.amount =
              Math.round(
                (this.invoiceServiceItemDetail.netamonunt +
                  this.invoiceServiceItemDetail.taxAmount +
                  Number.EPSILON) *
                100,
              ) / 100;
            this.invoiceServiceItemDetail.orderingConsultantId = doctorId;
            this.invoiceServiceItemDetail.serviceDoctorName = doctorName;

            // ✅ ALWAYS set consultantdocid to the determined doctor (service-specific or primary consultant)
            this.invoiceServiceItemDetail.consultantdocid = doctorId;

            // ✅ Ensure serviceDoctorName is also set correctly for display consistency
            if (this.additem.doctorId && doctorName) {
              this.invoiceServiceItemDetail.serviceDoctorName = doctorName;
            }

            // Set doctor share details for lab orders
            if (this.additem.doctorId && doctorShareData) {
              this.invoiceServiceItemDetail.docShrAppFlag = doctorShareData.docShrAppFlag;
              this.invoiceServiceItemDetail.docShrAmtPrcntFlag = doctorShareData.docShrAmtPrcntFlag;
              this.invoiceServiceItemDetail.docShrPrcnt = doctorShareData.docShrPrcnt;
              this.invoiceServiceItemDetail.docShrAmtSingleService = doctorShareData.docShrAmtSingleService;
              this.invoiceServiceItemDetail.shrDocId = this.additem.doctorId;

              // Calculate doctor share amount based on share type
              if (doctorShareData.docShrAmtPrcntFlag === "Percentage" && doctorShareData.docShrPrcnt > 0) {
                this.invoiceServiceItemDetail.docShrAmt = (this.invoiceServiceItemDetail.netamonunt * doctorShareData.docShrPrcnt) / 100;
              } else if (doctorShareData.docShrAmtPrcntFlag === "Amount") {
                this.invoiceServiceItemDetail.docShrAmt = doctorShareData.docShrAmt;
              } else {
                this.invoiceServiceItemDetail.docShrAmt = 0;
              }
            } else {
              // Reset doctor share details if no service-specific doctor
              this.invoiceServiceItemDetail.docShrAppFlag = "NO";
              this.invoiceServiceItemDetail.docShrAmtPrcntFlag = null;
              this.invoiceServiceItemDetail.docShrPrcnt = 0;
              this.invoiceServiceItemDetail.docShrAmtSingleService = 0;
              this.invoiceServiceItemDetail.docShrAmt = 0;
              this.invoiceServiceItemDetail.shrDocId = null;
            }
            this.invoiceOrderPandingServiceItemList = [];
            const billingItems = this.billingItemComponent?.item;
            if (billingItems?.length > 0) {
              billingItems.forEach((element) => {
                this.invoiceOrderPandingServiceItemList.push(element);
              });
            }
            this.invoiceOrderPandingServiceItemList.push(
              this.invoiceServiceItemDetail,
            );
            var uniqueIdWithoutOrdersubmit =
              this.invoiceOrderPandingServiceItemList.filter(
                (item, i, arr) =>
                  arr.findIndex((t) => t.serviceId === item.serviceId) === i,
              );
            var onTimeAddServicewithData =
              this.invoiceOrderPandingServiceItemList.filter(
                (item, i, arr) =>
                  arr.findIndex(
                    (t) =>
                      t.serviceId === item.serviceId &&
                      (t.orderingConsultantId ==
                        "00000000-0000-0000-0000-000000000000" ||
                        t.orderingConsultantId !=
                        "00000000-0000-0000-0000-000000000000"),
                  ) === i,
              );
            this.billingItemComponent.item = onTimeAddServicewithData ?? [];
            this.invoiceOrderPandingServiceItemList =
              uniqueIdWithoutOrdersubmit;
            setTimeout(() => {
              this.billingItemComponent.Invoices.refresh();
            }, 100);
            this.additem = new AddBillAdjustmentServicesModel();
            resolve();
          } else {
            this.additem = new AddBillAdjustmentServicesModel();
            resolve();
          }
        });
    });
  }

  getPateintOrder(): Promise<void> {
    return new Promise((resolve) => {
      SwalLoaderUtility.showLoader();
      this.sharedservice
        .getOrderByPatientIdVisitNumber(
          this.itemInvoice.patientId,
          this.itemInvoice.appointmentId,
          "",
        )
        .then((isOrder: any) => {
          if (isOrder) {
            this.itemOrder = isOrder;
            if (this.invoiceOrderPandingServiceItemList.length == 0)
              this.invoiceOrderPandingServiceItemList = [];
            if (
              this.itemOrder.orderStatus.toLowerCase() == "pending" ||
              this.itemOrder.orderStatus.toLowerCase() == "signed"
            ) {
              const orderdata = this.itemOrder.orderdetails.filter(
                (f) =>
                  (f.moduleName == "laboratory" ||
                    f.moduleName == "otherServices") &&
                  f.otherDetail != null,
              );

              const serviceIds: string[] = [];

              const processOrderData = async (element) => {
                const servicegroup = JSON.parse(element.otherDetail);
                if (!servicegroup.totalPrice) {
                  servicegroup.totalPrice = 0;
                }
                const servicegrouptotalamount = servicegroup.totalPrice;

                let serviceGroupName = "";
                let serviceItemName = "";
                let doctorName = "";
                let serviceitemId = "";
                const doctorId = "00000000-0000-0000-0000-000000000000";

                if (this.ServiceGroupItems.length > 0) {
                  const serviceGroupItem = this.ServiceGroupItems.find(
                    (x) => x.id === servicegroup.serviceGroupId,
                  );
                  if (serviceGroupItem != undefined) {
                    serviceGroupName = serviceGroupItem.displayName;
                  }
                }

                this.invoiceServiceDetail = new InvoiceServiceDetail();
                this.invoiceServiceDetail.serviceGroupId =
                  servicegroup.serviceGroupId;
                this.invoiceServiceDetail.serviceGroupName = serviceGroupName;
                this.invoiceServiceDetail.totalAmount = servicegrouptotalamount;
                this.invoiceServiceDetail.isPay = true;

                serviceIds.push(servicegroup.serviceId); // Collect the serviceId

                if (this.OtherService.length > 0) {
                  const investigation = this.OtherService.find(
                    (x) => x.id === servicegroup.serviceId,
                  );
                  if (investigation != undefined) {
                    serviceItemName = investigation.displayName;
                    serviceitemId = investigation.id;
                  }
                }
                if (
                  this.OtherService.length > 0 &&
                  element.moduleName.toLowerCase() == "otherservices"
                ) {
                  const investigation = this.OtherService.find(
                    (x) => x.id === servicegroup.serviceId,
                  );
                  if (investigation != undefined) {
                    serviceItemName = investigation.displayName;
                    serviceitemId = investigation.id;
                  }
                }

                if (this.DoctorItems.length > 0) {
                  const doctor = this.DoctorItems.find(
                    (x) => x.id === this.itemOrder.doctorId,
                  );
                  if (doctor != undefined) {
                    doctorName = doctor.displayName;
                  }
                }

                this.invoiceServiceItemDetail = new InvoiceServiceItemDetail();
                this.invoiceServiceItemDetail.serviceName = serviceItemName;
                this.invoiceServiceItemDetail.serviceId = serviceitemId;
                this.invoiceServiceItemDetail.quantity = servicegroup.quantity;
                this.invoiceServiceItemDetail.price = servicegroup.testPrice;
                this.invoiceServiceItemDetail.price =
                  Math.round(
                    (this.invoiceServiceItemDetail.price + Number.EPSILON) *
                    100,
                  ) / 100;
                this.invoiceServiceItemDetail.serviceDate =
                  this.itemOrder.orderDate;
                this.invoiceServiceItemDetail.netamonunt =
                  Math.round(
                    (this.invoiceServiceItemDetail.price *
                      this.invoiceServiceItemDetail.quantity +
                      Number.EPSILON) *
                    100,
                  ) / 100;
                this.invoiceServiceItemDetail.displayserviceDate = new Date(
                  this.itemOrder.orderDate,
                );
                if (this.serviceTax != undefined && this.serviceTax != 0) {
                  this.invoiceServiceItemDetail.taxAmount =
                    Math.round(
                      ((this.invoiceServiceItemDetail.netamonunt *
                        this.serviceTax) /
                        100 +
                        Number.EPSILON) *
                      100,
                    ) / 100;
                }
                this.invoiceServiceItemDetail.amount =
                  Math.round(
                    (this.invoiceServiceItemDetail.netamonunt +
                      this.invoiceServiceItemDetail.taxAmount +
                      Number.EPSILON) *
                    100,
                  ) / 100;

                this.invoiceServiceItemDetail.orderingConsultantId = doctorId;
                this.invoiceServiceItemDetail.serviceDoctorName = doctorName;

                // Initialize doctor share details for patient orders
                this.invoiceServiceItemDetail.docShrAppFlag = "NO";
                this.invoiceServiceItemDetail.docShrAmtPrcntFlag = null;
                this.invoiceServiceItemDetail.docShrPrcnt = 0;
                this.invoiceServiceItemDetail.docShrAmtSingleService = 0;
                this.invoiceServiceItemDetail.docShrAmt = 0;
                this.invoiceServiceItemDetail.shrDocId = null;

                this.invoiceOrderPandingServiceItemList.push(
                  this.invoiceServiceItemDetail,
                );
              };

              Promise.all(orderdata.map(processOrderData)).then(async () => {
                await this.BindInvestigationData(serviceIds); // Pass all serviceIds at once
                SwalLoaderUtility.hideLoader();
                resolve();
              });
            } else {
              this.itemOrder = new OrdermasterModel();
              SwalLoaderUtility.hideLoader();
            }
          }
        });
      SwalLoaderUtility.hideLoader();
    });
  }

  findInvestigation(id): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.sharedservice.getInvestigationData(id).then((response: any) => {
        console.log(response);
        if (response && response != null) {
          if (
            response.investigationSpecimenSamples &&
            response.investigationSpecimenSamples != null &&
            response.investigationSpecimenSamples.length > 0 &&
            response.sectionMasterId &&
            response.sectionMasterId != null &&
            response.sectionMasterId != "00000000-0000-0000-0000-000000000000"
          ) {
            resolve(true);
          } else {
            resolve(false);
          }
        } else {
          resolve(false);
        }
      });
    });
  }

  checkChargeble(serviceids): Promise<boolean> {
    var isChargable = [];
    var _isVariable = [];
    var _isAllowMultiple = [];
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedservice.getService(serviceids)])
        .then(function (response: any) {
          var servicesTenantMasterList = response[0];
          if (servicesTenantMasterList) {
            if (
              servicesTenantMasterList.serviceInformation &&
              servicesTenantMasterList.serviceInformation.serviceIds
            ) {
              var serviceTypeArray = JSON.parse(
                servicesTenantMasterList.serviceInformation.serviceIds,
              );

              if (serviceTypeArray && serviceTypeArray.length > 0) {
                isChargable = serviceTypeArray.filter(
                  (x) =>
                    (x.id && x.id.toString().toUpperCase() == "CHARGEABLE") ||
                    (typeof x === "string" && x.toUpperCase() == "CHARGEABLE"),
                );

                _isVariable = serviceTypeArray.filter(
                  (x) =>
                    (x.id &&
                      x.id.toString().toUpperCase() == "VARIABLETARIFFPRICE") ||
                    (typeof x === "string" &&
                      x.toUpperCase() == "VARIABLETARIFFPRICE"),
                );

                _isAllowMultiple = serviceTypeArray.filter(
                  (x) =>
                    (x.id &&
                      x.id.toString().toUpperCase() == "ALLOWMULTIPLE") ||
                    (typeof x === "string" &&
                      x.toUpperCase() == "ALLOWMULTIPLE"),
                );
              }

              current.isVariable = _isVariable.length > 0;
              current.isAllowMultiple = _isAllowMultiple.length > 0;

              if (current.isTariff && current.itemInvoice.organisationId) {
                var _isDoctorShare = serviceTypeArray
                  ? serviceTypeArray.filter(
                    (x) =>
                      (x.id &&
                        x.id.toString().toUpperCase() ==
                        "SERVICESHAREAPPLICABLE") ||
                      (typeof x === "string" &&
                        x.toUpperCase() == "SERVICESHAREAPPLICABLE"),
                  )
                  : [];
                current.isDoctorRequired = _isDoctorShare.length > 0;
              } else {
                current.isDoctorRequired = false;
              }

              resolve(isChargable.length > 0);
            } else {
              resolve(true);
            }
          } else {
            resolve(true);
          }
        })
        .catch(() => {
          resolve(true);
        });
    });
  }

  onCloseClick() {
    this.router.navigate(["/accounts/billing-main"]);
  }

  discountTypeChange(param: any) {
    if (param.discountType == "Line") {
      this.isLineWiseDiscount = true;

      if (param.discountMethod == "Percentage") {
        this.isLineWiseDiscountWithPercentage = true;
        this.isLineWiseDiscount = false;
      } else {
        this.isLineWiseDiscountWithPercentage = false;
        this.isLineWiseDiscount = true;
      }
    } else {
      this.isLineWiseDiscount = false;
    }

    console.log(param);
  }

  headerDiscountValueChange(discount: any) {
    if (this.isLineWiseDiscount == false) {
      this.headerDiscountAmount = discount.amount;
      this.billingItemComponent.addingHeaderDiscountToServices(
        this.headerDiscountAmount,
        discount.percentage,
        discount.discounttype,
      );
    }
  }

  discountValueChange(value: any) {
    const raw =
      value != null && typeof value === "object" && "amount" in value
        ? (value as { amount?: unknown }).amount
        : value;
    if (raw === undefined || raw === null) {
      return;
    }
    var val = Number(String(raw).replace(/,/g, ""));
    if (this.itemInvoice.invoiceDiscount.discountAmount != val) {
      this.itemInvoice.invoicePayment.discountAmount =
        this.itemInvoice.invoiceDiscount.discountAmount;
      this.itemInvoice.invoiceDiscount.discountAmount =
        this.itemInvoice.invoiceDiscount.discountAmount;
      this.itemInvoice.invoicePayment.toBeCollected =
        this.itemInvoice.invoicePayment.toBeCollected;
      this.paymentComponent.paymentmodeComponent.itemPayment.receivedAmount =
        this.itemInvoice.invoicePayment.toBeCollected;
    } else {
      this.itemInvoice.invoicePayment.discountAmount = val;
      this.itemInvoice.invoiceDiscount.discountAmount = val;
      this.itemInvoice.invoicePayment.toBeCollected =
        this.itemInvoice.invoicePayment.totalBillAmount -
        this.itemInvoice.invoicePayment.discountAmount;
      this.paymentComponent.paymentmodeComponent.itemPayment.receivedAmount =
        this.itemInvoice.invoicePayment.toBeCollected;
      this.paymentComponent.paymentmodeComponent.itemPayment.displayreceivedamount =
        this.itemInvoice.invoicePayment.toBeCollected;
    }
  }

  onPrintPaperChange(event) {
    if (this.printviewdatacontent) {
      this.billingService
        .pdfServiceGenerate(this.invoiceId, event, "PREVIEW", "BILLWITHRECEIPT")
        .then((htmlresponse) => {
          this.printviewdatacontent.printcontent =
            this.sanitizer.bypassSecurityTrustHtml(htmlresponse.uiBodyHtml);
        });
    }
  }

  onDepositClose(depositeDetails) {
    this.itemInvoice.invoiceDepositDetails = depositeDetails;
    console.log(depositeDetails);
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  selecthospitalData(id) {
    this.itemInvoice.facilityId = id;
    this.syncHospitalControlValue(this.itemInvoice.facilityId);
    if (id) {
      var obj = this.hospitalData.find((x) => x.id == id);
      if (obj)
        this.paymentService.setCurrencyIdOnPaymentSection.next(
          obj.basecurrencyid,
        );

      var opdBedClassDataByFacilityId = this.opdBedClassAllData.filter(
        (x) => x.facilityId == id,
      );
      if (opdBedClassDataByFacilityId) {
        if (this.isTariff && opdBedClassDataByFacilityId.length > 0) {
          this.opdBedClassId = opdBedClassDataByFacilityId[0].id;
          this.formGroup.patchValue({ OpdBedClassId: this.opdBedClassId }, { emitEvent: false });
        }
        this.opdBedClassData = opdBedClassDataByFacilityId;
      }
    }
    this.getDepartment(id);
  }

  getDepartment(facilityId) {
    this.sharedservice
      .fetchOdataDepartment(
        "facilityId eq " + facilityId,
        "id,name,displayName,facilityId",
      )
      .then((response: any) => {
        this.departmentData = response.value;

        if (this.itemInvoice.invoiceLocation) {
          this.getClinic(this.itemInvoice.invoiceLocation);
        }
      });
  }

  selectdepartment(id) {
    this.itemInvoice.invoiceLocation = id;
    this.syncDepartmentControlValue(this.itemInvoice.invoiceLocation);
    this.getClinic(this.itemInvoice.invoiceLocation);
  }

  selectclinicId(event) {
    this.itemInvoice.clinicId = event;
    this.syncClinicControlValue(this.itemInvoice.clinicId);
  }

  getClinic(departmentId) {
    if (departmentId) {
      this.sharedservice
        .getClinicRC(
          "departmentId eq " + departmentId,
          "id,name,displayName,departmentId,clinicId",
        )
        .then((response: any) => {
          response.value = response.value.filter(
            (thing, i, arr) =>
              arr.findIndex(
                (t) =>
                  t.clinicId === thing.clinicId &&
                  t.departmentId == thing.departmentId &&
                  t.name,
              ) === i,
          );
          response.value.forEach((element) => {
            if (
              element.clinicId != "00000000-0000-0000-0000-000000000000" &&
              this.clinicDisplayData.length > 0
            ) {
              var data = this.clinicDisplayData.find(
                (x) => x.id == element.clinicId,
              )
                ? this.clinicDisplayData.find((x) => x.id == element.clinicId)
                  .displayName
                : "";
              if (data) {
                element.displayName = data;
                element.name = data;
              }
            }
          });
          this.clinicData = response.value;
          if (this.clinicData.length == 1) {
            this.itemInvoice.clinicId = this.clinicData[0].id;
            this.syncClinicControlValue(this.itemInvoice.clinicId);
          }
        });
    }
  }

  selectdoctorIds(event) {
    this.itemInvoice.doctorId = event?.id || event;

  }

  async getRoundOffSettings(facilityId: string) {
    try {
      const response =
        await this.sharedservice.getReportDataByFacility(facilityId);
      if (response && response.length > 0) {
        const visitType = this.itemInvoice.visitTypeId?.toLowerCase();
        const roundName =
          visitType === "outpatient" || visitType === "directinvoice"
            ? "OPDCASH"
            : "";
        const roundOffSetting = roundName
          ? response.find((x) => x.roundName === roundName)
          : null;
        this.roundOff =
          roundOffSetting?.roundType?.toLowerCase() || "noroundoff";

        console.log(" this.roundOff", this.roundOff);
      }
    } catch (error) {
      console.error("Error fetching round-off settings:", error);
    }
  }

  onServiceNameEnter(event: Event) {
    event.preventDefault();
    if (this.addServiceBtn) {
      this.addServiceBtn.nativeElement.focus();
    }
  }

  focusServiceNameInput() {
    setTimeout(() => {
      if (this.serviceNameInput) {
        this.serviceNameInput.nativeElement.focus();
      }
    }, 200);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Alt+Shift+F: Focus on investigation search
    if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      event.stopPropagation();
      const searchInput = document.querySelector('input[formControlName="investigationSearch"]') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    // Ctrl+S: Save
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      if (!this.btnSaveDisable && !this.isViewMode) {
        this.save(false, false);
      }
      return;
    }

    // Alt+Shift+X: Cancel/Back
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}
