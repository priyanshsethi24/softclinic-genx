import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { PORequisitionModel } from "../../models/po-requisition-model";
import { Router } from "@angular/router";
import { PORequisitionService } from "../../services/po-requisition-service";
import { DatePipe } from "@angular/common";
import { SharedService } from "../../services/shared.service";
import { FormControl, FormGroup } from "@angular/forms";
import { faFilter } from "@fortawesome/free-solid-svg-icons";
import { PoRequisitionPrintComponent } from "./po-requisition-print/po-requisition-print.component";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { PrintPreviewComponent } from "../print-preview/print-preview.component";
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
  selector: "invt-po-requisition",
  templateUrl: "./po-requisition.component.html",
  styleUrls: ["./po-requisition.component.css"],
})
export class PoRequisitionComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("printPoRequisitionOrder", { static: true })
  printPoRequisitionOrder: PoRequisitionPrintComponent;

  item: PORequisitionModel = new PORequisitionModel();
  @Input() tableListName: string = "PO-Requisition-list";
  faFilter = faFilter;
  documentStatusData: any;
  storeData: any;
  userData: any;
  showFilter: boolean = false;
  fromdate: any = "";
  todate: any = "";
  storeId: any = "";
  userId: any;
  configuarationData: any;
  timezoneData: any;
  facilityId: any;
  documentStatus: string = "";

  // Print modal properties
  contentdata: string;
  htmlHeaderData: any;
  pdfFileName: any;
  fileNameOfPdf: string;
  footerImage: any;
  isPopupOpen: boolean = false;
  pdfSrc: any;
  is64string: any;

  formGroup = new FormGroup({
    fromdate: new FormControl(null),
    todate: new FormControl(null),
    storeId: new FormControl(null),
    documentStatus: new FormControl(null),
  });

  constructor(
    private router: Router,
    public common: CommonMethod,
    public poRequisitionService: PORequisitionService,
    private datePipe: DatePipe,
    private _router: Router,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService,
    private modalService: NgbModal
  ) { }

  async ngOnInit() {
    this.prepareDataSource();

    this.userId = this.common.getTokenValue("UserId");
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
          this.poRequisitionService
            .getPORequisitionData(
              filter,
              this.fromdate,
              this.todate,
              this.storeId,
              this.documentStatus,
              selectedId
            )
            .then((response: any) => {
              var userids =
                response.body.length > 0
                  ? response.body.map((x) => x.requestedBy)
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
                    (x) => x.id === element.store
                  );

                  if (storeName) {
                    element.storeName = storeName.displayName;
                  }

                  const userFullname = this.userData.find(
                    (x) => x.id === element.requestedBy
                  );
                  if (userFullname) {
                    element.requestedByName = userFullname.name;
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
      title: "PORequisition.View",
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
      title: "PORequisition.Approve",
      click: (row: any) => {
        this.approveRequest(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.documentStatus == "DOCUMENTAPPROVED") {
          return false;
        } else {
          return true;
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

    if (!this.printPoRequisitionOrder) {
      console.error('Print component not found');
      return;
    }

    // Set data and wait for all loading to complete
    SwalLoaderUtility.showLoader();
    this.printPoRequisitionOrder.setData(row).then(() => {
      const htmlContent = this.printPoRequisitionOrder.getHtmlContent();
      const headerData = this.printPoRequisitionOrder.headerData();
      const footerData = this.printPoRequisitionOrder.footerData();
      SwalLoaderUtility.hideLoader();
      if (htmlContent) {
        const fullHtmlContent = `<div class="header">${headerData}</div><div class="content">${htmlContent}</div><div class="footer">${footerData}</div>`;
        const base64String = btoa(unescape(encodeURIComponent(fullHtmlContent)));

        const printData = {
          base64String: base64String,
          format: 'PLANPAPER',
          uuid: row.code || 'PO-Requisition'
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
    // const htmlContent = decodeURIComponent(escape(atob(htmlBase64)));

    // // Create a new window for printing
    // const printWindow = window.open('', '_blank', 'width=800,height=600');

    // printWindow.document.write(`
    //   <html>
    //     <head>
    //       <title>PO Requisition</title>
    //       <style>
    //         body { font-family: Arial, sans-serif; margin: 0; padding: 0; }
    //         @page { size: A4; margin: 0; }
    //         .page-header { position: fixed; top: 0; left: 0; right: 0; height: 150px; background: white; z-index: 1000;}
    //         .page-footer { position: fixed; bottom: 0; left: 0; right: 0; height: 150px; background: white; z-index: 1000;}
    //         .footer { position: fixed; bottom: 0; left: 0; right: 0; z-index: 999; }
    //         .header { position: fixed; top: 0; left: 0; right: 0; z-index: 999; }
    //         .content { 
    //           margin-top: 160px 0px; 
    //           padding: 10px;
    //           overflow: hidden;
    //           z-index: 1;
    //         }
    //         .content.with-header { margin-top: 160px; margin-bottom: 160px; }
    //         table { width: 100%; border-collapse: collapse; }
    //         @media print {
    //           .page-header { position: fixed; top: 0; z-index: 1000; }
    //           .page-footer { position: fixed; bottom: 0; z-index: 1000; }
    //           .footer { position: fixed; bottom: 0; z-index: 999; }
    //           .header { position: fixed; top: 0; z-index: 999; }
    //           .content { 
    //             margin-top: 160px; 
    //             margin-bottom: 160px;
    //             overflow: hidden;
    //             z-index: 1;
    //           }
    //           thead { display: table-header-group; }
    //           tfoot { display: table-footer-group; }
    //           tbody { display: table-row-group; }
    //         }
    //       </style>
    //     </head>
    //     <body>
    //       ${htmlContent}
    //     </body>
    //   </html>
    // `);

    // printWindow.document.close();
    // printWindow.focus();

    // setTimeout(() => {
    //   printWindow.print();
    //   printWindow.close();
    // }, 250);
    const html = decodeURIComponent(escape(atob(htmlBase64)));

    const iframe = document.createElement('iframe');

    iframe.style.position = 'absolute';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';

    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;

    doc.open();

    doc.write(`
     <html>
         <head>
           <title>PO Requisition</title>
           <style>
             * { margin: 0; padding: 0; box-sizing: border-box; }
             body { font-family: Arial, sans-serif; padding: 20px; background: #f5f5f5; min-height: 100vh; overflow-y: auto; }
             .container { width: 95%; max-width: 1200px; margin: 0 auto; background: white; padding: 40px; box-shadow: 0 0 10px rgba(0,0,0,0.1); min-height: 100vh; }
             @page { size: A4; margin-bottom:160px}
             .page-header { position: fixed; top: 0; left: 0; right: 0; height: 150px; background: white; z-index: 1000;}
             .page-footer { position: fixed; bottom: 0; left: 0; right: 0; height: 150px; background: white; z-index: 1000;}
             .footer { position: fixed; bottom: 0; left: 0; right: 0; z-index: 999; text-align: center; margin-top: 40px; padding-top: 20px; border-top: 2px solid #e0e0e0; color: #666; font-size: 12px; }
             .header { position: fixed; top: 0; left: 0; right: 0; z-index: 999; text-align: center; border-bottom: 3px solid #2196F3; padding-bottom: 20px; margin-bottom: 30px; }
             .header h1 { color: #2196F3; font-size: 28px; margin-bottom: 10px; }
             .header p { color: #666; font-size: 12px; }
             .content { 
              margin:160px 0px;
               overflow: hidden;
               z-index: 1;
             }
             .content.with-header {margin:160px 0px;}
             .section { margin-bottom: 30px; }
             .section-title { background: #2196F3; color: white; padding: 10px 15px; font-size: 16px; font-weight: bold; margin-bottom: 15px; }
             .info-table { width: 100%; border-collapse: collapse; }
             .info-table tr { border-bottom: 1px solid #e0e0e0; }
             .info-table td { padding: 12px 15px; }
             .info-table td:first-child { font-weight: bold; width: 200px; color: #555; }
             .info-table td:last-child { color: #333; }
             .cost-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
             .cost-table th { background: #64B5F6; color: white; padding: 10px; text-align: left; }
             .cost-table td { padding: 10px; border-bottom: 1px solid #e0e0e0; }
             .cost-table tr:hover { background: #f5f5f5; }
             table { width: 100%; border-collapse: collapse; }
             @media print {
               body { background: white; }
               .container { box-shadow: none; }
             }
           </style>
         </head>
         <body>
           ${html}
         </body>
       </html>
`);
    // @media print {
    //                .page-header { position: fixed; top: 0; z-index: 1000; }
    //                .page-footer { position: fixed; bottom: 0; z-index: 1000; }
    //                .footer { position: fixed; bottom: 0; z-index: 999; }
    //                .header { position: fixed; top: 0; z-index: 999; }
    //                .content { 
    //                   margin:160px 0px;
    //                }
    doc.close();

    iframe.contentWindow?.focus();

    setTimeout(() => {
      iframe.contentWindow?.print();
    }, 500);
  }


  async onFormatChange(format: string, row: any) {
    SwalLoaderUtility.showLoader();
    try {

      await this.printPoRequisitionOrder.setData(row);

      const htmlContent = this.printPoRequisitionOrder.getHtmlContent();
      const headerData = this.printPoRequisitionOrder.headerData();
      const footerData = this.printPoRequisitionOrder.footerData();
      let fullHtmlContent = "";

      if (format && format == "PLANPAPER") {
        fullHtmlContent = `<div class="header">${headerData}</div><div class="content">${htmlContent}</div><div class="footer">${footerData}</div>`;
      }
      else if (format && format == "LETTERHEAD") {
        fullHtmlContent = `<div class="page-header"></div><div class="content with-header">${htmlContent}</div><div class="page-footer"></div>`;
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

  redirectToView(row: PORequisitionModel) {
    this.router.navigate(["inventory/porequisition/edit/" + row.id + "/false"]);
  }

  approveRequest(row: PORequisitionModel) {
    this.router.navigate(["inventory/porequisition/edit/" + row.id + "/true"]);
  }

  create() {
    this.router.navigate(["inventory/porequisition/create"]);
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") {
      if (datevalue._d == undefined) {
        this.fromdate = datevalue;
      } else {
        this.fromdate = datevalue._d.toDateString();
      }
      if (this.fromdate == null || this.fromdate == undefined) {
        this.fromdate = "";
      }
    }
    if (fieldName === "ToDate") {
      if (datevalue._d == undefined) {
        this.todate = datevalue;
      } else {
        this.todate = datevalue._d.toDateString();
      }
      if (this.todate == null || this.todate == undefined) {
        this.todate = "";
      }
    }
  }

  onFilterSelect() {
    this.showFilter = !this.showFilter;
    if (this.showFilter) {
      let userId = this.common.getTokenValue("UserId");
      this.sharedService.getUserPreference(userId).then((response: any) => {
        this.fromdate = new Date();
        this.todate = new Date();
        if (response != null) {
          this.storeId =
            response.storeId && response.storeId != null
              ? response.storeId
              : null;
        }
      });
    } else {
      this.fromdate = this.todate = this.storeId = this.documentStatus = "";
      this.tableComponent.refresh();
    }
  }

  search() {
    this.tableComponent.refresh();
  }

  onStoreChange(event) {
    this.storeId = event;
  }

  onDocumentStatusChange(event) {
    this.documentStatus = event;
  }
}
