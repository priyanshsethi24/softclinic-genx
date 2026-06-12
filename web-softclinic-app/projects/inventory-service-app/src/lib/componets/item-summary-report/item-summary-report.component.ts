import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { SharedService } from "../../services/shared.service";
import { FormControl, FormGroup } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  FormValidationService,
  ResourceTranslationService,
  TableColumn,
  TableComponent,
  TableActionColumn,
} from "pck-general-components";
import { NgxSpinnerService } from "ngx-spinner";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { HttpResponse } from '@angular/common/http';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ItemSummaryCardComponent } from '../item-summary-card/item-summary-card.component';

@Component({
  selector: "invt-item-summary-report",
  templateUrl: "./item-summary-report.component.html",
  styleUrls: ["./item-summary-report.component.css"],
})
export class ItemSummaryReportComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Item-Summary-Report-list";

  storeData: any = [];
  facilityData: any = [];
  fromDate: any = new Date();
  toDate: any = new Date();
  storeId: string;
  facilityId: string;
  itemId: string = "";
  batchNo: string = "";
  expiryDate: any = "";

  formGroup = new FormGroup({
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    StoreName: new FormControl(""),
    FacilityName: new FormControl(""),
    BatchNo: new FormControl(""),
    ExpiryDate: new FormControl(""),
  });

  constructor(
    public commonmethod: CommonMethod,
    private sharedservice: SharedService,
    private spinner: NgxSpinnerService,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private modalService: NgbModal
  ) { }

  private syncFacilityStoreControls() {
    this.formGroup.controls["FacilityName"].setValue(this.facilityId ?? "", {
      emitEvent: false,
    });
    this.formGroup.controls["StoreName"].setValue(this.storeId ?? "", {
      emitEvent: false,
    });
  }

  async ngOnInit(): Promise<void> {
    this.fromDate = new Date();
    this.toDate = new Date();

    const userId = this.commonmethod.getTokenValue("UserId");
    if (userId) {
      try {
        const response = await this.sharedservice.getSystemSetting(userId);
        if (response) {
          this.facilityId = response.facilityId;
          this.storeId = response.storeId;
          this.syncFacilityStoreControls();
        }
      } catch (error) {
        console.error('Error loading system settings:', error);
      }
    }

    this.sharedservice.getStoreList("", "").then((response: any) => {
      this.storeData = response.value;
      this.syncFacilityStoreControls();
    });

    this.sharedservice.getFacilityList("", "").then((response: any) => {
      this.facilityData = response.value;
      this.syncFacilityStoreControls();
    });

    this.bindItemSummaryReport();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "shopping_cart",
      title: "Purchase Details",
      click: (row: any) => {
        this.onColumnClick(row, 'Purchase Item');
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.purchaseQty && row.purchaseQty > 0;
      },
    },
    {
      icon: "add_circle",
      title: "Stock In Details",
      click: (row: any) => {
        this.onColumnClick(row, 'Stock In Adjustment');
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.stockInAdjQty && row.stockInAdjQty > 0;
      },
    },
    {
      icon: "keyboard_return",
      title: "Purchase Return Details",
      click: (row: any) => {
        this.onColumnClick(row, 'Purchase Return');
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.purchaseReturnQty && row.purchaseReturnQty > 0;
      },
    },
    {
      icon: "point_of_sale",
      title: "Sales Details",
      click: (row: any) => {
        this.onColumnClick(row, 'Sales Item');
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.salesQty && row.salesQty > 0;
      },
    },
    {
      icon: "undo",
      title: "Sales Return Details",
      click: (row: any) => {
        this.onColumnClick(row, 'Sales Return');
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.salesReturnQty && row.salesReturnQty > 0;
      },
    },
    {
      icon: "input",
      title: "Stock Receive Details",
      click: (row: any) => {
        this.onColumnClick(row, 'Stock Receive');
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.stockReciveQty && row.stockReciveQty > 0;
      },
    },
    {
      icon: "swap_horiz",
      title: "Stock Transfer Details",
      click: (row: any) => {
        this.onColumnClick(row, 'Stock Transfer');
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.stockTransferQty && row.stockTransferQty > 0;
      },
    },
    {
      icon: "remove_circle",
      title: "Stock Consumption Details",
      click: (row: any) => {
        this.onColumnClick(row, 'Stock Consumption');
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.stockConsumptionQty && row.stockConsumptionQty > 0;
      },
    },
    {
      icon: "remove",
      title: "Stock Out Details",
      click: (row: any) => {
        this.onColumnClick(row, 'Stock Out Adjustment');
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.stockOutAdjQty && row.stockOutAdjQty > 0;
      },
    }
  ];

  onColumnClick(row: any, columnType: string) {
    console.log('Column clicked!', row, columnType);

    const modalRef = this.modalService.open(ItemSummaryCardComponent, {
      size: 'xl',
      backdrop: 'static'
    });

    // Convert expiry date from dd/MM/yyyy to yyyy-MM-dd
    let formattedExpiryDate = null;
    if (row.expiryDate) {
      const [day, month, year] = row.expiryDate.split('/');
      formattedExpiryDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }

    modalRef.componentInstance.facilityId = this.facilityId;
    modalRef.componentInstance.storeId = this.storeId;
    modalRef.componentInstance.fromDate = null;
    modalRef.componentInstance.toDate = null;
    modalRef.componentInstance.itemId = row.itemId || null;
    modalRef.componentInstance.batchNo = row.batchNumber || null;
    modalRef.componentInstance.expiryDate = formattedExpiryDate;
    modalRef.componentInstance.type = columnType;
    modalRef.componentInstance.rowData = row;
  }


  onDateChange(datevalue, fieldName) {
    let localDate = new Date(datevalue);
    let formateddate = `${localDate.getFullYear()}-${(localDate.getMonth() + 1)
      .toString()
      .padStart(2, "0")}-${localDate.getDate().toString().padStart(2, "0")}`;

    if (fieldName === "FromDate") {
      this.fromDate = formateddate;
    } else if (fieldName === "ToDate") {
      this.toDate = formateddate;
    }
  }

  onExpiryDateChange(datevalue) {
    let localDate = new Date(datevalue);
    this.expiryDate = `${localDate.getFullYear()}-${(localDate.getMonth() + 1)
      .toString()
      .padStart(2, "0")}-${localDate.getDate().toString().padStart(2, "0")}`;
  }

  selectStoreChangeHandler(event) {
    this.storeId = event;
    this.syncFacilityStoreControls();
  }

  selectFacilityChangeHandler(event) {
    this.facilityId = event;
    this.syncFacilityStoreControls();
  }

  onBatchNoChange(event) {
    this.batchNo = event.target.value;
  }

  search() {
    if (!this.facilityId) {
      this.formValidationService.showFailerToast("Please select a facility");
      return;
    }

    if (!this.storeId) {
      this.formValidationService.showFailerToast("Please select a store");
      return;
    }

    SwalLoaderUtility.showLoader();

    this.tableComponent
      .refresh()
      .then((response) => {
        SwalLoaderUtility.hideLoader();
        if (response && response.length > 0) {
        } else {
          Swal.fire({
            icon: "error",
            title: "No Data Found!",
            text: "No data available for the selected filters.",
          });
        }
      })
      .catch((error) => {
        SwalLoaderUtility.hideLoader();
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Failed to fetch data. Please try again later.",
        });
        console.error("Error fetching data:", error);
      });
  }

  clearData() {
    this.fromDate = "";
    this.toDate = "";
    this.storeId = "";
    this.facilityId = "";
    this.batchNo = "";
    this.itemId = "";
    this.expiryDate = "";
    this.formGroup.reset();
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;

    if (event.columnName === "itemName") {
      if (selectedColumn) this.itemId = selectedColumn.id;
      else this.itemId = "";
    }

    this.tableComponent.refresh();
  }

  private ProcessDataMapping(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      this.sharedservice
        .getSummaryReport(
          filter,
          this.facilityId,
          this.storeId,
          this.fromDate ? this.datepipe.transform(this.fromDate, "yyyy-MM-dd") : null,
          this.toDate ? this.datepipe.transform(this.toDate, "yyyy-MM-dd") : null,
          this.itemId || null,
          this.batchNo || null,
          this.expiryDate ? this.datepipe.transform(this.expiryDate, "yyyy-MM-dd") : null,
          null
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
      `ItemSummaryReport_${this.getDateRange()}`
    );
  }

  private getDateRange(): string {
    const fromMonth = this.fromDate ? new Date(this.fromDate).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : null;
    const toMonth = this.toDate ? new Date(this.toDate).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : null;

    if (fromMonth && toMonth) {
      return `${fromMonth}_to_${toMonth}`;
    } else if (fromMonth) {
      return `from_${fromMonth}`;
    } else if (toMonth) {
      return `to_${toMonth}`;
    } else {
      return ' ';
    }
  }

  transformItemData(item: any) {
    return {
      ...item,
      expiryDate: item.expiryDate && item.expiryDate.includes('/')
        ? item.expiryDate
        : item.expiryDate
          ? new Date(item.expiryDate).toLocaleDateString('en-GB')
          : "",
    };
  }

  private bindItemSummaryReport() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("ItemSummaryReportSpinner");
          this.sharedservice
            .getSummaryReport(
              filter,
              this.facilityId,
              this.storeId,
              this.fromDate ? this.datepipe.transform(this.fromDate, "yyyy-MM-dd") : null,
              this.toDate ? this.datepipe.transform(this.toDate, "yyyy-MM-dd") : null,
              this.itemId || null,
              this.batchNo || null,
              this.expiryDate ? this.datepipe.transform(this.expiryDate, "yyyy-MM-dd") : null,
              null
            )
            .then((response: HttpResponse<any>) => {
              const transformedData = response.body.map(this.transformItemData.bind(this));
              const updatedResponse = {
                ...response,
                body: transformedData,
              };
              this.spinner.hide("ItemSummaryReportSpinner");
              resolve(updatedResponse);
            })
            .catch((error) => {
              this.spinner.hide("ItemSummaryReportSpinner");
              reject(error);
            });
        })
    );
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
      label: "PurchaseOrder.PurchaseQty",
      name: "purchaseQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.StockInAdjustment",
      name: "stockInAdjQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.PrReturnQty",
      name: "purchaseReturnQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.SalesQty",
      name: "salesQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.SalesReturnQty",
      name: "salesReturnQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.StockReciveQty",
      name: "stockReciveQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.StockTransferQty",
      name: "stockTransferQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.StockConsumptionQty",
      name: "stockConsumptionQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.StockOutAdjustment",
      name: "stockOutAdjQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Settlement.TotalIn",
      name: "totalIn",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Settlement.TotalOut",
      name: "totalOut",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GoodsReceipt.BalanceQty",
      name: "balanceQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
