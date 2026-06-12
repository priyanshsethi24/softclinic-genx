import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { Observable, Subject } from "rxjs";
import { ItemClosingStockDetailsModel } from "../../../models/item-closing-stock-details-model";
import { SharedService } from "../../../services/shared.service";
import { FormControl, FormGroup } from "@angular/forms";
import { ItemService } from "../../../services/ItemService";
import { NgxSpinnerService } from "ngx-spinner";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { DatePipe } from "@angular/common";

@Component({
  selector: "invt-current-stock-summary",
  templateUrl: "./current-stock-summary.component.html",
  styleUrls: ["./current-stock-summary.component.css"],
})
export class CurrentStockSummaryComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Current-Stock-Summary-list";
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  @ViewChild("StoreDLL") public StoreDLLComponent: MatSelectComponent;

  item: ItemClosingStockDetailsModel = new ItemClosingStockDetailsModel();
  submitted = false;

  itemList: CommonDropdownModel[] = [];
  categoryData: CommonDropdownModel[] = [];

  itamData: any;
  getItemsCategoryData: any;
  getUomadata: any;
  locationTypeSTORE: any;
  isExport: boolean;

  storeData: any = [];
  storeId: string;
  itemid: string = "";
  facilityId: string;
  visittype: string = "stocksummary";

  constructor(
    public common: CommonMethod,
    public commonmethod: CommonMethod,
    public sharedService: SharedService,
    public itemService: ItemService,
    private datePipe: DatePipe,
    private spinner: NgxSpinnerService,
    private csvexportservice: CsvExportService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) {}

  formGroup = new FormGroup({
    Name: new FormControl(""),
    Hospital: new FormControl(""),
    Store: new FormControl(""),
  });

  private syncStoreControl() {
    const id = this.item?.storeId ?? this.storeId ?? "";
    this.formGroup.controls["Store"].setValue(id || null, { emitEvent: false });
  }

  ngOnInit(): void {
    this.sharedService.getFacilityList("", "").then((response: any) => {
      this.hospitalComponent.setDataSource(response.value);
    });

    this.sharedService.getStoreMaster("", "").then((response: any) => {
      this.StoreDLLComponent.setDataSource(response.value);
      this.item.storeId = this.StoreDLLComponent.selected;
      this.syncStoreControl();
    });

    this.item.userId = this.commonmethod.getTokenValue("UserId");
    if (this.item.userId) {
      this.sharedService.getSystemSetting(this.item.userId).then((response) => {
        if (response) {
          this.item = response;
          this.storeId = response.storeId;
          this.facilityId = this.item.facilityId;
          this.syncStoreControl();
        } else {
          this.sharedService.getFacilityList("", "").then((response: any) => {
            this.hospitalComponent.setDataSource(response.value);
          });
        }
      });
    }
    this.bindStockExpirReport();
  }

  selectstoreIdHandler(event) {
    this.storeId = event;
    this.item.storeId = event;
    this.syncStoreControl();
  }
  selectChangeHandler(event) {
    this.facilityId = event;
    this.item.facilityId = event;
  }

  search() {
    if (!this.item.storeId || !this.storeId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.StoreRequired")
      );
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
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Failed to fetch data. Please try again later.",
        });
        console.error("Error fetching data:", error);
      });

    SwalLoaderUtility.hideLoader();
  }

  clearData() {
    this.storeId = "";
    this.item.storeId = "";
    this.formGroup.controls["Store"].setValue(null);
  }

  private bindStockExpirReport() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("StockExpiryReportSpinner");
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("StockExpiryReportSpinner");
              resolve(response);
            })
            .catch((error) => {
              this.spinner.hide("StockExpiryReportSpinner");
              reject(error);
            });
        })
    );
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;

    if (event.columnName === "itemName") {
      if (selectedColumn) this.itemid = selectedColumn.id;
      else this.itemid = "";
    }

    this.tableComponent.refresh();
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        SwalLoaderUtility.showLoader();

        if (!this.storeId) {
          this.storeId = "00000000-0000-0000-0000-000000000000";
        }

        if (!this.facilityId) {
          this.facilityId = "00000000-0000-0000-0000-000000000000";
        }

        const response = await this.sharedService.ItemStockExpiryData(
          filter,
          this.storeId,
          this.facilityId,
          this.itemid,
          this.visittype
        );

        // Get unique item IDs
        const uniqueItemIds = [
          ...new Set(response.body.map((element) => element.itemId)),
        ] as string[];

        // Fetch master data and bulk items data
        const [itemsData] = await Promise.all([
          this.itemService.getItemsDetailsByIds(uniqueItemIds),
          this.BindMasterData(),
        ]);

        // Create item data map for quick lookup
        const itemDataMap = new Map();
        itemsData.forEach((item) => {
          itemDataMap.set(item.id, item);
        });

        // Process each element
        response.body.forEach((element) => {
          element.expiryDate = this.datePipe.transform(
            new Date(Date.parse(element.expiryDate)),
            this.commonmethod.datepipeFormat
          );

          const itemData = itemDataMap.get(element.itemId);
          if (itemData && itemData.itemuomaccount) {
            const ItemsCategory = this.getItemsCategoryData.find(
              (x) => x.id == itemData.itemuomaccount.itemCategoryCode
            );
            element.itemCatagory = ItemsCategory
              ? ItemsCategory.displayName
              : "";
          } else {
            element.itemCatagory = "";
          }
        });

        resolve(response);
        SwalLoaderUtility.hideLoader();
      } catch (reason) {
        reject(reason);
        SwalLoaderUtility.hideLoader();
      }
    });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      Promise.all<any>([
        this.sharedService.getItemsCategoryData("", ""),
        this.sharedService.getUommasters("", ""),
        this.sharedService.getStoreMaster("", ""),
      ])
        .then((response: any) => {
          this.getItemsCategoryData = response[0].value;
          this.getUomadata = response[1].value;
          this.locationTypeSTORE = response[2].value;
          resolve();
        })
        .catch(reject);
    });
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    let response;
    filter.perPage = this.tableComponent.totalCount;
    response = await this.ProcessDataMapping(filter);
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      response.body,
      "",
      "StockExpiryReportSummary"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "currentStockSummary.StoreName",
      name: "storeName",
      // orderBy: "storeId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "currentStockSummary.ItemType",
      name: "itemType",
      // orderBy: "itemType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "currentStockSummary.ItemCode",
      name: "code",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "currentStockSummary.ItemName",
      name: "itemName",
      // orderBy: "itemName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "currentStockSummary.Batch",
      name: "batchNumber",
      // orderBy: "batchNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "currentStockSummary.ExpDate",
      name: "expiryDate",
      // orderBy: "expiryDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "currentStockSummary.UOM",
      name: "uomName",
      // orderBy: "uom",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "currentStockSummary.CurrentStockQty",
      name: "quantity",
      // orderBy: "uom",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "currentStockSummary.CurrentStockAmt",
      name: "amount",
      // orderBy: "uom",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
