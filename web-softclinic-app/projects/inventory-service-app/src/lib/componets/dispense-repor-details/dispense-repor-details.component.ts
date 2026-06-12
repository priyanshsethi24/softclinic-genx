import { ChangeDetectorRef, Component, OnInit, ViewChild } from "@angular/core";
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
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { filter } from "rxjs/operators";

@Component({
  selector: "invt-dispense-repor-details",
  templateUrl: "./dispense-repor-details.component.html",
  styleUrls: ["./dispense-repor-details.component.css"],
})
export class DispenseReporDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("returnlistTable", { static: true })
  private returnlistTable: TableComponent;
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("DaparmentName", { static: false })
  public DeparmentNameComponent: MatSelectComponent;

  facilityId: any;
  departmentId: any;
  userId: any;
  storeData: any = [];
  departmentData: any = [];
  fromDate: any = new Date();
  toDate: any = new Date();
  storeId: string;
  selectedValue: any;
  transactionValue: any;
  transactionValue1: any;
  deposittypeValue: any;
  visittype: string = "GRNDetails";
  showDepositType: boolean = false;
  showDepartmentType: boolean = false;
  showcolumnType: boolean = true;

  public itemid: string = "";
  public vendorid: string = "";

  ReportTypeData = [
    { id: "Dispense", display: "Dispense" },
    { id: "Return", display: "Return" },
  ];

  TransactionTypeData = [
    { id: "IPDCR", display: "IPD" },
    { id: "OPD", display: "OPD" },
    { id: "Department", display: "Department" },
  ];

  DepositTypeData = [
    { id: "Cash", display: "Cash" },
    { id: "Credit", display: "Credit" },
    { id: "Both", display: "Both" },
  ];

  formGroup = new FormGroup({
    ReportTypeData: new FormControl(""),
    DeparmentTypeData: new FormControl(""),
    TransactionTypeData: new FormControl(""),
    DepositTypeData: new FormControl(""),
    FacilityName: new FormControl("", Validators.required),
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    StoreName: new FormControl(""),
  });

  constructor(
    public commonmethod: CommonMethod,
    private sharedservice: SharedService,
    private spinner: NgxSpinnerService,
    private datepipe: DatePipe,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private csvexportservice: CsvExportService,
    private cdr: ChangeDetectorRef
  ) {}

  private syncFacilityControlValue() {
    this.formGroup.controls["FacilityName"].setValue(this.facilityId ?? "", {
      emitEvent: false,
    });
  }

  private syncStoreControlValue() {
    this.formGroup.controls["StoreName"].setValue(this.storeId ?? "", {
      emitEvent: false,
    });
  }

  async ngOnInit() {
    this.fromDate = new Date();
    this.toDate = new Date();

    this.selectedValue = "Dispense";
    this.formGroup.controls["ReportTypeData"].setValue(this.selectedValue, {
      emitEvent: false,
    });

    this.sharedservice.getStoreList("", "").then((response: any) => {
      this.storeData = response.value;
      if (this.storeId) {
        this.syncStoreControlValue();
      }
    });

    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedservice.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
        this.storeId = response.storeId;
        this.syncFacilityControlValue();
        this.syncStoreControlValue();
        // this.departmentId = response.departmentId;

        const facilities = await this.getFacility();
        this.FacilityNameComponent.setDataSource(facilities);
        if (this.facilityId) {
          this.selectChangeHandler(this.facilityId);
        }

        const deparments = await this.getdeparment();
        this.departmentData = deparments;
        if (this.departmentId) {
          this.OnDepartmentValueChange(this.departmentId);
        }
      }
    }

    this.bindStockExpirReport();
    this.binddispenceReport();
  }

  getFacility(): Promise<any[]> {
    return new Promise((resolve) => {
      this.sharedservice.getfacilitylist("", "").then((response: any) => {
        this.FacilityNameComponent.setDataSource(response.value);
        resolve(response.value);
      });
    });
  }

  getdeparment(): Promise<any[]> {
    return new Promise((resolve) => {
      this.sharedservice.getDepartmentList("", "").then((response: any) => {
        this.departmentData = response.value;
        resolve(response.value);
      });
    });
  }
  selectChangeHandler(event) {
    this.facilityId = event;
    this.syncFacilityControlValue();
    // this.prepareWidgets();
  }

  OnDepartmentValueChange(event) {
    this.departmentId = event;
  }

  onReportValueChange(event) {
    console.log("selectedValue", event);
    this.selectedValue = event;
    this.formGroup.controls["ReportTypeData"].setValue(this.selectedValue, {
      emitEvent: false,
    });
    this.showcolumnType = event === "Return";

    console.log("showcolumnType:", this.showcolumnType);
    //this.cdr.detectChanges();
  }

  onTransationValueChange(event) {
    if (event == "IPDCR") {
      this.deposittypeValue = "";
    }

    if (event == "OPD") {
      this.departmentId = "";
      this.deposittypeValue = "";
      this.transactionValue = "";
    }

    if (event == "Department") {
      this.deposittypeValue = "";
      this.transactionValue = "";
    }

    if (this.selectedValue == "Return") {
      if (event == "OPD") {
        if (event != "OPD") {
          this.transactionValue = event;
        }
      }

      if (event == "Department") {
        if (event != "Department") {
          this.transactionValue = event;
        }
      }
    } else if (event != "Department") {
      this.transactionValue = event;
    }

    this.transactionValue1 = event;

    this.showDepositType = this.transactionValue1 === "OPD";
    this.showDepartmentType = event === "Department";
    this.DeparmentNameComponent.refresh();
  }

  onDepositTypeValueChange(event) {
    console.log("transactionValue", event);
    if (this.selectedValue == "Return") {
      if (event == "Cash") {
        this.deposittypeValue = "OPD";
      } else if (event == "Credit") {
        this.deposittypeValue = "OPDCR";
      }
    } else {
      this.deposittypeValue = event;
    }

    console.log("deposittypeValue", this.deposittypeValue);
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
    this.syncStoreControlValue();
  }

  search() {
    if (this.selectedValue == undefined || this.selectedValue == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("MISReports.ReportType")
      );
      return;
    }

    if (this.transactionValue1 == undefined || this.transactionValue1 == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Receiptlist.TransactionType")
      );
      return;
    }

    SwalLoaderUtility.showLoader();

    if (this.selectedValue == "Return") {
      this.returnlistTable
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
    } else {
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

    SwalLoaderUtility.hideLoader();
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

  private binddispenceReport() {
    this.returnlistTable.bind(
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
        .DispenceReportdata(
          filter,
          this.facilityId,
          this.storeId,
          this.selectedValue,
          this.transactionValue,
          this.deposittypeValue,
          this.departmentId,
          fromdate,
          todate
        )
        .then((response) => {
          response.body.forEach((e) => {
            e.createAt = this.datepipe.transform(
              new Date(Date.parse(e.createAt)),
              this.commonmethod.datepipeFormat
            );
            e.invoiceDate = this.datepipe.transform(
              new Date(Date.parse(e.invoiceDate)),
              this.commonmethod.datepipeFormat
            );
            if (this.selectedValue == "Dispense") {
              e.reportType = "Dispense";
            }
            if (this.selectedValue == "Return") {
              e.reportType = "Return";
            }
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

    let DepositReportResponse, DepositRefundResponse;

    if (this.selectedValue === "Dispense") {
      filter.perPage = this.tableComponent.totalCount;
      DepositReportResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        DepositReportResponse.body,
        "",
        "DispenseDetail"
      );
    } else if (this.selectedValue === "Return") {
      filter.perPage = this.returnlistTable.totalCount;
      DepositRefundResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.infoReturndetailColumns,
        DepositRefundResponse.body,
        "",
        "DispenseReturnDetail"
      );
    }
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Dispense.StoreName",
      name: "storeName",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.ReportType",
      name: "reportType",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.TransactionType",
      name: "transactionType",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "UserRoleCustom.Name",
      name: "patientName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Date",
      name: "createAt",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.ItemName",
      name: "itemName",
      //// orderBy: "code",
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
      label: "GstReports.Discount",
      name: "discount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Pharmacy.TaxPercentage",
      name: "taxPercantage",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Quantity",
      name: "quantity",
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

  public infoReturndetailColumns: TableColumn[] = [
    {
      label: "Dispense.StoreName",
      name: "storeName",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.ReportType",
      name: "reportType",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.TransactionType",
      name: "transactionType",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "UserRoleCustom.Name",
      name: "patientName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Date",
      name: "createAt",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.InvoiceDate",
      name: "invoiceDate",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.InvoiceNo",
      name: "invoiceNo",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.ItemName",
      name: "itemName",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.HSNNo",
      name: "hsnNo",
      //// orderBy: "code",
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
      label: "GstReports.Discount",
      name: "discount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Pharmacy.TaxPercentage",
      name: "taxPercantage",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Quantity",
      name: "quantity",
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

  clearData() {
    this.selectedValue = "Dispense";
    this.formGroup.controls["ReportTypeData"].setValue(this.selectedValue, {
      emitEvent: false,
    });
    this.transactionValue = "";
    this.transactionValue1 = "";
    this.deposittypeValue = "";
    this.departmentId = "";
  }
}

