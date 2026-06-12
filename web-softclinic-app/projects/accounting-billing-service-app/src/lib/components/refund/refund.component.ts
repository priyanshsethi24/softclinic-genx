import { DatePipe, Location } from "@angular/common";
import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
  HostListener,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import moment from "moment";
import { PatientregistrationService } from "patient-service-app";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  PaymentService,
  PaymentwithOptionComponent,
  MatSelectComponent,
  TableComponent,
  ModeOfPayment,
  FormValidationService,
  ResourceTranslationService,
  QrCodeViewerModel,
  PaymentModeComponent,
} from "pck-general-components";
import { generatePdfModel } from "../../models/generatePdf-model";
import { RefundModel } from "../../models/refund-model";
import { BankService } from "../../services/bank-service";
import { DepositService } from "../../services/deposit-service";
import { RefundService } from "../../services/refund-service";
import { SettlementService } from "../../services/settlement-service";
import { SharedService } from "../../services/shared.service";
import { RefundPrintComponent } from "./refund-print/refund-print.component";
import jwt_decode from "jwt-decode";

@Component({
  selector: "acc-refund",
  templateUrl: "./refund.component.html",
  styleUrls: ["./refund.component.scss"],
})
export class RefundComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("bankcontent", { static: true }) bankcontent: TemplateRef<any>;
  @ViewChild("paymentModeComponent", { static: true })
  paymentComponent: PaymentwithOptionComponent;
  @ViewChild("paymentModeComponent", { static: true })
  PaymentModeComponent: PaymentModeComponent;
  @ViewChild("RefundedBy", { static: false })
  public RefundedByComponent: MatSelectComponent;
  @ViewChild("Location", { static: false })
  public LocationComponent: MatSelectComponent;
  @ViewChild("printRefund", { static: true })
  printRefundComponent: RefundPrintComponent;
  @Input() tableListName: string = "Refund-list";
  appointmentId: any;
  doctorId: string = "";
  itemRefund: RefundModel = new RefundModel();
  GenderData: CommonDropdownModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  module: string = "REFUND";
  submitted = false;
  bankName: string;
  modalReference: NgbModalRef;
  itemPayment: ModeOfPayment = new ModeOfPayment();

  mainreportviewerComponentPath: string;
  qrcodeviewer: QrCodeViewerModel;
  modulename: string;
  usertenantid = this.commonmethod.getTokenValue("TenantId");
  jsonvalue: any;
  contentdata: string;
  htmlHeaderData: any;
  htmlFooterData: any;
  fileNameOfPdf: string;
  htmltstylestring: string;
  htmltopdfstring: string;
  hostUrl: string;
  headerarray: any;
  printBy: any;
  footerstring: string;
  openview: boolean = false;
  isPreview: boolean;
  currentdate: any;
  pageCss: string;
  isPopupOpen: boolean = false;
  pdfFileName: any;
  footerImage: any;
  totalRefundAmount: number;
  depositTypeData: any;
  visitTypeId: string;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    RefundDate: new FormControl("", Validators.required),
    DepositAmount: new FormControl("", Validators.required),
    AdjustedAmount: new FormControl("", Validators.required),
    RefundAmount: new FormControl("", Validators.required),
    RefundedBy: new FormControl("", Validators.required),
    Location: new FormControl("", Validators.required),
  });

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private sharedservice: SharedService,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    private datepipe: DatePipe,
    public commonmethod: CommonMethod,
    private paymentService: PaymentService,
    private settlementService: SettlementService,
    public modalService: NgbModal,
    private bankservice: BankService,
    private depositService: DepositService,
    private refundService: RefundService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private location: Location
  ) {}

  ngOnInit(): void {
    this.sharedservice.getfacilitylist("", "").then((response: any) => {
      this.LocationComponent?.setDataSource(response.value);
      this.patchRefundMatSelectsFromItem();
    });
    this.getPreparedby();
    this.route.params.subscribe(async (params) => {
      this.appointmentId = params["appId"];
      var crNo = params["crNo"];
      var pid = params["patientId"];
      var visitNumberId = params["visitNumberId"];
      this.visitTypeId = params["visitTypeId"];

      if (visitNumberId) {
        if (this.itemRefund) {
          this.itemRefund.visitNumberId = visitNumberId;
          this.itemRefund.visitTypeId = this.visitTypeId;
        }
      }

      this.sharedservice
        .getVisitEntryOdata(
          "refId in (" + this.appointmentId + ")",
          "id,visitType,refId,patientId,facilityId,departmentId,clinicId,doctorId,code"
        )
        .then((response) => {
          this.doctorId = response.value[0]?.doctorId;
          this.itemRefund.facilityId = response.value[0]?.facilityId;
          this.itemRefund.location = this.itemRefund.facilityId;
          this.itemRefund.refundBy = response.value[0]?.doctorId;
          this.patchRefundMatSelectsFromItem();

          this.sharedservice
            .getfacilitylist(
              "id eq " + this.itemRefund.facilityId,
              "basecurrencyId,displayName,id,name"
            )
            .then((response: any) => {
              this.paymentService.setCurrencyIdOnPaymentSection.next(
                response.value[0].basecurrencyid
              );
            });
        });

      if (pid != undefined) {
        this.itemRefund.motherCrNo = crNo;
        this.itemRefund.appointmentId = this.appointmentId;
        this.itemRefund.patientId = pid;
        this.GetPatientDetail(pid);
        this.itemRefund.refundDateTime = new Date();
      }
      this.itemRefund.invoicePaymentDetails = Array<ModeOfPayment>();
      await this.prepareDataSource();

      // this.getSettlementDetails();
    });
  }

  async prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise(async (resolve, reject) => {
          this.itemRefund.depositAmount = 0;
          this.itemRefund.adjustedAmount = 0;
          this.itemRefund.refundAmount = 0;

          let totalDepositAmount = 0;
          let totalAdjustedAmount = 0;
          let totalRefundAmount = 0;

          await this.depositService
            .getDepositPaymentDetailsByPatient(
              this.itemRefund.patientId,
              this.itemRefund.appointmentId
            )
            .then((dpResponse) => {
              this.depositService
                .fetch_Enum("DepositType")
                .then((depositTypeResponse) => {
                  var depositResponse = dpResponse.filter(
                    (x) => x.visitTypeId == this.visitTypeId
                  );
                  depositResponse.forEach((element) => {
                    var datatest = moment
                      .utc(element.depositDate)
                      .local()
                      .format();
                    element.depositDateDisplay = this.datepipe.transform(
                      datatest,
                      this.commonmethod.dateTimepipeFormat
                    );
                    element.utilizedAmount =
                      element.depositAmount - element.remainingAmount;
                    element["depositTypeDisplay"] = depositTypeResponse.find(
                      (x) => x.id == element.depositType
                    )?.displayName;

                    // this.itemRefund.depositAmount += element.depositAmount;
                    // this.itemRefund.adjustedAmount += element.utilizedAmount;
                    // this.itemRefund.refundAmount += element.remainingAmount;

                    totalDepositAmount += element.depositAmount;
                    totalAdjustedAmount += element.utilizedAmount;
                    totalRefundAmount += element.remainingAmount;
                  });

                  depositResponse = depositResponse.sort((n1, n2) => {
                    if (n1["code"] > n2["code"]) {
                      return 1;
                    }
                    if (n1["code"] < n2["code"]) {
                      return -1;
                    }
                    return 0;
                  });

                  this.itemRefund.depositAmount = totalDepositAmount;
                  this.itemRefund.adjustedAmount = totalAdjustedAmount;
                  this.itemRefund.refundAmount = totalRefundAmount;

                  this.totalRefundAmount = this.itemRefund.refundAmount;
                  this.itemPayment.receivedAmount =
                    this.itemRefund.refundAmount;
                  this.PaymentModeComponent.invoicePayment.toBeCollected =
                    this.itemRefund.refundAmount;
                  this.itemPayment.displayreceivedamount =
                    this.itemRefund.refundAmount?.toString();
                  this.itemRefund.depositDetails = depositResponse;
                  resolve(depositResponse);
                });
            });
        })
    );
  }

  getPreparedby(): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice.geConsultingDoctorList().then((response: any) => {
        this.RefundedByComponent?.setDataSource(response);
        this.patchRefundMatSelectsFromItem();
        resolve(response);
      });
    });
  }

  /** gc-mat-select binds to `fControl`; keep dropdown controls aligned with `itemRefund`. */
  private patchRefundMatSelectsFromItem(): void {
    if (!this.formGroup || !this.itemRefund) return;
    const z = "00000000-0000-0000-0000-000000000000";
    const idOrEmpty = (v: string | null | undefined) =>
      v && v !== z ? v : "";
    this.formGroup.patchValue(
      {
        RefundedBy: idOrEmpty(this.itemRefund.refundBy),
        Location: idOrEmpty(this.itemRefund.location),
      },
      { emitEvent: false },
    );
  }

  getSettlementDetails() {
    this.settlementService
      .getsettlementbyinvoice(this.appointmentId)
      .then((settlementResponse) => {
        if (settlementResponse.length > 0) {
          this.itemRefund.depositAmount =
            settlementResponse[0].invoiceMasterDetail.totalDepositAmount;
          this.itemRefund.adjustedAmount =
            settlementResponse[0].invoiceMasterDetail.adjustingDepositAmount;
        } else {
          this.itemRefund.adjustedAmount = 0;
        }
        this.itemRefund.refundAmount =
          this.itemRefund.depositAmount - this.itemRefund.adjustedAmount;
      });
  }

  GetPatientDetail(patientId: string) {
    this.patientregistrationService
      .getPatientregistration(patientId)
      .then((mainResponse) => {
        this.itemRefund.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          mainResponse["patientPhotographDetail"].imagePath
        );
        this.BindMasterData().then(() => {
          this.sharedservice
            .getPatientregistrationcrno(mainResponse["code"])
            .then((response) => {
              var timeDiff = Math.abs(
                Date.now() - new Date(response.patregi.dob).getTime()
              );
              this.itemRefund.firstName = response.patregi.firstName;
              this.itemRefund.lastName = response.patregi.lastName;
              if (this.itemRefund.lastName == null) {
                this.itemRefund.lastName = "";
              }
              this.itemRefund.displayName = response.patregi.displayName;
              this.itemRefund.displayCode = response.patregi.code;
              this.itemRefund.dob = this.datepipe.transform(
                response.patregi.dob,
                this.commonmethod.datepipeFormat
              );
              if (this.GenderData.length > 0)
                this.itemRefund.gender = this.GenderData.find(
                  (x) => x.id == response.patregi.gender
                ).displayName;
              this.itemRefund.motherCrNo =
                this.itemRefund.firstName + " " + this.itemRefund.lastName;
              this.itemRefund.mobileNo = response.patientContactDetail.mobileNo;
              this.itemRefund.middleName = response.patregi.middleName;
              this.itemRefund.patientId = response["id"];

              this.itemRefund.doctorName = this.consultingdoctorData.find(
                (x) => x.id === this.doctorId
              )?.displayName;
              if (
                response &&
                response["patientPhotographDetail"] &&
                response["patientPhotographDetail"].imagePath != null &&
                response["patientPhotographDetail"].imagePath != "" &&
                response["patientPhotographDetail"].imagePath != undefined
              )
                this.itemRefund.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    response["patientPhotographDetail"].imagePath
                  );
              else if (this.itemRefund.gender == "Female")
                this.itemRefund.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    "./assets/images/avatars/female-shape.png"
                  );
              else
                this.itemRefund.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    "./assets/images/avatars/man-shape.png"
                  );

              this.commonmethod
                .generateAddressFromObject(response["patientContactDetail"])
                .then((add) => {
                  this.itemRefund.address = add;
                });
            });
        });
      });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.GenderData || current.GenderData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.patientregistrationService.fetch_Enum("Gender"),
          this.sharedservice.geConsultingDoctorList(),
        ]).then(function (response: any) {
          current.GenderData = response[0];
          current.consultingdoctorData = response[1];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  async save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (!(this.totalRefundAmount > 0)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Refund.refundValidationZero")
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    this.itemRefund.refundPaymentDetails =
      this.itemRefund.invoicePaymentDetails;

    let receivedAmount = 0;
    // Calculation the sum using forEach
    this.itemRefund.refundPaymentDetails.forEach((x) => {
      receivedAmount += x.receivedAmount;
      x.facilityId = this.itemRefund.facilityId;
    });

    if (this.totalRefundAmount != receivedAmount) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Refund.RefundAmountMissMatch")
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    // if(this.itemPayment) {
    //   if(!this.itemRefund.refundPaymentDetails) {
    //     this.itemRefund.refundPaymentDetails = new Array<ModeOfPayment>();
    //   }
    //   this.itemRefund.refundPaymentDetails.push(this.itemPayment);
    // }

    // var refundCreatedOrNot = await this.ChecRefundCreated();
    var refundCreatedOrNot = false;
    if (!refundCreatedOrNot) {
      this.refundService.create(this.itemRefund).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("showSuccessToast.recordsave")
          );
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

          this.printRefundComponent
            .refundData(response.id)
            .then((htmlresponse) => {
              this.contentdata = htmlresponse;
              this.htmlHeaderData = this.printRefundComponent.headerData();
              this.htmlFooterData = this.printRefundComponent.footerData();
              this.footerImage = this.printRefundComponent.footerImage;

              this.htmltstylestring =
                "<head><link rel='stylesheet' href='" +
                this.hostUrl +
                "'/styles.css'><style>.logo{float:left;width:35%}.address{float:right;width:50%;text-align:right}.title_rep{font-size:25px;font-weight:700}table.bottomBorder{border-collapse:collapse}@page :first{margin-top:-7.5%}@page{margin:0}table.bottomBorder td,table.bottomBorder th{border-bottom:1px solid #ccc;padding:7px}.footer{position:fixed;left:0;bottom:0;width:100%;background-color:transparent;color:#333;text-align:center}.responsive-table td{word-break:break-word;vertical-align:text-top}#listtable{page-break-inside:avoid}@media screen and (max-width:525px){table[class=wrapper]{width:100%!important}td[class=logo]{text-align:left;padding:20px 0 20px 0!important}[type=button]:not(:disabled),[type=reset]:not(:disabled),[type=submit]:not(:disabled),button:not(:disabled){cursor:pointer;display:none}}@media print{.app-footer{display:none!important}}.h-200{height:200px}.patient-sign{float:left;width:20%;height:100px;font-size:15px}.patient-authorized{float:right;width:20%;height:100px;font-size:15px}.pirit-el{margin-top:-10% ,!important;padding:0}.table-1{font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#333;max-width:1000px;margin:0 auto;border:0 solid #e0e0e0}.h-80{height:80px}.fl-left{float:left}.facility{float:right;width:60%;text-align:right;line-height:25px;font-size:15px}.clear{clear:both}.font-15{font-size:15px}.pt-0{padding-left:0}.al-right{text-align:right}.al-left{text-align:left}.mt-10-mins{margin-top:-10%!important}.hr-1{color:#666;border:solid 1px #333}.width-52{width:52%}.ft13{font-size:13px}.width-47{width:47%}.pr-0{padding-right:0!important}.pt0{padding-left:0!important}.dis-block{display:block!important}.bold{font-weight:700!important}#generalcontent{display:none!important}   table {font-size: 17px !important; line-height: 19px !important;}   table tr { font-size: 17px !important;}   table p {font-size: 17px !important;}   table span {font-size: 17px !important;} table strong {font-size: 17px !important;}</style></head>";
              this.htmltopdfstring =
                this.htmltstylestring + "<body>" + this.contentdata + "</body>";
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
              this.headerarray = this.printRefundComponent.facilityAddress;
              var token, decoded;
              token = localStorage.getItem("access_token");
              decoded = jwt_decode(token);
              this.printBy = decoded.idp;
              this.currentdate = this.datepipe.transform(
                new Date(),
                this.commonmethod.dateTimepipeFormat
              );
              this.footerstring = this.printBy + "," + this.currentdate;
              this.isPreview = true;
              this.openview = true;
              var pdfData = new generatePdfModel();
              this.contentdata = this.contentdata.replace(
                /\x3C!--.*?-->/gs,
                ""
              );
              this.htmlHeaderData = this.htmlHeaderData.replace(
                /\x3C!--.*?-->/gs,
                ""
              );
              pdfData.uniqueId = response.id;
              pdfData.bodyHtml = this.contentdata;
              pdfData.footerHtml = this.footerstring;
              pdfData.headerHtml = this.htmlHeaderData;
              pdfData.pageCss = this.pageCss;

              this.isPopupOpen = true;
              this.depositService.pdfGenerate(pdfData).then((data) => {
                this.pdfFileName = data;
                this.isPreview = true;
                this.openview = true;
              });

              if (this.itemRefund.lastName) {
                this.fileNameOfPdf =
                  this.itemRefund.code +
                  "-" +
                  this.itemRefund.firstName +
                  "-" +
                  this.itemRefund.lastName;
              } else {
                this.fileNameOfPdf =
                  this.itemRefund.code + "-" + this.itemRefund.firstName;
              }
            });

          this.clearAll();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Refund.RefundGenerated")
      );
    }
  }

  private ChecRefundCreated(): Promise<boolean> {
    return new Promise((resolve, reject) => {
      this.refundService
        .fetchOdata(
          "patientId eq " +
            this.itemRefund.patientId +
            " and appointmentId eq " +
            this.itemRefund.appointmentId +
            "",
          ""
        )
        .then((response: any) => {
          if (response.value.length > 0) resolve(true);
          else resolve(false);
        });
    });
  }

  clearAll() {
    this.formGroup.markAsUntouched();
    this.formGroup.reset();
    this.itemRefund = new RefundModel();
    // this.backToList();
  }

  public backToList() {
    this.location.back();
    // this.router.navigate(["/accounts/billing-main"]);
  }

  onCodeChange(code) {
    this.itemRefund.code = code;
  }

  onDateChange(datevalue) {
    this.itemRefund.refundDateTime = datevalue;
  }

  onTextValueChange(field) {
    this.itemRefund[field.text] = field.value;

    if (field.text == "refundAmount") {
      this.itemPayment.receivedAmount = field.value;
      this.itemPayment.toBeCollected = field.value;
      this.itemPayment.displayreceivedamount = field.value;
      this.PaymentModeComponent.invoicePayment.toBeCollected = field.value;
    }
  }

  OnAddBankfun(event) {
    this.bankName = event;
    this.modalReference = this.modalService.open(this.bankcontent, {
      size: "lg",
    });
  }

  OnBankSubmitCancelClick(event: any) {
    this.bankservice.fetchOdata("", "").then((response: any) => {
      this.paymentComponent.paymentmodeComponent.bankData = response.value;
      this.paymentComponent.paymentmodeComponent.setBankName(
        this.paymentComponent.paymentmodeComponent.bankData
      );
    });
  }

  modalClose() {
    this.modalReference.close();
  }

  selectChangepreparedby(event) {
    this.itemRefund.refundBy = event;
  }

  selectChangeLocation(event) {
    this.itemRefund.location = event;
  }

  decodeURI(depositId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "bill";
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedservice
        .getEncodeDatareportdata(
          this.modulename,
          depositId,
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

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Ctrl+S: Save
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      const saveBtn = document.querySelector('button[type="submit"]') as HTMLButtonElement;
      if (saveBtn && !saveBtn.disabled) {
        saveBtn.click();
      }
      return;
    }
    
    // Alt+Shift+X: Cancel/Back
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.backToList();
      return;
    }
    
    // Esc: Cancel/Back
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.backToList();
      return;
    }
  }
}
