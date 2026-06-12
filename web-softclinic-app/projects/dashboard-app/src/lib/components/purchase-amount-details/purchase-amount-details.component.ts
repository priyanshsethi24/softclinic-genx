import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import {
  CommonMethod,
  CsvExportService,
  Filter,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { HttpResponse } from "@angular/common/http";
import { DatePipe } from "@angular/common";

@Component({
  selector: "widget-purchase-amount-details",
  templateUrl: "./purchase-amount-details.component.html",
  styleUrls: ["./purchase-amount-details.component.css"],
})
export class PurchaseAmountDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Purchase-Amount-Details-list";
  @Input() FacilityId: string;
  @Input() fromDate: string;
  @Input() toDate: string;
  @Input() timezoneData: any;
  @Input() convertToTimeZone: (date: Date, offsetHours: number, offsetMinutes: number) => Date;

  constructor(
    public sharedService: SharedService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod,
    private spinner: NgxSpinnerService,
    private csvexportservice: CsvExportService
  ) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'E') {
      event.preventDefault();
      this.ExportCSV(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      const modal = document.querySelector('.modal.show');
      if (modal) {
        const closeButton = modal.querySelector('button.close') as HTMLElement;
        if (closeButton) {
          closeButton.click();
        }
      }
    }
  }

  ngOnInit(): void {
    this.prepareDataSource();
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    const response = await this.ProcessDataMapping(filter);
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      response.body,
      "",
      "Purchase Amount Details"
    );
  }

  // async ExportCSV(event: any) {
  //   const filter = new Filter();
  //   filter.page = 1;

  //   // Check the selected filter type
  //   if(this.VisitType === 'INPATIENT') {
  //     filter.page = 1;
  //     filter.perPage = this.tableComponent.totalCount;
  //     const response = await this.ProcessDataMapping(filter);
  //     this.csvexportservice.exportFileData(this.infodetailColumns, response.body, '', 'InPatient Receipts Details');
  //   } else if(this.VisitType === 'OUTPATIENT') {
  //     filter.page = 1;
  //     filter.perPage = this.tableComponent.totalCount;
  //     const response = await this.ProcessDataMapping(filter);
  //     this.csvexportservice.exportFileData(this.infodetailColumns, response.body, '', 'Outpatient Receipts Details');
  //   } else {
  //     console.error('Invalid filter type:', this.VisitType);
  //   }
  // }

  prepareDataSource(): void {
    this.spinner.show("IPOPReceiptsSpinner");

    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("IPOPReceiptsSpinner");
            resolve(response);
          });
        })
    );
    // this.tableComponent.refresh();
  }

  ProcessDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const frmdt = this.datepipe.transform(
        this.fromDate,
        "yyyy-MM-dd HH:mm:ss"
      );
      const todt = this.datepipe.transform(this.toDate, "yyyy-MM-dd HH:mm:ss");
      this.sharedService
        .fetchGetAllPurchaseAmount(frmdt, todt, filter, this.FacilityId)
        .then((response: HttpResponse<any>) => {
          const transformedData = {
            ...response,
            body: response.body.map(this.transformServiceGroupData.bind(this)),
          };
          resolve(transformedData);
        })
        .catch((error) => {
          console.error("Error fetching service group data:", error);
          reject(error);
        });
    });
  }

  transformServiceGroupData(item: any): any {
    return {
      // purchaseOrderDate: this.datepipe.transform(
      //   item.purchaseOrderDate,
      //   this.commonmethod.dateTimepipeFormat
      // ),
      purchaseOrderDate: this.getFormattedDate(item.purchaseOrderDate),
      storeName: item.storeName,
      facilityName: item.facilityName,
      purchaseOrderType: item.purchaseOrderType,
      vendorName: item.vendorName,
      itemName: item.itemName,
      uomName: item.uomName,
      receivedQty: item.receivedQty,
      purchaseRate: item.purchaseRate,
      taxPercentage: item.taxPercentage,
      discountAmount: item.discountAmount,
      purchaseAmount: item.purchaseAmount,
    };
  }

  getFormattedDate(date: any): string {
    if (this.timezoneData && this.convertToTimeZone) {
      const offset = this.timezoneData.value.split(":");
      const utcDateTime = new Date(date);
      const offsetHours = parseInt(offset[0]);
      const offsetMinutes = parseInt(offset[1]);
      const selectedTimeZoneDateTime = this.convertToTimeZone(
        utcDateTime,
        offsetHours,
        offsetMinutes
      );
      return this.datepipe.transform(
        selectedTimeZoneDateTime,
        "dd/MM/yyyy hh:mm:ss a"
      );
    }
    return this.datepipe.transform(
      date,
      "dd/MM/yyyy hh:mm:ss a"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "PurchaseOrder.PurchaseOrderDate",
      name: "purchaseOrderDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.StoreName",
      name: "storeName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Facility.FacilityName",
      name: "facilityName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.PurchaseOrderType",
      name: "purchaseOrderType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Commissions.VendorName",
      name: "vendorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyReturn.ItemName",
      name: "itemName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyReturn.UOMName",
      name: "uomName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GoodsReceipt.ReceivedQty",
      name: "receivedQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GoodsReceipt.PurchaseRate1",
      name: "purchaseRate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Pharmacy.TaxPercentage",
      name: "taxPercentage",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ModeOfPayment.DiscountAmount",
      name: "discountAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GoodsReceipt.PurchaseAmount",
      name: "purchaseAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
