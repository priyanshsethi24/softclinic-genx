import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonMethod,
  CsvExportService,
  Filter,
  MatSelectComponent,
  CommonDropdownModel,
  TableComponent,
  TableColumn,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { DatePipe } from "@angular/common";
import { BillingService } from "../../services/billing-service";
import { depFilter, depositReportList } from "../../models/depositReportList";
import { DepositService } from "../../services/deposit-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { NgxSpinnerService } from "ngx-spinner";
// import { filter } from 'rxjs/operators';
// import { resolve } from 'dns';
// import { rejects } from 'assert';
// import { error } from 'console';

@Component({
  selector: "acc-deposit-report",
  templateUrl: "./deposit-report.component.html",
  styleUrls: ["./deposit-report.component.scss"],
})
export class DepositReportComponent implements OnInit {
  @ViewChild("DepositReportTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("DepositRefundTable", { static: true })
  private DepositRefundTable: TableComponent;
  @ViewChild("DepositUtilizedTable", { static: true })
  private DepositUtilizedTable: TableComponent;
  // @ViewChild('StoreName', { static: false }) public StoreNameComponent: MatSelectComponent;
  // @ViewChild('facilityName', { static: false }) public FacilityNameComponent: MatSelectComponent;
  // @ViewChild('visitType', { static: true }) public visitTypeNameComponent: MatSelectComponent;
  @Input() tableListName: string = "Deposit-Report-List";
  dataSource: depositReportList[];
  item: depFilter = new depFilter();
  organizationId: string = "";
  fromDate: any = new Date();
  toDate: any = new Date();
  patientId: string = "";
  visitType: string = "";
  doctorId: string = "";
  VisitTypeData: any = [];
  storeData: any = [];
  facilityId: any = [];
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedinoviceCodeId: string = "";
  selectedvisitNoId: string = "";
  filterType: string = "DepositReport";

  constructor(
    public commonmethod: CommonMethod,
    private router: Router,
    private billingService: BillingService,
    private datepipe: DatePipe,
    private sharedservice: SharedService,
    private spinner: NgxSpinnerService,
    public depositService: DepositService,
    private csvexportservice: CsvExportService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) {}

  // const staticDate = new Date('2016-01-01');

  formGroup = new FormGroup({
    FacilityName: new FormControl(""),
    StoreName: new FormControl(""),
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    VisitType: new FormControl(""),
  });

  ngOnInit(): void {
    this.item.fromDate = new Date();
    this.item.toDate = new Date();

    this.bindDepositReport();
    this.bindDepositRefund();
    this.bindDepositUtillize();
    this.sharedservice
      .fetch_Enum_From_PatientService("ApplicableVisitTypeData")
      .then((response: any) => {
        this.VisitTypeData = response;
      });

    // this.getFacility();
  }

  private bindDepositReport() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("DepositReportSpinner");
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("DepositReportSpinner");
              resolve(response);
            })
            .catch((error) => {
              this.spinner.hide("DepositReportSpinner");
              reject(error);
            });
        })
    );
  }

  private bindDepositRefund() {
    this.DepositRefundTable.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("DepositReportSpinner");
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("DepositReportSpinner");
              resolve(response);
            })
            .catch((error) => {
              this.spinner.hide("DepositReportSpinner");
              reject(error);
            });
        })
    );
  }

  private bindDepositUtillize() {
    this.DepositUtilizedTable.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("DepositReportSpinner");
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("DepositReportSpinner");
              resolve(response);
            })
            .catch((error) => {
              this.spinner.hide("DepositReportSpinner");
              reject(error);
            });
        })
    );
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      this.depositService
        .getDepositOs(
          filter,
          this.fromDate,
          this.toDate,
          this.visitType,
          this.filterType
        )
        .then((response) => {
          response.body.forEach((e) => {
            e.depositDate = this.datepipe.transform(
              new Date(Date.parse(e.depositDate)),
              this.commonmethod.datepipeFormat
            );
            e.refundDate = this.datepipe.transform(
              new Date(Date.parse(e.refundDate)),
              this.commonmethod.datepipeFormat
            );
            console.log(e.depositDate);
          });
          resolve(response);
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }

  // getFacility(): Promise<void> {
  //   return new Promise((resolve) => {
  //     this.sharedservice.getfacilitylist("", "").then((response: any) => {
  //       this.FacilityNameComponent.setDataSource(response.value);
  //       this.item.facilityId = response.value[0].id;

  //       resolve(response.value);
  //     });
  //   });
  // }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.item.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.item.toDate = datevalue;
    }
  }

  async onFilterChange(event: any): Promise<void> {
    console.log("Selected filter:", event.value);
    if (event.value) {
      this.filterType = event.value;

      switch (this.filterType) {
        case "DepositReport":
          //this.bindDepositReport();
          this.tableComponent.refresh();
          break;

        case "DepositRefund":
          // this.bindDepositRefund();
          this.DepositRefundTable.refresh();
          break;

        case "DepositUtilized":
          // this.bindDepositUtillize();
          this.DepositUtilizedTable.refresh();
          break;

        default:
          break;
      }
    }
  }

  visitTypeChangeHandler(event: any) {
    this.visitType = event;
    this.item.visitType = event;
  }

  selectStoreChangeHandler(event) {
    this.item.storeId = event;
  }

  selectChangeHandler(event) {
    this.item.facilityId = event;
  }

  search(event) {
    if (this.fromDate == undefined || this.fromDate == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("item.fromDate")
      );
      return;
    }

    if (this.toDate == undefined || this.toDate == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("item.toDate")
      );
      return;
    }

    if (this.visitType == undefined || this.visitType == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("BillingMain.VisitType")
      );
      return;
    }

    SwalLoaderUtility.showLoader();

    this.fromDate = new Date(event.fromDate).toDateString();
    this.toDate = new Date(event.toDate).toDateString();
    this.visitType = event.visitType;
    console.log("visitType", this.visitType);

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
  }

  clearData() {
    this.visitType = "";
    this.fromDate = "";
    this.toDate = "";
    this.formGroup.controls["VisitType"].setValue(null);
    this.formGroup.controls["FromDate"].setValue(null);
    this.formGroup.controls["ToDate"].setValue(null);
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;

    let DepositReportResponse, DepositRefundResponse, DepositUtillizeResponse;

    if (this.filterType === "DepositReport") {
      filter.perPage = this.tableComponent.totalCount;
      DepositReportResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.depositreportColumns,
        DepositReportResponse.body,
        "",
        "DepositReportDatail"
      );
    } else if (this.filterType === "DepositRefund") {
      filter.perPage = this.DepositRefundTable.totalCount;
      DepositRefundResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.depositRefundColumns,
        DepositRefundResponse.body,
        "",
        "DepositRefundDatail"
      );
    } else if (this.filterType === "DepositUtilized") {
      filter.perPage = this.DepositUtilizedTable.totalCount;
      DepositUtillizeResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.depositUttilizeColumns,
        DepositUtillizeResponse.body,
        "",
        "DepositUtillizeDatail"
      );
    } else {
      console.error("Invalid filter type:", this.filterType);
    }
  }

  public depositreportColumns: TableColumn[] = [
    {
      label: "DepositReport.PatientCrNo",
      name: "crno",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.patientname",
      name: "patientName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DepositDate",
      name: "depositDate",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DepositType",
      name: "depositType",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DepositNo",
      name: "code",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Amount",
      name: "depositAmount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PaymentType",
      name: "paymentType",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  public depositRefundColumns: TableColumn[] = [
    {
      label: "DepositRefund.PatientCrNo",
      name: "crno",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.patientname",
      name: "patientName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.RefundDate",
      name: "refundDate",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DepositType",
      name: "depositType",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DepositNo",
      name: "code",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.RefundAmount",
      name: "refundAmount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  public depositUttilizeColumns: TableColumn[] = [
    {
      label: "DepositUttilized.PatientCrNo",
      name: "crno",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.patientname",
      name: "patientName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DepositDate",
      name: "depositDate",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DepositNo",
      name: "code",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DepositType",
      name: "depositType",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.UtilizeAmount",
      name: "utilizedAmount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.search(this.item);
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.clearData();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }
}
