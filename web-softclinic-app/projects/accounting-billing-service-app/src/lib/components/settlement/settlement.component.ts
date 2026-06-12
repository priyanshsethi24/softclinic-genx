import { Component, HostListener, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  ModeOfPayment,
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
  InvoiceServiceGroupComponent,
  FormValidationService,
  CommonMethod,
  PaymentModeComponent,
  ButtonDropdownModel,
  InvoicePayment,
  PaymentwithOptionComponent,
  PaymentService,
} from "pck-general-components";
import { ActivatedRoute, Router } from "@angular/router";
import { SettlementModel } from "../../models/settlement-model";
import { SettlementService } from "../../services/settlement-service";
import { RejectedResponse } from "pck-api";
import { InvoiceServiceItemDetail } from "../../models/invoice-service-item-detail";
import { BillingService } from "../../services/billing-service";
import { InvoiceServiceDetail } from "../../models/invoice-service-detail";
import { SettlementInvoiceModel } from "../../models/settlement-invoice-model";
import {
  SettlementDetailModel,
  SettlementItemModel,
} from "../../models/settlement-detail-model";
import {
  PatientregistrationService,
  PatientInfo,
  PatientinfoSearchComponent,
} from "patient-service-app";
import { DomSanitizer } from "@angular/platform-browser";
import { SharedService } from "../../services/shared.service";
import { DatePipe } from "@angular/common";
import { InvoiceMaster } from "../../models/invoice-master";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { MatAccordion } from "@angular/material/expansion";
import { MatTableDataSource } from "@angular/material/table";
import { InvoicePrintComponent } from "../billing-detail/invoice-print/invoice-print.component";
import { InvoiceMasterDetail } from "../../models/invoice-master-detail";
import { DepositService } from "../../services/deposit-service";
import { SettlementItemComponent } from "./settlement-item/settlement-item.component";

@Component({
  selector: "acc-settlement",
  templateUrl: "./settlement.component.html",
  styleUrls: ["./settlement.component.scss"],
})
export class SettlementComponent implements OnInit {
  @ViewChild("invoiceServiceGroupComponent", { static: false })
  invoiceServiceGroupComponent: InvoiceServiceGroupComponent;
  @ViewChild("allAccordion", { static: true }) allAccordion: MatAccordion;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("settlementItemComponent", { static: true })
  settlementItemComponent: SettlementItemComponent;
  @ViewChild("bankcontent", { static: true }) bankcontent: TemplateRef<any>;
  @ViewChild("paymentModeComponent", { static: true })
  paymentmodeComponent: PaymentModeComponent;
  @ViewChild("patientInfoComponent", { static: false })
  public patientInfoComponent: PatientinfoSearchComponent;

  // @ViewChild('patientInfoComponent', { static: true }) public patientInfoComponent: PatientinfoSearchComponent;
  @ViewChild("paymentComponent", { static: false })
  public paymentComponent: PaymentwithOptionComponent;
  @ViewChild("printinvoiceorder", { static: true })
  printinvoiceorder: InvoicePrintComponent;

  itemInvoice: InvoiceMaster;
  invoiceServiceItemList: InvoiceServiceItemDetail[] = [];
  itemPayment: ModeOfPayment = new ModeOfPayment();
  datasource = new MatTableDataSource<SettlementModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  invoieItem: any;
  settlementInvoiceItem: SettlementInvoiceModel = new SettlementInvoiceModel();
  itemSettlement: SettlementModel = new SettlementModel();
  text: string = "Settlement";
  step = 0;
  multi = true;
  hideToggle = false;
  appointmentListDataByPatient: any = [];
  bankName: string;
  modalReference: NgbModalRef;
  optionArray: Array<ButtonDropdownModel> = [];
  isRemoveInvioce: boolean = false;
  visitNumberVisitIdDisebled: boolean = false;
  employeeId: string;
  CloseButton: boolean = false;
  CloseCancel: boolean = true;
  patientType: string = "OPD";

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    SettlementBy: new FormControl(
      { value: "", disabled: true },
      Validators.required,
    ),
    Location: new FormControl(
      { value: "", disabled: true },
      Validators.required,
    ),
    TotalInvoiceAmount: new FormControl(null),
    TotalPayableAmount: new FormControl(null),
    TotalDipositAmount: new FormControl(null),
    TotalAdjustedDipositAmount: new FormControl(null),
    NetPayableAmount: new FormControl(null),
    RefundAmount: new FormControl(null),
    AdjustingDipositAmount: new FormControl(null),
    PartialSettlementReason: new FormControl(null),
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
  submitted = false;
  module: string = "SETTLEMENT";
  locationData: any = [];
  settlementByData: any = [];
  patientData: any = [];
  InvestigationItems: CommonDropdownModel[] = [];
  DoctorItems: CommonDropdownModel[] = [];
  ServiceGroupItems: CommonDropdownModel[] = [];
  SettlementData: any = [];
  invoiceServiceDetail: InvoiceServiceDetail;
  invoiceServiceItemDetail: InvoiceServiceItemDetail;
  public patientInfoDisabled: boolean = true;
  receivedAmount: number = 0;
  disabledpatientinfo: boolean;
  appid: any;
  contentdata: any;
  pdfSrc: any;
  htmlHeaderData: any;
  fileNameOfPdf: string;
  jsonvalue: {
    UserDetail: {
      "Patient Id": any;
      Name: any;
      "Bill /Invoice ID": any;
      "Date & Time": any;
      "Total Amount": any;
    };
  };
  appointmentId: any;
  currentVisit: any;
  htmltopdfstring: any;
  settlementId: string;
  /** Masked visit text from invoice (e.g. JHN/...); POST must use VisitEntry.code — see ValidVisitNoId. */
  private invoiceVisitDisplayLabel: string | null = null;

