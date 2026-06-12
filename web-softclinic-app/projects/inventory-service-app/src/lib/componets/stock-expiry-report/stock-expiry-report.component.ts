import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { SharedService } from "../../services/shared.service";
import { FormControl, FormGroup } from "@angular/forms";
import { toDate } from "date-fns";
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
import { filter } from "rxjs/operators";

@Component({
  selector: "invt-stock-expiry-report",
  templateUrl: "./stock-expiry-report.component.html",
  styleUrls: ["./stock-expiry-report.component.css"],
})
export class StockExpiryReportComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Stock-Expiry-Report-list";
  storeData: any = [];
  fromDate: any = new Date();
  toDate: any = new Date();
  userId: any;
  storeId: string;

  public itemid: string = "";

  formGroup = new FormGroup({
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    StoreName: new FormControl(""),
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

  private syncStoreNameControl() {
    this.formGroup.controls["StoreName"].setValue(this.storeId ?? "", {
      emitEvent: false,
    });
  }

  async ngOnInit() {
    this.fromDate = new Date();
    this.toDate = new Date();

    this.sharedservice.getStoreList("", "").then((response: any) => {
      this.storeData = response.value;
      if (this.storeId) {
        this.syncStoreNameControl();
      }
    });

    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedservice.getSystemSetting(this.userId);

      if (response) {
        this.storeId = response.storeId;
        this.syncStoreNameControl();
      }
    }
    this.bindStockExpirReport();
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

  selectStoreChangeHandler(event) {
    this.storeId = event;
    this.syncStoreNameControl();
  }

  search() {
    if (this.fromDate == undefined || this.fromDate == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("BillingMain.FromDatePOS")
      );
      return;
    }

    if (this.toDate == undefined || this.toDate == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("BillingMain.ToDatePOS")
      );
      return;
    }

    if (this.storeId == undefined || this.storeId == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StoreMaster.Name")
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
    this.fromDate = "";
    this.toDate = "";
    this.storeId = "";
    this.formGroup.controls["StoreName"].setValue(null);
    this.formGroup.controls["FromDate"].setValue(null);
    this.formGroup.controls["ToDate"].setValue(null);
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
    return new Promise((resolve, reject) => {
      const fromdate = this.datepipe.transform(this.fromDate, "yyyy-MM-dd");
      const todate = this.datepipe.transform(this.toDate, "yyyy-MM-dd");

      this.sharedservice
        .StockExpirReportdata(
          filter,
          fromdate,
          todate,
          this.storeId,
          this.itemid
        )
        .then((response) => {
          response.body.forEach((e) => {
            e.expiryDate = this.datepipe.transform(
              new Date(Date.parse(e.expiryDate)),
              this.commonmethod.datepipeFormat
            );
          });
          resolve(response);
        })
        .catch((reason) => {
          reject(reason);
        });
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
      "StockExpiryReportDetails"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "StockExpiryReport.ExpiryDate",
      name: "expiryDate",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.ItemName",
      name: "itemName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.BatchNumber",
      name: "batchNumber",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.StoreName",
      name: "storeName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.UOMName",
      name: "uomName",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.Quantity",
      name: "quantity",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.Rate",
      name: "rate",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.MRP",
      name: "mrp",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.Amount",
      name: "amount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
