import { Component, HostListener, OnInit, ViewChild, AfterViewInit } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { CommonMethod, MatSelectComponent } from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { DatePipe } from "@angular/common";
import { CsvExportService } from "pck-general-components";
import * as XLSX from "xlsx";

@Component({
  selector: "acc-groupwise-billing-report",
  templateUrl: "./groupwise-billing-report.component.html",
  styleUrls: ["./groupwise-billing-report.component.scss"],
})
export class GroupwiseBillingReportComponent implements OnInit, AfterViewInit {
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("ServiceGroupList", { static: false })
  public ServiceGroupComponent: MatSelectComponent;
  @ViewChild("ServiceTypeList", { static: false })
  public ServiceTypeComponent: MatSelectComponent;
  @ViewChild("SectionMaster", { static: false })
  public SectionMasterComponent: MatSelectComponent;

  item: any = {};
  facilityData: any[] = [];
  ServiceGroupdata: any[] = [];
  serviceTypeData: any[] = [];
  sectionMasterData: any[] = [];
  sectionMasterDataSource: any[] = [];
  submitted: boolean = false;
  serviceNameEnable: boolean = false;
  dataSource: any[] = [];
  filteredData: any[] = [];
  paginatedData: any[] = [];
  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;
  sortColumn: string = "";
  sortDirection: string = "asc";
  userId: string = "";
  userFacilityIds: string[] = [];
  userServiceIds: string[] = [];

  formGroup = new FormGroup({
    FacilityName: new FormControl(""),
    ServiceGroupId: new FormControl(""),
    ServiceType: new FormControl(""),
    SectionMaster: new FormControl(""),
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
  });

  constructor(
    public common: CommonMethod,
    private sharedService: SharedService,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService,
  ) {
    this.Math = Math;
  }

  Math: any;

  async ngOnInit(): Promise<void> {
    this.item.fromDate = new Date();
    this.item.toDate = new Date();
    this.userId = this.common.getTokenValue("UserId");
    await this.loadFacilities();
    this.loadServiceGroups();
    this.loadServiceTypes();
  }

  ngAfterViewInit(): void {}

  private async loadFacilities(): Promise<void> {
    await this.sharedService.getfacilitylist("", "").then((response: any) => {
      this.facilityData = response.value || [];
    }).catch((error) => {
      console.error('Error loading facilities:', error);
      this.facilityData = [];
    });

    await this.sharedService.getSystemSetting(this.userId).then((response) => {
      if (response && response.facilityId) {
        this.item.facilityId = response.facilityId;
        this.formGroup.controls["FacilityName"].setValue(response.facilityId);
      }
    }).catch((error) => {
      console.error('Error loading system settings:', error);
    });
  }

  private loadServiceGroups(): void {
    this.sharedService
      .fetchOdataServices(
        "type eq 'servicegroup'",
        "displayName,id,name,sectionApplicable",
      )
      .then((response: any) => {
        this.ServiceGroupdata = response.value || [];
      })
      .catch(() => {
        this.ServiceGroupdata = [];
      });
  }

  private loadServiceTypes(): void {
    this.sharedService
      .fetchOdataServiceTypeMasters(
        "Status eq 'ACTIVE'",
        "displayname,id,name",
      )
      .then((response: any) => {
        this.serviceTypeData = response.value || [];
      })
      .catch(() => {
        this.serviceTypeData = [];
      });
  }

  private loadSectionMasters(): void {
    this.sharedService
      .getSectionMasterList("", "id,name,displayName,sectionType")
      .then((response: any) => {
        this.sectionMasterData = response.value || [];
        this.sectionMasterDataSource = [...this.sectionMasterData];
        this.filterSectionMasterByServiceGroup();
      })
      .catch(() => {
        this.sectionMasterData = [];
        this.sectionMasterDataSource = [];
      });
  }