  constructor(
    public translationService: ResourceTranslationService,
    private settlementService: SettlementService,
    private billingService: BillingService,
    private formValidationService: FormValidationService,
    private router: Router,
    private route: ActivatedRoute,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    private sharedservice: SharedService,
    public datepipe: DatePipe,
    public modalService: NgbModal,
    public common: CommonMethod,
    private paymentService: PaymentService,
    private depositService: DepositService,
  ) { }
  get f() {
    return this.formGroup.controls;
  }
  async ngOnInit() {
    this.optionArray.push({
      text: this.translationService.translate("Common.SaveandPrint"),
    });

    //this.optionArray.push({ text: "Invoice" });

    // this.sharedservice.geaccoutingList("ACCOUNTSANDBILLINGSTAFF").then((response: any) => {
    //   this.settlementByData = response;
    //   if(response.length > 0) {
    //     this.itemSettlement.settlementById = response[0].id;
    //   }
    // });
    // this.sharedservice.getlocationList("locationTypeId eq  'DEPARTMENT'", "").then((response: any) => {
    //   this.locationData = response.value;
    //   if(response.value.length > 0) {
    //     this.itemSettlement.location = response.value[0].id;
    //   }
    // });
    //// this.sharedservice.getInvestigationList("", "").then((response: any) => {
    ////   this.InvestigationItems = response.value;
    //// });
    // this.sharedservice.geaccoutingList("DOCTOR").then((response: any) => {
    //   response.forEach(element => {
    //     element.displayName = element.name;
    //   });
    //   this.DoctorItems = response;
    // });
    // this.sharedservice.getserviceslist("type eq 'servicegroup'", "").then((response: any) => {
    //   this.ServiceGroupItems = response.value;
    // });

    this.route.params.subscribe((params) => {
      this.invoiceVisitDisplayLabel = null;
      this.appid = params["appId"];
      var crNo = params["crNo"];
      var pid = params["patientId"];
      this.settlementId = params["settlementId"];
      var routeVisitOrAppointmentId = params["visitNumberId"];
      var visitTypeId = params["visitTypeId"];

      if (visitTypeId == "PHARMACY" || visitTypeId == "LABORATORY") {
        this.isRemoveInvioce = true;
        this.visitNumberVisitIdDisebled = true;
        this.employeeId = "00000000-0000-0000-0000-000000000000";
      } else {
        this.isRemoveInvioce = false;
        this.visitNumberVisitIdDisebled = false;
      }
      if (visitTypeId == "INPATIENT") {
        this.patientType = "IPD";
      } else if (visitTypeId == "OUTPATIENT") {
        this.patientType = "OPD";
      }

      if (this.itemSettlement) {
        this.itemSettlement.visitTypeId = visitTypeId;
      }
      if (routeVisitOrAppointmentId) {
        if (this.settlementId) {
          if (this.itemSettlement) {
            // Edit route currently carries appointment/reference id in this segment.
            this.itemSettlement.appointmentId = routeVisitOrAppointmentId;
          }
          this.appointmentId = routeVisitOrAppointmentId;
        } else if (this.itemSettlement) {
          // Create route carries visit code for Visit Number dropdown.
          this.itemSettlement.visitNumberId = routeVisitOrAppointmentId;
        }
      }
      if (this.settlementId) {
        this.settlementService
          .getsettlement(this.settlementId)
          .then((response) => {
            this.disabledpatientinfo = true;
            this.itemSettlement = response;
            // // if(this.itemSettlement.settlementDetail.settlementType != undefined && this.itemSettlement.settlementDetail.settlementType === "FullSettlement") {
            // //   Swal.fire('Your can not Edit Settlement Plesae For Appoitment !', '', 'success');
            // //   this.backToList();

            // // }
            this.itemSettlement.motherCrNo = crNo;
            this.itemSettlement.appointmentId =
              this.itemSettlement.appointmentId || this.appointmentId;
            if (response.createdAt != undefined && response.createdAt != null) {
              this.itemSettlement.displaycreatedAt = this.datepipe.transform(
                response.createdAt,
                this.common.dateTimepipeFormat,
              );
            }
            this.itemSettlement.settlementDetail.settlementType =
              "FullSettlement";
            if (
              this.itemSettlement.settlementServiceDetails != undefined &&
              this.itemSettlement.settlementServiceDetails != null
            ) {
              this.itemSettlement.settlementServiceDetails.forEach(
                (element) => {
                  if (this.ServiceGroupItems.length > 0) {
                    var serviceGroupItem = this.ServiceGroupItems.find(
                      (x) => x.id === element.serviceGroupId,
                    );
                    if (serviceGroupItem != undefined) {
                      element.serviceGroupName = serviceGroupItem.displayName;
                    }
                  }

                  element.invoiceServiceItemDetails.forEach((itemelement) => {
                    if (this.InvestigationItems.length > 0) {
                      var investigation = this.InvestigationItems.find(
                        (x) => x.id === itemelement.serviceId,
                      );
                      if (investigation != undefined) {
                        itemelement.serviceName = investigation.displayName;
                      }
                    }
                    if (this.DoctorItems.length > 0) {
                      var doctor = this.DoctorItems.find(
                        (x) => x.id === itemelement.orderingConsultantId,
                      );
                      if (doctor != undefined) {
                        itemelement.serviceDoctorName = doctor.displayName;
                      }
                    }
                  });
                  this.addServicePayItem(element);
                },
              );
            }
            this.modelAssign();
            this.onVisitNumberchange(this.itemSettlement.visitNumberId);
          });
      } else {
        this.modelAssign();
        if (pid != undefined) {
          this.itemSettlement.motherCrNo = crNo;
          this.itemSettlement.appointmentId = this.appid;
          this.itemSettlement.patientId = pid;
          this.GetPatientDetail(pid);
          this.onVisitNumberchange(null);
        }
      }
      // });
    });
    if (this.appid) {
      this.disabledpatientinfo = true;
    } else {
      this.disabledpatientinfo = false;
    }
    await this.bindDepositPaymentDetails(
      this.itemSettlement.appointmentId ||
        this.appointmentId ||
        this.itemSettlement.visitNumberId,
    );
    //this.allAccordion.openAll();
  }

