import {
  Component,
  HostListener,
  OnInit,
  ViewChild,
  Input,
  OnChanges,
  SimpleChanges,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  FormValidationService,
  QrCodeViewerModel,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { BillingService } from "../../services/billing-service";
import { ReceiptFilterModel, ReceiptList } from "../../models/receipt-list";
import { DatePipe, DecimalPipe } from "@angular/common";
import { SharedService } from "../../services/shared.service";
import { FormControl, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { JwtHelperService } from "@auth0/angular-jwt";
import { InvoicePrintComponent } from "../billing-detail/invoice-print/invoice-print.component";
import { DepositPrintComponent } from "../deposit/deposit-print/deposit-print.component";
import { RefundPrintComponent } from "../refund/refund-print/refund-print.component";
import jwt_decode from "jwt-decode";
import { DepositService } from "../../services/deposit-service";
import { generatePdfModel } from "../../models/generatePdf-model";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "acc-new-receipt-list",
  templateUrl: "./new-receipt-list.component.html",
  styleUrls: ["./new-receipt-list.component.scss"],
})
export class NewReceiptListComponent implements OnInit, OnChanges {
  @Input() isPharmacy: string = "";
  @Input() tableListName: string = "New-Receipt-list";
  selectedCodeId: string = "";
  selectedMobileNo: string = "";
  identification: string = "";
  identificationData = [];
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("printinvoiceorder", { static: true })
  printinvoiceorder: InvoicePrintComponent;
  @ViewChild("printDepositOrder", { static: true })
  printDepositOrder: DepositPrintComponent;
  @ViewChild("printRefund", { static: true })
  printRefundComponent: RefundPrintComponent;
  walkinpatientData: any[] = [];

