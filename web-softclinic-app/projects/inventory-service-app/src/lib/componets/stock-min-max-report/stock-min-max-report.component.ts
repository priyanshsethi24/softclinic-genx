import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { HttpResponse } from "@angular/common/http";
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
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { SharedService } from "../../services/shared.service";

/** Row shape from Stockledger/GetItemStock (API DTO). */
export interface ItemStockMinMaxRow {
  itemId?: string;
  minQty?: number;
  maxQty?: number;
  qty?: number;
  itemName?: string;
  type?: string;
}

@Component({
  selector: "invt-stock-min-max-report",
  templateUrl: "./stock-min-max-report.component.html",
  styleUrls: ["./stock-min-max-report.component.css"],
})
export class StockMinMaxReportComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Stock-Min-Max-Report-list";

  storeData: any[] = [];
  facilityData: any[] = [];
  storeId: string;
  facilityId: string;
  itemId = "";

  formGroup = new FormGroup({
    StoreName: new FormControl(""),
    FacilityName: new FormControl(""),
  });

  constructor(
    public commonmethod: CommonMethod,
    private sharedService: SharedService,
    private spinner: NgxSpinnerService,
    private csvExportService: CsvExportService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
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
    const userId = this.commonmethod.getTokenValue("UserId");
    if (userId) {
      try {
        const response = await this.sharedService.getSystemSetting(userId);
        if (response) {
          this.facilityId = response.facilityId;
          this.storeId = response.storeId;
          this.syncFacilityStoreControls();
        }
      } catch (e) {
        console.error("Error loading system settings:", e);
      }
    }

    this.sharedService.getStoreList("", "").then((response: any) => {
      this.storeData = response.value || [];
      this.syncFacilityStoreControls();
    });
    this.sharedService.getFacilityList("", "").then((response: any) => {
      this.facilityData = response.value || [];
      this.syncFacilityStoreControls();
    });

    this.bindTable();
  }

  selectStoreChangeHandler(event: string) {
    this.storeId = event;
    this.syncFacilityStoreControls();
  }

  selectFacilityChangeHandler(event: string) {
    this.facilityId = event;
    this.syncFacilityStoreControls();
  }

  search() {
    if (!this.facilityId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Facility.FacilityName") ||
        "Please select a facility",
      );
      return;
    }
    if (!this.storeId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.StoreRequired") ||
        "Please select a store",
      );
      return;
    }

    SwalLoaderUtility.showLoader();
    this.tableComponent
      .refresh()
      .then((rows: any) => {
        SwalLoaderUtility.hideLoader();
        if (!rows || !rows.length) {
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
        console.error(error);
      });
  }

  clearData() {
    this.itemId = "";
    this.tableComponent?.refresh();
  }

  onFilterSelect(event: any) {
    const selected = event.selected as CommonDropdownModel;
    if (event.columnName === "itemName") {
      this.itemId = selected ? selected.id : "";
    }
    this.tableComponent.refresh();
  }

  private ProcessDataMapping(filter: Filter): Promise<HttpResponse<any>> {
    if (!this.facilityId || !this.storeId) {
      return Promise.resolve({ body: [] } as HttpResponse<any>);
    }
    return new Promise((resolve, reject) => {
      this.sharedService
        .getItemStock(filter, this.facilityId, this.storeId, this.itemId)
        .then((response: HttpResponse<any>) => resolve(response))
        .catch(reject);
    });
  }

  private bindTable() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("StockMinMaxReportSpinner");
          this.ProcessDataMapping(filter)
            .then((response: HttpResponse<any>) => {
              this.spinner.hide("StockMinMaxReportSpinner");
              resolve(response);
            })
            .catch((err) => {
              this.spinner.hide("StockMinMaxReportSpinner");
              reject(err);
            });
        }),
    );
  }

  async ExportCSV() {
    SwalLoaderUtility.showLoader();
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount || 10000;
    try {
      const response = await this.ProcessDataMapping(filter);
      const data = response.body || [];
      this.csvExportService.exportFileData(
        this.exportColumns,
        Array.isArray(data) ? data : [],
        "",
        "StockMinMaxReport",
      );
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  exportColumns: TableColumn[] = [
    { label: "currentStockSummary.ItemName", name: "itemName", visible: true, isDefaultColumn: true, isFilterAllowed: true },
    { label: "AdditiveFixative.Type", name: "type", visible: true, isDefaultColumn: true, isFilterAllowed: false },
    { label: "StockingParameter.MinimumStock", name: "minQty", visible: true, isDefaultColumn: true, isFilterAllowed: false },
    { label: "StockingParameter.MaximumStock", name: "maxQty", visible: true, isDefaultColumn: true, isFilterAllowed: false },
    { label: "currentStockSummary.CurrentStockQty", name: "qty", visible: true, isDefaultColumn: true, isFilterAllowed: false },
  ];
}
