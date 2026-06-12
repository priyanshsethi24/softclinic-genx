import { DatePipe } from "@angular/common";
import {
  AfterViewInit,
  Component,
  HostListener,
  OnInit,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import {
  CommonMethod,
  CommonDropdownModel,
  CsvExportService,
  Filter,
  FormValidationService,
  MatSelectComponent,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "acc-doctor-share-report",
  templateUrl: "./doctor-share-report.component.html",
  styleUrls: ["./doctor-share-report.component.css"],
})
export class DoctorShareReportComponent implements OnInit, AfterViewInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("visitType", { static: false })
  public VisitTypeComponent: MatSelectComponent;

  tableListName: string = "Doctor-Share-Report-list";
  submitted = false;
  facilityData: any[] = [];
  doctorData: any[] = [];
  serviceData: any[] = [];
  VisitTypeData: CommonDropdownModel[] = [];

  fromDate: any = new Date();
  toDate: any = new Date();
  facilityId: string = "";
  visitType: string = "";
  docId: string = "";
  patientId: string = "";
  serviceId: string = "";

  formGroup = new FormGroup({
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    FacilityName: new FormControl(""),
    VisitType: new FormControl(""),
    ConsultentName: new FormControl(null),
    DocId: new FormControl(""),
    PatientId: new FormControl(""),
    ServiceId: new FormControl(""),
  });

  public infodetailColumns: TableColumn[] = [
    {
      label: "Payment.billId",
      name: "invoiceNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Pharmacy.DoctorName",
      name: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentCategoryMaster.ServiceName",
      name: "serviceName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.ServiceDate",
      name: "serviceDate",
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
      label: "mainBilling.Visittype",
      name: "visitTypeId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.VisitNo",
      name: "visitNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DoctorShareReward.ShareType",
      name: "shareType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.serviceAmount",
      name: "amount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillAdjustment.DoctorShareAmount",
      name: "shareAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AddServices.Amount",
      name: "invoiceAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  constructor(
    public commonmethod: CommonMethod,
    private sharedservice: SharedService,
    private datepipe: DatePipe,
    private formValidationService: FormValidationService,
    private csvexportservice: CsvExportService,
  ) { }

  async ngOnInit(): Promise<void> {
    this.fromDate = new Date();
    this.toDate = new Date();

    const userId = this.commonmethod.getTokenValue("UserId");
    if (userId) {
      try {
        const response = await this.sharedservice.getSystemSetting(userId);
        if (response) {
          this.facilityId = response.facilityId || "";
          this.formGroup.controls["FacilityName"].setValue(this.facilityId);
        }
      } catch (error) {
        console.error("Error loading system settings:", error);
      }
    }

    this.loadFilterMasterData();
    this.bindDoctorShareReport();
    this.loadVisitTypeData();
  }

  ngAfterViewInit(): void {
    if (this.VisitTypeComponent && this.VisitTypeData.length > 0) {
      this.VisitTypeComponent.setDataSource(this.VisitTypeData);
      this.VisitTypeComponent.selected = this.visitType;
    }
  }

  private loadFilterMasterData() {
    this.sharedservice.getFacilityList("", "").then((response: any) => {
      this.facilityData = response?.value || [];
    });
    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.doctorData = response || [];
      const allData = { id: "", name: "All", displayName: "All" };
      this.doctorData.unshift(allData);
    });
    this.sharedservice.serviceForDoctorShareRewards().then((response: any) => {
      this.serviceData = response || [];
    });
  }

  private loadVisitTypeData() {
    this.sharedservice
      .fetch_Enum_From_PatientService("ApplicableVisitType")
      .then((response: any) => {
        this.VisitTypeData = response || [];
        const allOption =
          this.VisitTypeData.find((t) => t.id === "ALL") ||
          ({ id: "", displayName: "All", name: "All" } as CommonDropdownModel);
        if (!this.VisitTypeData.find((t) => t.id === "ALL")) {
          this.VisitTypeData.unshift(allOption);
        }
        this.visitType = allOption.id;
        this.formGroup.controls["VisitType"].setValue(allOption.id);

        if (this.VisitTypeComponent) {
          this.VisitTypeComponent.setDataSource(this.VisitTypeData);
          this.VisitTypeComponent.selected = this.visitType;
        }
      })
      .catch(() => {
        this.VisitTypeData = [];
      });
  }

  private getReportQueryParams(): {
    selectedVisitType: string;
    selectedDocId: string;
  } {
    const selectedVisitType =
      !this.visitType || this.visitType === "ALL" ? "" : this.visitType;
    const consultRaw = this.formGroup.controls["ConsultentName"].value;
    const selectedDocId =
      consultRaw == null ||
      consultRaw === "" ||
      String(consultRaw).trim() === ""
        ? ""
        : consultRaw;
    return { selectedVisitType, selectedDocId };
  }

  transformDoctorShareReportData(item: any) {
    return {
      ...item,
      serviceDate: item.serviceDate
        ? this.datepipe.transform(item.serviceDate, "yyyy-MM-dd")
        : item.serviceDate,
    };
  }

  private ProcessDataMapping(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const { selectedVisitType, selectedDocId } = this.getReportQueryParams();
      this.sharedservice
        .getDoctorShareReport(
          filter,
          this.facilityId,
          this.fromDate
            ? this.datepipe.transform(this.fromDate, "yyyy-MM-dd")
            : "",
          this.toDate ? this.datepipe.transform(this.toDate, "yyyy-MM-dd") : "",
          selectedVisitType,
          selectedDocId,
          this.patientId,
          this.serviceId,
        )
        .then((response: any) => {
          const rows = response?.body || response?.data || response;
          const rawArray = Array.isArray(rows) ? rows : [];
          const transformedData = rawArray.map(
            this.transformDoctorShareReportData.bind(this),
          );
          resolve({
            body: transformedData,
            headers: { get: () => transformedData.length },
          });
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  private getDateRange(): string {
    const fromMonth = this.fromDate
      ? new Date(this.fromDate).toLocaleDateString("en-GB", {
          month: "short",
          year: "numeric",
        })
      : null;
    const toMonth = this.toDate
      ? new Date(this.toDate).toLocaleDateString("en-GB", {
          month: "short",
          year: "numeric",
        })
      : null;

    if (fromMonth && toMonth) {
      return `${fromMonth}_to_${toMonth}`;
    } else if (fromMonth) {
      return `from_${fromMonth}`;
    } else if (toMonth) {
      return `to_${toMonth}`;
    } else {
      return " ";
    }
  }

  async ExportCSV(event: any) {
    if (!this.facilityId) {
      this.formValidationService.showFailerToast("Please select a facility");
      return;
    }

    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    const response = await this.ProcessDataMapping(filter);

    const dataToExport = response.body || response;
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      dataToExport,
      "",
      `DoctorShareReport_${this.getDateRange()}`,
    );
  }

  private bindDoctorShareReport() {
    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          const { selectedVisitType, selectedDocId } = this.getReportQueryParams();
          this.sharedservice
            .getDoctorShareReport(
              filter,
              this.facilityId,
              this.fromDate
                ? this.datepipe.transform(this.fromDate, "yyyy-MM-dd")
                : "",
              this.toDate ? this.datepipe.transform(this.toDate, "yyyy-MM-dd") : "",
              selectedVisitType,
              selectedDocId,
              this.patientId,
              this.serviceId,
            )
            .then((response) => {
              const rows = response?.body || response?.data || response;
              if (Array.isArray(rows)) {
                const formattedRows = rows.map((item: any) =>
                  this.transformDoctorShareReportData(item),
                );
                if (response?.body) response.body = formattedRows;
                else if (response?.data) response.data = formattedRows;
                else response = formattedRows;
              }
              resolve(response);
            })
            .catch((error) => {
              reject(error);
            });
        }),
    );
  }

  onDateChange(datevalue: any, fieldName: string) {
    const localDate = new Date(datevalue);
    const formateddate = `${localDate.getFullYear()}-${(
      localDate.getMonth() + 1
    )
      .toString()
      .padStart(2, "0")}-${localDate.getDate().toString().padStart(2, "0")}`;

    if (fieldName === "FromDate") {
      this.fromDate = formateddate;
    } else if (fieldName === "ToDate") {
      this.toDate = formateddate;
    }
  }

  selectFacilityChangeHandler(event: any) {
    this.facilityId = event;
  }

  onVisitTypeChange(event: any) {
    this.visitType = event;
  }

  onDocIdChange(event: any) {
    this.docId = event;
  }

  selectChangeconsultentname(event: any) {
    this.docId =
      event == null || event === "" || String(event).trim() === ""
        ? ""
        : event;
  }

  onPatientIdChange(event: any) {
    this.patientId = event ? event.target.value : "";
  }

  onServiceIdChange(event: any) {
    this.serviceId = event;
  }

  search() {
    if (!this.facilityId) {
      this.formValidationService.showFailerToast("Please select a facility");
      return;
    }

    SwalLoaderUtility.showLoader();
    this.tableComponent
      .refresh()
      .then(() => {
        SwalLoaderUtility.hideLoader();
      })
      .catch(() => {
        SwalLoaderUtility.hideLoader();
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Failed to fetch doctor share report. Please try again later.",
        });
      });
  }

  clearData() {
    this.fromDate = "";
    this.toDate = "";
    this.facilityId = "";
    this.visitType = "";
    this.docId = "";
    this.patientId = "";
    this.serviceId = "";
    this.formGroup.reset();
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === "KeyS") {
      event.preventDefault();
      this.search();
    } else if (event.altKey && event.shiftKey && event.code === "KeyX") {
      event.preventDefault();
      this.clearData();
    } else if (event.altKey && event.shiftKey && event.code === "KeyE") {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }
}
