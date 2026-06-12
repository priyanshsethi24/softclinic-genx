import { Component, HostListener, OnInit, ViewChild, Input } from "@angular/core";
import {
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
  FormValidationService,
  QrCodeViewerModel,
  Filter,
  CsvExportService,
} from "pck-general-components";
import { BillingService } from "../../services/billing-service";
import { ReceiptList } from "../../models/receipt-list";
import { SharedService } from "../../services/shared.service";
import { DatePipe, DecimalPipe } from "@angular/common";
import { InvoicePrintComponent } from "../billing-detail/invoice-print/invoice-print.component";
import { JwtHelperService } from "@auth0/angular-jwt";
import { DepositPrintComponent } from "../deposit/deposit-print/deposit-print.component";
import { generatePdfModel } from "../../models/generatePdf-model";
import jwt_decode from "jwt-decode";
import { DepositService } from "../../services/deposit-service";
import { RefundPrintComponent } from "../refund/refund-print/refund-print.component";

@Component({
  selector: "acc-receipt-list",
  templateUrl: "./receipt-list.component.html",
  styleUrls: ["./receipt-list.component.scss"],
})
export class ReceiptListComponent implements OnInit {
  @Input() isPharmacy: string = "";
  @Input() tableListName: string = "Receipt-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  @ViewChild("printinvoiceorder", { static: true })
  printinvoiceorder: InvoicePrintComponent;
  @ViewChild("printDepositOrder", { static: true })
  printDepositOrder: DepositPrintComponent;
  @ViewChild("printRefund", { static: true })
  printRefundComponent: RefundPrintComponent;

  selectedCodeId: string = "";
  selectedNameId: string = "";

  patientData: any;
  Print: string = "";
  doctorData: CommonDropdownModel[] = [];

  contentdata: any;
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
  facilitylist: any;

