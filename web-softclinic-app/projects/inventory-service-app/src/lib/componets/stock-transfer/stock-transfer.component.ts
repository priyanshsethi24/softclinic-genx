import { DatePipe } from "@angular/common";
import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { StockTransferModel } from "../../models/stock-transfer-model";
import { SharedService } from "../../services/shared.service";
import { StockTransferService } from "../../services/stocktransfer-service";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { PrintPreviewComponent } from "../print-preview/print-preview.component";
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { StockTransferPrintComponent } from './stock-transfer-print/stock-transfer-print/stock-transfer-print.component';


@Component({
  selector: "invt-stock-transfer",
  templateUrl: "./stock-transfer.component.html",
  styleUrls: ["./stock-transfer.component.css"],
})
export class StockTransferComponent implements OnInit {
  @Input() tableListName: string = "Stock-Transfer-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  @ViewChild("StockTransferPrint", { static: true })
  stockTransferPrint: StockTransferPrintComponent;

  item: StockTransferModel = new StockTransferModel();

  documentStatusData: any;
  storeData: any;
  userData: any;
  userinfo: string;
  timezoneData: any;
  configuarationData: any;
  userId = this.common.getTokenValue("UserId");
  facilityId: any;

  // Print modal properties
  contentdata: string;
  htmlHeaderData: any;
  pdfFileName: any;
  fileNameOfPdf: string;
  footerImage: any;
  isPopupOpen: boolean = false;
  pdfSrc: any;
  is64string: any;

  constructor(
    private router: Router,
    public common: CommonMethod,
    public stockTransferService: StockTransferService,
    private datePipe: DatePipe,
    private _router: Router,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService,
    private modalService: NgbModal
  ) { }

