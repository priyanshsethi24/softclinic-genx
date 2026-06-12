import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { SharedService } from "../../services/shared.service";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { NgxSpinnerService } from "ngx-spinner";
import { DatePipe } from "@angular/common";
import { HttpResponse } from '@angular/common/http';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: "invt-item-summary-card",
  templateUrl: "./item-summary-card.component.html",
  styleUrls: ["./item-summary-card.component.css"],
})
export class ItemSummaryCardComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  @Input() facilityId: string;
  @Input() storeId: string;
  @Input() fromDate: string;
  @Input() toDate: string;
  @Input() itemId: string;
  @Input() batchNo: string;
  @Input() expiryDate: string;
  @Input() type: string = "summary";
  @Input() rowData: any; // Complete row data

  tableListName: string = "Item-Summary-Card-list";

  constructor(
    public commonmethod: CommonMethod,
    private sharedservice: SharedService,
    private spinner: NgxSpinnerService,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService,
    public activeModal: NgbActiveModal
  ) { }

  ngOnInit(): void {
    this.bindItemSummaryCard();
  }

  onClose(): void {
    this.activeModal.close();
  }

  private transformItemData(item: any) {
    return {
      ...item,
      receiptDate: item.receiptDate
        ? new Date(item.receiptDate).toLocaleDateString('en-GB')
        : "",
      expiryDate: item.expiryDate && item.expiryDate.includes('/')
        ? item.expiryDate
        : item.expiryDate
          ? new Date(item.expiryDate).toLocaleDateString('en-GB')
          : "",
    };
  }

  private bindItemSummaryCard() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("ItemSummaryCardSpinner");
          this.sharedservice
            .getSalesDetailReport(
              filter,
              this.facilityId,
              this.storeId,
              this.fromDate ? this.datepipe.transform(this.fromDate, "yyyy-MM-dd") : null,
              this.toDate ? this.datepipe.transform(this.toDate, "yyyy-MM-dd") : null,
              this.itemId || null,
              this.batchNo || null,
              this.expiryDate ? this.datepipe.transform(this.expiryDate, "yyyy-MM-dd") : null,
              null,
              this.type
            )
            .then((response: HttpResponse<any>) => {
              const transformedData = response.body.map(this.transformItemData.bind(this));
              const updatedResponse = {
                ...response,
                body: transformedData,
              };
              this.spinner.hide("ItemSummaryCardSpinner");
              resolve(updatedResponse);
            })
            .catch((error) => {
              this.spinner.hide("ItemSummaryCardSpinner");
              reject(error);
            });
        })
    );
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;

    const response = await this.ProcessDataMapping(filter);
    const dataToExport = response.body || response;

    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      dataToExport,
      "",
      `${this.type}_${this.rowData?.itemName}_${this.rowData?.expiryDate}`
    );
  }

  private ProcessDataMapping(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      this.sharedservice
        .getSalesDetailReport(
          filter,
          this.facilityId,
          this.storeId,
          this.fromDate ? this.datepipe.transform(this.fromDate, "yyyy-MM-dd") : null,
          this.toDate ? this.datepipe.transform(this.toDate, "yyyy-MM-dd") : null,
          this.itemId || null,
          this.batchNo || null,
          this.expiryDate ? this.datepipe.transform(this.expiryDate, "yyyy-MM-dd") : null,
          null,
          this.type
        )
        .then((response: HttpResponse<any>) => {
          const transformedData = response.body.map(this.transformItemData.bind(this));
          const updatedResponse = {
            ...response,
            body: transformedData,
          };
          resolve(updatedResponse);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "currentStockSummary.ItemName",
      name: "itemName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdditiveFixative.Type",
      name: "type",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdditiveFixative.Type",
      name: "type",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientSupplierStoreEmployee",
      name: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillAdjustmentDeposit.ReceiptDate",
      name: "receiptDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Item.BatchNumber",
      name: "batchNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GoodsReceipt.ExpiryDate",
      name: "expiryDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GoodsReceipt.Qty",
      name: "qty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PORequisition.UserName",
      name: "userName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
