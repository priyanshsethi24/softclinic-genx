import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
  ViewChildren,
} from "@angular/core";
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ValidationErrors,
  Validators,
} from "@angular/forms";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  ButtonDropdownModel,
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  InvoicediscountModel,
  InvoiceMasterDetail,
  MaskDateInputComponent,
  MatSelectComponent,
  MatTextboxComponent,
  PaymentService,
  QrCodeViewerModel,
  ResourceTranslationService,
  PaymentwithOptionComponent,
  PaymentModeComponent,
  InvoicePayment,
} from "pck-general-components";
import {
  inventoryItems,
  PharmacyPosModel,
  PreInvoiceModel,
} from "../../models/pharmacy-pos-model";
import { SharedService } from "../../services/shared.service";
import {
  BankService,
  InvoicePrintComponent,
  DepositModel,
} from "accounting-billing-service-app";
import { ActivatedRoute, Router } from "@angular/router";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import moment from "moment";
import { DatePipe, DecimalPipe, Location } from "@angular/common";
import { RejectedResponse } from "pck-api";
import { PharmacyPosService } from "../../services/pharmacypos-service";
import { SearchItemComponent } from "./search-item/search-item.component";
import jwt_decode from "jwt-decode";
import {
  PatientregistrationModel,
  PatregiModel,
  PatientcontactdetailsModel as PatientContactDetailsModel,
  PatientemergencycontactdetailsModel,
  PatientdeathdetailModel,
  PatientfingerprintdetailModel,
  PatientguardiandetailsModel,
  PatientinsurancecardimageModel,
  PatientpersonalinfoModel,
  PatientphotographdetailModel,
  PatientrefferealdetailModel,
  PatientsignaturedetailModel,
  PatientinsurancedetailModel,
  PatientpersonalidentificationdetailsModel,
  PatientinfoSearchComponent,
} from "patient-service-app";
/* import { PaymentModeComponents } from '../Payment-option/payment-mode/payment-mode.component';
import { PaymentwithOptionComponents } from '../Payment-option/paymentwith-option/paymentwith-option.component'; */
/* import { InvoicePayment } from '../../models/invoice-payment';
import { PaymentModeComponents } from 'pharmacy-service-app/lib/components/Payment-option/payment-mode/payment-mode.component';
import { PaymentwithOptionComponents } from 'pharmacy-service-app/lib/components/Payment-option/paymentwith-option/paymentwith-option.component'; */
// import { resolve } from 'dns';
// import { request } from 'http';

