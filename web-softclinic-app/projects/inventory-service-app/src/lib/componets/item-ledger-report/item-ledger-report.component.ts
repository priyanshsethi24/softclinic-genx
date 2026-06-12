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
} from "pck-general-components";
import { NgxSpinnerService } from "ngx-spinner";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { HttpResponse } from '@angular/common/http';

@Component({
  selector: "invt-item-ledger-report",
  templateUrl: "./item-ledger-report.component.html",
  styleUrls: ["./item-ledger-report.component.css"],
})
export class ItemLedgerReportComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Item-Ledger-Report-list";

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
    public translationService: ResourceTranslationService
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

    this.bindItemLedgerReport();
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
    this.batchNo = "";
    this.itemId = "";
    this.expiryDate = "";
    this.bindItemLedgerReport();

    this.formGroup.patchValue({
      FromDate: "",
      ToDate: "",
      BatchNo: "",
      ExpiryDate: "",
      FacilityName: this.facilityId,
      StoreName: this.storeId
    });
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
      `ItemLedgerReportDetails_${this.getDateRange()}`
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

  private bindItemLedgerReport() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("ItemLedgerReportSpinner");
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
              null
            )
            .then((response: HttpResponse<any>) => {
              const transformedData = response.body.map(this.transformItemData.bind(this));
              const updatedResponse = {
                ...response,
                body: transformedData,
              };
              this.spinner.hide("ItemLedgerReportSpinner");
              resolve(updatedResponse);
            })
            .catch((error) => {
              this.spinner.hide("ItemLedgerReportSpinner");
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
      label: "BillAdjustmentDeposit.ReceiptNo",
      name: "receiptNo",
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
      label: "GoodsReceipt.InQty",
      name: "inQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GoodsReceipt.OutQty",
      name: "outQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GoodsReceipt.ClosingQty",
      name: "closingQty",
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
    {
      label: "PORequisition.UserName",
      name: "userName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

  ];
}