  async ngOnInit() {
    this.userinfo = this.common.getTokenValue("UserId");
    //this.BindMasterData();
    this.prepareDataSource();

    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
      }
    }

    this.sharedService
      .getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
        "timezoneId"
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
    offsetMinutes: number
  ): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          filter.direction = "desc";
          const selectedId = "";
          this.stockTransferService
            .getTransferData(filter, selectedId)
            .then((response: any) => {
              var userids =
                response.body.length > 0
                  ? response.body.map((x) => x.transferredBy)
                  : ["00000000-0000-0000-0000-000000000000"];
              this.BindMasterData(userids).then((mainresponse) => {
                response.body.forEach((element: any) => {
                  const docstatus = this.documentStatusData.find(
                    (x) => x.id === element.documentStatus
                  );
                  if (docstatus) {
                    element.documentStatusName = docstatus.displayName;
                  }

                  const storeName = this.storeData.find(
                    (x) => x.id === element.sourceStore
                  );
                  const descstoreName = this.storeData.find(
                    (x) => x.id === element.destinationStore
                  );
                  if (storeName) {
                    element.sourceStoreName = storeName.displayName;
                    element.destinationStoreName = descstoreName.displayName;
                  }

                  const userFullname = this.userData.find(
                    (x) => x.id === element.transferredBy
                  );
                  if (userFullname) {
                    element.transferredByName = userFullname.name;
                  }

                  const offset = this.timezoneData.value.split(":");
                  const utcDateTime = new Date(element.documentDate);
                  const offsetHours = offset[0];
                  const offsetMinutes = offset[1];
                  const selectedTimeZoneDateTime = this.convertToTimeZone(
                    utcDateTime,
                    parseInt(offsetHours),
                    parseInt(offsetMinutes)
                  );
                  const formattedDateTime = this.datePipe.transform(
                    selectedTimeZoneDateTime,
                    this.common.dateTimepipeFormat
                  );

                  element.documentDateShow = formattedDateTime;

                  //element.documentDateShow = this.datePipe.transform(new Date(element.documentDate), this.common.dateTimepipeFormat);
                });
                resolve(response.body);
              });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "StockTransfer.ViewStockTransfer",
      click: (row: any) => {
        this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "StockTransfer.AcceptTransfer",
      click: (row: any) => {
        if (row.receivedStatus == "PENDING") {
          this.acceptTransfer(row);
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.receivedStatus == "PENDING") {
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
        this.printData(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true; // Always enable delete
      },
    },
  ];

  printData(row: any) {
    console.log('Print clicked for row:', row);

    if (!this.stockTransferPrint) {
      console.error('Print component not found');
      return;
    }

    // Set data and wait for all loading to complete
    SwalLoaderUtility.showLoader();
    this.stockTransferPrint.setData(row).then(() => {
      const htmlContent = this.stockTransferPrint.getHtmlContent();
      const headerData = this.stockTransferPrint.headerData();
      const footerData = this.stockTransferPrint.footerData();
      SwalLoaderUtility.hideLoader();
      if (htmlContent) {
        const fullHtmlContent = `${headerData}${htmlContent}${footerData}`;
        const base64String = btoa(unescape(encodeURIComponent(fullHtmlContent)));

        const printData = {
          base64String: base64String,
          format: 'PLANPAPER',
          uuid: row.code || 'STOCK-TRANSFER'
        };

        const modalRef = this.modalService.open(PrintPreviewComponent, {
          size: 'xl',
          backdrop: 'static'
        });

        modalRef.componentInstance.data = printData;
        modalRef.componentInstance.onFormatChange = async (format) => {
          const newData = await this.onFormatChange(format, row);
          if (newData) {
            modalRef.componentInstance.data = newData;
            modalRef.componentInstance.updatePdfView();
          }
        };

        modalRef.result.then((result) => {
          console.log('Modal result:', result);
          if (result && result.action === 'print') {
            console.log('Converting HTML to PDF...');
            this.convertHtmlToPdf(result.data.base64String, row.code);
          }
        }).catch((error) => {
          console.log('Modal dismissed or error:', error);
          SwalLoaderUtility.hideLoader();
        });
      } else {
        console.error('No HTML content received');
      }
    });
  }

  convertHtmlToPdf(htmlBase64: string, documentCode: string) {
    SwalLoaderUtility.showLoader();

    const htmlContent = decodeURIComponent(escape(atob(htmlBase64)));

    // Create a temporary iframe to render HTML
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.left = '-9999px';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (iframeDoc) {
      iframeDoc.open();
      iframeDoc.write(`
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; margin: 5px; padding: 0; }
                @page { size: A4; margin: 5px; }
                @media print {
                  thead { display: table-header-group; }
                  tfoot { display: table-footer-group; }
                  tbody { display: table-row-group; }
                }
                table { width: 100%; border-collapse: collapse; }
              </style>
            </head>
            <body>${htmlContent}</body>
          </html>
        `);
      iframeDoc.close();

      // Use html2canvas and jsPDF to convert to PDF
      setTimeout(() => {
        import('html2canvas').then(html2canvas => {
          import('jspdf').then(({ jsPDF }) => {
            html2canvas.default(iframeDoc.body).then(canvas => {
              const imgData = canvas.toDataURL('image/png');
              const pdf = new jsPDF('p', 'mm', 'a4');
              const imgWidth = 210;
              const pageHeight = 297;
              const imgHeight = (canvas.height * imgWidth) / canvas.width;
              let heightLeft = imgHeight;

              let position = 0;
              pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
              heightLeft -= pageHeight;

              while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
              }

              const pdfBase64 = pdf.output('datauristring').split(',')[1];
              this.fileNameOfPdf = "STOCK-TRANSFER-" + documentCode;
              this.pdfSrc = "data:application/pdf;base64," + pdfBase64;
              this.is64string = true;

              document.body.removeChild(iframe);
            });
          });
        });
      }, 1000);
    }

    SwalLoaderUtility.hideLoader();

  }


  async onFormatChange(format: string, row: any) {
    SwalLoaderUtility.showLoader();
    try {

      await this.stockTransferPrint.setData(row);

      const htmlContent = this.stockTransferPrint.getHtmlContent();
      const headerData = this.stockTransferPrint.headerData();
      const footerData = this.stockTransferPrint.footerData();
      let fullHtmlContent = "";

      if (format && format == "PLANPAPER") {
        fullHtmlContent = `${headerData}${htmlContent}${footerData}`;
      }
      else if (format && format == "LETTERHEAD") {
        fullHtmlContent = `${htmlContent}`;
      }

      const base64String = btoa(unescape(encodeURIComponent(fullHtmlContent)));
      SwalLoaderUtility.hideLoader();

      return {
        base64String: base64String,
        format: format,
        uuid: row.code || 'PO-Requisition'
      };
    } catch (error) {
      console.error('Error in format change:', error);
      SwalLoaderUtility.hideLoader();

      return null;
    }
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  private BindMasterData(userids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.getUserListDistinct(userids),
      ]).then(function (response: any) {
        current.documentStatusData = response[0];
        current.storeData = response[1].value;
        current.userData = response[2];
        resolve();
      });
    });
  }

  redirectToView(row: StockTransferModel) {
    this.router.navigate(["inventory/stocktransfer/edit/" + row.id]);
  }

  acceptTransfer(row: StockTransferModel) {
    row.receivedStatus = "RECEIVED";
    this.stockTransferService.acceptTransfer(row).then((response) => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.SaveMsg")
      );
      this.onBackClick();
    });
  }

  onBackClick() {
    this._router.routeReuseStrategy.shouldReuseRoute = () => false;
    this._router.onSameUrlNavigation = "reload";
    this._router.navigate(["/inventory/stocktransfer"]);
  }

  create() {
    this.router.navigate(["inventory/stocktransfer/create"]);
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}
