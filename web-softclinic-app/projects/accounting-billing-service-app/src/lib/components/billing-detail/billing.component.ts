import { BillingReprintReportModel } from "./../../models/billing-reprint-report-model";

import { map } from "rxjs/operators";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { BillingModel } from "./../../models/billing-model";
import {
  Component,
  HostListener,
  OnInit,
  ViewChild,
  Input,
  AfterViewInit,
  ChangeDetectorRef,
} from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  Filter,
  CsvExportService,
  TableColumn,
  CommonMethod,
  ResourceTranslationService,
  PrintpreviewComponent,
  FormValidationService,
  QrCodeViewerModel,
  MatSelectComponent,
} from "pck-general-components";
import { BillingService } from "../../services/billing-service";
import { SharedService } from "../../services/shared.service";
import { DatePipe, DecimalPipe } from "@angular/common";
import { Router, ActivatedRoute } from "@angular/router";
import { InvoiceMaster } from "../../models/invoice-master";
import { MatTableDataSource } from "@angular/material/table";
import { InvoicePrintComponent } from "./invoice-print/invoice-print.component";
import { JwtHelperService } from "@auth0/angular-jwt";
import { PatientInfo } from "patient-service-app";
import { CmnBillingFieldComponent } from "../cmn-billing-field/cmn-billing-field.component";
import momentImported from "moment";
import { DomSanitizer } from "@angular/platform-browser";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { ReportPreviewService } from "../../services/report-preview.service";

const moment = momentImported;
@Component({
  selector: "acc-billing",
  templateUrl: "./billing.component.html",
  styleUrls: ["./billing.component.css"],
})
export class BillingComponent implements OnInit, AfterViewInit {
  @Input() isVisitype: string = "";
  @Input() isStatus: string = "";
  @Input() isPharmacy: string = "";
  @Input() isConsultant: string = "";
  @Input() tableListName: string = "Bill-list";
  @Input() showExportAction: boolean = false;

  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  @ViewChild("printinvoiceorder", { static: true })
  printinvoiceorder: InvoicePrintComponent;

  private printviewdatacontent: PrintpreviewComponent;
  userListData: any;
  @ViewChild("printviewdatacontent") set printpreviewContent(
    content: PrintpreviewComponent,
  ) {
    if (content && !this.printviewdatacontent) {
      this.printviewdatacontent = content;
    }
  }
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("cmnbill", { static: true }) cmnbill: CmnBillingFieldComponent;
  @ViewChild("preview", { static: false }) printpreviewComponent: any;
  selectedCodeId: string = "";
  patientData: any;
  preparedByData: any;
  apppointmentData: CommonDropdownModel[] = [];
  datasource = new MatTableDataSource<BillingReprintReportModel>([]);
  item: BillingModel;
  firstNameId: string = "";
  doctorId: string = "";
  mobileNo: string = "";
  identification: string = "";
  Print: string = "";
  contentdata: any;
  pdfSrc: any;
  timezoneData: any;
  configuarationData: any;
  userId: any;
  facilityId: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  doctorData: any;
  htmlHeaderData: any;
  htmlFooterdata: any;
  defaultfooter: boolean = true;
  jsonvalue: any;
  htmlReportFooteData: any;
  mainreportviewerComponentPath: string;
  modulename: string;
  qrcodeviewer: QrCodeViewerModel;
  usertenantid = this.common.getTokenValue("TenantId");
  htmltopdfstring: any;
  htmlstring: string;
  identificationData = [];
  VisitTypeData: any = [];
  walkinpatientData: any[] = [];
  public frmdt: any = new Date();
  public todt: any = new Date();
  public fid: string = "";
  public pid: string = "";
  public preparedby: string = "";
  public consultantdr: string = "";
  public visittyp: string = "";
  public ststyp: string = "";
  item2: PatientInfo = new PatientInfo();