@Component({
  selector: "pharmacy-pharmacy-pos-detail",
  templateUrl: "./pharmacy-pos-detail.component.html",
  styleUrls: ["./pharmacy-pos-detail.component.css"],
})
export class PharmacyPosDetailComponent implements OnInit {
  @ViewChild("paymentModeComponent") paymentmodeComponent: PaymentModeComponent;
  @ViewChild("patientInfoComponent")
  public patientInfoComponent: PatientinfoSearchComponent;
  @ViewChild("paymentComponent", { static: false })
  paymentComponent: PaymentwithOptionComponent;
  @ViewChild("PatientprefixIdDDL", { static: false })
  public PatientprefixIdComponent: MatSelectComponent;
  @ViewChild("GenderDDL", { static: false })
  public GenderComponent: MatSelectComponent;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("inventoryList") inventoryList: SearchItemComponent;
  @ViewChild("printinvoiceorder", { static: true })
  printinvoiceorder: InvoicePrintComponent;
  @ViewChild("dateControldob", { static: false })
  dateControldob: MaskDateInputComponent;
  @ViewChild("Month", { static: false }) month: MatTextboxComponent;
  @ViewChild("Year", { static: false }) year: MatTextboxComponent;
  @ViewChild("Day", { static: false }) day: MatTextboxComponent;
  // btnSaveDisable: boolean = false; // Removed duplicate declaration
  @Output() onChangeGender = new EventEmitter<any>();
  item: PharmacyPosModel = new PharmacyPosModel();
  patregiModel: PatregiModel = new PatregiModel();
  patientContactDetail: PatientContactDetailsModel =
    new PatientContactDetailsModel();
  patientregistrationModel: PatientregistrationModel =
    new PatientregistrationModel();
  patientEmergencyContactdetailsModel: PatientemergencycontactdetailsModel =
    new PatientemergencycontactdetailsModel();
  disablefield: boolean = false;
  GenderData: CommonDropdownModel[] = [];
  PrefixTypeData: CommonDropdownModel[] = [];
  referredByData: CommonDropdownModel[] = [];
  RegistrationTypeData: CommonDropdownModel[] = [];
  dispReqItem: any = [];
  facilityData: any;
  referredByName: string;
  modalReference: NgbModalRef;
  text = "Pharmacy-POS";
  bankName: string;
  submitted = false;
  yearBool: number = 0;
  billType = "Cash";
  patientType = "OPD";
  showPatientDetails: boolean = false;
  showaddPatient: boolean = true;
  isDisableDisabled: boolean = false;
  PatientPrefixReq: boolean = true;
  LastNameReq: boolean = true;
  GenderReq: boolean = true;
  DobReq: boolean = true;
  dayMonthDisable: boolean = true;
  serviceTax: any;
  taxid: string;
  modulename: string;
  qrcodeviewer: any;
  displayPreview: boolean = false;
  jsonvalue: any;
  mainreportviewerComponentPath: string;
  usertenantid = this.commonmethod.getTokenValue("TenantId");
  hostUrl: string;
  userId: string = this.commonmethod.getTokenValue("UserId");
  htmltopdfstring: any;
  pdfFileName: any;
  is64string: boolean;
  headerstring: string;
  footerstring: string;
  invoiceid: any;
  contentdata: any;
  fileNameOfPdf: string;
  htmlHeaderData: any;
  printBy: any;
  currentdate: any;
  htmltstylestring: string;
  displayDate: string;
  optionArray: Array<ButtonDropdownModel> = [];
  eventSave: any;
  pageCss: string;
  patientData: any;
  visitData: any;
  itemIds: any;
  editInvoice: boolean = false;
  isVisibilitySelectPatient: boolean = false;
  patientRegistrationformGroup: FormGroup;
  LocationHierarcyids: any;
  pdfSrc: any;
  module: string = "PHARMACYREQUISITION";
  ageyear: number;
  agemonth: number;
  ageday: number;
  bthDate: Date;
  curDate: Date;
  mcrno: string;
  boddate: string;
  requisitionId: string;
  dispEntryId: string;
  currentfacility: string;
  currentDepartment: string;
  currentStore: string;
  isLineWiseDiscount: boolean = false;
  itemData: any;
  dispRequisitionData: any = [];
  itemName: any = [];
  addDisable: boolean = false;
  allServiceData: any;
  showAddressBtn: boolean = false;
  btnSaveDisable: boolean = false;
  //ipdposmodal
  isIpdPatientType: boolean = false;
  ipdModal: PreInvoiceModel = new PreInvoiceModel();
  ipdFacilityShow: boolean = false;
  hospitalData: CommonDropdownModel[] = [];
  wardData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  bedClassData: CommonDropdownModel[] = [];
  bedData: CommonDropdownModel[] = [];
  doctorData: CommonDropdownModel[] = [];
  isWalkinPatient: boolean = false;
  PrescribeDoctorData: any;
  formGroup = new FormGroup({
    referredBy: new FormControl("", Validators.required),
    billType: new FormControl(""),
    patientType: new FormControl(""),
    Code: new FormControl(null),
    patientFormGroup: new FormGroup({
      mobileNo: new FormControl(""),
      patientprefixId: new FormControl(""),
      firstName: new FormControl("", Validators.required),
      middleName: new FormControl(null),
      lastName: new FormControl(""),
      emailId: new FormControl(null),
      address: new FormControl(null),
      gender: new FormControl(""),
      dob: new FormControl(""),
      year: new FormControl(""),
      month: new FormControl(null),
      day: new FormControl(null),
    }),
    ipdPosFormGroup: new FormGroup({
      facilityId: new FormControl(null),
      wardId: new FormControl(null),
      roomId: new FormControl(null),
      bedClassId: new FormControl(null),
      bedId: new FormControl(null),
    }),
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
  patientFormGroup: FormGroup;
  ipdPosFormGroup: FormGroup;
  ipIssueflag: boolean;
  disableField = false;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedAddress: boolean = false;
  headerDiscountAmount: number = 0;
  expDate: Date;
  currDate: Date;
  roundOff: any = "NoRoundOFF";
  tenantId: any;
  admissionStatus: string = "ADMITTED";

  private readonly emptyPatientGuid = "00000000-0000-0000-0000-000000000000";

  private isValidPatientId(id: string | undefined | null): boolean {
    return (
      !!id &&
      typeof id === "string" &&
      id.trim() !== "" &&
      id !== this.emptyPatientGuid
    );
  }

  /** Prefer real patient GUID; search payloads often use `patientId` while `id` stays empty GUID. */
  private pickPatientId(
    ...candidates: Array<string | undefined | null>
  ): string | null {
    for (const c of candidates) {
      if (this.isValidPatientId(c)) {
        return c as string;
      }
    }
    return null;
  }

  private resolvePatientIdForSave(): string | null {
    const patregiAny = this.patregiModel as any;
    const patientDataPatregiAny = this.patientData?.patregi as any;
    return this.pickPatientId(
      this.item.patientId,
      patregiAny?.patientId,
      this.patregiModel?.id,
      patientDataPatregiAny?.patientId,
      this.patientData?.patregi?.id,
    );
  }

  private generateClientGuid(): string {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  /** Keeps `item.patientId` and `patregiModel.id` in sync when the child emits either shape. */
  private applyPatientSelectionFromEvent(event: any): void {
    if (!event) {
      return;
    }
    this.patregiModel = event;
    const pid = this.pickPatientId(event.patientId, event.id);
    if (pid) {
      this.item.patientId = pid;
      if (!this.isValidPatientId(this.patregiModel.id)) {
        this.patregiModel.id = pid;
      }
      const patregiAny = this.patregiModel as any;
      if (
        patregiAny.patientId === undefined ||
        patregiAny.patientId === null ||
        patregiAny.patientId === ""
      ) {
        patregiAny.patientId = pid;
      }
    }
    if (this.patregiModel?.gender) {
      this.patregiModel.gender = String(this.patregiModel.gender).toUpperCase();
    }
    this.formGroup.updateValueAndValidity();
  }

  constructor(
    private sharedService: SharedService,
    private route: ActivatedRoute,
    private modalService: NgbModal,
    private bankservice: BankService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    private formValidationService: FormValidationService,
    private paymentService: PaymentService,
    private decimalPipe: DecimalPipe,
    private PharmacyPosService: PharmacyPosService,
    private location: Location,
    private cdRef: ChangeDetectorRef,
  ) {
    this.item.userId = this.commonmethod.getTokenValue("UserId");
    this.tenantId = this.commonmethod.getTokenValue("TenantId");
    if (this.item.userId) {
      this.sharedService
        .getSystemSettingCheck(this.item.userId)
        .then((response) => {
          const facilityId = response?.facilityId;
          if (facilityId) {
            this.item.facilityId = facilityId;
            this.checkRoundOffData();
          }
        });
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.ctrlKey && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
      event.preventDefault();
      const mockBtn = document.createElement('button');
      this.CallBackOptionBtnClick({ event: { target: mockBtn, srcElement: mockBtn }, btnText: 'Save' });
    } else if (event.code === 'Escape' && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      const searchInput = document.querySelector('psa-patientinfo-search input, input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
      if (searchInput) { searchInput.focus(); searchInput.select(); }
    }
  }

  ngOnInit(): void {
    // FormGroup
    this.patientFormGroup = this.formGroup.controls[
      "patientFormGroup"
    ] as FormGroup;
    this.ipdPosFormGroup = this.formGroup.controls[
      "ipdPosFormGroup"
    ] as FormGroup;
    this.patientRegistrationformGroup = this.formGroup.controls[
      "patregi"
    ] as FormGroup;
    this.optionArray.push({
      text: this.translationService.translate("Common.SaveandPrint"),
    });
    this.item.empId = this.commonmethod.getTokenValue("employeeId");
    this.userId = this.commonmethod.getTokenValue("UserId");
    this.item.userId = this.userId;
    this.item.visitTypeId = "PHARMACY";

    this.modalAssign();
    this.BindMasterData().then(() => {
      this.sharedService.getStoreById(this.currentStore).then((response) => {
        this.ipIssueflag = response.ipCreditIssue;
        if (response && response.ipCreditIssue == false) {
          console.log("IPCredit Not Allowed for the selected store");
        }
      });
    });
    this.editInvoice = true;
    this.isVisibilitySelectPatient = true;
    this.item.requisitionId = this.requisitionId;
    this.item.dispId = this.dispEntryId;

    this.route.params.subscribe(async (params) => {
      var patientid = params["id"];
      var entryFrom = params["entryFrom"];
      var dispenseType = params["dispenseType"];
      this.isIpdPatientType =
        params["dispenseType"] &&
          params["dispenseType"] != null &&
          params["dispenseType"] != "" &&
          params["dispenseType"] == "IPD"
          ? true
          : false;
      if (patientid) {
        this.disableField = true;
        this.item.patientId = patientid;
        this.editInvoice = true;
        this.isVisibilitySelectPatient = true;
        var appointmentid = params["appointmentid"];
        this.dispEntryId = params["requisitionId"];
        this.item.entryFrom = entryFrom;

        var status = params["status"];
        await this.BindEditMaster(patientid, appointmentid);
        this.item.requisitionId = this.requisitionId;
        if (this.patientData?.patregi) {
          this.patregiModel = this.patientData.patregi;
          if (this.patientData.patregi.lastName) {
            this.patregiModel.firstName =
              this.patientData.patregi.firstName +
              " " +
              this.patientData.patregi.lastName;
          } else {
            this.patregiModel.firstName = this.patientData.patregi.firstName;
          }
        }
        if (this.patientData?.patientContactDetail) {
          this.patientContactDetail = this.patientData.patientContactDetail;
        }
        this.patchPharmacyPosFormsFromModel();
        this.item.gender = this.patientData.patregi.gender;
        this.item.firstName = this.patientData.patregi.firstName;
        this.item.lastName = this.patientData.patregi.lastName;
        this.item.middleName = this.patientData.patregi.middleName;
        this.item.patientprefixId = this.patientData.patregi.patientprefixId;
        this.item.mobileNo = this.patientData.patientContactDetail.mobileNo;
        this.item.email = this.patientData.patientContactDetail.emailId;
        this.item.address = this.patientData.patientContactDetail.address;
        this.item.patientId = patientid;
        this.item.dob = this.patientData.patregi.dob;
        // Patient search input binds to `motherCrNo`; show the patient name, not the UHID code.
        this.item.displayCode = this.patientData.code;
        this.item.motherCrNo = (
          (this.patientData.patregi.firstName || "") + " " + (this.patientData.patregi.lastName || "")
        ).trim();
        this.item.appointmentId = appointmentid;
        var dob = this.commonmethod.CalculateAge(this.patientData.patregi.dob);
        this.item.ageYear = dob[0];
        this.item.dispId = this.dispEntryId;

        if (this.item.patientId) {
          this.GetPatientDetail(this.item.patientId);
          // Lookup needs the CR number, not the display name.
          this.patientInfoComponent.getDataBYCrNo(this.item.displayCode);
        }

        if (
          this.dispEntryId &&
          this.dispEntryId != "00000000-0000-0000-0000-000000000000"
        ) {
          this.PharmacyPosService.getDispEntry(this.dispEntryId).then(
            (response: any) => {
              var itemids =
                response?.inventoryItems.length > 0
                  ? response?.inventoryItems.map((x) => x.itemId)
                  : ["00000000-0000-0000-0000-000000000000"];
              // this.item.code = response.code;
              this.item.createdAt = response?.createdAt;
              this.item.createdBy = response?.createdBy;
              this.item.dispId = response?.id;
              this.item.orderId = response?.orderId;
              this.item.isRequisitionUpdate = false;
              if (response?.dispenseType == "OPD") {
                this.item.referredBy = response?.doctorId;
                this.patchPharmacyPosFormsFromModel();
              }
              if (response?.dispenseType == "IPD") {
                this.isIpdPatientType = true;
                void this.IpdBindMasterData().then(() => {
                  this.patchPharmacyPosFormsFromModel();
                });
                this.billType = "Credit";
                this.showaddPatient = false;
                this.patientType = "IPD";
                this.item.patientType = "IPD";
                this.getPrescribeDoctorData();
                this.patchPharmacyPosFormsFromModel();
              }
              this.ItemBindMaster(itemids).then((itemResponse: any) => {
                response.inventoryItems.forEach((element) => {
                  var items: inventoryItems = new inventoryItems();
                  const itemnameinfo = this.itemData.find(
                    (x) => x.id == element.itemId,
                  );
                  var issueQtyTotal = 0;
                  if (this.dispRequisitionData.length > 0) {
                    this.dispReqItem = this.dispRequisitionData.filter(
                      (x) =>
                        x.itemId == element.itemId &&
                        x.batchNumber == element.batchNumber &&
                        x.expiryDate == element.expiryDate,
                    );
                    if (this.dispReqItem != undefined) {
                      this.dispReqItem.forEach((dispItemData) => {
                        issueQtyTotal = issueQtyTotal + dispItemData.quantity;
                      });
                    }
                  }

                  var pendingQty = element.quantity - issueQtyTotal;
                  if (pendingQty <= 0) {
                    this.item.isRequisitionUpdate = true;
                  }

                  items.issueQtyTotal = issueQtyTotal;
                  items.storeId = element.storeId;
                  items.taxId = element.taxId;
                  items.requisitionentryId = element.requisitionentryId;
                  items.srNo = element.srNo;

                  items.itemName = itemnameinfo.displayName;
                  items.itemId = element.itemId;
                  //items.itemName = element.displayName;
                  items.batchId = element.batchId;
                  items.batchNumber = element.batchNumber;
                  items.expiryDate = element.expiryDate;
                  items.expiryDateShow = element.name;
                  items.quantity = pendingQty;
                  items.dispQuantity = element.quantity;
                  items.rate = element.rate;
                  items.mrp = element.rate;
                  items.amount = items.quantity * items.rate;
                  items.uom = element.uom;
                  items.cost = element.cost;
                  items.saleOn = element.saleOn;

                  items.taxAmount = element.taxAmount;
                  items.taxAmountDisplay = this.decimalPipe.transform(
                    items.taxAmount,
                    "0.1-2",
                  );
                  items.taxPercantage = Number(element.taxPercantage);
                  items.taxableValue = items.amount - items.taxAmount;
                  items.taxableValueDisplay = this.decimalPipe.transform(
                    items.taxableValue,
                    "0.1-2",
                  );
                  if (items.batchNumber == "") {
                    items.colorCode = "#ff8080";
                    this.itemName.push(items.itemName);
                  }

                  if (items.expiryDate && items.expiryDate != null) {
                    let expd = new Date(items.expiryDate);
                    let currtDate = new Date();
                    this.expDate = new Date(
                      expd.getFullYear(),
                      expd.getMonth(),
                      expd.getDate(),
                    );
                    this.currDate = new Date(
                      currtDate.getFullYear(),
                      currtDate.getMonth(),
                      currtDate.getDate(),
                    );
                    if (this.expDate < this.currDate) {
                      items.colorCode = "#ff8080";
                      if (!this.itemName.includes(items.itemName)) {
                        this.itemName.push(items.itemName);
                      }
                    }
                  }

                  if (items.quantity != 0) {
                    this.item.inventoryItems.push(items);
                  }
                });

                this.inventoryList.refreshTable();
                this.onLoadItemData();
              });
            },
          );
        } else {
          if (dispenseType && dispenseType != null && dispenseType == "IPD") {
            this.formGroup.controls["patientType"].disable();
            this.disableField = false;
            this.isIpdPatientType = true;
            void this.IpdBindMasterData().then(() => {
              this.patchPharmacyPosFormsFromModel();
            });
            this.billType = "Credit";
            this.showaddPatient = false;
            this.patientType = "IPD";
            this.item.patientType = "IPD";
            this.getPrescribeDoctorData();
            this.patchPharmacyPosFormsFromModel();
          }
        }
      }
    });

    if (!this.isIpdPatientType) {
      this.PharmacyPosService.calculateAmount.subscribe((res: any) => {
        this.getInvoiceTotalAmount();
      });
    }

    console.log(this.optionArray, "ff");
    this.getPrescribeDoctorData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.item.inventoryItems;
    this.bindDepositPaymentDetails(
      this.item.patientId,
      this.item.appointmentId,
    );
  }

  checkRoundOffData() {
    if (this.item.facilityId) {
      this.sharedService
        .fetch_RoundOffData(
          "facilityId eq " +
          this.item.facilityId +
          " and tenantId eq " +
          this.tenantId,
          "*",
        )
        .then((response) => {
          let roundOffData = response.value;
          if (roundOffData.length > 0) {
            let billPatientData = this.item.patientType + this.billType;
            console.log("billPatientData", billPatientData);
            let match = roundOffData.find(
              (element) =>
                element.roundName?.toLowerCase() ===
                billPatientData.toLowerCase(),
            );

            // If WalkIn not found, use OPD configuration as fallback
            if (!match && this.item.patientType === "WalkIn") {
              billPatientData = "OPD" + this.billType;
              match = roundOffData.find(
                (element) =>
                  element.roundName?.toLowerCase() ===
                  billPatientData.toLowerCase(),
              );
              console.log("Using OPD fallback for WalkIn", billPatientData);
            }

            this.roundOff = match ? match.roundType : "NoRoundOFF";
            console.log("roundOff pharmacy", this.roundOff);

            // Update payment component with new round-off setting
            if (
              this.paymentComponent &&
              this.paymentComponent.paymentmodeComponent
            ) {
              this.paymentComponent.paymentmodeComponent.roundOff =
                this.roundOff;

              // Apply round-off to current collected amount
              if (
                this.item.invoicePayment &&
                this.item.invoicePayment.toBeCollected > 0
              ) {
                const roundedAmount =
                  this.paymentComponent.paymentmodeComponent.applyRoundOffToAmount(
                    this.item.invoicePayment.toBeCollected,
                  );
                console.log(
                  "Applying round-off: ",
                  this.item.invoicePayment.toBeCollected,
                  " -> ",
                  roundedAmount,
                );
                this.paymentComponent.paymentmodeComponent.itemPayment.receivedAmount =
                  roundedAmount;
                this.paymentComponent.paymentmodeComponent.itemPayment.displayreceivedamount =
                  Number(roundedAmount).toFixed(2);
                if (this.paymentComponent.paymentmodeComponent.cashformGroup) {
                  this.paymentComponent.paymentmodeComponent.cashformGroup.controls[
                    "receivedAmount"
                  ].setValue(roundedAmount, { emitEvent: false });
                }
              }
            }
          }
        });
    }
  }

  private async bindDepositPaymentDetails(patientId, appointmentId) {
    await this.sharedService
      .getDepositPaymentDetailsByPatient(patientId, appointmentId)
      .then((depositResponse) => {
        var totalDepositAmount: number = 0;
        depositResponse.forEach((element) => {
          element.depositPaymentDetails.forEach((depositPayment) => {
            totalDepositAmount =
              totalDepositAmount + depositPayment.receivedAmount;
          });
        });
        console.log("total Deposit Amount is :", totalDepositAmount);
        this.item.invoiceMasterDetail.totalDepositAmount = totalDepositAmount;

        if (this.item.invoiceMasterDetail.totalDepositAmount > 0) {
          if (
            this.item.invoiceMasterDetail.totalDepositAmount >
            this.item.invoicePayment.toBeCollected
          ) {
            if (!this.item.invoiceMasterDetail.adjustingDepositAmount)
              this.item.invoiceMasterDetail.adjustingDepositAmount = 0;

            this.item.invoiceMasterDetail.refundAmount =
              this.item.invoiceMasterDetail.totalDepositAmount -
              this.item.invoiceMasterDetail.adjustingDepositAmount;
          } else this.item.invoiceMasterDetail.refundAmount = 0;
        } else {
          this.item.invoiceMasterDetail.refundAmount = 0;
        }

        this.item.invoiceMasterDetail.totalAdjustedDepositAmount =
          this.item.invoiceMasterDetail.totalDepositAmount;
      });
  }

  getPrescribeDoctorData() {
    if (this.patientType == "OPD" || this.patientType == "WalkIn") {
      let current = this;
      Promise.all<any>([
        this.sharedService.getReferralss("", "name,displayName,id,referredBy"),
        this.sharedService.geConsultingDoctorList(),
      ]).then(function (response: any) {
        current.referredByData = response[0].value;
        current.doctorData = response[1];
        current.PrescribeDoctorData = [
          ...current.referredByData,
          ...current.doctorData,
        ];
        if (current.PrescribeDoctorData) {
          // current.referredByData.forEach(element => {
          //   if (element.displayName == "Self") {
          //     this.item.referredBy = element.id;
          //   }
          // });
        }
      });
      // this.sharedService.getReferralss("", "name,displayName,id,referredBy").then((response: any) => {
      //   this.referredByData = response.value;
      //   this.PrescribeDoctorData = this.referredByData
      //   if(this.PrescribeDoctorData) {
      //     this.referredByData.forEach(element => {
      //       if (element.displayName == "Self") {
      //         this.item.referredBy = element.id;
      //       }
      //     });
      //   }
      // });
    }
    if (this.patientType == "IPD") {
      this.sharedService.geConsultingDoctorList().then((response: any) => {
        this.doctorData = response;
        this.PrescribeDoctorData = this.doctorData;
        if (this.PrescribeDoctorData) {
          this.doctorData.forEach((element) => { });
        }
      });
    }
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_PatientService("Gender"),
        this.sharedService.getReferralss("", "name,displayName,id,referredBy"),
        this.sharedService.getprefix("prefixType eq 'GEENRALPREFIX'", ""),
        this.sharedService.getUserPreference(this.item.userId),
        this.sharedService.registrationtype("", ""),
        /*  this.sharedService.getRoundOffSetting("facilityId eq " + current.item.facilityId, ""), */
      ]).then(async function (response: any) {
        current.GenderData = response[0];
        current.referredByData = response[1].value;
        // current.facilityData = response[2].value;
        current.PrefixTypeData = response[2].value;
        current.RegistrationTypeData = response[4].value;
        current.item.departmentId = response[3].departmentId;
        current.item.facilityId = response[3].facilityId;
        current.currentfacility = response[3].facilityId;
        current.currentDepartment = response[3].departmentId;
        current.currentStore = response[3].storeId;
        current.getfacilityid(response[3].facilityId);
        current.getTax(current.item.facilityId);
        current.patchPharmacyPosFormsFromModel();
        resolve();
        console.log("current.facilityData", response[4]);
      });
    });
  }