  private filterSectionMasterByServiceGroup(): void {
    if (!this.sectionMasterData.length) {
      this.sectionMasterDataSource = [];
      return;
    }

    this.sectionMasterDataSource = [...this.sectionMasterData];

    if (!this.item.serviceGroupId) {
      return;
    }

    // Lab service group filtering
    if (this.item.serviceGroupId === "b5f38102-e2fb-4563-8476-c8f227c7cac5") {
      this.sectionMasterDataSource = this.sectionMasterData.filter(
        (ele) => (ele.sectionType || "").toLowerCase() === "lab",
      );
    }
    // Radiology service group filtering
    else if (
      this.item.serviceGroupId === "c26927b7-f3a9-4d09-a209-832ab842588f"
    ) {
      this.sectionMasterDataSource = this.sectionMasterData.filter(
        (ele) => (ele.sectionType || "").toLowerCase() === "radiology",
      );
    }
  }

  selectChangeHandler(event: any): void {
    this.item.facilityId = event;
  }

  /** `gc-mat-select` may emit raw id or selected row object. */
  private normalizeSelectId(event: any): string {
    if (event == null || event === "") {
      return "";
    }
    if (typeof event === "object" && event.id != null) {
      return String(event.id);
    }
    return String(event);
  }

  /** Re-run report when filters change (same POST), if minimum search criteria exist. */
  private reloadReportIfReady(): void {
    if (!this.item.facilityId || !this.item.fromDate || !this.item.toDate) {
      return;
    }
    this.currentPage = 1;
    this.loadData();
  }

  onserviceGroupIdSelection(event: any): void {
    const serviceGroupId = typeof event === "object" ? event?.id : event;
    this.item.serviceGroupId = serviceGroupId;
    this.item.isSectionApplicable = this.ServiceGroupdata.find(
      (x) => x.id === serviceGroupId,
    )?.sectionApplicable;

    this.item.serviceTypeId = "";
    this.formGroup.controls["ServiceType"].setValue("");
    this.item.sectionMasterId = "";
    this.formGroup.controls["SectionMaster"].setValue("");

    this.loadSectionMasters();
    this.reloadReportIfReady();
  }

  onServiceTypeChange(event: any): void {
    const id = this.normalizeSelectId(event);
    this.item.serviceTypeId = id;
    this.formGroup.controls["ServiceType"].setValue(id, { emitEvent: false });
    this.reloadReportIfReady();
  }

  onSectionMasterChange(event: any): void {
    const id = this.normalizeSelectId(event);
    this.item.sectionMasterId = id;
    this.formGroup.controls["SectionMaster"].setValue(id, { emitEvent: false });
    this.reloadReportIfReady();
  }

  onDateChange(datevalue: any, fieldName: string): void {
    if (fieldName === "FromDate") {
      this.item.fromDate = datevalue;
    } else if (fieldName === "ToDate") {
      this.item.toDate = datevalue;
    }
  }

  searchAppointment(item: any): void {
    this.submitted = true;
    if (!this.item.facilityId || !this.item.fromDate || !this.item.toDate) {
      return;
    }
    this.currentPage = 1;
    this.loadData();
  }

  private loadData(): void {
    const fromDate = this.datepipe.transform(this.item.fromDate, "yyyy-MM-dd");
    const toDate = this.datepipe.transform(this.item.toDate, "yyyy-MM-dd");

    // TEMPORARY FIX (Issue #5490): Log parameters for debugging backend filter issue
    console.log(`[Groupwise Report] Loading report with filters:`, {
      fromDate,
      toDate,
      serviceTypeId: this.item.serviceTypeId || "NOT_SET",
      sectionMasterId: this.item.sectionMasterId || "NOT_SET",
      serviceGroupId: this.item.serviceGroupId || "NOT_SET",
      facilityId: this.item.facilityId || "NOT_SET"
    });

    this.sharedService
      .getGroupwiseReport(
        fromDate,
        toDate,
        this.currentPage,
        this.pageSize,
        this.item.serviceTypeId || "",
        this.item.sectionMasterId || "",
        this.item.serviceGroupId || "",
        this.item.facilityId || "",
      )
      .then((response: any) => {
        const data = response?.body || response || [];
        console.log(`[Groupwise Report] Report loaded. Received ${data.length} service groups.`);

        data.forEach((e: any) => {
          e.expanded = false;
        });
        this.dataSource = data;
        this.filteredData = [...data];
        this.totalCount = response?.totalCount || data.length;
        this.paginatedData = data;
      })
      .catch((error) => {
        console.error("Error fetching report:", error);
        this.dataSource = [];
        this.filteredData = [];
        this.paginatedData = [];
        this.totalCount = 0;
      });
  }