  private async bindDepositPaymentDetails(appointmentId) {
    await this.depositService
      .getDepositPaymentDetails(appointmentId)
      .then((depositResponse) => {
        var totalDepositAmount: number = 0;
        depositResponse.forEach((element) => {
          element.depositPaymentDetails.forEach((depositPayment) => {
            totalDepositAmount =
              totalDepositAmount + depositPayment.receivedAmount;
          });
        });
        this.itemSettlement.invoiceMasterDetail.isAdjustDeposit =
          this.itemSettlement.settlementDetail.isAdjustDeposit;
        this.itemSettlement.invoiceMasterDetail.adjustingDepositAmount =
          this.itemSettlement.settlementDetail.adjustingDepositAmount;
        console.log("total Deposit Amount is :", totalDepositAmount);
        this.itemSettlement.invoiceMasterDetail.totalDepositAmount =
          totalDepositAmount;

        if (this.itemSettlement.invoiceMasterDetail.totalDepositAmount > 0) {
          if (
            this.itemSettlement.invoiceMasterDetail.totalDepositAmount >
            this.itemSettlement.invoicePayment.toBeCollected
          )
            this.itemSettlement.invoiceMasterDetail.refundAmount =
              this.itemSettlement.invoiceMasterDetail.totalDepositAmount -
              this.itemSettlement.invoicePayment.toBeCollected;
          else this.itemSettlement.invoiceMasterDetail.refundAmount = 0;
        } else {
          this.itemSettlement.invoiceMasterDetail.refundAmount = 0;
        }
        if (this.itemSettlement.invoiceMasterDetail.refundAmount > 0) {
          this.itemSettlement.invoiceMasterDetail.netPayableAmount = 0;
          this.itemSettlement.invoiceMasterDetail.totalPayableAmount = 0;
        }
        this.itemSettlement.invoiceMasterDetail.totalAdjustedDepositAmount =
          this.itemSettlement.invoiceMasterDetail.totalDepositAmount;
        console.log(
          this.itemSettlement.invoiceMasterDetail.totalAdjustedDepositAmount,
        );
      });
  }

  ngAfterViewChecked() {
    for (var i = 0; i < this.itemSettlement.settlementPayment.length; i++) {
      var classcheck: any = document.getElementsByClassName(
        "mat-elevation-z0 ng-star-inserted",
      )[1];
      var table = classcheck ? classcheck.getElementsByTagName("table")[0] : "";
      var tablebody = table ? table.getElementsByTagName("tbody")[0] : "";

      if (this.itemSettlement.settlementPayment[i].id) {
        var tablerow = tablebody ? tablebody.getElementsByTagName("tr")[i] : "";
        var tabletd = tablerow
          ? (tablerow.getElementsByTagName("td")[3].style.visibility = "hidden")
          : "";
      }
    }
  }

