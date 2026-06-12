import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { FormGroup, FormControl, FormBuilder } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  MaskDateInputComponent,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { MatTableDataSource } from "@angular/material/table";
import { VisitManagementListingModel } from '../../models/visit-mgmt.model';
import { VisitService } from '../../services/visit.service';
import { HttpResponse } from '@angular/common/http';
import Swal from 'sweetalert2';
import { SharedService } from '../../services/shared.service';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { JobCardComponent } from './job-card/job-card.component';

@Component({
  selector: "complaint-visit-management",
  templateUrl: "./visit-management.component.html",
  styleUrls: ["./visit-management.component.css"],
})
export class VisitManagementComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  tableListName: string = "VisitMgmt-list";
  datasource = new MatTableDataSource<VisitManagementListingModel>([]);

  fromdate: string = "";
  todate: string = "";
  technicianList: any = [];
  jobTypeList: any = [];
  jobPriorityIdList: any = [];
  statusList: any = [];
  showSearchButton: boolean = true;
  showClearButton: boolean = false;
  isTableLoading: boolean = false;

  visitMgmtListformGroup: FormGroup;
  selectedCodeId: string;


  item = {
    technicianFilter: "",
    statusFilter: "",
    technicianId: '',
    fromDate: '',
    toDate: '',
    statusId: ''
  };

  fromDate: any;
  toDate: any;

  constructor(
    public common: CommonMethod,
    private commonMethod: CommonMethod,
    private visitService: VisitService,
    private fb: FormBuilder,
    private sharedService: SharedService,
    private route: Router,
    private modalService: NgbModal
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.getDropdownData();
  }

  initForm() {
    this.setDefaultDates();
    this.visitMgmtListformGroup = this.fb.group({
      fromDate: new FormControl(this.fromDate),
      toDate: new FormControl(this.toDate),
      technicianId: [""],
      statusId: [""],
    });
  }

  setDefaultDates() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    this.fromDate = `${year}-${month}-${day}`;
    this.toDate = `${year}-${month}-${day}`;
  }


  onDateChange(datevalue, fieldName) {

  }

  getDropdownData() {
    const getTechnician = this.sharedService.getTechnicianlist();
    const staticGeneralMaster = this.sharedService.getStaticgeneralmasterlistbyIds(
      ['eab6f474-baef-469c-8d30-40f1e93adb6d',//job type
        'b260a7b9-3c78-4942-8fd7-80a8d3477479', // priority
        'dc136b34-ebf0-445d-93e2-4453c524204e' // status
      ])
    Promise.all([
      getTechnician,
      staticGeneralMaster
    ])
      .then(
        ([
          technicianList,
          staticGeneralMasterList
        ]: any) => {
          this.technicianList = technicianList || [];
          this.jobTypeList = staticGeneralMasterList[0]?.staticGeneralMaster || [];
          this.jobPriorityIdList = staticGeneralMasterList[1]?.staticGeneralMaster || [];
          this.statusList = staticGeneralMasterList[2]?.staticGeneralMaster || [];
        })
      .catch(res => {
      });
    this.prepareDataSource();
  }

  async prepareDataSource() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    this.bindTable();
    // if (
    //   this.tableComponent &&
    //   typeof this.tableComponent.refresh === "function"
    // ) {
    //   this.tableComponent.refresh();
    // }
  }

  onSelectionChange(event: any, fieldtext: string) {
    // Handle selection changes
    if (fieldtext === "technician") {
      this.item.technicianId = event?.id;
    } else if (fieldtext === "status") {
      this.item.statusId = event?.id;
    }
  }

  bindTable() {
    this.item = this.visitMgmtListformGroup?.value;
    if (this.tableComponent) {
      this.tableComponent.bind(
        (filter) =>
          new Promise((resolve, reject) => {
            filter.orderBy = filter.orderBy ? filter.orderBy : "code";
            this.visitService
              .getAllVisitDetails(filter, this.item?.technicianId, this.item?.fromDate, this.item?.toDate, this.item?.statusId)
              .then(async (response: HttpResponse<any>) => {
                if (response.body && response.body.length > 0) {
                  const transformedData = response.body.map(
                    this.transformVehicleData.bind(this)
                  );
                  const updatedResponse = {
                    ...response,
                    body: transformedData,
                  };

                  resolve(updatedResponse);
                  Swal.close();
                } else {
                  resolve([]);
                  Swal.close();
                }
              })
              .catch((error) => {
                reject(error);
                Swal.close();
              });
          })
      );
    }
  }

  transformVehicleData(complaintAssign: any) {
    return {
      ...complaintAssign,
      technicianName: this.getStaticMasterNameById(complaintAssign?.technicianName, "technician"),
      currentVisitStatus: this.getStaticMasterNameById(complaintAssign?.currentVisitStatus, "assignmentStatus"),
      visitStartDate: complaintAssign?.visitStartDate
        ? new Date(complaintAssign?.visitStartDate).toLocaleDateString()
        : "",
      visitEndDate: complaintAssign?.visitEndDate
        ? new Date(complaintAssign?.visitEndDate).toLocaleDateString()
        : "",
      // jobType: this.getStaticMasterNameById(complaintAssign?.jobType, "jobType"),
      // jobPriorityId: this.getStaticMasterNameById(complaintAssign?.jobPriorityId, "jobPriority"),
      // asssignId: this.getStaticMasterNameById(complaintAssign?.asssignId, "technician"),
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "technician") {
      dataSource = this.technicianList;
    }
    if (type === "jobType") {
      dataSource = this.jobTypeList;
    }
    if (type === "jobPriority") {
      dataSource = this.jobPriorityIdList;
    }
    if (type === "assignmentStatus") {
      dataSource = this.statusList;
    }

    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }

    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.value : "";
  }


  search() {
    this.item = this.visitMgmtListformGroup.value;
    SwalLoaderUtility.showLoader(
      "Searching Visit Details...",
      "Please wait while we search the records"
    );
    this.tableComponent.refresh();
    this.showSearchButton = false;
    this.showClearButton = true;
  }

  hasFiltersApplied(): boolean {
    return (
      (this.fromdate && this.fromdate.trim() !== "") ||
      (this.todate && this.todate.trim() !== "") ||
      (this.item.technicianFilter && this.item.technicianFilter !== "") ||
      (this.item.statusFilter && this.item.statusFilter !== "")
    );
  }

  clearFilter() {
    this.resetAllFilters();
    this.refreshTableData();
    this.showSearchButton = true;
    this.showClearButton = false;
  }

  private resetAllFilters() {
    // Reset form controls
    this.visitMgmtListformGroup.reset();
    // Reset date filters
    this.fromdate = "";
    this.todate = "";
  }

  private refreshTableData() {
    // Skip prepareDataSource to avoid auto-setting dates
    this.tableComponent.refresh();
  }

  isSearchDataValid(): boolean {
    let technician = this.visitMgmtListformGroup.get("technicianId").value;
    let status = this.visitMgmtListformGroup.get("statusId").value;

    return (
      this.fromdate &&
      this.todate &&
      this.fromdate.trim() !== "" &&
      this.todate.trim() !== "" &&
      technician &&
      status
    );
  }

  hasFilterData(): boolean {
    const formValue = this.visitMgmtListformGroup.value;

    return Object.values(formValue).some(
      (value) => value !== null && value !== undefined && value !== ""
    );
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        // this.route.navigate(["complaintmanagement/assign/edit/", row.id]);
        this.route.navigate(["complaintmanagement/visit-management/edit/", row?.id]);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      title: "Common.PrintJobCard",
      click: (row: any) => {
        this.printJobCard(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "assignment_ind",
    //   title: "Common.visitDetail",
    //   click: (row: any) => {
    //     if (row?.visitDetailId)
    //       this.route.navigate(["complaintmanagement/visit-management/edit/", row.visitDetailId]);
    //     else
    //       this.route.navigate(["complaintmanagement/visit-management/create/", row.id]);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     // if (row?.complaintAssignId)
    //     //   return false;
    //     // else
    //     return true;
    //   },
    // },
  ];

  printJobCard(row) {
    const modalRef = this.modalService.open(JobCardComponent, {
      size: 'lg',
      backdrop: 'static'
    });
    modalRef.componentInstance.data = row;
  }

  AddVisit() { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.onSearchClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onClearClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.onExportToCSV();
    }
  }

  onExportToCSV() {
    let data: any[] = [];
    if (Array.isArray(this.tableComponent.dataSource)) {
      data = this.tableComponent.dataSource;
    } else if (this.tableComponent.dataSource?.data) {
      data = this.tableComponent.dataSource.data;
    }

    if (!data || data.length === 0) {
      Swal.fire('No Data', 'No data available to export', 'info');
      return;
    }

    const headers = ['Visit ID', 'Complaint Ref', 'Techncian', 'Job Type', 'Scheduled For', 'Priority', 'Status', 'Assifned By'];
    const csvData = data.map(row => [
      row?.code || '',
      row?.complaintCode || '',
      row?.technicianId || '',
      row?.jobType || '',
      row?.assignmentScheduledVisit || '',
      row?.jobPriorityId || '',
      row?.assignmentStatusId || '',
      row?.asssignId || ''
    ]);

    let csv = headers.join(',') + '\n';
    csvData.forEach(row => {
      csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `complaints_${new Date().getTime()}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  onSearchClick() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    this.item = this.visitMgmtListformGroup.value;
    if (this.tableComponent) this.tableComponent.refresh();
  }

  onClearClick() {
    this.visitMgmtListformGroup.reset();
    this.setDefaultDates();
    this.visitMgmtListformGroup.patchValue({
      fromDate: this.fromDate,
      toDate: this.toDate,
    })
    // this.assetDTO = { name: "", id: "", displayName: "", code: "" };
    // this.fromDate = null;
    // this.toDate = null;
    // this.selectedAssetTypeId = "";
    this.tableComponent.refresh();
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      this.selectedCodeId = selectedColumn ? selectedColumn.id : "";
    }
    if (this.tableComponent) this.tableComponent.refresh();
  }
}