  /**
   * gc-mat-select / mat-radio / ng-select bind to FormControls; [selected] alone does not update the UI.
   */
  private patchPharmacyPosFormsFromModel(): void {
    if (!this.formGroup || !this.patientFormGroup || !this.ipdPosFormGroup) {
      return;
    }
    const emptyGuid = "00000000-0000-0000-0000-000000000000";
    const orEmpty = (v: any) =>
      v != null && String(v) !== "" && String(v) !== emptyGuid ? v : "";
    const orNull = (v: any) => {
      const s = orEmpty(v);
      return s === "" ? null : s;
    };

    const pt = this.item.patientType || this.patientType || "OPD";
    const bt = this.billType ?? "";

    this.formGroup.patchValue(
      {
        patientType: pt,
        billType: bt,
        referredBy: orEmpty(this.item.referredBy),
      },
      { emitEvent: false },
    );

    const ipd = this.item.ipdPos;
    if (ipd) {
      this.ipdPosFormGroup.patchValue(
        {
          facilityId: orNull(ipd.facilityId),
          wardId: orNull(ipd.wardId),
          roomId: orNull(ipd.roomId),
          bedClassId: orNull(ipd.bedClassId),
          bedId: orNull(ipd.bedId),
        },
        { emitEvent: false },
      );
    }

    const pm = this.patregiModel;
    if (pm) {
      // PatregiModel has no month/day; APIs / visit payloads may still attach them.
      const pmWithDobParts = pm as PatregiModel & {
        month?: string | number | null;
        day?: string | number | null;
      };
      const monthVal = pmWithDobParts.month;
      const dayVal = pmWithDobParts.day;
      this.patientFormGroup.patchValue(
        {
          patientprefixId: orEmpty(pm.patientprefixId),
          firstName: pm.firstName ?? "",
          middleName: pm.middleName ?? null,
          lastName: pm.lastName ?? "",
          gender: orEmpty(pm.gender),
          dob: pm.dob ?? "",
          year:
            pm.age != null && pm.age !== ""
              ? String(pm.age)
              : this.item.ageYear != null
                ? String(this.item.ageYear)
                : "",
          month:
            monthVal != null && monthVal !== ""
              ? String(monthVal)
              : null,
          day:
            dayVal != null && dayVal !== "" ? String(dayVal) : null,
          mobileNo: this.item.mobileNo ?? "",
          emailId: this.patientContactDetail?.emailId ?? null,
          address: this.patientContactDetail?.address ?? null,
        },
        { emitEvent: false },
      );
    }

    this.cdRef.detectChanges();
  }