  updatePagination(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    this.paginatedData = this.filteredData.slice(start, end);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadData();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadData();
  }

  sortData(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === "asc" ? "desc" : "asc";
    } else {
      this.sortColumn = column;
      this.sortDirection = "asc";
    }

    const columnMap: any = {
      serviceGroupName: "serviceGroupName",
      billingCount: "totalBillingCount",
      basicAmount: "totalBasicAmount",
      discount: "totalDiscount",
      tax: "totalTax",
      payableAmount: "totalPayableAmount",
    };

    const actualColumn = columnMap[column] || column;

    this.filteredData.sort((a, b) => {
      const aVal = a[actualColumn];
      const bVal = b[actualColumn];
      const modifier = this.sortDirection === "asc" ? 1 : -1;
      return aVal > bVal ? modifier : aVal < bVal ? -modifier : 0;
    });

    this.updatePagination();
  }

  getTotals(): any {
    return {
      totalBillingCount: this.dataSource.reduce((sum, row) => sum + (row.totalBillingCount || 0), 0),
      totalBasicAmount: this.dataSource.reduce((sum, row) => sum + (row.totalBasicAmount || 0), 0),
      totalDiscount: this.dataSource.reduce((sum, row) => sum + (row.totalDiscount || 0), 0),
      totalTax: this.dataSource.reduce((sum, row) => sum + (row.totalTax || 0), 0),
      totalPayableAmount: this.dataSource.reduce((sum, row) => sum + (row.totalPayableAmount || 0), 0)
    };
  }

  toggleRow(row: any): void {
    row.expanded = !row.expanded;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.searchAppointment(this.item);
    } else if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.ExportCSV();
    }
  }

  ExportCSV(): void {
    if (this.dataSource && this.dataSource.length > 0) {
      const wb = XLSX.utils.book_new();

      // Sheet 1: Groupwise Billing Report
      const summaryData = this.dataSource.map((group) => ({
        "Service Group": group.serviceGroupName,
        "Billing Count": group.totalBillingCount,
        "Basic Amount": group.totalBasicAmount,
        "Discount Amount": group.totalDiscount,
        Tax: group.totalTax,
        "Net Payable Amount": group.totalPayableAmount,
      }));
      const ws1 = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, ws1, "Groupwise-Billing-Report");

      // Sheet 2: Group-wise Detail
      const detailData: any[] = [];
      let sno = 1;
      this.dataSource.forEach((group: any) => {
        if (group.services && group.services.length > 0) {
          group.services.forEach((service: any) => {
            detailData.push({
              "S.no": sno++,
              "Patient Name": service.patientName || "",
              "Service Group": group.serviceGroupName,
              "Service Name": service.serviceName || "",
              "Basic Amount": service.basicAmount || 0,
              "Discount Amount": service.discount || 0,
              Tax: service.tax || 0,
              "Net Payable Amount": service.payableAmount || 0,
            });
          });
        }
      });

      // Add totals row
      const totals = this.dataSource.reduce(
        (acc, group) => {
          acc.totalBasicAmount += group.totalBasicAmount || 0;
          acc.totalDiscount += group.totalDiscount || 0;
          acc.totalTax += group.totalTax || 0;
          acc.totalPayableAmount += group.totalPayableAmount || 0;
          return acc;
        },
        {
          totalBasicAmount: 0,
          totalDiscount: 0,
          totalTax: 0,
          totalPayableAmount: 0,
        },
      );

      detailData.push({
        "S.no": "",
        "Patient Name": "TOTAL",
        "Service Group": "",
        "Service Name": "",
        "Basic Amount": totals.totalBasicAmount,
        "Discount Amount": totals.totalDiscount,
        Tax: totals.totalTax,
        "Net Payable Amount": totals.totalPayableAmount,
      });

      const ws2 = XLSX.utils.json_to_sheet(detailData);
      XLSX.utils.book_append_sheet(wb, ws2, "Groupwise-Detail");

      const fileName = `Groupwise-Billing-Report-${this.datepipe.transform(new Date(), "yyyy-MM-dd")}.xlsx`;
      XLSX.writeFile(wb, fileName);
    }
  }
}