  formGroup = new FormGroup({
    PatientName: new FormControl(null),
    FacilityName: new FormControl("", Validators.required),
    FromDate: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required),
    VisitType: new FormControl(null),
    StatusType: new FormControl(null),
  });
  submitted = false;
  footerImage: any;
  labHeader: any;
  invoiceId: string;
  invoiceData: any;
  referralsData: any;
  showReportPreview: boolean = false;
  reportTableData: any[] = [];
  selectedInvoiceId: string = "";
  showPreview = false;

  constructor(
    public billingService: BillingService,
    public jwtHelperService: JwtHelperService,
    private datePipe: DatePipe,
    private sharedService: SharedService,
    private csvexportservice: CsvExportService,
    public common: CommonMethod,
    private _decimalPipe: DecimalPipe,
    public sanitizer: DomSanitizer,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private router: Router,
    private reportPreviewService: ReportPreviewService,
    private cdr: ChangeDetectorRef,
  ) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === 'E' || event.key === 'e')) {
      event.preventDefault();
      this.ExportCSV(event);
    } else if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'S') {
      event.preventDefault();
      const searchButton = document.querySelector('button.btn-add.professional-btn') as HTMLElement;
      if (searchButton && searchButton.textContent?.includes('Search')) {
        searchButton.click();
      }
    } else if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'C') {
      event.preventDefault();
      const clearButton = document.querySelector('button.btn-secondary.professional-btn') as HTMLElement;
      if (clearButton && clearButton.textContent?.includes('Clear')) {
        clearButton.click();
      }
    }
  }
  get f() {
    return this.formGroup.controls;
  }
  ngAfterViewInit() {
    setTimeout(() => {
      const radios = document.querySelectorAll(
        'input[type="radio"]',
      ) as NodeListOf<HTMLInputElement>;
      radios.forEach((radio) => {
        radio.addEventListener("change", () => {
          this.onPaperTypeChange(radio.value);
        });
      });
    }, 500);
  }
  async ngOnInit() {
    if (this.showExportAction) {
      this.actionColumns.unshift({
        icon: "file_download",
        title: "Export to Excel",
        click: (row: any) => {
          this.exportRowToExcel(row);
        },
        checkActionEnabled: false,
        enabled: (row: any) => true,
      });
    }
    //this.prepareDataSource();
    this.cmnbill.getFacility().then((data) => {
      if (
        this.isPharmacy &&
        this.isPharmacy !== "" &&
        this.isPharmacy !== "1"
      ) {
        this.visittyp = this.isPharmacy;
      }
      this.prepareDataSource();
      // this.tableComponent.refresh();
    });
    this.sharedService
      .getReferralss("", "name,displayName,id,referredBy")
      .then((res) => {
        this.referralsData = res.value;
      });

    this.userId = this.common.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedService.getSystemUserId(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
      }
    }

    this.timezone();
  }

  timezone() {
    this.sharedService
      .getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
        "timezoneId",
      )
      .then((res) => {
        this.configuarationData = res;

        const timeZone = res.find((x) => x.TimezoneId);
        this.sharedService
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

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "inoviceCode") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "firstName") {
      if (selectedColumn) this.firstNameId = selectedColumn.id;
      else this.firstNameId = "";
    }
    if (event.columnName === "preparedBy") {
      if (selectedColumn) this.doctorId = selectedColumn.id;
      else this.doctorId = "";
    }
    if (event.columnName === "doctorName") {
      if (selectedColumn) this.doctorId = selectedColumn.id;
      else this.doctorId = "";
    }
    if (event.columnName === "mobileNo") {
      if (selectedColumn) this.mobileNo = selectedColumn.id;
      else this.mobileNo = "";
    }
    if (event.columnName === "patientIdentification") {
      if (selectedColumn) this.identification = selectedColumn.id;
      else this.identification = "";
      console.log(selectedColumn);
    }

    this.tableComponent.refresh();
  }

  private BindPatientMasterData(patientIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getPatientListDist(patientIds),
        this.sharedService.geConsultingDoctorList(),
        this.sharedService.getEmployeeList("", ""),
        this.sharedService.getUserListData(),
        this.sharedService.getIdentificationType("", ""),
        this.sharedService.getbyPatientIds(patientIds),

        // this.sharedService.geConsultingDoctorList()
      ]).then(function (response: any) {
        current.patientData = response[0];
        current.doctorData = response[1];
        current.preparedByData = response[2].value;
        current.userListData = response[3];
        current.identificationData = response[4].value;
        current.walkinpatientData = response[5];
        resolve();
      });
      console.log("preapaired", this.preparedByData);
    });
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "print",
      title: "Common.Print",
      //title: this.Print = this.translationService.translate("Common.Print"),
      click: (row: any) => {
        if (row.visitType.toUpperCase() === "PHARMACY") {
          // Check if PharmacyPosService is available, otherwise use alternative
          this.sharedService.pharmacypdfserive(
            row["appointmentId"],
            "A4",
            "SAVE"
          ).then((htmlresponse) => {
            this.fileNameOfPdf = "Pharmacyr-" + htmlresponse.uuid;
            this.pdfSrc = "data:text/html;base64," + htmlresponse.base64String;
          });
        } else {
          this.invoiceId = row.invoiceId;
          var tokenValue = this.jwtHelperService.decodeToken(
            localStorage.getItem("access_token"),
          );
          if (tokenValue) {
            var permission = tokenValue.Permission;
            permission = JSON.parse(permission);
            var getfilterPermistion = permission.find(
              (x) =>
                x.Name == "Billing Reports" ||
                x.Name == "CC" ||
                x.Name == "Laboratory POS" ||
                x.Name == "HZ" ||
                x.Name == "IA" ||
                x.Name == "Admission" ||
                x.Name == "IPD Billing List" ||
                x.Name == "HX" ||
                x.Name == "HY" ||
                x.Name == "Pharmacy Setup" ||
                x.Name == "IC" ||
                x.Name == "IB",
            );
            var count = parseInt(getfilterPermistion.permission);
            if (this.common.getRights(count, 16)) {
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

              console.log(row);
              this.sharedService
                .getFacility(row.facilityId)
                .then((facilityinfo) => {
                  if (facilityinfo.base64FooterHead) {
                    this.footerImage = this.sanitizer.bypassSecurityTrustUrl(
                      facilityinfo.base64FooterHead,
                    );
                  } else {
                    this.footerImage = "";
                  }
                });

              var date = this.datePipe.transform(
                new Date(),
                this.common.datepipeFormat,
              );
              var disDate = date.toString().replace("/", "");
              var displayDate = disDate.toString().replace("/", "");
              this.defaultfooter = false;

              this.printinvoiceorder.jsonvalue = this.jsonvalue;
              this.printinvoiceorder
                .invoiceData(row.invoiceId, "A4", "PREVIEW", "BILL")
                .then((htmlresponse) => {
                  console.log("Invoice data received, building custom HTML");
                  this.contentdata = this.buildCustomBillHtml(row);
                  console.log(
                    "Custom HTML generated, length:",
                    this.contentdata.length,
                  );
                  this.pdfSrc =
                    "data:text/html;base64," + htmlresponse.base64String;
                  this.fileNameOfPdf =
                    row.inoviceCode +
                    "-" +
                    row.firstName.replace(" ", "-") +
                    "-" +
                    displayDate;
                  this.ToUserMail = row.emailId;
                  var myInterval = setInterval(() => {
                    this.getHtmlString();
                  }, 1000);
                  setTimeout(() => {
                    clearInterval(myInterval);
                  }, 5000);
                });
            } else {
              this.formValidationService.showFailerToast(
                this.translationService.translate("Common.RoleRightsMsg"),
              );
            }
          }
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }

  decodeURI(invoiceId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "bill";
      // var qrjson = { moduleid: this.modulename, reportid: invoiceId, userid: this.usertenantid }
      this.qrcodeviewer = new QrCodeViewerModel();
      // var qrjsonstring = JSON.stringify(qrjson);
      // this.sharedService.getQrencodedata(qrjsonstring, "false").then((qrresponse) => {
      //   var data = qrresponse;
      // });
      this.sharedService
        .getEncodeDatareportdata(
          this.modulename,
          invoiceId,
          this.usertenantid,
          "false",
        )
        .then((reportresponse) => {
          this.qrcodeviewer = reportresponse;
          ////var url = location.origin.toString() + this.mainreportviewerComponentPath + this.qrcodeviewer.moduleId + this.qrcodeviewer.reportId + this.qrcodeviewer.tenantId;
          resolve(this.qrcodeviewer);
        });
    });
  }

  // private prepareDataSource() {
  //   this.tableComponent.bind((filter) =>
  //     new Promise((resolve, reject) => {
  //       this.ProcessDataMapping(filter)
  //         .then((response: any) => {
  //           resolve(response);

  //           this.tableComponent.bindFooterRow(() =>
  //             new Promise((resolve, reject) => {

  //               var totldata = this.tableComponent.dataSource.data;
  //               var total = 0;
  //               var tax = 0;
  //               var discount = 0;
  //               var netAmount = 0;
  //               var paid = 0;
  //               var dueAmount = 0;

  //               for(var i = 0; i < totldata.length; i++) {
  //                 if(totldata[i].status != "Refund" && totldata[i].status != "Cancelled Invoice") {
  //                   total = total + (totldata[i].serviceAmountFooter);
  //                   // price = price + parseInt(totldata[i].price);
  //                   tax = tax + parseFloat(totldata[i].inoviceTaxFooter);
  //                   discount = discount + parseFloat(totldata[i].inoviceDiscountFooter);
  //                   netAmount = netAmount + parseFloat(totldata[i].inoviceNetAmountFooter);
  //                   paid = paid + parseFloat(totldata[i].inovicePaidAmountFooter);
  //                   dueAmount = dueAmount + parseFloat(totldata[i].inoviceDueAmountFooter);
  //                 }
  //               }

  //               var footerRow: any = {};
  //               footerRow['serviceAmount'] = this._decimalPipe.transform(Number(total), "1.2-2");
  //               footerRow['inoviceTax'] = this._decimalPipe.transform(Number(tax), "1.2-2");
  //               footerRow['inoviceDiscount'] = this._decimalPipe.transform(Number(discount), "1.2-2");
  //               footerRow['inoviceNetAmount'] = this._decimalPipe.transform(Number(netAmount), "1.2-2");
  //               footerRow['inovicePaidAmount'] = this._decimalPipe.transform(Number(paid), "1.2-2");
  //               footerRow['inoviceDueAmount'] = this._decimalPipe.transform(Number(dueAmount), "1.2-2");
  //               resolve(footerRow);
  //             })
  //           );
  //         })
  //     })
  //   );
  // }

  // ExportCSV(event: any) {
  //   var filter = new Filter();
  //   filter.page = 1;
  //   filter.perPage = this.tableComponent.totalCount;
  //   this.ProcessDataMapping(filter)
  //     .then((response: any) => {
  //       var totldata = response.body;
  //       var total = 0;
  //       var tax = 0;
  //       var discount = 0;
  //       var netAmount = 0;
  //       var paid = 0;
  //       var dueAmount = 0;

  //       for(var i = 0; i < totldata.length; i++) {
  //         total = total + parseFloat(totldata[i].serviceAmountFooter);
  //         // price = price + parseInt(totldata[i].price);
  //         tax = tax + parseFloat(totldata[i].inoviceTaxFooter);
  //         discount = discount + parseFloat(totldata[i].inoviceDiscountFooter);
  //         netAmount = netAmount + parseFloat(totldata[i].inoviceNetAmountFooter);
  //         paid = paid + parseFloat(totldata[i].inovicePaidAmountFooter);
  //         dueAmount = dueAmount + parseFloat(totldata[i].inoviceDueAmountFooter);
  //       }

  //       var footerRow: any = {};
  //       footerRow['serviceAmount'] = this._decimalPipe.transform(Number(total), "1.2-2");
  //       footerRow['inoviceTax'] = this._decimalPipe.transform(Number(tax), "1.2-2");
  //       footerRow['inoviceDiscount'] = this._decimalPipe.transform(Number(discount), "1.2-2");
  //       footerRow['inoviceNetAmount'] = this._decimalPipe.transform(Number(netAmount), "1.2-2");
  //       footerRow['inovicePaidAmount'] = this._decimalPipe.transform(Number(paid), "1.2-2");
  //       footerRow['inoviceDueAmount'] = this._decimalPipe.transform(Number(dueAmount), "1.2-2");
  //       response.body.push(footerRow);
  //       console.log(response.body);
  //       this.csvexportservice.exportFileData(this.infodetailColumns, response.body);
  //     })
  // }

  private prepareDataSource() {
    SwalLoaderUtility.showLoader();
    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        this.ProcessDataMapping(filter).then((response: any) => {
          SwalLoaderUtility.hideLoader();
          resolve(response);

          this.tableComponent.bindFooterRow(
            () =>
              new Promise((resolve) => {
                const footerRow = this.calculateFooterRow(
                  this.tableComponent.dataSource.data,
                );
                resolve(footerRow);
              }),
          );
        });
      }).catch((reason) => {
        SwalLoaderUtility.hideLoader();
      }),
    );
    this.tableComponent.refresh();
  }

  private calculateFooterRow(totldata: any[]) {
    const footerRow: any = {
      serviceAmount: 0,
      inoviceTax: 0,
      inoviceDiscount: 0,
      inoviceNetAmount: 0,
      inovicePaidAmount: 0,
      inoviceDueAmount: 0,
    };

    totldata.forEach((data) => {
      // if (data.status !== "Refund" && data.status !== "Cancelled Invoice" && data.status !== "partialrefund") {
      footerRow.serviceAmount += parseFloat(data.serviceAmountFooter);
      footerRow.inoviceTax += parseFloat(data.inoviceTaxFooter);
      footerRow.inoviceDiscount += parseFloat(data.inoviceDiscountFooter);
      footerRow.inoviceNetAmount += parseFloat(data.inoviceNetAmountFooter);
      footerRow.inovicePaidAmount += parseFloat(data.inovicePaidAmountFooter);
      footerRow.inoviceDueAmount += parseFloat(data.inoviceDueAmountFooter);
      // }
    });

    for (const key in footerRow) {
      footerRow[key] = this._decimalPipe.transform(
        Number(footerRow[key]),
        "1.2-2",
      );
    }

    return footerRow;
  }

  exportRowToExcel(row: any) {
    SwalLoaderUtility.showLoader();
    const fileName =
      (row.inoviceCode || "Invoice") +
      "_" +
      (row.firstName ? row.firstName.replace(/ /g, "_") : "Patient");

    const facilityIdToUse =
      row.facilityId &&
        row.facilityId !== "00000000-0000-0000-0000-000000000000"
        ? row.facilityId
        : this.facilityId;

    this.sharedService.getFacility(facilityIdToUse).then((facility) => {
      const facilityName = facility?.displayName || "";
      const addressLine1 = facility?.facilityAddress?.addressLine1 || "";
      const addressLine2 = facility?.facilityAddress?.addressLine2 || "";
      const city = facility?.city || "";
      const state = facility?.state || "";
      const country = facility?.country || "";
      const phone = facility?.facilityAddress?.phoneNumber1 || "";
      const gstNo = facility?.gstNo || facility?.gstNumber || "";
      const fullAddress = [addressLine1, addressLine2, city, state, country]
        .filter((x) => x)
        .join(", ");

      this.billingService
        .pdfServiceGenerate(row.invoiceId, "A4", "PREVIEW", "BILL")
        .then((pdfResponse: any) => {
          const admissionNo = pdfResponse?.admissionNo || "";
          const doa = pdfResponse?.doa || "";
          const dod = pdfResponse?.dod || "";
          const bedNo = pdfResponse?.bedNo || "";
          const address = pdfResponse?.address || "";
          let htmlContent = `
        <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
        <head>
          <meta charset="utf-8">
          <!--[if gte mso 9]>
          <xml>
            <x:ExcelWorkbook>
              <x:ExcelWorksheets>
                <x:ExcelWorksheet>
                  <x:Name>Bill</x:Name>
                  <x:WorksheetOptions>
                    <x:Print>
                      <x:ValidPrinterInfo/>
                      <x:PaperSizeIndex>9</x:PaperSizeIndex>
                      <x:HorizontalResolution>600</x:HorizontalResolution>
                      <x:VerticalResolution>600</x:VerticalResolution>
                      <x:HorizontalCentered/>
                    </x:Print>
                    <x:PageSetup>
                      <x:Layout x:CenterHorizontal="1"/>
                    </x:PageSetup>
                    <x:FitToPage/>
                  </x:WorksheetOptions>
                </x:ExcelWorksheet>
              </x:ExcelWorksheets>
            </x:ExcelWorkbook>
          </xml>
          <![endif]-->
          <style>
            @page { margin: 0.5in; }
            body { font-family: Arial, sans-serif; font-size: 11pt; text-align: center; }
            .table-container { width: 80%; margin: 0 auto; }
            table { width: 80%; border-collapse: collapse; margin-bottom: 10px; margin-left: auto; margin-right: auto; }
            td, th { padding: 4px; vertical-align: top; white-space: nowrap; mso-number-format:"\@"; border: none; }
            .no-border td { border: none !important; }
            .header { text-align: center; font-weight: bold; font-size: 13pt; margin-bottom: 3px; }
            .center { text-align: center; font-size: 10pt; margin-bottom: 2px; }
            .service-table { border:none; width: 80%; margin-left: auto; margin-right: auto; }
            .service-table th { border-bottom: 1px solid #000; }
            .service-table td { border: none; }
          </style>
        </head>
        <body>
          <div class="table-container">
          <div class="header">${facilityName}</div>
          <div class="center">${fullAddress}</div>
          <div class="center">Phone: ${phone}</div>
          <div class="center"><b>Reg No:</b> ${row.inoviceCode || ""} &nbsp;&nbsp; <b>GST No:</b> ${gstNo}</div>
          <div class="center" style="font-weight: bold; font-size: 13pt; margin: 8px 0;">BILL</div>
          
          <table style="border: none; mso-border-alt: none; border-width: 0; width: 80%; margin-left: auto; margin-right: auto;">
            <tr>
              <td width="12%" style="border: none; mso-border-alt: none; border-width: 0;"><b>Patient</b></td>
              <td width="1%" style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td width="37%" style="border: none; mso-border-alt: none; border-width: 0;">${row.firstName || ""}</td>
              <td width="12%" style="border: none; mso-border-alt: none; border-width: 0;"><b>Bill No</b></td>
              <td width="1%" style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td width="37%" style="border: none; mso-border-alt: none; border-width: 0;">${row.inoviceCode || ""}</td>
            </tr>
            <tr>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>Address</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.address || ""}</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>Date</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.invoiceDateDisplay || ""}</td>
            </tr>
            <tr>
              <td style="border: none; mso-border-alt: none; border-width: 0;"></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;"></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;"></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>UHID</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.patientId || ""}</td>
            </tr>
            <tr>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>Status</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.status || ""}</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>Admission No</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.admissionNo || ""}</td>
            </tr>
            <tr>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>DOA</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.doa || ""}</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>Discharge Date</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.dod || ""}</td>
            </tr>
            <tr>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>Doctor</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.doctorName || ""}</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>Bed No. Cat.</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.bedNo || ""}</td>
            </tr>
            <tr>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>Case Type</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.visitType || ""}</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;"><b>Ref. By</b></td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">:</td>
              <td style="border: none; mso-border-alt: none; border-width: 0;">${row.referalName || ""}</td>
            </tr>
          </table>
          
          <table class="service-table" style="width: 80%; margin-left: auto; margin-right: auto;">
            <thead>
              <tr style="background-color: #f0f0f0;">
                <th width="40%" style="text-align: center;">Services/ Charges Description</th>
                <th width="15%" style="text-align: center;">Date</th>
                <th width="10%" style="text-align: center;">Qty./Visit</th>
                <th width="15%" style="text-align: center;">Rate / Charges </th>
                <th width="20%" style="text-align: center;">Amount.</th>
              </tr>
            </thead>
            <tbody>
      `;

          if (row.serviceGroup && row.serviceGroup.length > 0) {
            row.serviceGroup.forEach((group) => {
              let groupTotal = 0;
              group.services?.forEach((service) => {
                htmlContent += `
              <tr>
                <td>${service.serviceName || ""}</td>
                <td>${service.serviceDate || row.invoiceDateDisplay || ""}</td>
                <td style="text-align: center;">${service.qty || 1}</td>
                <td style="text-align: right;">${service.rate || service.amount || ""}</td>
                <td style="text-align: right;">${service.amount || ""}</td>
              </tr>
            `;
                groupTotal += parseFloat(service.amount || 0);
              });
              htmlContent += `
              <tr class="group-total" style="font-weight: bold; background-color: #f0f0f0;">
                <td colspan="4" style="text-align: right;">${group.serviceGroupName || ""} Total:</td>
                <td style="text-align: right;">${this._decimalPipe.transform(groupTotal, "1.2-2")}</td>
              </tr>
            `;
            });
          }

          htmlContent += `
            </tbody>
          </table>
          </div>
        </body>
        </html>
      `;

          const blob = new Blob([htmlContent], {
            type: "application/vnd.ms-excel",
          });
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = fileName + ".xls";
          link.click();
          window.URL.revokeObjectURL(url);
          SwalLoaderUtility.hideLoader();
        })
        .catch(() => {
          SwalLoaderUtility.hideLoader();
        });
    });
  }

  ExportCSV(event: any, exportType: string = "summary") {
    SwalLoaderUtility.showLoader();
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter)
      .then((response: any) => {
        if (exportType === "details") {
          const detailsData = [];
          this.tableComponent.dataSource.data.forEach((row) => {
            if (row.serviceGroup && row.serviceGroup.length > 0) {
              row.serviceGroup.forEach((group) => {
                group.services?.forEach((service) => {
                  detailsData.push({
                    inoviceCode: row.inoviceCode,
                    firstName: row.firstName,
                    invoiceDateDisplay: row.invoiceDateDisplay,
                    serviceGroupName: group.serviceGroupName,
                    serviceName: service.serviceName,
                    amount: this._decimalPipe.transform(
                      service.amount,
                      "1.2-2",
                    ),
                  });
                });
              });
            }
          });
          const detailsColumns = [
            { label: "mainBilling.Invoiceno", name: "inoviceCode" },
            { label: "mainBilling.patientname", name: "firstName" },
            { label: "mainBilling.Date", name: "invoiceDateDisplay" },
            { label: "Billing.ServiceGroup", name: "serviceGroupName" },
            { label: "Billing.ServiceName", name: "serviceName" },
            { label: "mainBilling.Amount", name: "amount" },
          ];
          this.csvexportservice.exportFileData(detailsColumns, detailsData);
        } else {
          const footerRow = this.calculateFooterRow(
            this.tableComponent.dataSource.data,
          );
          this.invoiceData.body.push(footerRow);
          this.csvexportservice.exportFileData(
            this.infodetailColumns,
            this.invoiceData.body,
          );
        }
        SwalLoaderUtility.hideLoader();
      })
      .catch(() => {
        SwalLoaderUtility.hideLoader();
      });
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedCodeId ? this.selectedCodeId : "";
      const patientId = this.pid || this.mobileNo || this.identification;
      if (this.frmdt === undefined && this.todt === undefined) {
        this.frmdt = new Date(this.frmdt).toDateString();
        this.todt = new Date(this.todt).toDateString();
      }
      this.doctorId = "";

      if (this.visittyp == "ALL") {
        this.visittyp = "";
      }

      console.log("API params:", {
        visittyp: this.visittyp,
        ststyp: this.ststyp,
        fid: this.fid,
      });

      this.billingService
        .getinvoicedata(
          filter,
          selectedId,
          this.firstNameId,
          this.frmdt,
          this.todt,
          this.fid,
          this.doctorId,
          patientId,
          this.preparedby,
          this.visittyp,
          this.ststyp,
        )
        .then((response: any) => {
          console.log("API returned:", response.body?.length, "records");
          var pateintIds;
          if (patientId != "") {
            pateintIds = patientId;
          } else {
            pateintIds = response.body.map((x) => x.patientId);
          }
          // var pateintIds = response.body.map(x => x.patientId);
          this.BindPatientMasterData(pateintIds)
            .then(() => {
              if (patientId != "") {
                response.body = response.body.filter(
                  (x) => x.patientId == patientId,
                );
              }

              const consultantIdToFilter = this.consultantdr;

              response.body.forEach((element: any) => {
                element.originalDoctorId = element.doctorId;
                var doctorId = element.doctorName;
                // if(element.inoviceNetAmount > 0) {
                //   element.inoviceTotal = element.inoviceNetAmount - element.inoviceDiscount;
                //   element.inovicePaidAmount = element.inoviceTotal
                // }
                if (element.status == "Refund" || element.status == "Partialrefund") {
                  element.inoviceTaxFooter = -element.inoviceTax;
                  element.inoviceDiscountFooter = -element.inoviceDiscount;
                  element.inoviceNetAmountFooter = -element.inoviceNetAmount;
                  element.inovicePaidAmountFooter = -element.inovicePaidAmount;
                  element.inoviceDueAmountFooter = -element.inoviceDueAmount;
                  element.serviceAmount =
                    Number(element.inoviceTotal) - Number(element.inoviceTax);
                  element.serviceAmountFooter = -element.serviceAmount;
                  element.inoviceTotal = this._decimalPipe.transform(
                    Number(element.inoviceTotal),
                    "1.2-2",
                  );
                } else {
                  element.inoviceTaxFooter = element.inoviceTax;
                  element.inoviceDiscountFooter = element.inoviceDiscount;
                  element.inoviceNetAmountFooter = element.inoviceNetAmount;
                  element.inovicePaidAmountFooter = element.inovicePaidAmount;
                  element.inoviceDueAmountFooter = element.inoviceDueAmount;
                  element.serviceAmount =
                    Number(element.inoviceTotal) - Number(element.inoviceTax);
                  element.serviceAmountFooter = element.serviceAmount;
                  element.inoviceTotal = this._decimalPipe.transform(
                    Number(element.inoviceTotal),
                    "1.2-2",
                  );
                }

                if (element.serviceGroup && element.serviceGroup.length > 0) {
                  element.serviceGroupDisplay = element.serviceGroup
                    .map((g) => g.serviceGroupName)
                    .join(", ");
                  console.log(
                    "Service Group Display:",
                    element.serviceGroupDisplay,
                  );
                } else {
                  element.serviceGroupDisplay = "";
                }

                if (element.status == "Refund" || element.status == "Partialrefund") {
                  element.inoviceTax = this._decimalPipe.transform(
                    -element.inoviceTax,
                    "1.2-2",
                  );
                  element.serviceAmount = this._decimalPipe.transform(
                    -element.serviceAmount,
                    "1.2-2",
                  );
                  element.inoviceDiscount = this._decimalPipe.transform(
                    -element.inoviceDiscount,
                    "1.2-2",
                  );
                  element.inovicePaidAmount = this._decimalPipe.transform(
                    -element.inovicePaidAmount,
                    "1.2-2",
                  );
                  element.inoviceDueAmount = this._decimalPipe.transform(
                    -element.inoviceDueAmount,
                    "1.2-2",
                  );
                  element.inoviceNetAmount = this._decimalPipe.transform(
                    -element.inoviceNetAmount,
                    "1.2-2",
                  );
                } else {
                  element.inoviceTax = this._decimalPipe.transform(
                    Number(element.inoviceTax),
                    "1.2-2",
                  );
                  element.serviceAmount = this._decimalPipe.transform(
                    Number(element.serviceAmount),
                    "1.2-2",
                  );
                  element.inoviceDiscount = this._decimalPipe.transform(
                    Number(element.inoviceDiscount),
                    "1.2-2",
                  );
                  element.inovicePaidAmount = this._decimalPipe.transform(
                    Number(element.inovicePaidAmount),
                    "1.2-2",
                  );
                  element.inoviceDueAmount = this._decimalPipe.transform(
                    Number(element.inoviceDueAmount),
                    "1.2-2",
                  );
                  element.inoviceNetAmount = this._decimalPipe.transform(
                    Number(element.inoviceNetAmount),
                    "1.2-2",
                  );
                }

                //element.visitType = element.visitType.toLowerCase();
                const visittype = this.VisitTypeData.find(
                  (x) => x.id === element.visitType,
                );
                if (visittype) {
                  element.visitType = visittype.displayName;
                } else {
                  element.visitType = "";
                }

                if (element.visitType == "LABORATORY") {
                  const doctor = this.referralsData.find(
                    (x) => x.id == element.doctorId,
                  );
                  // element.consultantdr = doctor.displayName;
                  if (doctor) {
                    element.doctorName = doctor.displayName;
                  } else {
                    element.doctorName = "";
                  }
                } else {
                  const doctor = this.doctorData.find(
                    (x) => x.id == element.doctorId,
                  );
                  const referral = this.referralsData.find(
                    (x) => x.id == element.doctorId,
                  );

                  // element.consultantdr = doctor.displayName;
                  if (doctor) {
                    element.doctorName = doctor.displayName;
                  } else if (referral) {
                    element.doctorName = referral.displayName;
                  } else {
                    element.doctorName = "";
                  }
                }
                if (
                  element.preparedBy != "00000000-0000-0000-0000-000000000000"
                ) {
                  // const doctor = this.doctorData.find((x) => x.id == element.preparedBy);
                  const prepareBy = this.userListData?.find(
                    (x) => x.id == element.preparedBy,
                  );
                  if (prepareBy) {
                    element.doctorId = prepareBy.displayName;
                    element.preparedBy = prepareBy.displayName;
                  } else {
                    element.preparedBy = "";
                  }
                }
                const consultantdoctor = this.doctorData.find(
                  (x) => x.id == element.consultantDdr,
                );
                if (consultantdoctor) {
                  element.doctorId = consultantdoctor.displayName;
                  element.consultantDdr = consultantdoctor.displayName;
                } else {
                  element.consultantDdr = "";
                }

                if (this.timezoneData && this.timezoneData.value) {
                  const offset = this.timezoneData.value.split(":");
                  const utcDateTime = new Date(element.invoiceDate);
                  const offsetHours = offset[0];
                  const offsetMinutes = offset[1];
                  const selectedTimeZoneDateTime = this.convertToTimeZone(
                    utcDateTime,
                    parseInt(offsetHours),
                    parseInt(offsetMinutes),
                  );
                  const formattedDateTime = this.datePipe.transform(
                    selectedTimeZoneDateTime,
                  );
                  element.invoiceDateDisplay = this.datePipe.transform(
                    formattedDateTime,
                    this.common.datepipeFormat,
                  );
                } else {
                  element.invoiceDateDisplay = this.datePipe.transform(
                    element.invoiceDate,
                    this.common.datepipeFormat,
                  );
                }
                const patientName = this.patientData.find(
                  (x) => x.id === element.patientId,
                );
                if (patientName) {
                  element.firstName = patientName.displayName;

                  element.mobileNo =
                    patientName?.patientContactDetail?.mobileNo;

                  element.emailId = patientName?.patientContactDetail?.emailId;
                  if (
                    patientName?.patientPersonalIdentificationDetails.length > 0
                  ) {
                    const identificationNameFound =
                      this.identificationData.find(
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
                      patientName?.patientPersonalIdentificationDetails[0]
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
                    element.firstName = walkinpatientData.displayName;

                    element.mobileNo = walkinpatientData?.mobileNo;

                    element.emailId = walkinpatientData?.emailId;
                  }
                }
              });

              if (consultantIdToFilter && consultantIdToFilter !== "") {
                response.body = response.body.filter(
                  (x) => x.originalDoctorId === consultantIdToFilter,
                );
              }

              this.invoiceData = response;
              resolve(response);
              // this.tableComponent.refresh();
            })
            .catch((reason) => {
              reject(reason);
            });
        });
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "mainBilling.Invoiceno",
      name: "inoviceCode",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.OrderNumber",
      name: "orderNumber",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.patientname",
      name: "firstName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Date",
      name: "invoiceDateDisplay",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Status",
      name: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.ServiceGroupName",
      name: "serviceName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.ServiceGroup",
      name: "serviceGroupDisplay",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Notification.RefDoctor",
      name: "referalName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.total",
      name: "serviceAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Paid",
      name: "inovicePaidAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Due",
      name: "inoviceDueAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.doctorName",
      name: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: false,
    },
    {
      label: "mainBilling.Visittype",
      name: "visitType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: false,
    },
    {
      label: "AppointmentList.Mo",
      name: "mobileNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: false,
    },
    {
      label: "mainBilling.Properblity",
      name: "preparedBy",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: false,
    },
    {
      label: "mainBilling.Tax",
      name: "inoviceTax",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: false,
    },
    {
      label: "mainBilling.Discount",
      name: "inoviceDiscount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: false,
    },
    {
      label: "mainBilling.Net",
      name: "inoviceNetAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: false,
    },
    {
      label: "AppointmentList.PatientIdentification",
      name: "patientIdentification",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: false,
    },
    {
      label: "mainBilling.Remark",
      name: "remark",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.PaymentMode",
      name: "paymentMode",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    // {
    //   label: "mainBilling.billingStatusType",
    //   name: "billingStatusType",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
  ];

  getHtmlString() {
    if (document.getElementById("contentToConvert")) {
      this.htmlstring = document.getElementById("contentToConvert").innerHTML;
    }
  }
  searchAppointment(event) {
    SwalLoaderUtility.showLoader();
    this.submitted = true;

    this.frmdt = event.fromDate;
    this.todt = event.toDate;
    this.fid = event.facilityId;
    this.pid = this.item2.patientId ? this.item2.patientId : "";
    this.preparedby = event.preparedby;
    this.consultantdr = event.consultentdoctorname;
    this.visittyp = event.visitType;
    this.ststyp = this.consultantdr ? "" : event.statusType;

    this.tableComponent.refresh();
  }
  focusOutFunction(event, fcName) {
    if (event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }
  IsValidDate(inputDate, fcName) {
    try {
      if (inputDate) {
        var dateobj = moment(inputDate);
        if (dateobj.isValid() === false) {
          this.formGroup.controls[fcName].setErrors({ incorrect: true });
        } else {
          this.formGroup.controls[fcName].setErrors(null);
        }
      } else {
        this.formGroup.controls[fcName].setErrors({ required: true });
      }
    } catch {
      this.formGroup.controls[fcName].setErrors({ incorrect: true });
    }
  }
  // getFacility(): Promise<void> {
  //   return new Promise((resolve) => {
  //     this.sharedService.getfacilitylist("", "").then((response: any) => {
  //       this.FacilityNameComponent.setDataSource(response.value);
  //       this.item.facilityId = response.value[0].id;
  //       resolve(response.value);
  //     });
  //   });
  // }
  CallBackPatientInfo(event) {
    this.item2 = event;
  }

  Getvisittypedata(event) {
    this.VisitTypeData = event;
  }

  onPrintPaperChange(event) {
    if (this.printviewdatacontent) {
      this.billingService
        .pdfServiceGenerate(this.invoiceId, event, "PREVIEW", "BILL")
        .then((htmlresponse) => {
          this.printviewdatacontent.printcontent =
            this.sanitizer.bypassSecurityTrustHtml(htmlresponse.uiBodyHtml);
        });
    }
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
    this.contentdata = null;
    this.showPreview = false;
  }

  onTableRowClick(row: any) {
    if (this.contentdata) {
      this.sharedService.getFacility(row.facilityId).then((facilityData) => {
        this.labHeader = this.buildFacilityHeader(facilityData);
        this.htmlHeaderData = this.labHeader;
        if (facilityData?.base64FooterHead)
          this.footerImage = this.sanitizer.bypassSecurityTrustUrl(
            facilityData.base64FooterHead,
          );
      });
    }
  }

  onPaperTypeChange(paperType: string) {
    this.defaultfooter = paperType === "print";
    if (paperType === "print") {
      this.labHeader = "";
      this.htmlHeaderData = "";
      this.printpreviewComponent?.ngOnInit();
    } else if (
      paperType === "latterhead" &&
      this.tableComponent?.dataSource?.data?.length
    ) {
      const firstInv = this.tableComponent.dataSource.data[0];
      this.sharedService
        .getFacility(firstInv.facilityId)
        .then((facilityData) => {
          this.labHeader = this.buildFacilityHeader(facilityData);
          this.htmlHeaderData = this.labHeader;
          this.printpreviewComponent?.ngOnInit();
        });
    }
  }

  generateReport(event: any, reportType: string = "summary") {
    if (!this.tableComponent?.dataSource?.data?.length) {
      alert("No invoices to generate report");
      return;
    }

    this.showPreview = true;
    SwalLoaderUtility.showLoader();
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;

    this.ProcessDataMapping(filter)
      .then((response: any) => {
        const tableData = this.invoiceData.body;
        const firstInv = tableData[0];
        this.fileNameOfPdf = "Billing-Report-" + new Date().getTime();
        this.ToUserMail = firstInv.emailId;
        const facilityId = this.fid || firstInv.facilityId || this.facilityId;
        this.sharedService.getFacility(facilityId).then((facilityData) => {
          this.labHeader = this.buildFacilityHeader(facilityData);
          this.htmlHeaderData = this.labHeader;
          this.contentdata = this.buildReportHtml(tableData, reportType);
          this.defaultfooter = false;
          if (facilityData?.base64FooterHead)
            this.footerImage = this.sanitizer.bypassSecurityTrustUrl(
              facilityData.base64FooterHead,
            );
          SwalLoaderUtility.hideLoader();
        });
      })
      .catch(() => {
        SwalLoaderUtility.hideLoader();
      });
  }

  private buildReportHtml(
    tableData: any[],
    reportType: string = "summary",
  ): string {
    const visibleColumns = this.infodetailColumns.filter((col) => col.visible);
    const title =
      reportType === "summary" ? "Invoice List" : "Invoice Details Report";
    let html =
      '<div style="text-align: center; margin: 20px 0;"><h4 style="margin: 0; font-weight: bold;">' +
      title +
      "</h4></div>";

    if (reportType === "details") {
      html +=
        '<table style="width:100%; border-collapse: collapse; font-size: 10px; margin: 10px 0;">';
      tableData.forEach((row) => {
        html += '<thead><tr style="background-color: #d3d3d3;">';
        html +=
          '<th colspan="3" style="border: 1px solid #000; padding: 4px; text-align: left; font-weight: bold;">';
        html +=
          "Invoice: " +
          (row.inoviceCode || "") +
          " | Patient: " +
          (row.firstName || "") +
          " | Date: " +
          (row.invoiceDateDisplay || "");
        html += "</th></tr></thead>";
        html +=
          '<tbody><tr style="background-color: #f0f0f0;"><th style="border: 1px solid #000; padding: 4px;">Service Group</th><th style="border: 1px solid #000; padding: 4px;">Service Name</th><th style="border: 1px solid #000; padding: 4px;">Amount</th></tr>';
        if (row.serviceGroup && row.serviceGroup.length > 0) {
          row.serviceGroup.forEach((group) => {
            group.services?.forEach((service) => {
              html += "<tr>";
              html +=
                '<td style="border: 1px solid #000; padding: 4px;">' +
                (group.serviceGroupName || "") +
                "</td>";
              html +=
                '<td style="border: 1px solid #000; padding: 4px;">' +
                (service.serviceName || "") +
                "</td>";
              html +=
                '<td style="border: 1px solid #000; padding: 4px; text-align: right;">' +
                this._decimalPipe.transform(service.amount, "1.2-2") +
                "</td>";
              html += "</tr>";
            });
          });
        }
        html +=
          '<tr style="font-weight: bold; background-color: #e0e0e0;"><td colspan="2" style="border: 1px solid #000; padding: 4px; text-align: right;">Total:</td><td style="border: 1px solid #000; padding: 4px; text-align: right;">' +
          (row.serviceAmount || "") +
          "</td></tr>";
        html += "</tbody>";
      });
      html += "</table>";
    } else {
      html +=
        '<table style="width:100%; border-collapse: collapse; font-size: 10px; margin: 10px 0;"><thead><tr>';
      visibleColumns.forEach((col) => {
        const translatedLabel = this.translationService.translate(col.label);
        html +=
          '<th style="border: 1px solid #000; padding: 4px; text-align: center; background-color: #d3d3d3; font-weight: bold;">' +
          translatedLabel +
          "</th>";
      });
      html += "</tr></thead><tbody>";
      tableData.forEach((row) => {
        html += "<tr>";
        visibleColumns.forEach((col) => {
          html +=
            '<td style="border: 1px solid #000; padding: 4px; text-align: center;">' +
            (row[col.name] || "") +
            "</td>";
        });
        html += "</tr>";
      });
      html += "</tbody><tfoot><tr style='font-weight: bold;'>";
      const footerRow = this.calculateFooterRow(tableData);
      visibleColumns.forEach((col, idx) => {
        const content = idx === 0 ? "Total" : footerRow[col.name] || "";
        html +=
          '<td style="border: 1px solid #000; padding: 4px; text-align: center;">' +
          content +
          "</td>";
      });
      html += "</tr></tfoot></table>";
    }
    return html;
  }

  private buildFacilityHeader(facility: any): string {
    let header = '<div class="page-header" style="margin: 10px 0;">';
    header += '<table width="100%"><tr><td valign="middle">';
    header +=
      '<table width="99%" border="0" cellpadding="0" cellspacing="0" style="margin-bottom: 10px;">';
    header += "<tr>";
    if (facility?.facilityLogo) {
      header += '<td width="14%" align="left" valign="middle">';
      header +=
        '<img src="' +
        facility.facilityLogo +
        '" class="logo" style="height: 90px; width: 150px;" />';
      header += "</td>";
      header += '<td width="43%" align="left" valign="middle">';
    } else {
      header += '<td width="50%" align="left" valign="middle">';
    }
    header +=
      '<span style="font-size: 22px; font-weight: 700;">' +
      (facility?.displayName || "") +
      "</span>";
    header += '</td><td width="43%" align="right" valign="middle">';
    if (facility?.facilityAddress?.addressLine1) {
      header +=
        "<span>" +
        (facility.facilityAddress.addressLine1 || "") +
        " " +
        (facility.facilityAddress.addressLine2 || "") +
        " " +
        (facility.city || "") +
        ", " +
        (facility.state || "") +
        ", " +
        (facility.country || "") +
        "</span><br />";
    }
    header +=
      "<span>Phone: " +
      (facility?.facilityAddress?.phoneNumber1 || "") +
      ", Email: " +
      (facility?.facilityAddress?.emailId || "") +
      "</span>";
    header += "</td></tr></table></td></tr></table></div>";
    return header;
  }

  handleRowExpanded(row: any) {
    if (!row.expandedData && row.serviceGroup) {
      row.expandedData = this.formatExpandedData(row.serviceGroup);
      row.expandedDetails = this.formatExpandedDetailsAsString(
        row.expandedData,
      );
      this.cdr.detectChanges();
    }
  }

  private formatExpandedDetailsAsString(expandedData: any[]): string {
    let details = "";
    expandedData.forEach((item, index) => {
      details += `${item.serviceGroupName} - ${item.serviceName}: ${item.amount}`;
      if (index < expandedData.length - 1) details += " | ";
    });
    return details;
  }

  handleRowCollapsed(row: any) {
    console.log("Row collapsed:", row);
  }

  private formatExpandedData(serviceGroups: any[]): any[] {
    const expandedRows = [];
    serviceGroups?.forEach((group) => {
      group.services?.forEach((service) => {
        expandedRows.push({
          serviceGroupName: group.serviceGroupName,
          serviceName: service.serviceName,
          amount: this._decimalPipe.transform(service.amount, "1.2-2"),
        });
      });
    });
    return expandedRows;
  }

  private buildCustomBillHtml(row: any): string {
    let html = `
      <html>
      <head>
        <style>
          @page { margin: 0.5in; }
          body { margin: 0; padding: 0; font-family: Arial, sans-serif; font-size: 11px; }
          .container { width: 100%; max-width: 800px; margin: 0 auto; }
          .center { text-align: center; }
          table { width: 100%; border-collapse: collapse; }
          .info-table td { border: none; padding: 2px; font-size: 11px; }
          .service-table th, .service-table td { border: 1px solid #000; padding: 4px; font-size: 11px; }
        </style>
      </head>
      <body>
      <div class="container">
        <div class="center" style="font-weight: bold; font-size: 13px; margin-bottom: 2px;">JOINT & BRAIN CARE HOSPITAL (Unit of JBCHRPL)</div>
        <div class="center" style="font-size: 10px; margin-bottom: 2px;">187 F/1, B.T Road, Opposite Sai Baba Temple, Sodepur - 700115, West Bengal, India</div>
        <div class="center" style="font-size: 10px; margin-bottom: 2px;">Phone: (033) 6618-2619/ 6645-5124</div>
        <div class="center" style="font-size: 10px; margin-bottom: 5px;"><b>Reg No:</b> ${row.inoviceCode || ""} &nbsp;&nbsp; <b>GST No:</b> 19AADCJ7675A1ZG</div>
        <div class="center" style="font-weight: bold; font-size: 13px; margin: 8px 0;">BILL</div>
        
        <table class="info-table" style="margin-bottom: 10px;">
          <tr>
            <td style="width: 12%;"><b>Patient</b></td>
            <td style="width: 1%;">:</td>
            <td style="width: 37%;">${row.firstName || ""}</td>
            <td style="width: 12%;"><b>Bill No</b></td>
            <td style="width: 1%;">:</td>
            <td style="width: 37%;">${row.inoviceCode || ""}</td>
          </tr>
          <tr>
            <td><b>Address</b></td>
            <td>:</td>
            <td>${row.address || ""}</td>
            <td><b>Date</b></td>
            <td>:</td>
            <td>${row.invoiceDateDisplay || ""}</td>
          </tr>
          <tr>
            <td></td>
            <td></td>
            <td></td>
            <td><b>UHID</b></td>
            <td>:</td>
            <td>${row.patientId || ""}</td>
          </tr>
          <tr>
            <td><b>Status</b></td>
            <td>:</td>
            <td>${row.status || ""}</td>
            <td><b>Admission No</b></td>
            <td>:</td>
            <td>${row.admissionNo || ""}</td>
          </tr>
          <tr>
            <td><b>DOA</b></td>
            <td>:</td>
            <td>${row.doa || ""}</td>
            <td><b>Discharge Date</b></td>
            <td>:</td>
            <td>${row.dod || ""}</td>
          </tr>
          <tr>
            <td><b>Doctor</b></td>
            <td>:</td>
            <td>${row.doctorName || ""}</td>
            <td><b>Bed No. Cat.</b></td>
            <td>:</td>
            <td>${row.bedNo || ""}</td>
          </tr>
          <tr>
            <td><b>Case Type</b></td>
            <td>:</td>
            <td>${row.visitType || ""}</td>
            <td><b>Ref. By</b></td>
            <td>:</td>
            <td>${row.referalName || ""}</td>
          </tr>
        </table>
        
        <table class="service-table">
          <thead>
            <tr style="background-color: #f0f0f0;">
              <th style="width: 40%; text-align: left;">Services/ Charges Description</th>
              <th style="width: 15%; text-align: left;">Date</th>
              <th style="width: 10%; text-align: center;">Qty./Visit</th>
              <th style="width: 15%; text-align: right;">Rate / Charges ₹</th>
              <th style="width: 20%; text-align: right;">Amount. ₹</th>
            </tr>
          </thead>
          <tbody>
    `;

    if (row.serviceGroup && row.serviceGroup.length > 0) {
      row.serviceGroup.forEach((group) => {
        group.services?.forEach((service) => {
          html += `
            <tr>
              <td>${service.serviceName || ""}</td>
              <td>${service.serviceDate || row.invoiceDateDisplay || ""}</td>
              <td style="text-align: center;">${service.qty || 1}</td>
              <td style="text-align: right;">${service.rate || service.amount || ""}</td>
              <td style="text-align: right;">${service.amount || ""}</td>
            </tr>
          `;
        });
      });
    }

    html += `
          </tbody>
        </table>
      </div>
      </body>
      </html>
    `;

    return html;
  }
}
