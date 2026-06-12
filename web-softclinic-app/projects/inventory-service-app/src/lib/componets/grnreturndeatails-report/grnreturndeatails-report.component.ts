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
import { id } from "@swimlane/ngx-charts";

@Component({
  selector: "invt-grnreturndeatails-report",
  templateUrl: "./grnreturndeatails-report.component.html",
  styleUrls: ["./grnreturndeatails-report.component.css"],
})
export class GrnreturndeatailsReportComponent implements OnInit {
  @Input() tableListName: string = "GRN-Return-Deatails-Report-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  storeData: any = [];
  taxes: any = [];
  fromDate: any = new Date();
  toDate: any = new Date();
  userId: any;
  storeId: string;
  visittype: string = "GRNReturnDetails";

  public itemid: string = "";
  public vendorid: string = "";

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

  async ngOnInit() {
    this.fromDate = new Date();
    this.toDate = new Date();

    this.sharedservice.getStoreList("", "").then((response: any) => {
      this.storeData = response.value;
    });

    this.sharedservice
      .gettaxs("", "id,name,displayName,taxPercentage")
      .then((response: any) => {
        this.taxes = response.value;
      });

    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedservice.getSystemSetting(this.userId);

      if (response) {
        this.storeId = response.storeId;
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
  }

  search() {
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
    this.storeId = "";
    this.fromDate = "";
    this.toDate = "";
    this.formGroup.controls["StoreName"].setValue(null);
    this.formGroup.controls["FromDate"].setValue(null);
    this.formGroup.controls["ToDate"].setValue(null);
  }

  private bindStockExpirReport() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("POSummatyReportSpinner");
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("POSummatyReportSpinner");
              resolve(response);
            })
            .catch((error) => {
              this.spinner.hide("POSummatyReportSpinner");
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

    if (event.columnName === "vendorName") {
      if (selectedColumn) this.vendorid = selectedColumn.id;
      else this.vendorid = "";
    }

    this.tableComponent.refresh();
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const fromdate = this.datepipe.transform(this.fromDate, "yyyy-MM-dd");
      const todate = this.datepipe.transform(this.toDate, "yyyy-MM-dd");

      this.sharedservice
        .GRNReturnReportdata(
          filter,
          fromdate,
          todate,
          this.storeId,
          this.visittype,
          this.itemid,
          this.vendorid
        )
        .then((response) => {
          response.body.forEach((e) => {
            e.purchaseReturnDate = this.datepipe.transform(
              new Date(Date.parse(e.purchaseReturnDate)),
              this.commonmethod.datepipeFormat
            );

            const taxObj = this.taxes.find((t) => t.id === e.taxStructureId);

            if (taxObj) {
              const taxPercent = parseFloat(taxObj.taxPercentage);
              // Calculate tax amount = purchaseReturnAmount * (taxPercentage / 100)
              e.taxAmount = e.purchaseReturnAmount * (taxPercent / 100);
            } else {
              e.taxAmount = 0;
            }

            e.purchaseReturnAmount = e.taxAmount + e.purchaseReturnAmount;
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
      "GRNRetrunDetails"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "GoodsReceipt.POReturnDate",
      name: "purchaseReturnDate",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GoodsReceipt.Code",
      name: "code",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.StoreName",
      name: "storeName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.VendorName",
      name: "vendorName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockExpiryReport.ItemName",
      name: "itemName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ManufactureVendor.VendorType",
      name: "vendorType",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyReturn.InvoiceNo",
      name: "invoiceNo",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "OpeningStock.DocumentStatus",
      name: "documentStatus",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StoreMaster.UOM",
      name: "uomName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Pharmacy.TaxAmount",
      name: "taxAmount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.PrReturnRate",
      name: "prReturnRate",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.PrReturnQty",
      name: "prReturnQuantity",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseOrder.Amount",
      name: "purchaseReturnAmount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