  constructor(
    public translationService: ResourceTranslationService,
    public billingService: BillingService,
    private formValidationService: FormValidationService,
    public commonmethod: CommonMethod,
    private sharedService: SharedService,
    private datePipe: DatePipe,
    private _decimalPipe: DecimalPipe,
    public jwtHelperService: JwtHelperService,
    public depositService: DepositService,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        })
    );
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "patientName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "receiptNo") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "inoviceCode") {
      if (selectedColumn) this.selectedinoviceCodeId = selectedColumn.id;
      else this.selectedinoviceCodeId = "";
    }
    if (event.columnName === "visitNo") {
      if (selectedColumn) this.selectedvisitNoId = selectedColumn.id;
      else this.selectedvisitNoId = "";
    }

    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Receiptlist.ReceiptNo",
      name: "receiptNo",
      orderBy: "receiptNo",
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
      label: "Receiptlist.ReceiptFor",
      name: "receiptFor",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.ReceiptDate",
      name: "receiptDate",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.PatientName",
      name: "patientName",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.VisitNo",
      name: "visitNo",
      ////orderBy: "code",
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
      label: "Receiptlist.DepositUtilized",
      name: "depositUtilizedDisplay",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.PaymentMode",
      name: "paymentMode",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.PreparedBy",
      name: "preparedBy",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  private BindPatientMasterData(patientIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getAllPatientListDistinct(patientIds),
        this.sharedService.geConsultingDoctorList(),
        this.sharedService.getfacilitylist("", ""),
      ]).then(function (response: any) {
        current.patientData = response[0];
        current.doctorData = response[1];
        current.facilitylist = response[2].value;
        resolve();
      });
    });
  }

  decodeURI(invoiceId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "bill";
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedService
        .getEncodeDatareportdata(
          this.modulename,
          invoiceId,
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

  public actionColumns: TableActionColumn[] = [
    {
      icon: "print",
      title: "Common.Print",
      click: (row: any) => {
        if (row.receiptFor === "Against Bill") {
          var tokenValue = this.jwtHelperService.decodeToken(
            localStorage.getItem("access_token")
          );
          if (tokenValue) {
            var permission = tokenValue.Permission;
            permission = JSON.parse(permission);
            var getfilterPermistion = permission.find(
              (x) => x.Name == "Billing Reports"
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
                  // this.htmlHeaderData = this.printinvoiceorder.headerData();
                  // this.htmltopdfstring = this.htmlHeaderData + this.contentdata;
                  // this.htmltopdfstring = this.htmltopdfstring.replace(/\x3C!--.*?-->/sg, "");
                  // this.htmltopdfstring = this.htmltopdfstring.replace('<img ', '<img style="height: 100px;"');
                  // this.htmltopdfstring = this.htmltopdfstring.replace('max-width: 950px; ', '');

                  // this.fileNameOfPdf = row.inoviceCode + "_" + row.patientName;
                  // this.ToUserMail = row.emailId;
                });
            } else {
              this.formValidationService.showFailerToast(
                this.translationService.translate("Common.RoleRightsMsg")
              );
            }
          }
        } else if (row.receiptFor === "Deposit Receipt") {
          this.DepositPrint(row);
        } else if (row.receiptFor === "Refund Receipt") {
          this.RefundPrint(row);
        }
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        if (row.visitType == "PHARMACY") {
          return false;
        } else {
          return true;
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

    this.printDepositOrder
      .depositData(response.invoiceId)
      .then((htmlresponse) => {
        this.depositContentData = htmlresponse;
        this.htmlHeaderData = this.printDepositOrder.headerData();
        this.htmlFooterData = this.printDepositOrder.footerData();
        this.footerImage = this.printDepositOrder.footerImage;
        this.htmltstylestring =
          "<head><link rel='stylesheet' href='" +
          this.hostUrl +
          "'/styles.css'><style>.logo{float:left;width:35%}.address{float:right;width:50%;text-align:right}.title_rep{font-size:25px;font-weight:700}table.bottomBorder{border-collapse:collapse}@page :first{margin-top:-7.5%}@page{margin:0}table.bottomBorder td,table.bottomBorder th{border-bottom:1px solid #ccc;padding:7px}.footer{position:fixed;left:0;bottom:0;width:100%;background-color:transparent;color:#333;text-align:center}.responsive-table td{word-break:break-word;vertical-align:text-top}#listtable{page-break-inside:avoid}@media screen and (max-width:525px){table[class=wrapper]{width:100%!important}td[class=logo]{text-align:left;padding:20px 0 20px 0!important}[type=button]:not(:disabled),[type=reset]:not(:disabled),[type=submit]:not(:disabled),button:not(:disabled){cursor:pointer;display:none}}@media print{.app-footer{display:none!important}}.h-200{height:200px}.patient-sign{float:left;width:20%;height:100px;font-size:15px}.patient-authorized{float:right;width:20%;height:100px;font-size:15px}.pirit-el{margin-top:-10% ,!important;padding:0}.table-1{font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#333;max-width:1000px;margin:0 auto;border:0 solid #e0e0e0}.h-80{height:80px}.fl-left{float:left}.facility{float:right;width:60%;text-align:right;line-height:25px;font-size:15px}.clear{clear:both}.font-15{font-size:15px}.pt-0{padding-left:0}.al-right{text-align:right}.al-left{text-align:left}.mt-10-mins{margin-top:-10%!important}.hr-1{color:#666;border:solid 1px #333}.width-52{width:52%}.ft13{font-size:13px}.width-47{width:47%}.pr-0{padding-right:0!important}.pt0{padding-left:0!important}.dis-block{display:block!important}.bold{font-weight:700!important}#generalcontent{display:none!important}   table {font-size: 17px !important; line-height: 19px !important;}   table tr { font-size: 17px !important;}   table p {font-size: 17px !important;}   table span {font-size: 17px !important;} table strong {font-size: 17px !important;}</style></head>";
        this.htmltopdfstring =
          this.htmltstylestring +
          "<body>" +
          this.depositContentData +
          "</body>";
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
        this.depositContentData = this.depositContentData.replace(
          /\x3C!--.*?-->/gs,
          ""
        );
        this.htmlHeaderData = this.htmlHeaderData.replace(
          /\x3C!--.*?-->/gs,
          ""
        );
        pdfData.uniqueId = response.id;
        pdfData.bodyHtml = this.depositContentData;
        pdfData.footerHtml = this.footerstring;
        pdfData.headerHtml = this.htmlHeaderData;
        pdfData.pageCss = this.pageCss;

        this.isPopupOpen = true;
        this.depositService.pdfGenerate(pdfData).then((data) => {
          this.pdfFileName = data;
          this.isPreview = true;
          this.openview = true;
        });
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

    this.printRefundComponent
      .refundData(response.invoiceId)
      .then((htmlresponse) => {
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
        this.refundContentData = this.refundContentData.replace(
          /\x3C!--.*?-->/gs,
          ""
        );
        this.htmlHeaderData = this.htmlHeaderData.replace(
          /\x3C!--.*?-->/gs,
          ""
        );
        pdfData.uniqueId = response.id;
        pdfData.bodyHtml = this.refundContentData;
        pdfData.footerHtml = this.footerstring;
        pdfData.headerHtml = this.htmlHeaderData;
        pdfData.pageCss = this.pageCss;

        this.isPopupOpen = true;
      });
  }

  ExportCSV(event: any) {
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

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : ""
        ? (this.selectedinoviceCodeId = "")
        : this.selectedinoviceCodeId;
      this.billingService
        .getinvoicengreceiptreportdata(
          filter,
          selectedId,
          this.selectedNameId,
          this.selectedinoviceCodeId,
          this.selectedvisitNoId
        )
        .then((response: any) => {
          if (this.isPharmacy && this.isPharmacy !== "") {
            response.body = response.body.filter(
              (x) => x.visitType === this.isPharmacy
            );
          }
          var pateintIds = response.body.map((x) => x.patientId);
          this.BindPatientMasterData(pateintIds).then(() => {
            response.body.forEach((element: ReceiptList) => {
              var substring = element.paymentMode
                ?.substring(1, element.paymentMode.length)
                .toLocaleLowerCase();
              if (element.paymentMode?.toLocaleLowerCase() == "ewallet") {
                element.paymentMode =
                  element.paymentMode.substring(0, 1) + "-" + substring;
              } else if (element.paymentMode) {
                element.paymentMode =
                  element.paymentMode?.substring(0, 1) + substring;
              }
              element.receiptDate = this.datePipe.transform(
                element.receiptDate,
                this.commonmethod.datepipeFormat
              );

              if (element.showNegativeAmount) {
                element.amountDisplay = this._decimalPipe.transform(
                  -element.amount,
                  "1.2-2"
                );
                element.depositUtilizedDisplay = this._decimalPipe.transform(
                  -element.depositUtilized,
                  "1.2-2"
                );
              } else {
                element.amountDisplay = this._decimalPipe.transform(
                  Number(element.amount),
                  "1.2-2"
                );
                element.depositUtilizedDisplay = this._decimalPipe.transform(
                  Number(element.depositUtilized),
                  "1.2-2"
                );
              }

              if (
                element.preparedBy != "00000000-0000-0000-0000-000000000000"
              ) {
                const doctor = this.doctorData.find(
                  (x) => x.id == element.preparedBy
                );
                if (doctor) {
                  if (doctor.displayName)
                    element.preparedBy = doctor.displayName;
                  else element.preparedBy = doctor.name;
                } else {
                  element.preparedBy = "";
                }
              } else {
                element.preparedBy = "";
              }
              const patientName = this.patientData.find(
                (x) => x.id === element.patientId
              );
              if (patientName) {
                element.patientName = patientName.displayName;
              }

              if (element.receiptFor === "Refund Receipt") {
                element.amountDisplay = String(0 - element.amount);
              }

              const facility = this.facilitylist.find(
                (x) => x.id === element.facilityId
              );
              if (facility) {
                element.facilityId = facility.displayName;
              } else {
                element.facilityId = "";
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
}