  GetPatientDetail(patientId: string) {
    if (this.patientType == "WalkIn") {
      this.sharedservice.getbyPatientIds([patientId]).then((res: any) => {
        if (res && res.length > 0) {
          this.itemSettlement.firstName = res[0].firstName;
          this.itemSettlement.lastName = res[0].lastName;
          this.itemSettlement.dob = res[0].dob;
          this.itemSettlement.gender = res[0].gender;
          // Patient search input binds to `motherCrNo`; show the patient name, not the UHID code.
          this.itemSettlement.displayCode = res[0].code;
          this.itemSettlement.motherCrNo = (
            (res[0].firstName || "") + " " + (res[0].lastName || "")
          ).trim();
          this.itemSettlement.mobileNo = res[0].mobileNo;
          this.itemSettlement.address = res[0].address;
          this.itemSettlement.patientId = res[0].id;
        }
      });
    } else {
      this.patientregistrationService
        .getPatientregistration(patientId)
        .then((response) => {
          var country = "";
          var state = "";
          var city = "";
          var street = response["patientContactDetail"].street
            ? response["patientContactDetail"].street
            : "";
          var houseNumber = response["patientContactDetail"].houseNumber
            ? response["patientContactDetail"].houseNumber
            : "";
          var location = response["patientContactDetail"].location
            ? response["patientContactDetail"].location
            : "";
          var address = "";
          var add = "";

          this.sharedservice
            .getCountryList(
              " Id eq '" + response["patientContactDetail"].countryId + "'",
              "",
            )
            .then((result: any) => {
              if (result.value != null && result.value.length > 0) {
                country = result.value[0].displayName;
                address = country + "," + state + "," + city;
              }

              add = street + "," + houseNumber + "," + location + "," + address;
              this.itemSettlement.address =
                this.itemSettlement.mobileNo + " ," + add;
            });

          this.sharedservice
            .getStateList(
              " Id eq '" + response["patientContactDetail"].countryId + "'",
              "",
            )
            .then((result: any) => {
              if (result.value != null && result.value.length > 0) {
                state = result.value[0].displayName;
                address = country + "," + state + "," + city;
              }

              add = street + "," + houseNumber + "," + location + "," + address;
              this.itemSettlement.address =
                this.itemSettlement.mobileNo + " ," + add;
            });

          this.sharedservice
            .getStatetViseCityList(
              " Id eq '" + response["patientContactDetail"].countryId + "'",
              "",
            )
            .then((result: any) => {
              if (result.value != null && result.value.length > 0) {
                city = result.value[0].displayName;
                address = country + "," + state + "," + city;
              }

              add = street + "," + houseNumber + "," + location + "," + address;
              this.itemSettlement.address =
                this.itemSettlement.mobileNo + "," + add;
            });

          this.itemSettlement.firstName = response["patregi"].firstName;
          this.itemSettlement.lastName = response["patregi"].lastName;
          this.itemSettlement.dob = response["patregi"].dob;
          this.itemSettlement.gender = response["patregi"].gender;
          // Patient search input binds to `motherCrNo`; show the patient name (matches Add flow), not the UHID code.
          this.itemSettlement.displayCode = response["patregi"].code;
          this.itemSettlement.motherCrNo = (
            (response["patregi"].firstName || "") + " " + (response["patregi"].lastName || "")
          ).trim();
          this.itemSettlement.mobileNo =
            response["patientContactDetail"].mobileNo;

          add = street + "," + houseNumber + "," + location + "," + address;

          this.itemSettlement.address = this.itemSettlement.mobileNo + " ," + add;
          this.itemSettlement.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            response["patientPhotographDetail"].imagePath,
          );
        });
    }
  }

  modelAssign() {
    if (this.itemSettlement == undefined) {
      this.itemSettlement = new SettlementModel();
      this.itemSettlement.createdAt = new Date();
      this.itemSettlement.displaycreatedAt = this.datepipe.transform(
        new Date(),
        this.common.dateTimepipeFormat,
      );
      this.itemSettlement.settlementDetail.settlementType = "FullSettlement";
    }
    if (
      this.itemSettlement.settlementDetail == undefined ||
      this.itemSettlement.settlementDetail == null
    ) {
      this.itemSettlement.settlementDetail = new SettlementDetailModel();
      // this.itemSettlement.invoiceMasterDetail.isSettlement = true;
    }
    if (
      this.itemSettlement.settlementPayment == undefined ||
      this.itemSettlement.settlementPayment == null
    ) {
      this.itemSettlement.settlementPayment = [];
    }
    if (
      this.itemSettlement.settlementServiceDetails == undefined ||
      this.itemSettlement.settlementServiceDetails == null
    ) {
      this.itemSettlement.settlementServiceDetails = [];
    }
    if (
      this.itemSettlement.settlementInvoice == undefined ||
      this.itemSettlement.settlementInvoice == null
    ) {
      this.itemSettlement.settlementInvoice = [];
    }
    if (
      this.itemSettlement.invoiceMasterDetail == undefined ||
      this.itemSettlement.invoiceMasterDetail == null
    ) {
      this.itemSettlement.invoiceMasterDetail = new InvoiceMasterDetail();
      this.itemSettlement.invoiceMasterDetail.settlementType = "FullSettlement";
    }
    if (!this.itemSettlement.invoicePayment) {
      this.itemSettlement.invoicePayment = new InvoicePayment();
    }
  }
  viewDocument(row) { }

  CallBackOptionBtnClick(event) {
    if (event.btnText === "Save") {
      this.CloseButton = true;
      this.CloseCancel = false;
      this.save(false, false);
    } else {
      this.save(true, false);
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

  private syncVisitNumberFromAppointmentList(): void {
    if (!this.itemSettlement || !this.appointmentListDataByPatient?.length) {
      return;
    }
    const currentAppointmentId = this.itemSettlement.appointmentId;
    if (!currentAppointmentId) {
      return;
    }
    const matchedAppointment = this.appointmentListDataByPatient.find(
      (x: any) =>
        String(x.id) === String(currentAppointmentId) ||
        String(x.refId) === String(currentAppointmentId),
    );
    if (!matchedAppointment) {
      return;
    }
    const code =
      matchedAppointment.code ??
      matchedAppointment.visitCode ??
      matchedAppointment.visitNumber;
    if (
      code != null &&
      code !== "" &&
      !this.itemSettlement.visitNumberId
    ) {
      this.itemSettlement.visitNumberId = String(code);
    }
    this.appointmentId = matchedAppointment.refId || matchedAppointment.id;
  }

  private isLikelyUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value?.trim?.() ?? "",
    );
  }

  /**
   * Invoice UI may show tenant-masked visit nos.; billing API validates VisitNumberId against OData VisitEntry.code only.
   */
  private looksLikeMaskedVisitNumber(value: string): boolean {
    const s = String(value ?? "").trim();
    if (!s || this.isLikelyUuid(s)) {
      return false;
    }
    return (
      /\/\d{4}-\d{1,2}-\d{1,2}\//.test(s) ||
      (/^[A-Za-z]{2,}\//.test(s) && s.includes("/"))
    );
  }

  /** Backend binds facilityId as Guid; empty string fails JSON deserialization. */
  private usableFacilityId(raw: string | null | undefined): string | null {
    if (raw === undefined || raw === null) {
      return null;
    }
    let s = String(raw).trim();
    if (s.includes(",")) {
      s = s.split(",")[0].trim();
    }
    if (!s) {
      return null;
    }
    if (s.toLowerCase() === "00000000-0000-0000-0000-000000000000") {
      return null;
    }
    return s;
  }

  /** When master facilityId is blank/invalid only: same fallbacks, avoids touching settlementPayment when master is already good. */
  private resolveMissingFacilityIdForSave(): string | null {
    let f: string | null;
    const pay = this.itemSettlement.settlementPayment;
    if (Array.isArray(pay)) {
      for (const row of pay) {
        f = this.usableFacilityId(row?.facilityId);
        if (f) {
          return f;
        }
      }
    }
    const det = this.itemSettlement.invoicePaymentDetails;
    if (Array.isArray(det)) {
      for (const row of det) {
        f = this.usableFacilityId(row?.facilityId);
        if (f) {
          return f;
        }
      }
    }
    if (Array.isArray(this.invoieItem)) {
      for (const inv of this.invoieItem) {
        f = this.usableFacilityId(inv?.facilityId);
        if (f) {
          return f;
        }
      }
    }
    f = this.usableFacilityId(this.patientInfoComponent?.item?.facilityId);
    if (f) {
      return f;
    }
    for (const k of ["FacilityIds", "FacilityId", "facilityId"]) {
      f = this.usableFacilityId(this.common.getTokenValue(k));
      if (f) {
        return f;
      }
    }
    return null;
  }

  private getVisitCodeFromLoadedAppointmentList(): string | null {
    if (
      !this.itemSettlement?.appointmentId ||
      !this.appointmentListDataByPatient?.length
    ) {
      return null;
    }
    const m = this.appointmentListDataByPatient.find(
      (x: any) =>
        String(x.id) === String(this.itemSettlement.appointmentId) ||
        String(x.refId) === String(this.itemSettlement.appointmentId),
    );
    if (!m) {
      return null;
    }
    const c = m.code ?? m.visitCode ?? m.visitNumber;
    if (c == null || c === "") {
      return null;
    }
    const cs = String(c).trim();
    if (this.looksLikeMaskedVisitNumber(cs)) {
      return null;
    }
    return cs;
  }

  /** Match invoice grid: masked visit (e.g. JHN/2026-4-24/02287) may live on fields other than visitNumberId. */
  private resolveVisitNumberFromInvoice(inv: any): string | null {
    if (!inv) {
      return null;
    }
    const take = (v: any): string | null => {
      if (v === undefined || v === null || v === "") {
        return null;
      }
      if (typeof v === "number" && v === 0) {
        return null;
      }
      const s = String(v).trim();
      return s === "" ? null : s;
    };
    const vnId = take(inv.visitNumberId);
    return (
      take(inv.visitNumberFormatted) ||
      take(inv.visitNumber) ||
      take(inv.visitNo) ||
      take(inv.visitCode) ||
      (vnId && !this.isLikelyUuid(vnId) ? vnId : null) ||
      vnId
    );
  }

  /**
   * Align dropdown with invoice grid. For masked visit labels, keep VisitNumberId as VisitEntry.code on the model
   * so settlement save passes FluentValidation (ValidVisitNoId: m.code == dto.VisitNumberId).
   */
  private syncVisitNumberFromInvoices(invoices: any[]): void {
    if (!this.itemSettlement || !Array.isArray(invoices) || invoices.length === 0) {
      return;
    }
    const vn = this.resolveVisitNumberFromInvoice(invoices[0]);
    if (!vn) {
      return;
    }
    const cur = this.itemSettlement.visitNumberId
      ? String(this.itemSettlement.visitNumberId).trim()
      : "";

    if (this.looksLikeMaskedVisitNumber(vn)) {
      this.invoiceVisitDisplayLabel = vn;
      const listCode = this.getVisitCodeFromLoadedAppointmentList();
      const saveCode =
        listCode &&
        !this.looksLikeMaskedVisitNumber(listCode) &&
        !this.isLikelyUuid(listCode)
          ? listCode
          : cur &&
              !this.looksLikeMaskedVisitNumber(cur) &&
              !this.isLikelyUuid(cur)
            ? cur
            : null;

      if (saveCode && this.patientInfoComponent) {
        this.itemSettlement.visitNumberId = saveCode;
        this.patientInfoComponent.ensureVisitNumberOptionWithDisplay(
          saveCode,
          vn,
        );
        this.patientInfoComponent.item.visitNumberId = saveCode;
        setTimeout(() => {
          this.patientInfoComponent.syncVisitTypeAndVisitNumberFromItem();
        }, 0);
      } else if (this.patientInfoComponent) {
        setTimeout(() => {
          this.patientInfoComponent.syncVisitTypeAndVisitNumberFromItem();
        }, 0);
      }
      return;
    }

    this.invoiceVisitDisplayLabel = null;
    if (!cur || this.isLikelyUuid(cur) || cur !== vn) {
      this.itemSettlement.visitNumberId = vn;
    }
    if (this.patientInfoComponent) {
      this.patientInfoComponent.ensureVisitNumberOption(
        this.itemSettlement.visitNumberId,
      );
      this.patientInfoComponent.item.visitNumberId =
        this.itemSettlement.visitNumberId;
      setTimeout(() => {
        this.patientInfoComponent.syncVisitTypeAndVisitNumberFromItem();
      }, 0);
    }
  }

  public onVisitNumberchange(apppid?: any) {
    if (this.patientInfoComponent) {
      this.appointmentListDataByPatient =
        this.patientInfoComponent.appointmentListDataByPatient;
    }
    this.syncVisitNumberFromAppointmentList();

    if (this.patientInfoComponent) {
      this.appointmentListDataByPatient.forEach((element) => {
        if (
          String(this.itemSettlement.appointmentId) === String(element.id) ||
          String(this.itemSettlement.appointmentId) === String(element.refId)
        ) {
          const visitCode =
            element.code ??
            element.visitCode ??
            element.visitNumber;
          if (visitCode != null && visitCode !== "") {
            this.patientInfoComponent.selectvisitNumber(String(visitCode));
          }
        }
      });
    }
    if (this.itemSettlement && this.itemSettlement.appointmentId) {
      apppid = this.itemSettlement.appointmentId;
    } else {
      apppid = this.appointmentId;
    }
    // Same visit re-entry (e.g. patient list loaded async): refresh dropdown only — do not clear grids or skip reload incorrectly.
    if (
      apppid != null &&
      apppid !== "" &&
      this.currentVisit === apppid
    ) {
      return;
    }
    this.currentVisit = apppid;

    if (this.settlementItemComponent) {
      this.settlementItemComponent.clearItem();
    }
    if (this.invoiceServiceGroupComponent) {
      this.invoiceServiceGroupComponent.clearItem();
    }

    this.settlementService
      .getsettlementbySettlement(this.settlementId)
      .then(async (response: any) => {
        this.invoieItem = response;
        if (
          this.invoieItem == undefined ||
          this.invoieItem == null ||
          this.invoieItem.length == 0
        ) {
          this.invoieItem =
            await this.settlementService.getsettlementbyinvoice(apppid);
        }
        this.syncVisitNumberFromInvoices(this.invoieItem);
        if (this.invoieItem[0].isWalkInPatient) {
          this.patientType = "WalkIn";
          this.itemSettlement.isWalkInPatient = true;
          await this.GetPatientDetail(this.invoieItem[0].patientId);
        }
        if (
          this.itemSettlement.visitTypeId != "INPATIENT" &&
          this.itemSettlement.visitTypeId != "LABORATORY" &&
          this.itemSettlement.visitTypeId != "PHARMACY" &&
          this.itemSettlement.visitTypeId != "DIRECTINVOICE" &&
          this.itemSettlement.visitTypeId != "HOMECARE" &&
          this.itemSettlement.visitTypeId != "EMERGENCY"
        ) {
          this.sharedservice.getAppointment(apppid).then((appidresponse) => {
            // this.itemSettlement.visitNumberId = appidresponse.code;
            this.sharedservice
              .getfacilitylist(
                "id eq " + appidresponse.facilityId,
                "basecurrencyId,displayName,id,name",
              )
              .then((response: any) => {
                this.paymentService.setCurrencyIdOnPaymentSection.next(
                  response.value[0].basecurrencyid,
                );
              });
          });
          this.sharedservice
            .getappointmentList("id eq " + apppid, "code,facilityId")
            .then((appresponse) => {
              if (appresponse.value.length == 0) {
                this.sharedservice
                  .getAppointment(apppid)
                  .then((appidresponse) => {
                    //this.itemSettlement.visitNumberId = appidresponse.code;
                    this.itemSettlement.facilityId = appidresponse.facilityId;
                  });
              } else {
                // this.itemSettlement.visitNumberId = appresponse.value[0].code;
                this.itemSettlement.facilityId =
                  appresponse.value[0].facilityId;
              }
            });
        } else {
          this.sharedservice
            .getVisitData("refId eq " + this.itemSettlement.appointmentId, "*")
            .then((responseVisit: any) => {
              const ve = responseVisit?.value?.[0];
              if (ve?.code != null && ve.code !== "") {
                const visitCode = String(ve.code);
                const cur = this.itemSettlement.visitNumberId
                  ? String(this.itemSettlement.visitNumberId)
                  : "";
                const shouldSetValue =
                  !cur ||
                  this.isLikelyUuid(cur) ||
                  cur === visitCode ||
                  this.looksLikeMaskedVisitNumber(cur);
                if (shouldSetValue) {
                  this.itemSettlement.visitNumberId = visitCode;
                  if (this.patientInfoComponent) {
                    if (
                      this.invoiceVisitDisplayLabel &&
                      this.looksLikeMaskedVisitNumber(
                        this.invoiceVisitDisplayLabel,
                      )
                    ) {
                      this.patientInfoComponent.ensureVisitNumberOptionWithDisplay(
                        visitCode,
                        this.invoiceVisitDisplayLabel,
                      );
                    } else {
                      this.patientInfoComponent.ensureVisitNumberOption(
                        visitCode,
                      );
                    }
                    this.patientInfoComponent.item.visitNumberId = visitCode;
                    setTimeout(() => {
                      this.patientInfoComponent.syncVisitTypeAndVisitNumberFromItem();
                    }, 0);
                  }
                }
              }
              this.sharedservice
                .getfacilitylist(
                  "id eq " + responseVisit.value[0].facilityId,
                  "basecurrencyId,displayName,id,name",
                )
                .then((response: any) => {
                  this.paymentService.setCurrencyIdOnPaymentSection.next(
                    response.value[0].basecurrencyid,
                  );
                });
              this.itemSettlement.facilityId =
                responseVisit.value[0].facilityId;
            });
        }
        this.syncVisitNumberFromAppointmentList();
        this.itemSettlement.settlementPayments = new InvoicePayment();
        this.receivedAmount = 0;
        this.itemSettlement.settlementDetail.totalInvoiceAmount = 0;
        // if(this.itemSettlement.settlementDetail.settlementType != undefined && this.itemSettlement.settlementDetail.settlementType === "FullSettlement") {
        //   Swal.fire('selected appointment is already settled. You cannot edit it. !', '', 'success');
        //   this.backToList();

        // }
        var current = this;
        current.invoieItem.forEach((element) => {
          var discount = 0;

          if (this.paymentComponent && element.invoiceDiscount) {
            ///this.paymentComponent.paymentmodeComponent.invoicePayment.discountAmount = this.paymentComponent.paymentmodeComponent.invoicePayment.discountAmount + element.invoiceDiscount.discountAmount ? element.invoiceDiscount.discountAmount : 0;
            discount = discount + element.invoiceDiscount.discountAmount; ///this.paymentComponent.paymentmodeComponent.invoicePayment.discountAmount;
          }
          current.itemSettlement.invoiceDiscount = element.invoiceDiscount;
          element.invoiceServiceDetails.forEach((servicegroup) => {
            current.invoiceServiceDetail = new InvoiceServiceDetail();
            current.invoiceServiceDetail.serviceGroupName =
              servicegroup.serviceGroupName;
            var groupAmount = 0;
            if (servicegroup.totalAmount == 0) {
              servicegroup.invoiceServiceItemDetails.forEach((element) => {
                groupAmount = groupAmount + element.amount;
              });
              current.invoiceServiceDetail.totalAmount = groupAmount;
            } else {
              current.invoiceServiceDetail.totalAmount =
                servicegroup.totalAmount;
            }

            current.itemSettlement.settlementDetail.totalInvoiceAmount +=
              current.invoiceServiceDetail.totalAmount;
            current.itemSettlement.settlementDetail.totalPayableAmount =
              current.itemSettlement.settlementDetail.totalInvoiceAmount;
            current.itemSettlement.settlementDetail.netPayableAmount =
              current.itemSettlement.settlementDetail.totalInvoiceAmount;
            // current.itemSettlement.settlementPayment.forEach(element => {
            //   current.receivedAmount=current.receivedAmount + element.receivedAmount;
            //   element.paymentType= element.paymentType.substring(0,1)+ element.paymentType.substring(1,element.paymentType.length).toLowerCase();
            //   element.displayreceivedamount = element.receivedAmount;
            // });
            // if(current.itemSettlement.settlementPayments) {
            //   current.itemSettlement.settlementPayments.totalBillAmount = current.itemSettlement.settlementDetail.totalInvoiceAmount - discount;
            //   current.itemSettlement.settlementPayments.totalAmount = current.receivedAmount;
            //   current.itemSettlement.settlementPayments.toBeCollected = current.itemSettlement.settlementPayments.totalBillAmount - current.receivedAmount;
            // }
            if (current.invoiceServiceGroupComponent) {
              current.invoiceServiceGroupComponent.addItem(
                current.invoiceServiceDetail,
              );
            }
          });
          current.receivedAmount = 0;
          current.itemSettlement.settlementPayment.forEach((element) => {
            current.receivedAmount =
              current.receivedAmount + element.receivedAmount;
            element.paymentType =
              element.paymentType.substring(0, 1) +
              element.paymentType
                .substring(1, element.paymentType.length)
                .toLowerCase();
            element.displayreceivedamount = element.receivedAmount.toString();
            element.facilityId = this.itemSettlement.facilityId;
          });
          current.itemSettlement.invoicePaymentDetails =
            current.itemSettlement.settlementPayment;

          if (current.itemSettlement.settlementPayments) {
            if (current.itemSettlement.invoiceDiscount) {
              discount = current.itemSettlement.invoiceDiscount.discountAmount;
            }

            current.itemSettlement.settlementPayments.totalBillAmount =
              current.itemSettlement.settlementDetail.totalInvoiceAmount;
            current.itemSettlement.settlementPayments.totalAmount =
              current.receivedAmount;
            current.itemSettlement.settlementPayments.discountAmount = discount;
            current.itemSettlement.settlementPayments.toBeCollected =
              parseFloat(
                (
                  current.itemSettlement.settlementPayments.totalBillAmount -
                  current.receivedAmount -
                  discount -
                  element.invoiceMasterDetail.adjustingDepositAmount
                ).toFixed(2),
              );
            const roundedAmount = Math.round(
              current.itemSettlement.settlementPayments.toBeCollected,
            );
            current.itemSettlement.settlementPayments.roundOffAmount =
              parseFloat(
                (
                  roundedAmount -
                  current.itemSettlement.settlementPayments.toBeCollected
                ).toFixed(2),
              );
            current.itemSettlement.settlementPayments.toBeCollected =
              roundedAmount;
            current.paymentComponent.setItemPaymentValue(roundedAmount);
            ////current.itemSettlement.settlementPayments.toBeCollected = Math.floor(current.itemSettlement.settlementPayments.toBeCollected);
          }
          current.settlementInvoiceItem.invoiceId = element.id;
          current.itemSettlement.settlementInvoice.push(
            current.settlementInvoiceItem,
          );
        });

        if (
          current.paymentComponent &&
          current.paymentComponent.paymentmodeComponent
        ) {
          current.paymentComponent.paymentmodeComponent.invoicePayment =
            current.itemSettlement.settlementPayments;
          current.paymentComponent.paymentmodeComponent.item =
            current.itemSettlement.invoicePaymentDetails;
          current.paymentComponent.paymentmodeComponent.tableComponent.refresh();
        }
        current.itemSettlement.invoicePayment =
          current.itemSettlement.settlementPayments;
        if (current.settlementItemComponent) {
          current.settlementItemComponent.addItem(current.invoieItem);
        }
        current.syncVisitNumberFromInvoices(current.invoieItem);
      });
    // });
  }

  private syncInvoicePaymentDetailsFromUi(): void {
    const uiRows =
      this.paymentComponent?.paymentmodeComponent?.tableComponent?.dataSource
        ?.data;
    if (!Array.isArray(uiRows)) return;

    const normalized = uiRows
      .filter((r) => r != null)
      .map((r: any) => {
        const received = Number(r.receivedAmount ?? 0);
        return {
          ...r,
          receivedAmount: Number.isFinite(received) ? received : 0,
        };
      })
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

    this.itemSettlement.invoicePaymentDetails = normalized;
  }

  save(preview: boolean, isPrint: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.submitted = true;
    // if(this.formGroup.invalid) {
    //   (button as HTMLElement).removeAttribute('disabled');
    // return;
    // }
    // if(this.paymentComponent.settlmentComponent.formGroup.invalid) {
    //   this.formValidationService.showFailerToast(this.translationService.translate("BillingMain.PartialReasonReq"));
    //   (button as HTMLElement).removeAttribute('disabled');
    // return;
    // }
    if (
      this.itemSettlement.invoiceMasterDetail.settlementType ==
      "PartialSettlement" &&
      !this.itemSettlement.invoiceMasterDetail.partialSettlementReason
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("BillingMain.PartialReasonReq"),
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    if (
      this.itemSettlement.settlementPayments.toBeCollected < 1 &&
      this.itemSettlement.invoiceMasterDetail.settlementType ==
      "PartialSettlement"
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("BillingMain.ToBeCollectedValidate"),
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    if (
      this.itemSettlement.settlementPayment == undefined ||
      this.itemSettlement.settlementPayment.length === 0
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.PaymentMsg"),
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    if (
      this.itemSettlement.settlementPayments.toBeCollected != 0 &&
      this.itemSettlement.invoiceMasterDetail.settlementType == "FullSettlement"
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.collectamount"),
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    // Bug 5523: strip phantom zero-amount / blank rows that PaymentModeComponent
    // leaves in dataSource; backend 400s on them.
    this.syncInvoicePaymentDetailsFromUi();
    const masterFacilityId = this.usableFacilityId(
      this.itemSettlement.facilityId,
    );
    if (masterFacilityId) {
      this.itemSettlement.invoicePaymentDetails.forEach((element) => {
        element.facilityId = masterFacilityId;
      });
    } else {
      const resolved = this.resolveMissingFacilityIdForSave();
      if (!resolved) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.InvalidFormData"),
        );
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }
      this.itemSettlement.facilityId = resolved;
      this.itemSettlement.invoicePaymentDetails.forEach((element) => {
        element.facilityId = resolved;
      });
      if (Array.isArray(this.itemSettlement.settlementPayment)) {
        this.itemSettlement.settlementPayment.forEach((el: any) => {
          el.facilityId = resolved;
        });
      }
    }
    this.itemSettlement.settlementDetail.settlementType =
      this.itemSettlement.invoiceMasterDetail.settlementType;
    // if (this.paymentComponent.settlmentComponent.settlementItem.settlementDetail.settlementType.toLocaleLowerCase() == "partialsettlement" && this.receivedAmount == this.itemSettlement.settlementPayments.totalAmount) {
    //   this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.collectsomeamount"));
    //   (button as HTMLElement).removeAttribute('disabled');
    //   return;
    // }
    //this.itemSettlement.settlementDetail.settlementType = this.paymentComponent.settlmentComponent.settlementItem.settlementDetail.settlementType;
    if (
      this.itemSettlement.settlementDetail.settlementType == "PartialSettlement"
    ) {
    }
    this.itemSettlement.appointmentId = this.appointmentId
      ? this.appointmentId
      : this.itemSettlement.appointmentId;
    this.itemSettlement.roundOff =
      this.itemSettlement.settlementPayments.roundOffAmount;
    if (this.itemSettlement.id) {
      // Bug 5533: mirror create() — surface backend validation failures instead of silently dropping them.
      this.settlementService.update(this.itemSettlement).then(
        (response) => {
        var settlementData = this.itemSettlement;
        this.jsonvalue = {
          UserDetail: {
            "Patient Id": settlementData.patientId,
            Name: settlementData.displayName,
            "Bill /Invoice ID": settlementData.id,
            "Date & Time": settlementData.displaycreatedAt,
            "Total Amount": settlementData.settlementPayments.totalAmount,
          },
        };
        this.itemSettlement.settlementPayment = [];
        this.itemSettlement.settlementPayments = new InvoicePayment();
        this.itemSettlement.invoicePayment = new InvoicePayment();
        if (this.paymentComponent) {
          this.paymentComponent.clearItem();
        }
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg"),
        );
        this.billingService
          .pdfServiceGenerate(
            this.settlementInvoiceItem.invoiceId,
            "A4",
            "SAVE",
            "",
          )
          .then((data) => {
            console.log("invoice print send for notification");
          });
        var date = this.datepipe.transform(
          new Date(),
          this.common.datepipeFormat,
        );
        var disDate = date.toString().replace("/", "");
        var displayDate = disDate.toString().replace("/", "");
        if (this.settlementInvoiceItem.invoiceId && preview == true) {
          this.printinvoiceorder
            .invoiceData(
              this.settlementInvoiceItem.invoiceId,
              "A4",
              "Preview",
              "",
            )
            .then((htmlresponse) => {
              this.contentdata = htmlresponse.uiBodyHtml;
              this.pdfSrc =
                "data:text/html;base64," + htmlresponse.base64String;
              // // this.htmlHeaderData = this.printinvoiceorder.headerData();
              // // this.htmltopdfstring = this.htmlHeaderData + this.contentdata;
              // // this.htmltopdfstring = this.htmltopdfstring.replace(/\x3C!--.*?-->/sg, "");
              // // this.htmltopdfstring = this.htmltopdfstring.replace('class="qrcode"><img ', 'class="qrcode"><img style="height: 100px;"');
              // // this.htmltopdfstring = this.htmltopdfstring.replace('max-width: 950px; ', '');

              if (settlementData.lastName) {
                this.fileNameOfPdf =
                  settlementData.code +
                  "-" +
                  settlementData.firstName +
                  "-" +
                  settlementData.lastName +
                  "-" +
                  displayDate;
              } else {
                this.fileNameOfPdf =
                  settlementData.code +
                  "-" +
                  settlementData.firstName +
                  "-" +
                  displayDate;
              }
            });
        }
      },
        (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute("disabled");
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    } else {
      this.settlementService.create(this.itemSettlement).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg"),
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute("disabled");
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    }
  }
  public backToList() {
    this.router.navigate(["/accounts/billing-main"]);
  }
  grossCollection() { }
  onFinancialDischargeChange(event) { }
  onAdjustDipositChange(event) { }
  addServicePayItem(event) { }
  onCodeChange(code) {
    this.itemSettlement.code = code;
  }
  OnAddBankfun(event) {
    this.bankName = event;
    this.modalReference = this.modalService.open(this.bankcontent, {
      size: "lg",
    });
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
    this.invoiceVisitDisplayLabel = null;
    this.settlementItemComponent.clearItem();

    this.itemSettlement = new SettlementModel();
    this.itemInvoice = new InvoiceMaster();
    this.itemInvoice.appointmentId = "";
    if (this.patientInfoComponent) {
      this.patientInfoComponent.visitNumberData = [];
    }
    this.paymentComponent.clearItem();

    //this.patientInfoComponent.visitNumberData = [];
    this.disabledpatientinfo = false;
  }

  modalClose() {
    this.modalReference.close();
  }

  // OnBankSubmitCancelClick(event) {
  //   this.modalClose();
  //   // // this.sharedservice
  //   // //   .getbanklist()
  //   // //   .then((response: any) => {
  //   // //     this.paymentmodeComponent.bankData
  //   // //       = response.value;
  //   // //     this.paymentmodeComponent.bankOnchange(event.bankId);
  //   // //   });
  // }
  addServiceItemPay(event: SettlementItemModel) {
    // var receivedAmount = 0;
    // this.itemSettlement.settlementDetail.totalInvoiceAmount = 0;
    // if(this.itemSettlement.settlementPayments)
    // if(event.settle === true) {
    //   this.itemSettlement.settlementPayments.totalBillAmount = this.itemSettlement.settlementPayments.totalBillAmount + event.totalAmount;
    //   this.itemSettlement.settlementPayments.totalAmount = this.receivedAmount;
    //   this.itemSettlement.settlementPayments.toBeCollected = this.itemSettlement.settlementPayments.totalBillAmount - this.receivedAmount;
    // }
    // else {
    //   this.itemSettlement.settlementPayments.totalBillAmount = this.itemSettlement.settlementPayments.totalBillAmount - event.totalAmount;
    //   this.itemSettlement.settlementPayments.totalAmount = this.receivedAmount;
    //   this.itemSettlement.settlementPayments.toBeCollected = this.itemSettlement.settlementPayments.totalBillAmount - this.receivedAmount;
    // }
  }

  onColseClick() {
    this.router.navigate(["/accounts/billing-main"]);
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.save(false, false);
      return;
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}
