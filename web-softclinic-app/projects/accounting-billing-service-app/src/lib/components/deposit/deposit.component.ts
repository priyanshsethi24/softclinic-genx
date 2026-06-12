import { DatePipe, Location } from "@angular/common";
import {
  AfterViewInit,
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { SharedService } from "../../services/shared.service";
import { PatientregistrationService } from "patient-service-app";
import { RejectedResponse } from "pck-api";
import {
  ButtonDropdownModel,
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ModeOfPayment,
  PaymentModeComponent,
  PaymentService,
  PaymentwithOptionComponent,
  QrCodeViewerModel,
  ResourceTranslationService,
} from "pck-general-components";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { DepositModel } from "../../models/deposit-model";
import { BankService } from "../../services/bank-service";
import { DepositService } from "../../services/deposit-service";
import { DepositPrintComponent } from "./deposit-print/deposit-print.component";
import jwt_decode from "jwt-decode";
import { Subscription } from "rxjs";
import { generatePdfModel } from "../../models/generatePdf-model";

@Component({
  selector: "acc-deposit",
  templateUrl: "./deposit.component.html",
  styleUrls: ["./deposit.component.scss"],
})
export class DepositComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild("depositTypeDDL", { static: false })
  public depositTypeDDL: MatSelectComponent;
  @ViewChild("bankcontent", { static: true }) bankcontent: TemplateRef<any>;
  @ViewChild("paymentComponent", { static: true })
  paymentComponent: PaymentwithOptionComponent;
  @ViewChild("paymentModeComponent", { static: false })
  paymentModeComponent: PaymentModeComponent;
  @ViewChild("printDepositOrder", { static: true })
  printDepositOrder: DepositPrintComponent;

  itemDeposit: DepositModel = new DepositModel();
  itemPayment: ModeOfPayment = new ModeOfPayment();
  qrcodeviewer: QrCodeViewerModel;
  modulename: string;
  usertenantid = this.commonmethod.getTokenValue("TenantId");

  visitNumberVisitIdDisebled: boolean = false;
  optionArray: Array<ButtonDropdownModel> = [];
  employeeId: string;
  text: string = "Patient Deposits";
  module: string = "DEPOSIT";
  appid: any;
  appointmentId: any;
  submitted = false;
  bankName: string;
  modalReference: NgbModalRef;
  GenderData: CommonDropdownModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  depositTypeData: any;
  mainreportviewerComponentPath: string;
  doctorId: string = "";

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
  jsonvalue: any;
  visitTypeId: string;
  private collectedSubscriptions = new Subscription();
  private paymentCollectedSyncSubscribed = false;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    DepositDate: new FormControl("", Validators.required),
    DepositType: new FormControl("", Validators.required),
    DepositAmount: new FormControl("", Validators.required),
    Comments: new FormControl(),
  });

  constructor(
    public translationService: ResourceTranslationService,
    private router: Router,
    private route: ActivatedRoute,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    private sharedservice: SharedService,
    public depositService: DepositService,
    public modalService: NgbModal,
    private bankservice: BankService,
    public commonmethod: CommonMethod,
    private datepipe: DatePipe,
    private formValidationService: FormValidationService,
    private paymentService: PaymentService,
    private location: Location
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.appid = params["appId"];
      var crNo = params["crNo"];
      var pid = params["patientId"];
      var visitNumberId = params["visitNumberId"];
      this.visitTypeId = params["visitTypeId"];

      if (visitNumberId) {
        if (this.itemDeposit) {
          this.itemDeposit.visitNumberId = visitNumberId;
          this.itemDeposit.visitTypeId = this.visitTypeId;
        }
        this.appointmentId = this.appid;
      }

      this.depositService.fetch_Enum("DepositType").then((response) => {
        let depositetype = response.filter(
          (x) => x.id != "OnlineDepositGateway"
        );
        this.depositTypeDDL.setDataSource(depositetype);
        this.depositTypeData = depositetype;
        if (this.visitTypeId == "INPATIENT") {
          this.depositTypeDDL.selected = this.depositTypeData.find(
            (x) => x.displayName == "Admission Deposit"
          )?.id;
        }

        if (this.visitTypeId == "OUTPATIENT") {
          this.depositTypeDDL.selected = this.depositTypeData.find(
            (x) => x.displayName == "On Account Deposit"
          )?.id;
        }
        this.itemDeposit.depositType = this.depositTypeDDL.selected;
        this.patchDepositTypeControlFromItem();
        // this.itemDeposit.depositType = this.depositTypeData[0]?.id;
      });
      this.sharedservice
        .getVisitEntryOdata(
          "refId in (" + this.appointmentId + ")",
          "id,visitType,refId,patientId,facilityId,departmentId,clinicId,doctorId,code"
        )
        .then((response) => {
          this.doctorId = response.value[0]?.doctorId;
          this.itemDeposit.facilityId = response.value[0]?.facilityId;
          this.sharedservice
            .getfacilitylist(
              "id eq " + this.itemDeposit.facilityId,
              "basecurrencyId,displayName,id,name"
            )
            .then((response: any) => {
              this.paymentService.setCurrencyIdOnPaymentSection.next(
                response.value[0].basecurrencyid
              );
            });
        });

      this.modelAssign();
      if (pid != undefined) {
        this.itemDeposit.motherCrNo = crNo;
        this.itemDeposit.appointmentId = this.appointmentId;
        this.itemDeposit.patientId = pid;
        this.GetPatientDetail(pid);
        this.onVisitNumberchange(null);
        this.itemDeposit.depositPaymentDetails = [];
        this.itemDeposit.depositDate = new Date();
      }
    });
  }

  /** gc-mat-select binds to `fControl`; sync deposit type so default/edit value shows. */
  private patchDepositTypeControlFromItem(): void {
    if (!this.formGroup || !this.itemDeposit) return;
    const z = "00000000-0000-0000-0000-000000000000";
    const v =
      this.itemDeposit.depositType && this.itemDeposit.depositType !== z
        ? this.itemDeposit.depositType
        : "";
    // Only patch when control is empty to avoid overwriting user changes.
    if (!this.formGroup.controls["DepositType"].value) {
      this.formGroup.patchValue({ DepositType: v }, { emitEvent: false });
    }
  }

  ngAfterViewInit(): void {
    // gc-mat-textbox only emits on blur; subscribe to each tab's Collected FormControl.
    setTimeout(() => this.subscribePaymentCollectedToDeposit(), 0);
  }

  ngOnDestroy(): void {
    this.collectedSubscriptions.unsubscribe();
  }

  private subscribePaymentCollectedToDeposit(attempt = 0): void {
    if (this.paymentCollectedSyncSubscribed) {
      return;
    }
    const pm = this.paymentModeComponent;
    const ctrls = [
      pm?.cashformGroup?.controls?.["receivedAmount"],
      pm?.chequeformGroup?.controls?.["receivedAmount"],
      pm?.cardformGroup?.controls?.["receivedAmount"],
      pm?.eWalletformGroup?.controls?.["receivedAmount"],
    ];
    if (ctrls.some((c) => !c)) {
      if (attempt < 10) {
        setTimeout(() => this.subscribePaymentCollectedToDeposit(attempt + 1), 50);
      }
      return;
    }
    const onCollectedChange = (val: unknown) => {
      const num =
        val === "" || val === null || val === undefined ? 0 : Number(val);
      if (Number.isNaN(num)) {
        return;
      }
      const currentDeposit = Number(this.itemDeposit?.depositAmount ?? 0);
      if (currentDeposit === num) {
        return;
      }
      // Payment tabs often emit 0 on init / tab switch (setValue without emitEvent: false).
      // Do not wipe a deposit the user already entered.
      if (num === 0 && currentDeposit > 0) {
        return;
      }
      this.syncDepositAndCollectedAmount(val);
    };
    ctrls.forEach((ctrl) => {
      this.collectedSubscriptions.add(
        ctrl.valueChanges.subscribe(onCollectedChange),
      );
    });
    this.paymentCollectedSyncSubscribed = true;
  }

  modelAssign() {
    if (this.itemDeposit == undefined) {
      this.itemDeposit = new DepositModel();
      this.itemDeposit.createdAt = new Date();
    }
    // if(this.itemDeposit.depositPayment == undefined || this.itemDeposit.depositPayment == null) {
    //   this.itemDeposit.depositPayment = [];
    // }
  }

  GetPatientDetail(patientId: string) {
    this.patientregistrationService
      .getPatientregistration(patientId)
      .then((mainResponse) => {
        this.itemDeposit.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          mainResponse["patientPhotographDetail"].imagePath
        );
        this.BindMasterData().then(() => {
          this.sharedservice
            .getPatientregistrationcrno(mainResponse["code"])
            .then((response) => {
              var timeDiff = Math.abs(
                Date.now() - new Date(response.patregi.dob).getTime()
              );
              this.itemDeposit.firstName = response.patregi.firstName;
              this.itemDeposit.lastName = response.patregi.lastName;
              if (this.itemDeposit.lastName == null) {
                this.itemDeposit.lastName = "";
              }
              this.itemDeposit.displayName = response.patregi.displayName;
              this.itemDeposit.displayCode = response.patregi.code;
              this.itemDeposit.dob = this.datepipe.transform(
                response.patregi.dob,
                this.commonmethod.datepipeFormat
              );
              if (this.GenderData.length > 0)
                this.itemDeposit.gender = this.GenderData.find(
                  (x) => x.id == response.patregi.gender
                ).displayName;
              this.itemDeposit.motherCrNo =
                this.itemDeposit.firstName + " " + this.itemDeposit.lastName;
              this.itemDeposit.mobileNo =
                response.patientContactDetail.mobileNo;
              this.itemDeposit.middleName = response.patregi.middleName;
              this.itemDeposit.patientId = response["id"];

              this.itemDeposit.doctorName = this.consultingdoctorData.find(
                (x) => x.id === this.doctorId
              )?.displayName;
              if (
                response &&
                response["patientPhotographDetail"] &&
                response["patientPhotographDetail"].imagePath != null &&
                response["patientPhotographDetail"].imagePath != "" &&
                response["patientPhotographDetail"].imagePath != undefined
              )
                this.itemDeposit.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    response["patientPhotographDetail"].imagePath
                  );
              else if (this.itemDeposit.gender == "Female")
                this.itemDeposit.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    "./assets/images/avatars/female-shape.png"
                  );
              else
                this.itemDeposit.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    "./assets/images/avatars/man-shape.png"
                  );

              this.commonmethod
                .generateAddressFromObject(response["patientContactDetail"])
                .then((add) => {
                  this.itemDeposit.address = add;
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

  onCodeChange(code) {
    this.itemDeposit.code = code;
  }

  onTextValueChange(field) {
    this.itemDeposit[field.text] = field.value;

    if (field.text === "depositAmount") {
      this.syncDepositAndCollectedAmount(field.value);
    }
  }

  onDepositAmountLiveChange(event: Event) {
    const inputValue = (event.target as HTMLInputElement)?.value;
    this.syncDepositAndCollectedAmount(inputValue);
  }

  private syncDepositAndCollectedAmount(value: any) {
    const amount = value === "" || value == null ? 0 : Number(value);
    const num = Number.isNaN(amount) ? 0 : amount;
    this.itemDeposit.depositAmount = num;
    this.itemDeposit.depositPayment.toBeCollected = num;
    this.itemPayment.receivedAmount = num;
    this.itemPayment.displayreceivedamount = num.toString();
    // In-place model updates do not run gc-payment-mode ngOnChanges; patch all tabs' Collected controls.
    this.formGroup.controls["DepositAmount"].patchValue(num, { emitEvent: false });
    const pm = this.paymentModeComponent;
    [
      pm?.cashformGroup,
      pm?.chequeformGroup,
      pm?.cardformGroup,
      pm?.eWalletformGroup,
    ].forEach((fg) => {
      const c = fg?.controls?.["receivedAmount"];
      if (c) {
        c.setValue(num, { emitEvent: false });
      }
    });
  }

  onTextAreaValueChange(field) {
    this.itemDeposit[field.text] = field.value;
  }

  onDepositTypeSelectedChange(event) {
    this.itemDeposit.depositType = event;
  }

  onDateChange(datevalue) {
    this.itemDeposit.depositDate = datevalue;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.visitTypeId == "INPATIENT") {
      if (this.itemDeposit.depositType != "AdmissionDeposit") {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Deposit.DepositTypeIPDError")
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
    }

    if (this.visitTypeId == "OUTPATIENT") {
      if (this.itemDeposit.depositType != "OnAccountDeposit") {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Deposit.DepositTypeOPDError")
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
    }

    // Source of truth: reactive form (avoids drift from payment-mode valueChanges / blur order).
    const depositCtrlVal = this.formGroup.controls["DepositAmount"]?.value;
    const parsedDeposit =
      depositCtrlVal === "" || depositCtrlVal == null
        ? 0
        : Number(depositCtrlVal);
    if (!Number.isNaN(parsedDeposit)) {
      this.itemDeposit.depositAmount = parsedDeposit;
      this.itemDeposit.depositPayment.toBeCollected = parsedDeposit;
    }

    if (this.itemDeposit.depositAmount > 0) {
      if (
        !this.itemDeposit.depositPaymentDetails ||
        this.itemDeposit.depositPaymentDetails.length == 0
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Deposit.DepositPaymaentError")
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      } else {
        var totalPaidAmount: number = 0;
        this.itemDeposit.depositPaymentDetails.forEach((element) => {
          totalPaidAmount = totalPaidAmount + element.receivedAmount;
          element.facilityId = this.itemDeposit.facilityId;
        });
        if (totalPaidAmount != Number(this.itemDeposit.depositAmount)) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "Deposit.DepositPaymaentNotMatchError"
            )
          );
          (buttonElement as HTMLElement).removeAttribute("disabled");
          return;
        }
      }
    }
    this.depositService.create(this.itemDeposit).then(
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

        this.printDepositOrder.depositData(response.id).then((htmlresponse) => {
          this.contentdata = htmlresponse;
          this.htmlHeaderData = this.printDepositOrder.headerData();
          this.htmlFooterData = this.printDepositOrder.footerData();
          this.htmltstylestring =
            "<head><link rel='stylesheet' href='" +
            this.hostUrl +
            "'/styles.css'><style>.logo{float:left;width:35%}.address{float:right;width:50%;text-align:right}.title_rep{font-size:25px;font-weight:700}table.bottomBorder{border-collapse:collapse}@page :first{margin-top:-7.5%}@page{margin:8mm 8mm 14mm 8mm}table.bottomBorder td,table.bottomBorder th{border-bottom:1px solid #ccc;padding:7px}.footer{position:fixed;left:0;bottom:0;width:100%;background-color:transparent;color:#333;text-align:center}.responsive-table td{word-break:break-word;vertical-align:text-top}#listtable{page-break-inside:avoid}@media screen and (max-width:525px){table[class=wrapper]{width:100%!important}td[class=logo]{text-align:left;padding:20px 0 20px 0!important}[type=button]:not(:disabled),[type=reset]:not(:disabled),[type=submit]:not(:disabled),button:not(:disabled){cursor:pointer;display:none}}@media print{.app-footer{display:none!important}}.h-200{height:200px}.patient-sign{float:left;width:20%;height:100px;font-size:15px}.patient-authorized{float:right;width:20%;height:100px;font-size:15px}.pirit-el{margin-top:-10% ,!important;padding:0}.table-1{font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#333;max-width:1000px;margin:0 auto;border:0 solid #e0e0e0}.h-80{height:80px}.fl-left{float:left}.facility{float:right;width:60%;text-align:right;line-height:25px;font-size:15px}.clear{clear:both}.font-15{font-size:15px}.pt-0{padding-left:0}.al-right{text-align:right}.al-left{text-align:left}.mt-10-mins{margin-top:-10%!important}.hr-1{color:#666;border:solid 1px #333}.width-52{width:52%}.ft13{font-size:13px}.width-47{width:47%}.pr-0{padding-right:0!important}.pt0{padding-left:0!important}.dis-block{display:block!important}.bold{font-weight:700!important}#generalcontent{display:none!important}   table {font-size: 17px !important; line-height: 19px !important;}   table tr { font-size: 17px !important;}   table p {font-size: 17px !important;}   table span {font-size: 17px !important;} table strong {font-size: 17px !important;}</style></head>";
          this.htmltopdfstring =
            this.htmltstylestring + "<body>" + this.contentdata + "</body>";
          this.htmltopdfstring = this.htmltopdfstring.replace(
            /\x3C!--.*?-->/gs,
            ""
          );
          this.htmltopdfstring = this.htmltopdfstring.replace(
            /<img /g,
            (match: string, offset: number, full: string) => {
              const slice = full.substring(offset, offset + 500);
              if (
                slice.indexOf("object-fit: contain") >= 0 ||
                slice.indexOf("object-fit: fill") >= 0
              ) {
                return match;
              }
              return '<img style="height: 100px;" ';
            }
          );
          this.htmltopdfstring = this.htmltopdfstring.replace(
            "max-width: 950px; ",
            ""
          );
          this.headerarray = this.printDepositOrder.facilityAddress;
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
          this.contentdata = this.contentdata.replace(/\x3C!--.*?-->/gs, "");
          this.htmlHeaderData = this.htmlHeaderData.replace(
            /\x3C!--.*?-->/gs,
            ""
          );
          pdfData.uniqueId = response.id;
          pdfData.bodyHtml = this.contentdata;
          pdfData.footerHtml = this.footerstring;
          pdfData.headerHtml = this.htmlHeaderData;
          pdfData.pageCss = this.pageCss;

          //if(preview) {
          this.isPopupOpen = true;
          //  }
          // this.sharedservice.getReadFileCss("/assets/images/pdfcss/pdfGeneration.scss").then((response: any) => {
          //   this.pageCss = response;
          this.depositService.pdfGenerate(pdfData).then((data) => {
            this.pdfFileName = data;
            this.isPreview = true;
            this.openview = true;
          });

          // });
          if (this.itemDeposit.lastName) {
            this.fileNameOfPdf =
              this.itemDeposit.code +
              "-" +
              this.itemDeposit.firstName +
              "-" +
              this.itemDeposit.lastName;
          } else {
            this.fileNameOfPdf =
              this.itemDeposit.code + "-" + this.itemDeposit.firstName;
          }
          //this.backToList();
        });
        this.clearAll();
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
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

  public onVisitNumberchange(apppid?: any) { }

  CallBackOptionBtnClick(event) {
    // if(event.btnText === 'Save') {
    //   this.save(false, false);
    // }
    // else {
    //   this.save(true, false);
    // }
  }

  onClearSelect() {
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
    this.formGroup.markAsUntouched();
    this.formGroup.reset();
    this.itemDeposit = new DepositModel();
    // this.backToList();
  }

  onBackClick() {
    var cancelText = this.translationService.translate(
      "Common.youSureWanttoAreCancel"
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

  public backToList() {
    this.location.back();
    // this.router.navigate(["/accounts/billing-main"]);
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
      this.onBackClick();
      return;
    }

    // Esc: Cancel/Back
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}

