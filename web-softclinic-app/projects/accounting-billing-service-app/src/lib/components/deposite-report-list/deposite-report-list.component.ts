import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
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

@Component({
  selector: "acc-deposite-report-list",
  templateUrl: "./deposite-report-list.component.html",
  styleUrls: ["./deposite-report-list.component.css"],
})
export class DepositeReportListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Deposit-Report-list";

  facilityData: any = [];
  fromDate: any = new Date();
  toDate: any = new Date();
  facilityId: string = "";
  visitType: string = "";
  docId: string = "";
  patientId: string = "";
  mobileNo: string = "";

  // Filter variables for column filters
  selectedPatientName: string = "";
  selectedCrNo: string = "";
  selectedMobile: string = "";
  selectedConsultant: string = "";
  selectedUserName: string = "";
  selectedBillNo: string = "";
  selectedVisitType: string = "";
  selectedDepositType: string = "";
  selectedPaymentMode: string = "";

  formGroup = new FormGroup({
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    FacilityName: new FormControl(""),
    VisitType: new FormControl(""),
    DocId: new FormControl(""),
    PatientId: new FormControl(""),
    MobileNo: new FormControl(""),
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

  async ngOnInit(): Promise<void> {
    this.fromDate = new Date();
    this.toDate = new Date();

    const userId = this.commonmethod.getTokenValue("UserId");
    if (userId) {
      try {
        const response = await this.sharedservice.getSystemSetting(userId);
        if (response) {
          this.facilityId = response.facilityId;
          this.formGroup.controls['FacilityName'].setValue(this.facilityId);
        }
      } catch (error) {
        console.error('Error loading system settings:', error);
      }
    }

    this.sharedservice.getFacilityList("", "").then((response: any) => {
      this.facilityData = response.value;
    });

    this.bindDepositReport();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "View Utilize History",
      click: (row: any) => {
        this.showUtilizeHistory(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return row.amountDetail && row.amountDetail.length > 0;
      },
    }
  ];

  showUtilizeHistory(row: any) {
    const modalContent = `
      <div class="table-responsive">
        <table class="table table-striped">
          <thead>
            <tr>
              <th>Invoice No</th>
              <th>Adjustment Date</th>
              <th>Adjustment Amount</th>
            </tr>
          </thead>
          <tbody>
            ${row.amountDetail.map(detail => `
              <tr>
                <td>${detail.invoiceNo}</td>
                <td>${new Date(detail.adjDate).toLocaleDateString()}</td>
                <td>${detail.adjAmount.toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    Swal.fire({
      title: 'Utilize History',
      html: modalContent,
      width: '600px',
      showCloseButton: true,
      showConfirmButton: false,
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

  selectFacilityChangeHandler(event) {
    this.facilityId = event;
  }

  onVisitTypeChange(event) {
    this.visitType = event.target.value;
  }

  onDocIdChange(event) {
    this.docId = event.target.value;
  }

  onPatientIdChange(event) {
    this.patientId = event.target.value;
  }

  onMobileNoChange(event) {
    this.mobileNo = event.target.value;
  }

  // Column filter handler - same as billing-main component
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;

    if (event.columnName === "patientName") {
      if (selectedColumn) this.selectedPatientName = selectedColumn.id;
      else this.selectedPatientName = "";
    }
    if (event.columnName === "crNo") {
      if (selectedColumn) this.selectedCrNo = selectedColumn.id;
      else this.selectedCrNo = "";
    }
    if (event.columnName === "mobile") {
      if (selectedColumn) this.selectedMobile = selectedColumn.id;
      else this.selectedMobile = "";
    }
    if (event.columnName === "consultant") {
      if (selectedColumn) this.selectedConsultant = selectedColumn.id;
      else this.selectedConsultant = "";
    }
    if (event.columnName === "userName") {
      if (selectedColumn) this.selectedUserName = selectedColumn.id;
      else this.selectedUserName = "";
    }
    if (event.columnName === "billNo") {
      if (selectedColumn) this.selectedBillNo = selectedColumn.id;
      else this.selectedBillNo = "";
    }
    if (event.columnName === "visitType") {
      if (selectedColumn) this.selectedVisitType = selectedColumn.name;
      else this.selectedVisitType = "";
    }
    if (event.columnName === "depositeType") {
      if (selectedColumn) this.selectedDepositType = selectedColumn.name;
      else this.selectedDepositType = "";
    }
    if (event.columnName === "paymentMode") {
      if (selectedColumn) this.selectedPaymentMode = selectedColumn.name;
      else this.selectedPaymentMode = "";
    }

    this.tableComponent.refresh();
  }

  search() {
    if (!this.facilityId) {
      this.formValidationService.showFailerToast("Please select a facility");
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
    this.facilityId = "";
    this.visitType = "";
    this.docId = "";
    this.patientId = "";
    this.mobileNo = "";
    this.formGroup.reset();
  }

  private ProcessDataMapping(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      this.sharedservice
        .getDepositDetails(
          filter,
          this.facilityId,
          this.fromDate ? this.datepipe.transform(this.fromDate, "yyyy-MM-ddT00:00:00") : '',
          this.toDate ? this.datepipe.transform(this.toDate, "yyyy-MM-ddT23:59:59") : '',
          this.selectedVisitType || this.visitType,
          this.selectedConsultant || this.docId,
          this.selectedPatientName || this.patientId,
          this.selectedMobile || this.mobileNo
        )
        .then((response: any) => {
          const transformedData = response.map(this.transformDepositData.bind(this));
          resolve({ body: transformedData, headers: { get: () => response.length } });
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
      `DepositReport_${this.getDateRange()}`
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

  transformDepositData(item: any) {
    return {
      ...item,
      date: item.date ? new Date(item.date).toLocaleDateString('en-GB') : ""
    };
  }

  private bindDepositReport() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.spinner.show("DepositReportSpinner");
          this.sharedservice
            .getDepositDetails(
              filter,
              this.facilityId,
              this.fromDate ? this.datepipe.transform(this.fromDate, "yyyy-MM-ddT00:00:00") : '',
              this.toDate ? this.datepipe.transform(this.toDate, "yyyy-MM-ddT23:59:59") : '',
              this.selectedVisitType || this.visitType,
              this.selectedConsultant || this.docId,
              this.selectedPatientName || this.patientId,
              this.selectedMobile || this.mobileNo
            )
            .then((response: HttpResponse<any>) => {
              console.log('API Response:', response);
              const transformedData = response.body.map(this.transformDepositData.bind(this));
              const updatedResponse = {
                ...response,
                body: transformedData,
              };
              this.spinner.hide("DepositReportSpinner");
              resolve(updatedResponse);
            })
            .catch((error) => {
              this.spinner.hide("DepositReportSpinner");
              reject(error);
            });
        })
    );
  }


  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.search();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.clearData();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "DisposeDetails.Date",
      name: "date",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.BillNo",
      name: "billNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.VisitType",
      name: "visitType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.CRNO",
      name: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.patientname",
      name: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.mobileNo",
      name: "mobile",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.doctorName",
      name: "consultant",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Deposit.DepositType",
      name: "depositeType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ModeOfPayment.ModeOfPayment",
      name: "paymentMode",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AuditHistory.UserName",
      name: "userName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Deposit.DepositAmount",
      name: "depositeAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "BillAdjustmentDeposit.RemainingAmount",
      name: "remainingAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