  setCollectedPriceByServiceList(value) {
    if (!this.isIpdPatientType && this.paymentComponent) {
      const roundedAmount =
        this.paymentComponent.paymentmodeComponent.applyRoundOffToAmount(value);
      this.paymentComponent.setItemPaymentValue(roundedAmount);
    }
  }

  private BindEditMaster(patientid, appointmentid): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getPatientregistration(patientid),
        this.sharedService.getOrderByPatientIdVisitNumber(
          patientid,
          appointmentid,
          "",
        ),
        this.PharmacyPosService.getDispRequisitionEntry(this.dispEntryId),
      ]).then(function (response: any) {
        current.patientData = response[0];
        // Patient search input binds to `motherCrNo`; show the patient name, not the UHID code.
        current.item.displayCode = current.patientData.patregi.code;
        current.item.motherCrNo = (
          (current.patientData.patregi.firstName || "") + " " + (current.patientData.patregi.lastName || "")
        ).trim();
        current.visitData = response[1];
        current.dispRequisitionData = response[2];
        resolve();
      });
    });
  }

  private ItemBindMaster(itemId: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getAllStockSearch("Id in (" + itemId + ")", "*"),
      ]).then(function (response: any) {
        console.log(response[0].value);
        current.itemData = response[0].value;
        resolve();
      });
    });
  }

  modalAssign() {
    if (this.item && !this.item.inventoryItems) {
      this.item.inventoryItems = [];
    }
    if (!this.item.invoicePaymentDetails) {
      this.item.invoicePaymentDetails = [];
    }
    if (!this.item.invoicePayment) {
      this.item.invoicePayment = new InvoicePayment();
    }
  }

  //ipdpos Module
  getIpdFacilityData(patientid) {
    this.sharedService
      .fetchOdataDirecation(
        "patientId eq " + patientid + " and admissionStatus eq 'ADMITTED'",
        "*",
      )
      .then((response: any) => {
        console.log("currencyID", response.value);
        const row = response?.value?.[0];
        if (!row) {
          return;
        }
        this.item.ipdPos.facilityId = row.facilityId;
        this.item.ipdPos.wardId = row.wardId;
        this.item.ipdPos.roomId = row.roomId;
        this.item.ipdPos.bedClassId = row.bedClassId;
        this.item.ipdPos.bedId = row.bedId;
        this.item.ipdPos.doctorId = row.doctorId;
        this.item.ipdPos.admissionId = row.id;
        this.item.referredBy = row.doctorId;
        this.item.patientAdmissionNo = row.id;
        this.item.appointmentId = row.id;
        this.patchPharmacyPosFormsFromModel();
      });
  }

  radioChange(event) {
    this.clearSelection("", "clearCard");
    this.patientType = event;
    if (event == "IPD") {
      this.isIpdPatientType = true;
      this.IpdBindMasterData();
      this.billType = "Credit";
      this.showaddPatient = false;
      this.showAddressBtn = false;
      this.showPatientDetails = false;
      this.isDisableDisabled = false;
      this.isWalkinPatient = false;
      this.getPrescribeDoctorData();
    }
    if (event == "OPD") {
      this.isIpdPatientType = false;
      this.ipdFacilityShow = false;
      this.billType = "Cash";
      this.showAddressBtn = false;
      this.showPatientDetails = false;
      this.isDisableDisabled = false;
      this.isWalkinPatient = false;
      this.getPrescribeDoctorData();
    }
    if (event == "WalkIn") {
      this.isIpdPatientType = false;
      this.ipdFacilityShow = false;
      this.billType = "Cash";
      this.showAddressBtn = false;
      this.showPatientDetails = true;
      this.isDisableDisabled = true;
      this.isWalkinPatient = true;
      this.getPrescribeDoctorData();
    }
    this.patientType = event;
    this.item.patientType = event;
    this.patchPharmacyPosFormsFromModel();

    // Reset invoice payment
    this.item.invoicePayment.totalAmount = 0;
    this.item.invoicePayment.toBeCollected = 0;
    this.item.invoicePaymentDetails = [];

    // Reset collected amount in payment component
    setTimeout(() => {
      if (this.paymentComponent && this.paymentComponent.paymentmodeComponent) {
        this.paymentComponent.paymentmodeComponent.item = [];
        this.paymentComponent.paymentmodeComponent.tableComponent.refresh();
        this.paymentComponent.paymentmodeComponent.itemPayment.receivedAmount = 0;
        this.paymentComponent.paymentmodeComponent.itemPayment.displayreceivedamount =
          "0.00";
        if (this.paymentComponent.paymentmodeComponent.cashformGroup) {
          this.paymentComponent.paymentmodeComponent.cashformGroup.controls[
            "receivedAmount"
          ].setValue(0);
        }
      }
      this.checkRoundOffData();
    }, 150);
  }

  private IpdBindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getFacilityInfo(
          "",
          "id,name,displayName,locationId",
        ),
        this.sharedService.getLocationListExpan(
          "locationtypeId  eq 'ROOM'",
          "id,name,displayName",
          false,
          "locationHierarchy",
        ),
        this.sharedService.getLocationListExpan(
          "locationtypeId  eq 'WARD'",
          "id,name,displayName",
          false,
          "locationHierarchy",
        ),
        this.sharedService.geBedClassList("", ""),
        this.sharedService.fetchOdataBedData("", ""),
        this.sharedService.geConsultingDoctorList(),
      ]).then(async function (response: any) {
        current.hospitalData = response[0].value;
        current.roomData = response[1].value;
        current.wardData = response[2].value;
        current.bedClassData = response[3].value;
        current.bedData = response[4].value;
        current.doctorData = response[5];
        current.patchPharmacyPosFormsFromModel();
        resolve();
      });
    });
  }

  getfacilityid(id): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedService
        .getFacilityInfo("id eq " + id, "displayName,id,name,baseCurrencyid")
        .then((response: any) => {
          console.log("currencyID", response.value);
          if (response.value && response.value.length > 0) {
            this.paymentService.setCurrencyIdOnPaymentSection.next(
              response.value[0].basecurrencyid,
            );
          }
        });
    });
  }

  getTax(facilityId) {
    this.sharedService
      .gettax(facilityId, "Pharmacy", "Medication")
      .then((response: any) => {
        if (response) {
          this.serviceTax = response.serviceTax;
          this.taxid = response.id;
        } else {
          this.serviceTax = 0;
        }
      });
  }

  public addCustomUser(name: string) {
    this.referredByName = name;
    this.item.referredByName = name;
    let element: HTMLElement = document.getElementById(
      "btnopen",
    ) as HTMLElement;
    element.click();
  }

  onSave(referredName) {
    this.sharedService.getReferralss("", "").then((response: any) => {
      this.referredByData = response.value;
      this.item.referredBy = referredName.id;
    });
    this.modalReference.close();
  }

  openLarge(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
      windowClass: "appointment-custom",
      centered: true,
    });
  }

  onCancel() {
    this.modalReference.close();
  }

  oneferredBySelection(event) {
    this.item.referredBy = event;
    this.formGroup.controls["referredBy"].setValue(event ?? "", {
      emitEvent: false,
    });
  }

  handlePatientAddress(event) {
    this.selectedAddress = event;
    this.modalReference.close();
  }

  onTextValueChange(field) {
    console.log("ff", field);
    if (field.text == "mobileNo" || field.text == "emailId" || field.text == "address") {
      this.patientContactDetail[field.text] = field.value;
      console.log("patientContactDetail", this.patientContactDetail)
    } else {
      this.patregiModel[field.text] = field.value;
      console.log("patregiModel", this.patregiModel)
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onPatientPrefixSelectedChange(event) {
    this.patregiModel.patientprefixId = event;

    this.sharedService
      .getPatPrefixListSingle(this.patregiModel.patientprefixId)
      .then((response) => {
        this.patregiModel.gender = response.applicableGender;
      });
  }

  onGenderSelectedChange(id) {
    this.patregiModel.gender = id;
    //this.onChangeGender.emit(id);
  }

  CallBackGetPatientId(event) {
    if (typeof event === "string") {
      const pid = this.pickPatientId(event);
      if (pid) {
        this.item.patientId = pid;
      }
    } else {
      this.applyPatientSelectionFromEvent(event);
    }
    this.showaddPatient = false;
    this.showAddressBtn = true;
    //console.log("event", event)
    if (this.patientType == "IPD" && this.item.patientId) {
      this.getIpdFacilityData(this.item.patientId);
      this.ipdFacilityShow = true;
    }
  }

  onVisitNumberchange(event) {
    this.applyPatientSelectionFromEvent(event);
    if (this.patregiModel?.dob) {
      this.patregiModel.dob = moment(
        this.patregiModel.dob,
        "DD/MM/YYYY",
      ).format("YYYY-MM-DD");
      const dobDate = this.commonmethod.CalculateAge(this.patregiModel.dob);
      if (dobDate) {
        this.item.ageYear = dobDate[0];
      }
    }
    this.patchPharmacyPosFormsFromModel();
  }

  CallBackPatientInfo(event) {
    this.applyPatientSelectionFromEvent(event);
    this.patchPharmacyPosFormsFromModel();
  }

  getPateintClick(event: any) {
    this.item.crNo = event;
  }

  CallBackGetCrNo(event: any) { }

  clearSelection(event, args) {
    if (event == "") {
      this.clearAll();
      this.ipdFacilityShow = false;
    }
    if (!this.item.patientId) this.showaddPatient = true;
    this.showAddressBtn = false;
  }

  OnAddBankfun(event, bankcontent) {
    this.bankName = event;
    this.modalReference = this.modalService.open(bankcontent, { size: "lg" });
  }

  modalClose() {
    this.modalReference.close();
  }

  OnBankSubmitCancelClick(event) {
    this.modalClose();
    this.bankservice.fetchOdata("", "").then((response: any) => {
      this.paymentComponent.paymentmodeComponent.bankData = response.value;
      this.paymentComponent.paymentmodeComponent.setBankName(event);
    });
  }

  CallBackOptionBtnClick(event) {
    console.log(event);
    this.eventSave = event;
    this.eventSave.event.srcElement.disabled = true;
    if (event.btnText === "Save") {
      this.save(event, false);
    } else {
      this.save(event, true);
    }
  }

  save(event, isPrint: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.event.target || event.event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    if (this.btnSaveDisable) {
      (button as HTMLElement).removeAttribute("disabled");
      return; // prevent double clicknpm
    }

    this.btnSaveDisable = true; // disable immediately
    try {
      // this.item.facilityId = this.facilityData[0].id
      console.log(this.item.departmentId + "bbb" + this.item.facilityId);
      this.CheckInvoiceCreated().then((invoicreated) => {
        if (invoicreated === false) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("BillingMain.BillGenerated"),
          );
          this.btnSaveDisable = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }

        this.item.inventoryItems = this.inventoryList.getItem();

        if (!this.item.departmentId && !this.item.facilityId) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "Common.MsgforSelectDepartment&Facility",
            ),
          );
          this.eventSave.event.srcElement.disabled = false;
          this.btnSaveDisable = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }

        this.submitted = true;
        if (!this.isWalkinPatient) {
          this.patientFormGroup.controls["lastName"].setValidators([
            Validators.required,
          ]);
          this.patientFormGroup.controls["gender"].setValidators([
            Validators.required,
          ]);
          this.patientFormGroup.controls["patientprefixId"].setValidators([
            Validators.required,
          ]);
          this.patientFormGroup.controls["mobileNo"].setValidators([
            Validators.required,
          ]);
          this.patientFormGroup.controls["year"].setValidators([
            Validators.required,
          ]);
          this.patientFormGroup.updateValueAndValidity();
        }
        if (!this.showaddPatient) {
          this.formGroup.controls["patientFormGroup"].disable();
        } else {
          this.formGroup.controls["patientFormGroup"].enable();
          if (!this.patregiModel.firstName) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.MsgForSelectPatient"),
            );
            this.eventSave.event.srcElement.disabled = false;
            this.btnSaveDisable = false;
            (button as HTMLElement).removeAttribute("disabled");
            return;
          }
        }

        this.formGroup.markAllAsTouched();
        if (this.formGroup.invalid) {
          this.eventSave.event.srcElement.disabled = false;
          this.btnSaveDisable = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }

        // Existing patient (selected from search / IPD): must send a real GUID, not empty.
        if (!this.showaddPatient) {
          const resolvedPatientId = this.resolvePatientIdForSave();
          if (!resolvedPatientId) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.MsgForSelectPatient"),
            );
            this.eventSave.event.srcElement.disabled = false;
            this.btnSaveDisable = false;
            (button as HTMLElement).removeAttribute("disabled");
            return;
          }
          this.item.patientId = resolvedPatientId;
          if (!this.isValidPatientId(this.patregiModel.id)) {
            this.patregiModel.id = resolvedPatientId;
          }
        } else if (
          !this.patregiModel.id ||
          !this.isValidPatientId(this.patregiModel.id)
        ) {
          this.patregiModel.id = this.emptyPatientGuid;
        }

        let objnew = this.RegistrationTypeData.filter(
          (f) => f.name.toLowerCase() == "quick registration",
        );
        if (objnew.length > 0) {
          this.item.registrationtypeId = (objnew as CommonDropdownModel[])[
            objnew.length - 1
          ].id;
        }

        if (moment(this.item.dob, "YYYY-MM-DD").isValid() == false) {
          this.item.dob = moment(this.item.dob, "DD-MM-YYYY").format(
            "YYYY-MM-DD",
          );
          this.item.dob = new Date(this.item.dob);
        } else {
          this.item.dob = new Date(this.item.dob);
        }
        this.item.firstName = this.patregiModel.firstName;
        this.item.lastName = this.patregiModel.lastName;
        this.item.middleName = this.patregiModel.middleName;
        this.item.mobileNo = this.patientContactDetail.mobileNo;
        this.item.email = this.patientContactDetail.emailId;
        this.item.address = this.patientContactDetail.address;
        this.item.gender = this.patregiModel.gender;
        this.item.patientprefixId = this.patregiModel.patientprefixId;
        this.item.patientPrefixName = this.patregiModel.patientPrefixName;
        //this.item.patientAddress = this.item
        // this.item.dob = this.patregiModel.dob
        if (this.item.patientType == "OPD") {
          this.item.patientAdmissionNo = "00000000-0000-0000-0000-000000000000";
        }
        this.item.userId = this.userId;

        if (this.billType == "Cash" && this.item.patientType == "OPD") {
          this.item.dispenseType = "OPD";
        } else if (
          this.billType == "Credit" &&
          this.item.patientType == "OPD"
        ) {
          this.item.dispenseType = "OPDCR";
        } else if (this.billType == "Cash" && this.item.patientType == "IPD") {
          this.item.dispenseType == "IPD";
        } else if (
          this.billType == "Credit" &&
          this.item.patientType == "IPD"
        ) {
          this.item.dispenseType = "IPDCR";
        } else if (
          this.billType == "Cash" &&
          this.item.patientType == "WalkIn"
        ) {
          this.item.dispenseType = "WalkIn";
        }

        if (
          this.item.inventoryItems === null ||
          this.item.inventoryItems.length === 0
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Pharmacy.AtleastOne"),
          );
          this.eventSave.event.srcElement.disabled = false;
          this.btnSaveDisable = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }

        if (!this.isIpdPatientType) {
          this.item.invoicePaymentDetails =
            this.paymentComponent.paymentmodeComponent.item;
          this.item.invoicePaymentDetails?.forEach((element) => {
            element.receivedAmount = Number(element.receivedAmount);
            element.facilityId = this.item.facilityId;
          });
          if (
            this.item.invoicePaymentDetails == undefined ||
            this.item.invoicePaymentDetails.length === 0
          ) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Billing.PaymentMsg"),
            );
            this.eventSave.event.srcElement.disabled = false;
            this.btnSaveDisable = false;
            (button as HTMLElement).removeAttribute("disabled");
            return;
          }
          console.log(this.item.invoiceMasterDetail);
          if (
            this.item.invoiceMasterDetail.settlementType == "FullSettlement" &&
            this.item.invoicePayment.toBeCollected != 0
          ) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Billing.AmountNotMatch"),
            );
            this.eventSave.event.srcElement.disabled = false;
            this.btnSaveDisable = false;
            (button as HTMLElement).removeAttribute("disabled");
            return;
          }

          if (
            this.item.invoicePayment.toBeCollected < 1 &&
            this.item.invoiceMasterDetail.settlementType == "PartialSettlement"
          ) {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "BillingMain.ToBeCollectedValidate",
              ),
            );
            this.eventSave.event.srcElement.disabled = false;
            this.btnSaveDisable = false;
            (button as HTMLElement).removeAttribute("disabled");
            return;
          }

          if (
            this.item.invoicePaymentDetails &&
            this.item.invoicePaymentDetails.length == 0
          ) {
            this.item.invoiceMasterDetail.settlementType = "No settlement";
          }
          if (
            this.item.invoiceMasterDetail.settlementType == "FullSettlement"
          ) {
            this.item.invoiceMasterDetail.isSettlement = true;
          }
        }

        var taxAmount = 0;
        var diffQty = 0;
        console.log(this.item.inventoryItems);
        let finaldiffqty = 0;
        let allqty = this.item.inventoryItems.length;

        this.item.tax = taxAmount;
        this.item.storeId = this.item.inventoryItems[0].storeId;
        if (
          this.item.storeId === undefined ||
          this.item.storeId === null ||
          this.item.storeId === "" ||
          this.item.storeId === "00000000-0000-0000-0000-000000000000"
        ) {
          this.item.storeId = this.currentStore;
        }

        if (
          this.item.address != undefined ||
          this.item.address != null ||
          this.item.address != ""
        ) {
          console.log("selectedAddress", this.selectedAddress);
          console.log("this.item.address", this.item.address);
          if (this.selectedAddress) {
            this.item.patientAddress = this.item.address;
            this.selectedAddress = false;
          }
        }
        this.item.billRoundOffAmount = 0;
        console.log("ITEm", this.item);
        this.item.isInvoiceGenerated = true;
        if (this.requisitionId) {
          this.PharmacyPosService.update(this.item).then(
            (response) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.UpdateMsg"),
              );
              if (this.requisitionId && isPrint) {
                this.PharmacyPosService.pdfServiceGenerate(
                  this.requisitionId,
                  "A4",
                  "SAVE",
                )
                  .then((htmlresponse) => {
                    this.fileNameOfPdf = "Pharmacyr-" + htmlresponse.uuid;
                    this.pdfSrc =
                      "data:text/html;base64," + htmlresponse.base64String;
                    this.clearAll();
                    this.is64string = true;
                  })
                  .finally(() => {
                    this.eventSave.event.srcElement.disabled = false;
                    this.btnSaveDisable = false; // re-enable only after PDF done
                  });
              } else {
                this.backToList();
                this.btnSaveDisable = false; // re-enable
              }
            },
            (rejected: RejectedResponse) => {
              this.eventSave.event.srcElement.disabled = false;
              this.btnSaveDisable = false; // re-enable on error
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected,
              );
            },
          );
        } else {
          // Child patient-search component mutates shared `item` input and may set
          // `item.id` to patient GUID. Create flow must use a fresh requisition GUID.
          this.item.id = this.generateClientGuid();
          // Round off amount to 2 decimal places
          if (this.item.invoicePayment.roundOffAmount) {
            this.item.invoicePayment.roundOffAmount = parseFloat(
              this.item.invoicePayment.roundOffAmount.toFixed(2),
            );
          }
          this.item.roundOff = this.item.invoicePayment.roundOffAmount;
          console.log("this.item", this.item)
          this.PharmacyPosService.createRequisition(this.item).then(
            (response) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg"),
              );
              this.clearAll();

              this.eventSave.event.srcElement.disabled = false;
              if (response["invoiceId"] && isPrint) {
                if (
                  response["invoicePaymentDetails"] &&
                  response["invoicePaymentDetails"].length == 0
                ) {
                  response["invoiceMasterDetail"]["settlementType"] =
                    "No Settlement";
                }

                this.PharmacyPosService.pdfServiceGenerate(
                  response["id"],
                  "A4",
                  "SAVE",
                )
                  .then((htmlresponse) => {
                    //this.contentdata = htmlresponse.uiBodyHtml;
                    ///this.fileNameOfPdf = this.item.invoiceCode + "-" + this.item.firstName + "-" + this.displayDate;
                    this.fileNameOfPdf = "Pharmacyr-" + htmlresponse.uuid;
                    this.pdfSrc =
                      "data:text/html;base64," + htmlresponse.base64String;
                    this.clearAll();
                    this.is64string = true;
                  })
                  .finally(() => {
                    this.btnSaveDisable = false; // re-enable after PDF done
                  });
              } else {
                this.backToList();
                this.btnSaveDisable = false;
              }
            },
            (rejected: RejectedResponse) => {
              this.eventSave.event.srcElement.disabled = false;
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected,
              );
              this.btnSaveDisable = false; // re-enable on error
            },
          );
        }
      });
    } catch (error) {
      this.eventSave.event.srcElement.disabled = false;
      this.btnSaveDisable = false; // re-enable if exception
    }
  }

  private CheckInvoiceCreated(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      if (this.item.patientId && this.requisitionId) {
        this.sharedService
          .getInviceCreatedOrNot(this.item.patientId, this.requisitionId)
          .then((response: any) => {
            if (response == "COMPLETED") {
              resolve(false);
            } else {
              resolve(true);
            }
          });
      } else {
        resolve(true);
      }
    });
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.location.back();
  }

  onClearSelect() {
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

  clearAll() {
    this.formGroup.markAsUntouched();
    this.item = new PharmacyPosModel();
    this.item.invoicePaymentDetails = [];
    this.item.inventoryItems = [];
    this.item.invoicePayment = new InvoicePayment();
    this.item.invoiceMasterDetail = new InvoiceMasterDetail();
    this.item.invoiceDiscount = new InvoicediscountModel();
    if (!this.isIpdPatientType) {
      this.paymentComponent.clearItem();
    }
    this.inventoryList.clearItem();
    this.item.facilityId = this.currentfacility;
    this.item.departmentId = this.currentDepartment;
    this.item.code = "Auto generated";
    this.getfacilityid(this.item.facilityId);
    this.getRoundOffSettings(this.item.facilityId);
    this.getTax(this.item.facilityId);
    this.patregiModel = new PatregiModel();
    this.item.invoiceDiscount.discountMethod = "Amount";
    this.item.invoiceDiscount.discountType = "Header";
  }

  /*---------- Date  ------ */
  setdob(event) {
    if (event.value < 126) {
      this.patientFormGroup.controls["year"].setErrors(null);
    } else {
      this.patientFormGroup.controls["year"].setErrors({ CustomError: true });
    }
    this.patientFormGroup.updateValueAndValidity();
    var date = new Date(
      new Date().setFullYear(new Date().getFullYear() - event.value),
    );
    this.item.dob = moment([date.getFullYear(), 0, 1]).format(
      this.commonmethod.momentDateFormat,
    );
    this.patregiModel.dob = moment([date.getFullYear(), 0, 1]).format(
      this.commonmethod.momentDateFormat,
    );
    this.patregiModel.dob = moment(this.patregiModel.dob).format();
    //this.dateControldob.dateValue = moment(this.item.dob).format(this.commonmethod.momentDateFormat);
    this.year.setValue(event.value);
    this.year.fieldValue = event.value;
    //this.month.setValue(0);
    //this.day.setValue(0);
    this.agemonth = 0;
    this.ageday = 0;
    this.ageyear = event.value;
    this.yearBool = 1;
    //this.patientFormGroup.controls['dob'].setValidators(null);
    //this.patientFormGroup.controls['dob'].updateValueAndValidity();
    this.patientFormGroup.updateValueAndValidity();
  }

  setMonth(event) {
    var date = new Date(
      new Date().setMonth(new Date().getMonth() - event.value),
    );
    this.patregiModel.dob = new Date(date.getFullYear(), date.getMonth(), 1);

    this.formGroup.controls["dob"].setValidators(null);
    this.formGroup.controls["dob"].updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  setDay(event) {
    var date = new Date();
    this.patregiModel.dob = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate() - event.value,
    );
    this.calculateage();
    this.formGroup.controls["dob"].setValidators(null);
    this.formGroup.controls["dob"].updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "dob") {
      this.patregiModel.dob = datevalue;
      this.calculateage();
    }
  }

  calculateage(type?: string) {
    if (this.item.dob) {
      this.item.dob = moment(this.item.dob, "DD/MM/YYYY").format("YYYY-MM-DD");
      let dob = new Date(this.item.dob);
      let currentDate = new Date();
      this.bthDate = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());
      this.curDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        currentDate.getDate(),
      );
      //let totalLeapyear = this.findLeapYear(dob.getFullYear(), new Date().getFullYear());
      if (this.bthDate > this.curDate) {
        this.formGroup.controls["dob"].setErrors({ incorrect: true });
        return;
      } else {
        this.formGroup.controls["dob"].setErrors(null);
      }

      if (this.yearBool != 1) {
        var dobDate = this.commonmethod.CalculateAge(this.item.dob);

        this.year.setValue(dobDate[0]);
        this.month.setValue(dobDate[1]);
        this.day.setValue(dobDate[2]);

        this.ageyear = dobDate[0]; //for Years
        this.agemonth = dobDate[1]; //For Month
        if (type !== "month") {
          this.ageday = dobDate[2]; //For Day
          this.day.setValue(dobDate[2]);
        } else {
          this.ageday = 0; //For Day
          this.day.setValue(0);
        }
      } else {
        this.year.setValue(0);
        this.month.setValue(0);
        this.day.setValue(0);
        this.agemonth = 0;
        this.ageday = 0;
        this.yearBool = 0;
      }

      if (isNaN(this.agemonth)) {
        this.agemonth = 0;
        this.month.setValue(0);
      }
      if (isNaN(this.ageday)) {
        this.ageday = 0;
        this.day.setValue(0);
      }
      if (isNaN(this.ageyear)) {
        this.ageyear = 0;
        this.year.setValue(0);
      }
    }
  }

  changesInOrder(Data) {
    if (!this.isIpdPatientType) {
      // Don't call getInvoiceTotalAmount here as it interferes with payment calculations
      // The payment component handles its own calculations
      if (this.paymentComponent && this.paymentComponent.paymentmodeComponent) {
        setTimeout(() => {
          this.paymentComponent.paymentmodeComponent.roundOff = this.roundOff;
          const roundedAmount =
            this.paymentComponent.paymentmodeComponent.applyRoundOffToAmount(
              this.item.invoicePayment.toBeCollected,
            );
          this.paymentComponent.paymentmodeComponent.itemPayment.receivedAmount =
            roundedAmount;
          this.paymentComponent.paymentmodeComponent.itemPayment.displayreceivedamount =
            Number(roundedAmount).toFixed(2);
          if (this.paymentComponent.paymentmodeComponent.cashformGroup) {
            this.paymentComponent.paymentmodeComponent.cashformGroup.controls[
              "receivedAmount"
            ].setValue(roundedAmount, { emitEvent: false });
          }
        }, 50);
      }
    }
  }

  getInvoiceTotalAmount() {
    this.paymentComponent.paymentmodeComponent.item = [];
    this.paymentComponent.paymentmodeComponent.tableComponent.refresh();
    let totalBillAmount = 0;
    let receivedAmount = 0;
    let toBeCollected = 0;
    let discountAmount = 0;

    if (this.item.inventoryItems) {
      this.item.inventoryItems.forEach((element) => {
        totalBillAmount = totalBillAmount + Number(element.amount);
        discountAmount = discountAmount + Number(element.discount);
      });
    }

    if (this.item.invoiceDiscount.discountType == "Line")
      this.item.invoiceDiscount.discountAmount = discountAmount;

    if (this.item.invoicePaymentDetails) {
      this.item.invoicePaymentDetails.forEach((element) => {
        receivedAmount = receivedAmount + element.receivedAmount;
      });
    }

    this.item.invoicePayment.totalBillAmount = totalBillAmount;
    this.item.invoicePayment.totalAmount = receivedAmount;
    this.item.invoicePayment.toBeCollected =
      totalBillAmount - receivedAmount - discountAmount;
    this.item.invoicePayment.discountAmount = discountAmount;
    if (this.item.invoicePayment.toBeCollected < 0) {
      this.item.invoicePayment.toBeCollected = 0;
      this.item.invoicePayment.totalAmount = 0;
      totalBillAmount = 0;
      receivedAmount = 0;
      toBeCollected = 0;
      this.item.invoicePaymentDetails = [];
    }

    this.setCollectedPrice();
  }

  setCollectedPrice() {
    if (
      !this.isIpdPatientType &&
      this.paymentComponent &&
      this.paymentComponent.paymentmodeComponent
    ) {
      this.paymentComponent.paymentmodeComponent.roundOff = this.roundOff;
      const roundedAmount =
        this.paymentComponent.paymentmodeComponent.applyRoundOffToAmount(
          this.item.invoicePayment.toBeCollected,
        );
      this.paymentComponent.paymentmodeComponent.itemPayment.receivedAmount =
        roundedAmount;
      this.paymentComponent.paymentmodeComponent.itemPayment.displayreceivedamount =
        Number(roundedAmount).toFixed(2);
      if (this.paymentComponent.paymentmodeComponent.cashformGroup) {
        this.paymentComponent.paymentmodeComponent.cashformGroup.controls[
          "receivedAmount"
        ].setValue(roundedAmount, { emitEvent: false });
      }
    }
    this.bindDepositPaymentDetails(
      this.item.patientId,
      this.item.appointmentId,
    );
  }

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }

  decodeURI(invoiceId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "Pharmacy";
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedService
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

  getBillNo(invoiceId): Promise<void> {
    return new Promise((resolve) => {
      this.sharedService
        .invoicemastersfetchOdata("", "id,code")
        .then((response: any) => {
          response.value.forEach((element) => {
            if (invoiceId == element.id) {
              this.item.invoiceCode = element.code;
            }
          });
        });
    });
  }

  GetPatientDetail(patientId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedService.getPatientregistration(patientId).then((response) => {
        console.log(response);
        const pr = response["patregi"];
        this.patregiModel = pr;
        if (response["patientContactDetail"]) {
          this.patientContactDetail = response["patientContactDetail"];
        }
        if (pr.lastName) {
          this.patregiModel.firstName = pr.firstName + " " + pr.lastName;
        } else {
          this.patregiModel.firstName = pr.firstName;
        }
        const pid = this.pickPatientId(
          patientId,
          (pr as any)?.patientId,
          pr.id,
        );
        if (pid) {
          this.item.patientId = pid;
          if (!this.isValidPatientId(this.patregiModel.id)) {
            this.patregiModel.id = pid;
          }
        }
        this.patchPharmacyPosFormsFromModel();
        resolve();
      });
      if (
        this.visitData != null &&
        this.visitData.visitTypeId == "INPATIENT" &&
        this.item.patientId
      ) {
        this.getIpdFacilityData(this.item.patientId);
        this.ipdFacilityShow = true;
      }
      if (
        this.visitData != null &&
        this.item.patientId &&
        (this.visitData.visitTypeId == "INPATIENT" ||
          this.visitData.visitTypeId == "OUTPATIENT")
      ) {
        this.isDisableDisabled = true;
      }
    });
  }

  paymentTypes(event: any) {
    if (event == "PartialSettlement") {
      this.billType = "Credit";
    } else {
      this.billType = "Cash";
    }
    this.formGroup.controls["billType"].setValue(this.billType ?? "", {
      emitEvent: false,
    });
    this.checkRoundOffData();

    if (this.paymentComponent) {
      setTimeout(() => {
        this.paymentComponent.forceUpdatePaymentAmounts();
      }, 200);
    }
  }

  onDepositClose(depositeDetails) {
    this.item.invoiceDepositDetails = depositeDetails;
  }

  addressDetail(addresscontent) {
    this.modalReference = this.commonmethod.OpenNgbModal(
      addresscontent,
      false,
      true,
      null,
      "lg",
      "",
    );
    this.modalReference.result.then(
      () => { },
      () => { },
    );
  }

  closePatientAddressList(event) {
    this.modalReference.close();
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
  }

  onItemSelect(row: any) { }

  onBillTypeChange(event) {
    this.billType = event.value;
    this.formGroup.controls["billType"].setValue(this.billType ?? "", {
      emitEvent: false,
    });
    if (this.billType == "Cash" && this.item.crNo) {
      this.item.dispenseType = "OPD";
    } else if (this.billType == "Credit" && this.item.crNo) {
      this.item.dispenseType = "OPDCR";
    } else if (
      this.billType == "Cash" &&
      this.item.patientAdmissionNo != "00000000-0000-0000-0000-000000000000"
    ) {
      this.item.dispenseType = "IPD";
    } else if (
      this.billType == "Credit" &&
      this.item.patientAdmissionNo != "00000000-0000-0000-0000-000000000000"
    ) {
      this.item.dispenseType = "IPDCR";
    }
  }

  create() {
    this.showPatientDetails = this.showPatientDetails ? false : true;
    this.isDisableDisabled = this.isDisableDisabled ? false : true;
  }

  focusOnInvalidControl(formGroup: FormGroup) {
    try {
      Object.keys(formGroup.controls).forEach((key) => {
        const controlErrors: ValidationErrors = formGroup.get(key).errors;
        if (controlErrors != null) {
          Object.keys(controlErrors).forEach((keyError) => {
            if (document.getElementById(key) != undefined) {
              if (
                document.getElementById(key).getElementsByTagName("mat-select")
                  .length > 0
              )
                (<any>(
                  document
                    .getElementById(key)
                    .getElementsByTagName("mat-select")[0]
                )).focus();
              else if (
                document
                  .getElementById(key)
                  .getElementsByTagName("gc-maskinput").length > 0
              )
                (<any>(
                  document
                    .getElementById(key)
                    .getElementsByTagName("gc-maskinput")[0]
                )).focus();
              else if (
                document.getElementById(key).getElementsByTagName("input")
                  .length > 1
              )
                (<any>(
                  document.getElementById(key).getElementsByTagName("input")[1]
                )).focus();
              else if (
                document.getElementById(key).getElementsByTagName("input")
              )
                (<any>(
                  document.getElementById(key).getElementsByTagName("input")[0]
                )).focus();

              throw "return";
            }
          });
        }
      });
    } catch (error) { }
  }

  public AssignBlankModel() {
    this.patientregistrationModel = new PatientregistrationModel();
    this.patientregistrationModel.patregi = new PatregiModel();
    this.patientregistrationModel.patregi.registrationDate = moment().utc(true);
    var _time = new Date();
    this.patientregistrationModel.patregi.fromTime =
      (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
      ":" +
      (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
    this.patientregistrationModel.patregi.status = "ACTIVE";
    this.patientregistrationModel.patientContactDetail =
      new PatientContactDetailsModel();
    this.patientregistrationModel.patientEmergencyContactDetails =
      this.patientEmergencyContactdetailsModel;
    this.patientregistrationModel.patientDeathDetail =
      new PatientdeathdetailModel();
    this.patientregistrationModel.patientFingerPrintDetail =
      new PatientfingerprintdetailModel();
    this.patientregistrationModel.patientGuardianDetails =
      new PatientguardiandetailsModel();
    this.patientregistrationModel.patientInsuranceCardImage =
      new PatientinsurancecardimageModel();
    this.patientregistrationModel.patientPersonalInfo =
      new PatientpersonalinfoModel();
    this.patientregistrationModel.patientPersonalIdentificationDetails =
      new Array<PatientpersonalidentificationdetailsModel>();
    this.patientregistrationModel.patientPhotographDetail =
      new PatientphotographdetailModel();
    this.patientregistrationModel.patientReferralDetails =
      new PatientrefferealdetailModel();
    this.patientregistrationModel.patientSignatureDetail =
      new PatientsignaturedetailModel();
    this.patientregistrationModel.patientInsuranceDetail =
      new Array<PatientinsurancedetailModel>();
  }
  validtill() {
    if (this.patregiModel.registrationDate != undefined) {
      var regdate = new Date(this.patregiModel.registrationDate);
      regdate.setFullYear(regdate.getFullYear() + 1);
      var regdateDay = moment(this.patregiModel.registrationDate);
      regdate.setDate(regdateDay.date() - 1);
      this.patregiModel.validTill = regdate;
    }
  }

  HideVisibilityAddPatient() {
    this.showaddPatient = true;
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  discountTypeChange(param: any) {
    if (param.discountType == "Line") {
      this.isLineWiseDiscount = true;
    } else {
      this.isLineWiseDiscount = false;
    }
  }

  onLoadItemData() {
    if (this.itemName && this.itemName.length > 0) {
      this.addDisable = true;
      console.log(this.itemName);
      const data = this.itemName.join(",");
      console.log(data);
      this.formValidationService.showFailerToast(data + " Out of Stock");
    }
  }

  onAddButtonDisable(event: boolean) {
    this.addDisable = event;
  }

  headerDiscountValueChange(discount: any) {
    if (this.isLineWiseDiscount == false) {
      //this.headerDiscountAmount = discount.amount;
      this.headerDiscountAmount = parseFloat(discount.amount.toFixed(2));
      this.inventoryList.addingHeaderDiscountToServices(
        this.headerDiscountAmount,
        discount.percentage,
        discount.discounttype,
      );
      this.paymentComponent.paymentmodeComponent.itemPayment.receivedAmount =
        this.item.invoicePayment.toBeCollected - this.headerDiscountAmount;
    }
  }

  async getRoundOffSettings(facilityId: string) {
    try {
      let roundName;
      const response =
        await this.sharedService.getReportDataByFacility(facilityId);
      if (response && response.length > 0) {
        if (this.billType == "Cash" && this.item.patientType == "OPD") {
          this.item.dispenseType = "OPD";
          roundName = "OPDCASH";
        } else if (
          this.billType == "Credit" &&
          this.item.patientType == "OPD"
        ) {
          this.item.dispenseType = "OPDCR";
          roundName = "OPDCREDIT";
        } else if (this.billType == "Cash" && this.item.patientType == "IPD") {
          this.item.dispenseType = "IPD";
          roundName = "IPDCASH";
        } else if (
          this.billType == "Credit" &&
          this.item.patientType == "IPD"
        ) {
          this.item.dispenseType = "IPDCR";
          roundName = "IPDCREDIT";
        } else if (
          this.billType == "Cash" &&
          this.item.patientType == "WalkIn"
        ) {
          this.item.dispenseType = "WalkIn";
          roundName = "WALKIN";
        }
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
}
