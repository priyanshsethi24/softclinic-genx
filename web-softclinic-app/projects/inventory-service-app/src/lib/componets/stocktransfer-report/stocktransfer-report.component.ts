import {
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  ViewChild,
} from "@angular/core";
import { SharedService } from "../../services/shared.service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { toDate } from "date-fns";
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
import { NgxSpinnerService } from "ngx-spinner";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "invt-stocktransfer-report",
  templateUrl: "./stocktransfer-report.component.html",
  styleUrls: ["./stocktransfer-report.component.css"],
})
export class StocktransferReportComponent implements OnInit {
  @ViewChild("storelist", { static: false })
  public StoreComponent: MatSelectComponent;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @Input() tableListName: string = "Stock-Transfer-Report-list";
  fromDate: any = new Date();
  toDate: any = new Date();
  storeId: string;
  facilityId: any;
  storeData: any = [];
  tostoreData: any = [];
  facilityData: CommonDropdownModel[] = [];
  userId: any;
  id: string;
  destinationStore: string;
  transitStoreData: any;
  transferredByName: string;
  employeeData: any;
  transitStoreId: any;
  sourceStore: string;
  transferredBy: string;
  visittype = "Transfer";

  formGroup = new FormGroup({
    FacilityName: new FormControl("", Validators.required),
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    StoreName: new FormControl(""),
    destinationStore: new FormControl(""),
    transitStoreId: new FormControl(""),
    sourceStore: new FormControl(""),
  });

  constructor(
    private spinner: NgxSpinnerService,
    private sharedservice: SharedService,
    public commonmethod: CommonMethod,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) { }

  private syncFacilityControlValue() {
    this.formGroup.controls["FacilityName"].setValue(this.facilityId ?? "", {
      emitEvent: false,
    });
  }

  private syncSourceStoreControlValue() {
    this.formGroup.controls["sourceStore"].setValue(this.sourceStore ?? "", {
      emitEvent: false,
    });
  }

  private syncTransitStoreControlValue() {
    this.formGroup.controls["transitStoreId"].setValue(this.transitStoreId ?? null, {
      emitEvent: false,
    });
  }

  private syncDestinationStoreControlValue() {
    this.formGroup.controls["destinationStore"].setValue(
      this.destinationStore ?? null,
      { emitEvent: false }
    );
  }

  async ngOnInit() {
    this.fromDate = new Date();
    this.toDate = new Date();

    // this.sharedservice.getStoreList("", "").then((response: any) => {
    //   this.storeData = response.value;
    // });

    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedservice.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
        this.sourceStore = response.storeId;
        this.syncFacilityControlValue();
        this.syncSourceStoreControlValue();
      }
    }
    this.BindMasterData();
    this.onFacilitySelection(this.facilityId);
    this.bindstockReport();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedservice.getStoreMaster("storeType ne 'INTRANSITSTORE'", ""),
        this.sharedservice.getFacilityList("", ""),
        this.sharedservice.getStoreMaster("storeType eq 'INTRANSITSTORE'", "*"),
      ]).then(function (response: any) {
        // current.DocumentComponent.setDataSource(response[0]);
        //current.storeData = response[1].value;
        if (current.id) {
          current.tostoreData = current.storeData;
        }
        current.facilityData = response[2].value;
        current.transitStoreData = response[3].value;
        if (
          current.transitStoreData?.length === 1 &&
          !current.transitStoreId
        ) {
          current.transitStoreId = current.transitStoreData[0].id;
        }
        current.syncTransitStoreControlValue();
        resolve();
      });
    });
  }

  onFacilitySelection(event) {
    this.facilityId = event;
    this.syncFacilityControlValue();
    this.sharedservice
      .getStoreMaster(
        "storeType ne 'INTRANSITSTORE' and facilityId eq " + event,
        ""
      )
      .then((response: any) => {
        this.StoreComponent.setDataSource(response.value);
        this.storeData = response.value;
        if (this.sourceStore) {
          this.syncSourceStoreControlValue();
        }
      });
  }

  // selectStoreChangeHandler(event) {
  //   this.storeId = event;
  // }

  onDestinationStore(event) {
    this.destinationStore = event;
    this.syncDestinationStoreControlValue();
  }

  onTransitStoreSelection(event) {
    this.transitStoreId = event;
    this.syncTransitStoreControlValue();
  }

  onStoreSelection(event) {
    console.log(event);
    this.sourceStore = event;
    this.syncSourceStoreControlValue();
    this.tostoreData = [];
    this.storeData.forEach((element) => {
      if (element.id == event) {
        //this.storeData.splice(index, 1);
      } else {
        console.log(element);
        this.tostoreData.push(element);
      }
    });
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

  search() {
    if (this.sourceStore == undefined || this.sourceStore == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockTransfer.TransferFromStore")
      );
      return;
    }

    if (this.transitStoreId == undefined || this.transitStoreId == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockTransfer.TransitStore")
      );
      return;
    }

    if (this.destinationStore == undefined || this.destinationStore == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StockTransfer.TransferToStore")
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

  private bindstockReport() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("ExportTransferReportSpinner");
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("ExportTransferReportSpinner");
              resolve(response);
            })
            .catch((error) => {
              this.spinner.hide("ExportTransferReportSpinner");
              reject(error);
            });
        })
    );
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const fromdate = this.datepipe.transform(this.fromDate, "yyyy-MM-dd");
      const todate = this.datepipe.transform(this.toDate, "yyyy-MM-dd");

      this.sharedservice
        .StockTransferReportdata(
          filter,
          this.facilityId,
          this.sourceStore,
          this.transitStoreId,
          this.destinationStore,
          fromdate,
          todate,
          this.visittype
        )
        .then((response) => {
          response.body.forEach((e) => {
            e.documentDate = this.datepipe.transform(
              new Date(Date.parse(e.documentDate)),
              this.commonmethod.datepipeFormat
            );
            if (
              e.stocktransferitemdetail &&
              e.stocktransferitemdetail.length > 0
            ) {
              const itemDetail = e.stocktransferitemdetail[0];
              e.uomName = itemDetail.uomName;
              e.transferQty = itemDetail.transferQty;
              e.rate = itemDetail.rate;
              e.totalAmount = Number(itemDetail.totalAmount).toFixed(3);
              e.itemName = itemDetail.itemName;
              e.itemCode = itemDetail.itemCode;
            }
          });
          resolve(response);
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }

  clearData() {
    this.transitStoreId = "";
    this.fromDate = "";
    this.toDate = "";
    this.sourceStore = "";
    this.destinationStore = "";
    this.formGroup.controls["sourceStore"].setValue(null);
    this.formGroup.controls["destinationStore"].setValue(null);
    this.formGroup.controls["transitStoreId"].setValue(null);
    this.formGroup.controls["FromDate"].setValue(null);
    this.formGroup.controls["ToDate"].setValue(null);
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
      "StockTransferDetails"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "StockTransfer.DocumentDate",
      name: "documentDate",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Insurance.Facilities",
      name: "facilityName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StoreMaster.Store",
      name: "sourceName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockTransfer.TransitStore",
      name: "transitStoreName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockTransfer.TransferStore",
      name: "destinationStoreName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockTransfer.StockTransferType",
      name: "stockTransferType",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyReturn.ItemName",
      name: "itemName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Code",
      name: "itemCode",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.ReceivedStatus",
      name: "receivedStatus",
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
      label: "GstReports.Uom",
      name: "uomName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StockTransfer.TransferQty",
      name: "transferQty",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Rate",
      name: "rate",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Amount",
      name: "totalAmount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
