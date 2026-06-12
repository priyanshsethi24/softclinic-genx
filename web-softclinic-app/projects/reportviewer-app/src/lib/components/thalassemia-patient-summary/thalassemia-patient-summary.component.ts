import {
  Component,
  OnInit,
  Inject,
  ViewChild,
  ChangeDetectorRef,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { SharedService } from "../../services/shared.service";
import {
  CommonMethod,
  MaskDateInputComponent,
  MatSelectComponent,
  CsvExportService,
  Filter,
  TableComponent,
} from "pck-general-components";
import { PatientMMFModel } from "../../models/patient-mmf-model";
import moment from "moment";
import { PatienttypeService } from "patient-service-app";
import { MISReportService } from "../../services/misreport.service";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import Swal from "sweetalert2";
@Component({
  selector: "app-thalassemia-patient-summary",
  templateUrl: "./thalassemia-patient-summary.component.html",
  styleUrls: ["./thalassemia-patient-summary.component.sass"],
})
export class ThalassemiaPatientSummaryComponent implements OnInit {
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("patienttypeidDDL", { static: false })
  public patienttypeIdDDLComponent: MatSelectComponent;
  @ViewChild("Period", { static: false })
  public PeriodComponent: MatSelectComponent;
  @ViewChild("dateControlstartDate", { static: false })
  dateControlstartDate: MaskDateInputComponent;
  @ViewChild("dateControlendDate", { static: false })
  dateControlendDate: MaskDateInputComponent;
  @ViewChild("listTable", { static: false })
  public tableComponent: TableComponent;
  @ViewChild("allTable", { static: false })
  public allTableComponent: TableComponent;
  @ViewChild("adultTable", { static: false })
  public adultTableComponent: TableComponent;
  @ViewChild("pediatricsTable", { static: false })
  public pediatricsTableComponent: TableComponent;
  @ViewChild("careTeamTable", { static: false })
  public careTeamTableComponent: TableComponent;
  formGroup: FormGroup;
  showDatePickers = false;
  patientTypeData: any[] = [];
  selectedIndex = 0;
  selectedPeriod = "THISMONTH";
  selectedPatientTypeId = "";
  selectedPatientTypeName = "";
  isTableLoading = false;
  item: PatientMMFModel = new PatientMMFModel();
  allData: any[] = [];
  periodData = [
    { value: "THISMONTH", display: "This Month" },
    { value: "LASTMONTH", display: "Last Month" },
    { value: "CUSTOM", display: "Custom" },
  ];

  constructor(
    private sharedService: SharedService,
    public common: CommonMethod,
    private patienttypeService: PatienttypeService,
    public misReportService: MISReportService
  ) {}

  async ngOnInit(): Promise<void> {
    this.formGroup = new FormGroup({
      period: new FormControl(this.selectedPeriod),
      fromDate: new FormControl(""),
      toDate: new FormControl(""),
      facilityId: new FormControl(""),
      patientType: new FormControl(""),
    });

    this.patienttypeService.fetchOdata("", "").then((response: any) => {
      var alldata = { id: "", name: "All", displayName: "All" };
      this.patientTypeData = [alldata, ...response.value];
      this.selectedPatientTypeId = "";
      this.selectedPatientTypeName = "All";
      this.formGroup.controls["patientType"].setValue("");
      this.generateReport();
    });
  }

  onPeriodChange(event: any): void {
    console.log("Period selected:", event);
    console.log("Event type:", typeof event);
    this.selectedPeriod = event;
    this.formGroup.controls["period"].setValue(event);

    if (event === "CUSTOM") {
      this.showDatePickers = true;
      this.item.fromDate = this.item.fromDate || new Date();
      this.item.toDate = this.item.toDate || new Date();
      console.log("Date pickers should show now", this.showDatePickers);
    } else {
      this.showDatePickers = false;
      this.generateReport();
    }
  }

  onDateChange(datevalue: any, fieldName: string): void {
    if (!datevalue) return;

    if (fieldName === "fromDate") {
      this.item.fromDate = datevalue;
    }
    if (fieldName === "toDate") {
      this.item.toDate = datevalue;
    }
  }

  onPatientTypeChange(event: any): void {
    console.log("Patient Type changed:", event);
    this.selectedPatientTypeId = event;
    const selected = this.patientTypeData.find((x) => x.id === event);
    if (selected) {
      this.selectedPatientTypeName = selected.name;
    }
    this.formGroup.controls["patientType"].setValue(event);
    this.generateReport();
  }

  generateReport(): void {
    let fromDate: string;
    let toDate: string;

    if (this.selectedPeriod === "THISMONTH") {
      fromDate = moment().startOf("month").format("YYYY-MM-DD");
      toDate = moment().endOf("month").format("YYYY-MM-DD");
    } else if (this.selectedPeriod === "LASTMONTH") {
      fromDate = moment()
        .subtract(1, "month")
        .startOf("month")
        .format("YYYY-MM-DD");
      toDate = moment()
        .subtract(1, "month")
        .endOf("month")
        .format("YYYY-MM-DD");
    } else if (this.selectedPeriod === "CUSTOM") {
      fromDate = this.item.fromDate
        ? moment(this.item.fromDate).format("YYYY-MM-DD")
        : "";
      toDate = this.item.toDate
        ? moment(this.item.toDate).format("YYYY-MM-DD")
        : "";
    }

    const filter = new Filter();
    filter.page = 1;
    filter.perPage = 1000000;
    this.allData = [];
    this.updateTableData();

    console.log("API Params:", {
      fromDate,
      toDate,
      patientType: this.selectedPatientTypeId,
    });
    SwalLoaderUtility.showLoader(
      "Loading data...",
      "Please wait while we fetch the records"
    );
    this.sharedService
      .getThalassemiaReport(
        filter,
        fromDate,
        toDate,
        this.selectedPatientTypeId || ""
      )
      .then((response) => {
        SwalLoaderUtility.hideLoader();
        this.allData = response.body || response;
        this.updateTableData();
        console.log("Report Data:", response);
      })
      .catch(() => {
        SwalLoaderUtility.hideLoader();
      });
  }

  async exportCSV(): Promise<void> {
    if (!this.allData || this.allData.length === 0) {
      Swal.fire({
        icon: "info",
        title: "No Data Available",
        text: "Please generate report first to download CSV",
        confirmButtonText: "OK",
      });
      return;
    }

    const allTabData = this.allData.map((item, index) => ({
      "S.NO.": index + 1,
      NAME: (item.patientName || "").toUpperCase(),
      AGE: (item.patientAge || "").toString().toUpperCase(),
      "APPOINTMENT DATE": item.appointmentmentDate
        ? moment(item.appointmentmentDate).format("DD-MM-YYYY")
        : "",
      "MOBILE NO.": (item.mobileNumber || "").toString().toUpperCase(),
      LOCATION: (item.location || "").toUpperCase(),
      "ENROLLED IN MMF": item.enrolledInMMF
        ? moment(item.enrolledInMMF).format("MMMM YYYY").toUpperCase()
        : "",
      EDUCATION: (item.education || "").toUpperCase(),
      "HB - LEVEL SEPT": (item.hB_Level || "").toString().toUpperCase(),
    }));

    const adultData = this.allData
      .filter((item) => item.isAdult === true)
      .map((item, index) => ({
        "S.NO.": index + 1,
        "PATIENT NAME": (item.patientName || "").toUpperCase(),
        AGE: (item.patientAge || "").toString().toUpperCase(),
        "FREQUENCY OF TRANSFUSION": (item.frequencyOfTransfusion || "").toString().toUpperCase(),
        "BLOOD UNITS USED": (item.bloodUnitsUsed || "").toString().toUpperCase(),
        "AVERAGE TIME PER SESSION": (item.aveargeTimePerSession || "").toString().toUpperCase(),
        "BLOOD GROUP": (item.bloodGroup || "").toUpperCase(),
      }));

    const pediatricsData = this.allData
      .filter((item) => item.isPediatrics === true)
      .map((item, index) => ({
        "S.NO.": index + 1,
        "PATIENT NAME": (item.patientName || "").toUpperCase(),
        AGE: (item.patientAge || "").toString().toUpperCase(),
        "FREQUENCY OF TRANSFUSION": (item.frequencyOfTransfusion || "").toString().toUpperCase(),
        "BLOOD UNITS USED": (item.bloodUnitsUsed || "").toString().toUpperCase(),
        "AVERAGE TIME PER SESSION": (item.aveargeTimePerSession || "").toString().toUpperCase(),
        "BLOOD GROUP": (item.bloodGroup || "").toUpperCase(),
      }));

    let csvContent = `DETAILS OF ${this.selectedPatientTypeName.toUpperCase()} - ALL\n`;
    csvContent += this.convertToCSV(allTabData);

    if (adultData.length > 0) {
      csvContent += `\n\nDETAILS OF ${this.selectedPatientTypeName.toUpperCase()} - ADULT\n`;
      csvContent += this.convertToCSV(adultData);
    }

    if (pediatricsData.length > 0) {
      csvContent += `\n\nDETAILS OF ${this.selectedPatientTypeName.toUpperCase()} - PEDIATRICS\n`;
      csvContent += this.convertToCSV(pediatricsData);
    }

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `${this.selectedPatientTypeName}_${moment().format(
        "YYYY-MM-DD_HHmmss"
      )}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  formatDateField(value: any, fieldName: string = ""): string {
    if (!value) return "";
    if (fieldName.toLowerCase() === "enrolledinmmf") {
      return moment(value).format("MMMM YYYY");
    }
    return value;
  }

  convertToCSV(data: any[]): string {
    if (!data || data.length === 0) return "";

    const headers = Object.keys(data[0]);
    const csvRows = [];

    csvRows.push(headers.join(","));

    for (const row of data) {
      const values = headers.map((header) => {
        let value = row[header];
        if (header.toLowerCase().includes("date") && value) {
          value = this.formatDateField(value, header);
        }
        return `"${value}"`;
      });
      csvRows.push(values.join(","));
    }

    return csvRows.join("\n");
  }

  async exportPDF(): Promise<void> {
    if (!this.allData || this.allData.length === 0) {
      Swal.fire({
        icon: "info",
        title: "No Data Available",
        text: "Please generate report first to download PDF",
        confirmButtonText: "OK",
      });
      return;
    }

    const formatPdfData = (data: any[]) => data.map((item, index) => ({
      ...item,
      srNo: index + 1,
      patientName: (item.patientName || "").toUpperCase(),
      patientAge: (item.patientAge || "").toString().toUpperCase(),
      mobileNumber: (item.mobileNumber || "").toString().toUpperCase(),
      location: (item.location || "").toUpperCase(),
      education: (item.education || "").toUpperCase(),
      hB_Level: (item.hB_Level || "").toString().toUpperCase(),
      frequencyOfTransfusion: (item.frequencyOfTransfusion || "").toString().toUpperCase(),
      bloodUnitsUsed: (item.bloodUnitsUsed || "").toString().toUpperCase(),
      aveargeTimePerSession: (item.aveargeTimePerSession || "").toString().toUpperCase(),
      bloodGroup: (item.bloodGroup || "").toUpperCase(),
      enrolledInMMF: item.enrolledInMMF
        ? moment(item.enrolledInMMF).format("MMMM YYYY").toUpperCase()
        : "",
      appointmentmentDate: item.appointmentmentDate
        ? moment(item.appointmentmentDate).format("DD-MM-YYYY")
        : "",
    }));

    const allTabData = formatPdfData(this.allData);
    const adultData = formatPdfData(this.allData.filter((item) => item.isAdult === true));
    const pediatricsData = formatPdfData(this.allData.filter((item) => item.isPediatrics === true));

    const adultSection =
      adultData.length > 0
        ? `
          <div class="page-break"></div>
          
          <h3>ADULT(NUMBER OF DAYS/ WEEKS BETWEEN TRANSFUSION)</h3>
          <table>
            <thead>
              <tr>
                <th>S.NO.</th>
                <th>PATIENT NAME</th>
                <th>AGE</th>
                <th>FREQUENCY OF TRANSFUSION</th>
                <th>BLOOD UNITS USED</th>
                <th>AVERAGE TIME PER SESSION</th>
                <th>BLOOD GROUP</th>
              </tr>
            </thead>
            <tbody>
              ${adultData
                .map(
                  (row) => `
                <tr>
                  <td>${row.srNo || ""}</td>
                  <td class="name-col">${row.patientName || ""}</td>
                  <td>${row.patientAge || ""}</td>
                  <td>${row.frequencyOfTransfusion || ""}</td>
                  <td>${row.bloodUnitsUsed || ""}</td>
                  <td>${row.aveargeTimePerSession || ""}</td>
                  <td>${row.bloodGroup || ""}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>`
        : "";

    const pediatricsSection =
      pediatricsData.length > 0
        ? `
          <div></div>
          
          <h3>PEDIATRICS(NUMBER OF DAYS/ WEEKS BETWEEN TRANSFUSION)</h3>
          <table>
            <thead>
              <tr>
                <th>S.NO.</th>
                <th>PATIENT NAME</th>
                <th>AGE</th>
                <th>FREQUENCY OF TRANSFUSION</th>
                <th>BLOOD UNITS USED</th>
                <th>AVERAGE TIME PER SESSION</th>
                <th>BLOOD GROUP</th>
              </tr>
            </thead>
            <tbody>
              ${pediatricsData
                .map(
                  (row) => `
                <tr>
                  <td>${row.srNo || ""}</td>
                  <td class="name-col">${row.patientName || ""}</td>
                  <td>${row.patientAge || ""}</td>
                  <td>${row.frequencyOfTransfusion || ""}</td>
                  <td>${row.bloodUnitsUsed || ""}</td>
                  <td>${row.aveargeTimePerSession || ""}</td>
                  <td>${row.bloodGroup || ""}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>`
        : "";

    const htmlContent = `
      <html>
        <head>
          <style>
            @page { margin: 10mm; }
            body { font-family: Arial, sans-serif; margin: 0; padding: 10px; }
            h3 { text-align: center; margin: 10px 0; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; font-size: 10px; margin-bottom: 20px; }
            th, td { border: 1px solid #000; padding: 4px; text-align: center; }
            th { background-color: #d3d3d3; font-weight: bold; }
            td { text-align: center; }
            .name-col { text-align: left; }
            .page-break { page-break-before: always; }
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <h3>DETAILS OF ${this.selectedPatientTypeName.toUpperCase()}</h3>
          <table>
            <thead>
              <tr>
                <th>S.NO.</th>
                <th>NAME</th>
                <th>AGE</th>
                <th>MOBILE NO.</th>
                <th>LOCATION</th>
                <th>ENROLLED IN MMF</th>
                <th>EDUCATION</th>
                <th>HB - LEVEL SEPT</th>
              </tr>
            </thead>
            <tbody>
              ${allTabData
                .map(
                  (row) => `
                <tr>
                  <td>${row.srNo || ""}</td>
                  <td class="name-col">${row.patientName || ""}</td>
                  <td>${row.patientAge || ""}</td>
                  <td>${row.mobileNumber || ""}</td>
                  <td>${row.location || ""}</td>
                  <td>${row.enrolledInMMF || ""}</td>
                  <td>${row.education || ""}</td>
                  <td>${row.hB_Level || ""}</td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
          ${adultSection}
          ${pediatricsSection}
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.title = `${
        this.selectedPatientTypeName
      }_${moment().format("YYYY-MM-DD_HHmmss")}`;
      printWindow.document.close();
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  }

  getCurrentTable(): TableComponent {
    switch (this.selectedIndex) {
      case 0:
        return this.allTableComponent;
      case 1:
        return this.adultTableComponent;
      case 2:
        return this.pediatricsTableComponent;
      case 3:
        return this.careTeamTableComponent;
      default:
        return this.allTableComponent;
    }
  }

  updateTableData(): void {
    let filteredData = this.allData;

    if (this.selectedIndex === 1) {
      filteredData = this.allData.filter((item) => item.isAdult === true);
    } else if (this.selectedIndex === 2) {
      filteredData = this.allData.filter((item) => item.isPediatrics === true);
    }

    const dataWithSrNo = filteredData.map((item, index) => ({
      ...item,
      srNo: index + 1,
      enrolledInMMF: item.enrolledInMMF
        ? moment(item.enrolledInMMF).format("MMMM YYYY")
        : "",
      appointmentmentDate: item.appointmentmentDate
        ? moment(item.appointmentmentDate).format("DD-MM-YYYY")
        : "",
    }));

    const currentTable = this.getCurrentTable();
    if (currentTable && currentTable.dataSource) {
      currentTable.dataSource.data = dataWithSrNo;
      currentTable.totalCount = dataWithSrNo.length;
    }
  }

  onTabClick(event: any): void {
    this.selectedIndex = event.index;
    const tabTypes = ["ALL", "ADULT", "PEDIATRICS"];
    this.formGroup.controls["patientType"].setValue(tabTypes[event.index]);
    if (this.allData.length > 0) {
      this.updateTableData();
    } else {
      this.generateReport();
    }
  }
}