  constructor(
    public commonmethod: CommonMethod,
    public billingService: BillingService,
    private datePipe: DatePipe,
    private sharedservice: SharedService,
    private _decimalPipe: DecimalPipe,
    private router: Router,
    public jwtHelperService: JwtHelperService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public depositService: DepositService,
    private csvexportservice: CsvExportService,
  ) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === 'E' || event.key === 'e')) {
      event.preventDefault();
      this.ExportCSV(event);
    } else if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'S') {
      event.preventDefault();
      this.search(this.item);
    } else if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'C') {
      event.preventDefault();
      this.close();
    }
  }
  patientList: any;
  userList: any;
  item: ReceiptFilterModel = new ReceiptFilterModel();
  fromdate: string = "";
  todate: string = "";
  visitType: string;
  paymentType: string;
  VisitTypeData: any = [];
  paymentTypeData: any = [];

  contentdata: any;
  pdfSrc: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  htmlHeaderData: any;
  htmlFooterdata: any;
  defaultfooter: boolean = true;
  pateintIds: string = "";
  selectedreceiptNo: string = "";
  selectedinoviceCodeId: string = "";
  selectedvisitNoId: string = "";
  barcodeVal: string = "noVal";
  htmltopdfstring: any;
  mainreportviewerComponentPath: string;
  jsonvalue: any;
  modulename: string;
  qrcodeviewer: QrCodeViewerModel;
  usertenantid = this.commonmethod.getTokenValue("TenantId");

  depositContentData: any;
  refundContentData: any;
  htmlFooterData: any;
  htmltstylestring: string;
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
  doctorList: any;
  consultant: string = "";
  referralsData: any;
  timezoneData: any;
  configuarationData: any;
  facilityId: any;
  userId: any;
  ewalletTypeData: any;

  formGroup = new FormGroup({
    fromdate: new FormControl(null),
    todate: new FormControl(null),
    VisitType: new FormControl(),
    PaymentType: new FormControl(null),
    Department: new FormControl(null),
    Clinic: new FormControl(null),
    Service: new FormControl(),
    SelectionType: new FormControl(),
    Primary: new FormControl(null),
    AppointmentStatus: new FormControl(null),
    consultant: new FormControl(null),
  });

  ngOnChanges(changes: SimpleChanges) {
    if (changes.isPharmacy && this.VisitTypeData.length > 0) {
      this.filterVisitType();
    }
  }

  filterVisitType() {
    if (this.isPharmacy && this.isPharmacy !== "" && this.isPharmacy !== "1") {
      this.VisitTypeData = this.VisitTypeData.filter(
        (x) => x.id === this.isPharmacy,
      );
      if (this.VisitTypeData.length > 0) {
        this.item.visitType = this.VisitTypeData[0].id;
        this.visitType = this.VisitTypeData[0].id;
        this.formGroup.controls["VisitType"].setValue(this.item.visitType, {
          emitEvent: false,
        });
      }
    }
  }

  async ngOnInit() {
    this.fromdate = new Date().toDateString();
    this.todate = new Date().toDateString();

    this.item.fromDate = new Date();
    this.item.toDate = new Date();
    this.sharedservice
      .fetch_Enum_From_PatientService("ApplicableVisitType")
      .then((response: any) => {
        this.VisitTypeData = response;
        this.filterVisitType();
      });
    this.sharedservice
      .fetch_Enum_From_accountService("PaymentType")
      .then((response: any) => {
        this.paymentTypeData = response;
      });
    this.sharedservice
      .fetch_Enum_From_accountService("EWalletType")
      .then((response: any) => {
        this.ewalletTypeData = response;
      });
    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.doctorList = response;
      var alldata = { id: "", name: "All", displayName: "All" };
      this.doctorList.unshift(alldata);
      // Set default consultant value to "All"
      this.item.consultentdoctorname = "";
      this.consultant = "";
      this.formGroup.controls["consultant"].setValue("", { emitEvent: false });
    });
    this.sharedservice
      .getReferralss("", "name,displayName,id,referredBy")
      .then((res) => {
        this.referralsData = res.value;
      });

    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedservice.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
      }
    }

    this.timezone();
    this.prepareDataSource();
  }

  timezone() {
    this.sharedservice
      .getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
        "timezoneId",
      )
      .then((res) => {
        this.configuarationData = res;

        const timeZone = res.find((x) => x.TimezoneId);
        this.sharedservice
          .getTimeZoneData(timeZone.TimezoneId)
          .then((timezone) => {
            this.timezoneData = timezone;
          });
      });
  }
  convertToTimeZone(
    utcDateTime: Date,
    offsetHours: number,
    offsetMinutes: number,
  ): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }

  private prepareDataSource() {
    SwalLoaderUtility.showLoader();
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
            SwalLoaderUtility.hideLoader();
          });
        }),
    );

    this.tableComponent.bindFooterRow(
      () =>
        new Promise((resolve) => {
          const footerRow = this.calculateFooterRow(
            this.tableComponent.dataSource.data,
          );
          resolve(footerRow);
        }),
    );
    this.tableComponent.refresh();
  }

  private calculateFooterRow(totldata: any[]) {
    let totalAmount = 0;
    let totalDeposit = 0;
    let totalDiscount = 0;

    totldata.forEach((data) => {
      totalAmount += parseFloat(data.amountFooter || 0);
      totalDeposit += parseFloat(data.depositUtilizedFooter || 0);
      totalDiscount += parseFloat(data.discountFooter || 0);
    });

    return {
      amountDisplay: this._decimalPipe.transform(totalAmount, "1.2-2"),
      depositUtilizedDisplay: this._decimalPipe.transform(
        totalDeposit,
        "1.2-2",
      ),
      discountDisplay: this._decimalPipe.transform(totalDiscount, "1.2-2"),
    };
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedCodeId ? this.selectedCodeId : "";
      const patientId = this.selectedMobileNo
        ? this.selectedMobileNo
        : this.identification
          ? this.identification
          : "";
      filter.orderBy = "receiptDate,receiptFor";
      filter.direction = "desc";
      console.log("consultant", this.item.consultentdoctorname);

      this.billingService
        .getReceiptListData(
          filter,
          selectedId,
          this.fromdate,
          this.todate,
          this.visitType,
          this.paymentType,
          this.item.consultentdoctorname,
          this.facilityId,
        )
        .then((response: any) => {
          if (this.isPharmacy && this.isPharmacy !== "") {
            response.body = response.body.filter(
              (x) => x.visitTypeId === this.isPharmacy,
            );
          }

          var pateintIds;
          if (patientId != "") {
            pateintIds = patientId;
          } else {
            pateintIds = response.body.map((x) => x.patientId);
          }

          var userIds = response.body.map((x) => x.createdBy);
          this.BindMasterData(pateintIds, userIds).then(() => {
            if (patientId != "") {
              response.body = response.body.filter(
                (x) => x.patientId == patientId,
              );
            }
            response.body.forEach((element: any) => {
              const patientName = this.patientList.find(
                (x) => x.id === element.patientId,
              );
              if (patientName) {
                element.patientName = patientName.displayName;
                element.patientCrNo = patientName.code;
                element.mobileNo =
                  patientName["patientContactDetail"]?.mobileNo;
                if (
                  patientName.patientPersonalIdentificationDetails.length > 0
                ) {
                  const identificationNameFound = this.identificationData.find(
                    (x) =>
                      x.id ===
                      patientName.patientPersonalIdentificationDetails[0]
                        .identificationTypeId,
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
              } else {
                var walkinpatientData = this.walkinpatientData.find(
                  (x) => x.id == element.patientId,
                );
                if (walkinpatientData) {
                  walkinpatientData.displayName =
                    walkinpatientData.firstName +
                    " " +
                    (walkinpatientData.middleName
                      ? walkinpatientData.middleName + " "
                      : "") +
                    (walkinpatientData.lastName
                      ? walkinpatientData.lastName
                      : "");
                  element.patientName = walkinpatientData.displayName;
                  element.patientCrNo = walkinpatientData.code;
                  element.mobileNo = walkinpatientData.mobileNo;
                }
              }
              const userData = this.userList.find(
                (x) => x.id === element["createdBy"],
              );
              if (userData) {
                element.userName = userData.name;
              }
              const doctorName = this.doctorList.find(
                (x) => x.id === element.doctorId,
              );
              const referral = this.referralsData.find(
                (x) => x.id == element.doctorId,
              );
              // element.consultantdr = doctor.displayName;
              if (doctorName) {
                element.consultant = doctorName.displayName;
              } else if (referral) {
                element.consultant = referral.displayName;
              } else {
                element.consultant = "";
              }

              element.amountFooter = element.showNegativeAmount
                ? -element.amount
                : element.amount;
              element.depositUtilizedFooter = element.showNegativeAmount
                ? -element.depositUtilized
                : element.depositUtilized;
              element.discountFooter = element.discountAmount || 0;

              if (element.showNegativeAmount) {
                element.amountDisplay = this._decimalPipe.transform(
                  -element.amount,
                  "1.2-2",
                );
                element.depositUtilizedDisplay = this._decimalPipe.transform(
                  -element.depositUtilized,
                  "1.2-2",
                );
              } else {
                element.amountDisplay = this._decimalPipe.transform(
                  Number(element.amount),
                  "1.2-2",
                );
                element.depositUtilizedDisplay = this._decimalPipe.transform(
                  Number(element.depositUtilized),
                  "1.2-2",
                );
              }

              element.discountDisplay = this._decimalPipe.transform(
                Number(element.discountAmount || 0),
                "1.2-2",
              );

              const offset = this.timezoneData.value.split(":");
              const utcDateTime = new Date(element.receiptDate);
              const offsetHours = parseInt(offset[0]);
              const offsetMinutes = parseInt(offset[1]);
              const selectedTimeZoneDateTime = this.convertToTimeZone(
                utcDateTime,
                offsetHours,
                offsetMinutes,
              );

              element.receiptDate = this.datePipe.transform(
                selectedTimeZoneDateTime,
                this.commonmethod.datepipeFormat,
              );
              element.receiptTime = this.datePipe.transform(
                selectedTimeZoneDateTime,
                "shortTime",
              );
              element.eWalletType = this.ewalletTypeData.find(
                (x) => x.id == element.eWalletType,
              )?.displayName;
              if (element.paymentType == "EWALLET") {
                element.paymentType =
                  element.paymentType + "(" + element.eWalletType + ")";
              }
            });
            resolve(response);
          });
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }

  private BindMasterData(
    pateintIds: string[],
    userIds: string[],
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getPatientListDist(pateintIds),
        this.sharedservice.getUserDetailsBasedOnIds(userIds),
        this.sharedservice.getIdentificationType("", ""),
        this.sharedservice.getbyPatientIds(pateintIds),
      ]).then(function (response: any) {
        current.patientList = response[0];
        current.userList = response[1];
        current.identificationData = response[2].value;
        current.walkinpatientData = response[3];
        resolve();
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;

    if (event.columnName === "receiptNo") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "mobileNo") {
      if (selectedColumn) this.selectedMobileNo = selectedColumn.id;
      else this.selectedMobileNo = "";
    }
    if (event.columnName === "patientIdentification") {
      if (selectedColumn) this.identification = selectedColumn.id;
      else this.identification = "";
      console.log(selectedColumn);
    }

    this.tableComponent.refresh();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromdate") this.item.fromDate = datevalue;
    else if (fieldName === "todate") {
      this.item.toDate = datevalue;
    }
  }

  visitTypeChangeHandler(event: any) {
    this.item.visitType = event;
  }
  paymentTypeChangeHandler(event: any) {
    this.item.paymentType = event;
  }
  consultantChangeHandler(event: any) {
    this.item.consultentdoctorname = event || "";
  }

  search(event) {
    SwalLoaderUtility.showLoader();
    this.fromdate = new Date(event.fromDate).toDateString();
    this.todate = new Date(event.toDate).toDateString();
    this.visitType = event.visitType;
    this.paymentType = event.paymentType;
    this.consultant = event.consultentdoctorname || "";
    this.tableComponent.refresh();
  }

  clearAll() {
    this.item = new ReceiptFilterModel();
    this.fromdate = new Date().toDateString();
    this.todate = new Date().toDateString();
    this.item.fromDate = new Date();
    this.item.toDate = new Date();
    this.tableComponent.refresh();
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "print",
      title: "Common.Print",
      click: (row: any) => {
        if (
          row.receiptFor === "Receipt" ||
          row.receiptFor === "Receipt Refund"
        ) {
          var tokenValue = this.jwtHelperService.decodeToken(
            localStorage.getItem("access_token"),
          );
          if (tokenValue) {
            var permission = tokenValue.Permission;
            permission = JSON.parse(permission);
            var getfilterPermistion = permission.find(
              (x) =>
                x.Name == "Billing Reports" ||
                x.Name == "CD" ||
                x.Name == "HY" ||
                x.Name == "Admission" ||
                x.Name == "Laboratory POS" ||
                x.Name == "IA" ||
                x.Name == "Inventory Setup" ||
                x.Name == "IC",
            );
            var count = parseInt(getfilterPermistion.permission);
            if (this.commonmethod.getRights(count, 16)) {
              this.mainreportviewerComponentPath = "/reportviewer/mainreport/";
              this.decodeURI(row.invoiceId).then((qrresponse) => {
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
                console.log(url);
              });
              this.contentdata = undefined;
              this.defaultfooter = false;
              this.printinvoiceorder.jsonvalue = this.jsonvalue;
              this.printinvoiceorder
                .invoiceData(row.invoiceId, "A4", "PREVIEW", "RECEIPT")
                .then((htmlresponse) => {
                  this.contentdata = htmlresponse.uiBodyHtml;
                  this.pdfSrc =
                    "data:text/html;base64," + htmlresponse.base64String;
                  this.fileNameOfPdf = row.inoviceCode + "_" + row.patientName;
                  // this.htmlHeaderData = this.printinvoiceorder.headerData();
                  // this.htmltopdfstring = this.htmlHeaderData + this.contentdata;
                  // this.htmltopdfstring = this.htmltopdfstring.replace(/\x3C!--.*?-->/sg, "");
                  // this.htmltopdfstring = this.htmltopdfstring.replace('<img ', '<img style="height: 100px;"');
                  // this.htmltopdfstring = this.htmltopdfstring.replace('max-width: 950px; ', '');
                  // this.ToUserMail = row.emailId;
                });
            } else {
              this.formValidationService.showFailerToast(
                this.translationService.translate("Common.RoleRightsMsg"),
              );
            }
          }
        } else if (row.receiptFor === "Deposit Receipt") {
          this.DepositPrint(row);
        } else if (row.receiptFor === "Refund Receipt") {
          this.RefundPrint(row);
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.receiptFor === "Receipt" ||
          row.receiptFor === "Deposit Receipt" ||
          row.receiptFor === "Refund Receipt" ||
          row.receiptFor === "Receipt Refund"
        ) {
          return true;
        } else {
          return false;
        }
      },
    },
  ];

  DepositPrint(response) {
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
      this.depositContentData = htmlresponse;
      this.htmlHeaderData = this.printDepositOrder.headerData();
      this.htmlFooterData = this.printDepositOrder.footerData();
      this.footerImage = this.printDepositOrder.footerImage;
      this.htmltstylestring =
        "<head><link rel='stylesheet' href='" +
        this.hostUrl +
        "'/styles.css'><style>.logo{float:left;width:35%}.address{float:right;width:50%;text-align:right}.title_rep{font-size:25px;font-weight:700}table.bottomBorder{border-collapse:collapse}@page :first{margin-top:-7.5%}@page{margin:0}table.bottomBorder td,table.bottomBorder th{border-bottom:1px solid #ccc;padding:7px}.footer{position:fixed;left:0;bottom:0;width:100%;background-color:transparent;color:#333;text-align:center}.responsive-table td{word-break:break-word;vertical-align:text-top}#listtable{page-break-inside:avoid}@media screen and (max-width:525px){table[class=wrapper]{width:100%!important}td[class=logo]{text-align:left;padding:20px 0 20px 0!important}[type=button]:not(:disabled),[type=reset]:not(:disabled),[type=submit]:not(:disabled),button:not(:disabled){cursor:pointer;display:none}}@media print{.app-footer{display:none!important}}.h-200{height:200px}.patient-sign{float:left;width:20%;height:100px;font-size:15px}.patient-authorized{float:right;width:20%;height:100px;font-size:15px}.pirit-el{margin-top:-10% ,!important;padding:0}.table-1{font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#333;max-width:1000px;margin:0 auto;border:0 solid #e0e0e0}.h-80{height:80px}.fl-left{float:left}.facility{float:right;width:60%;text-align:right;line-height:25px;font-size:15px}.clear{clear:both}.font-15{font-size:15px}.pt-0{padding-left:0}.al-right{text-align:right}.al-left{text-align:left}.mt-10-mins{margin-top:-10%!important}.hr-1{color:#666;border:solid 1px #333}.width-52{width:52%}.ft13{font-size:13px}.width-47{width:47%}.pr-0{padding-right:0!important}.pt0{padding-left:0!important}.dis-block{display:block!important}.bold{font-weight:700!important}#generalcontent{display:none!important}   table {font-size: 17px !important; line-height: 19px !important;}   table tr { font-size: 17px !important;}   table p {font-size: 17px !important;}   table span {font-size: 17px !important;} table strong {font-size: 17px !important;}</style></head>";
      this.htmltopdfstring =
        this.htmltstylestring + "<body>" + this.depositContentData + "</body>";
      this.htmltopdfstring = this.htmltopdfstring.replace(
        /\x3C!--.*?-->/gs,
        "",
      );
      this.htmltopdfstring = this.htmltopdfstring.replace(
        "<img ",
        '<img style="height: 100px;"',
      );
      this.htmltopdfstring = this.htmltopdfstring.replace(
        "max-width: 950px; ",
        "",
      );
      this.headerarray = this.printDepositOrder.facilityAddress;
      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      this.printBy = decoded.idp;
      this.currentdate = this.datePipe.transform(
        new Date(),
        this.commonmethod.dateTimepipeFormat,
      );
      this.footerstring = this.printBy + "," + this.currentdate;
      this.isPreview = true;
      this.openview = true;
      var pdfData = new generatePdfModel();
      this.depositContentData = this.depositContentData.replace(
        /\x3C!--.*?-->/gs,
        "",
      );
      this.htmlHeaderData = this.htmlHeaderData.replace(/\x3C!--.*?-->/gs, "");
      pdfData.uniqueId = response.id;
      pdfData.bodyHtml = this.depositContentData;
      pdfData.footerHtml = this.footerstring;
      pdfData.headerHtml = this.htmlHeaderData;
      pdfData.pageCss = this.pageCss;

      this.isPopupOpen = true;
      this.isPreview = true;
      this.openview = true;
      // this.depositService.pdfGenerate(pdfData).then((data) => {
      //   this.pdfFileName = data;
      //   this.isPreview = true;
      //   this.openview = true;
      // });
    });
  }

  RefundPrint(response) {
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

    this.printRefundComponent.refundData(response.id).then((htmlresponse) => {
      this.refundContentData = htmlresponse;
      this.htmlHeaderData = this.printRefundComponent.headerData();
      this.htmlFooterData = this.printRefundComponent.footerData();
      this.footerImage = this.printRefundComponent.footerImage;

      this.htmltstylestring =
        "<head><link rel='stylesheet' href='" +
        this.hostUrl +
        "'/styles.css'><style>.logo{float:left;width:35%}.address{float:right;width:50%;text-align:right}.title_rep{font-size:25px;font-weight:700}table.bottomBorder{border-collapse:collapse}@page :first{margin-top:-7.5%}@page{margin:0}table.bottomBorder td,table.bottomBorder th{border-bottom:1px solid #ccc;padding:7px}.footer{position:fixed;left:0;bottom:0;width:100%;background-color:transparent;color:#333;text-align:center}.responsive-table td{word-break:break-word;vertical-align:text-top}#listtable{page-break-inside:avoid}@media screen and (max-width:525px){table[class=wrapper]{width:100%!important}td[class=logo]{text-align:left;padding:20px 0 20px 0!important}[type=button]:not(:disabled),[type=reset]:not(:disabled),[type=submit]:not(:disabled),button:not(:disabled){cursor:pointer;display:none}}@media print{.app-footer{display:none!important}}.h-200{height:200px}.patient-sign{float:left;width:20%;height:100px;font-size:15px}.patient-authorized{float:right;width:20%;height:100px;font-size:15px}.pirit-el{margin-top:-10% ,!important;padding:0}.table-1{font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#333;max-width:1000px;margin:0 auto;border:0 solid #e0e0e0}.h-80{height:80px}.fl-left{float:left}.facility{float:right;width:60%;text-align:right;line-height:25px;font-size:15px}.clear{clear:both}.font-15{font-size:15px}.pt-0{padding-left:0}.al-right{text-align:right}.al-left{text-align:left}.mt-10-mins{margin-top:-10%!important}.hr-1{color:#666;border:solid 1px #333}.width-52{width:52%}.ft13{font-size:13px}.width-47{width:47%}.pr-0{padding-right:0!important}.pt0{padding-left:0!important}.dis-block{display:block!important}.bold{font-weight:700!important}#generalcontent{display:none!important}   table {font-size: 17px !important; line-height: 19px !important;}   table tr { font-size: 17px !important;}   table p {font-size: 17px !important;}   table span {font-size: 17px !important;} table strong {font-size: 17px !important;}</style></head>";
      this.htmltopdfstring =
        this.htmltstylestring + "<body>" + this.refundContentData + "</body>";
      this.htmltopdfstring = this.htmltopdfstring.replace(
        /\x3C!--.*?-->/gs,
        "",
      );
      this.htmltopdfstring = this.htmltopdfstring.replace(
        "<img ",
        '<img style="height: 100px;"',
      );
      this.htmltopdfstring = this.htmltopdfstring.replace(
        "max-width: 950px; ",
        "",
      );
      this.headerarray = this.printRefundComponent.facilityAddress;
      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      this.printBy = decoded.idp;
      this.currentdate = this.datePipe.transform(
        new Date(),
        this.commonmethod.dateTimepipeFormat,
      );
      this.footerstring = this.printBy + "," + this.currentdate;
      this.isPreview = true;
      this.openview = true;
      var pdfData = new generatePdfModel();
      this.refundContentData = this.refundContentData.replace(
        /\x3C!--.*?-->/gs,
        "",
      );
      this.htmlHeaderData = this.htmlHeaderData.replace(/\x3C!--.*?-->/gs, "");
      pdfData.uniqueId = response.id;
      pdfData.bodyHtml = this.refundContentData;
      pdfData.footerHtml = this.footerstring;
      pdfData.headerHtml = this.htmlHeaderData;
      pdfData.pageCss = this.pageCss;

      this.isPopupOpen = true;
    });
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

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Receiptlist.ReceiptDate",
      name: "receiptDate",
      orderBy: "receiptDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.BillNo",
      name: "inoviceCode",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.ReceiptNo",
      name: "receiptNo",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.VisitType",
      name: "visitTypeId",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.Mo",
      name: "mobileNo",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.PatientCrNo",
      name: "patientCrNo",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.PatientName",
      name: "patientName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.Consultant",
      name: "consultant",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.TransactionType",
      name: "receiptFor",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.PaymentMode",
      name: "paymentType",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.Amount",
      name: "amountDisplay",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.DepositUsed",
      name: "depositUtilizedDisplay",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.Discount",
      name: "discountDisplay",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.UserName",
      name: "userName",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.PatientIdentification",
      name: "patientIdentification",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
      );
    });
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }
}
