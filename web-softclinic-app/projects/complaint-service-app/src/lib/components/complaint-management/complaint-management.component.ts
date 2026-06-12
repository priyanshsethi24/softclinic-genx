import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { Router } from "@angular/router";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";
import { HttpResponse } from "@angular/common/http";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
} from "rxjs/operators";
import { FormControl, FormGroup } from "@angular/forms";
import { ComplaintService } from "../../services/complaint.service";
import { SafeDateFormatter } from "common-service-app";
@Component({
  selector: "maintenance-complaint-management",
  templateUrl: "./complaint-management.component.html",
  styleUrls: ["./complaint-management.component.css"],
})
export class ComplaintManagementComponent implements OnInit {
  @Input() tableListName: string = "Preventive-Maintenance-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  vehSearch: any;
  isMobile: boolean = false;
  vehicleModel: any;
  allMasterStaticData: any[] = [];
  assetTypeData: any[] = [];
  classList: any[] = [];
  fromDate: any;
  toDate: any;
  selectedAssetTypeId: string;
  statusEnums: CommonDropdownModel[] = [];
  modelStaticMasterGroupIdMaintenance = [
    "049b4cc8-b5f0-4b89-b3e9-2ca09e752eaa",
    "f9b5cd9e-51e0-4ca8-996a-3a1490fc50dd",
  ];
  modelStaticMasterGroupIdVehicle = [
    "05d7c942-8a53-4193-be0e-eec42bca7a4b",
    "2a535860-7bd5-11ef-b2f6-2cf05d611d62",
  ];
  maintenanceTaskData: CommonDropdownModel[] = [];
  maintenanceStatusData: CommonDropdownModel[] = [];
  manufacturerData: CommonDropdownModel[] = [];
  selectedCodeId: string;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  formGroup: FormGroup;
  assetDTO: any = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };

  constructor(
    private sharedService: SharedService,
    private route: Router,
    private commonMethod: CommonMethod,
    private datepipe: DatePipe,
    public translationService: ResourceTranslationService,
    private complaintService: ComplaintService
  ) { }

  async ngOnInit() {
    this.setDefaultDates();
    this.bindFormGroup();
    await this.BindMasterData();
    this.statusEnums = await this.complaintService.getComplaintStatusEnum();
    this.prepareDataSource();
  }

  setDefaultDates() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    this.fromDate = `${year}-${month}-${day}`;
    this.toDate = `${year}-${month}-${day}`;
  }

  bindFormGroup() {
    this.formGroup = new FormGroup({
      fromDate: new FormControl(this.fromDate),
      toDate: new FormControl(this.toDate),
      assetType: new FormControl(""),
    });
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
    Swal.close();
    if (
      this.tableComponent &&
      typeof this.tableComponent.refresh === "function"
    ) {
      this.tableComponent.refresh();
    }
  }

  bindTable() {
    if (this.tableComponent) {
      this.tableComponent.bind(
        (filter) =>
          new Promise((resolve, reject) => {
            filter.orderBy = filter.orderBy ? filter.orderBy : "code";
            this.complaintService
              .getAllComplaints(filter, this.assetDTO?.id, this.fromDate, this.toDate, this.selectedAssetTypeId)
              .then(async (response: HttpResponse<any>) => {
                if (response.body && response.body.length > 0) {
                  response.body.forEach((element) => {
                    element.complaintDate = SafeDateFormatter.format(
                      this.datepipe,
                      element.complaintDate,
                      this.commonMethod.datepipeFormat
                    );
                    const statusEnum = this.statusEnums.find(s => s.displayName === element.complaintStatus);
                    element.complaintStatus = statusEnum ? statusEnum.id : element.complaintStatus;
                  });
                  resolve(response);
                } else {
                  resolve([]);
                }
              })
              .catch((error) => reject(error));
          })
      );
    }
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : new Promise((resolve) => {
            this.sharedService
              .getAssetNameFilter(term.toLowerCase())
              .then((response: any) => {
                resolve(response?.body || []);
              });
          })
      ),
      catchError(() => [])
    );

  formatter(value: any) {
    return value.name ? value.name : value;
  }

  CallBackVehicleInfo(event) {
    this.assetDTO = event;
  }

  onAssetTypeChange(event: any) {
    this.selectedAssetTypeId = event?.target?.value || event?.value?.id || "";
  }

  onSearchClick() {
    if (this.tableComponent) this.tableComponent.refresh();
  }

  onDateChange() {
    if (this.tableComponent) this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    /*  {
      icon: "visibility",
      title: "Common.View",
      click: (row: any) => this.route.navigate(["maintenancemanagement/complaintmanagement/edit", row.id]),
      checkActionEnabled: false,
      enabled: () => true,
    }, */
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) =>
        this.route.navigate(["complaintmanagement/edit", row.id]),
      checkActionEnabled: false,
      enabled: () => true,
    },
    {
      icon: "assignment_ind",
      title: "Common.Assign",
      click: (row: any) =>
        this.route.navigate(["complaintmanagement/assign", row.id]),
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row?.complaintAssignId)
          return false;
        else
          return true;
      },
    },
  ];

  private BindMasterData(): Promise<void> {
    return new Promise((resolve) => {
      Promise.all([
        this.sharedService.getStaticgeneralmasterlistbyIds(
          this.modelStaticMasterGroupIdMaintenance
        ),
        this.sharedService.manufacturervendorsOdata(
          "vendorType eq 'MANUFACTURER'",
          ""
        ),
        this.sharedService.getstaticgeneralmasterlistbyids([
          "686ea617-8931-4bfd-be73-cf5f14b23740",
        ]),
      ]).then((response: any) => {
        console.log('BindMasterData response:', response);
        if (response[0]?.[0]?.staticGeneralMaster?.length > 0) {
          response[0][0].staticGeneralMaster.forEach((element: any) => {
            this.maintenanceTaskData.push({
              id: element.id,
              name: element.value,
              displayName: element.value,
            } as CommonDropdownModel);
          });
        }
        if (response[0]?.[1]?.staticGeneralMaster?.length > 0) {
          response[0][1].staticGeneralMaster.forEach((element: any) => {
            this.maintenanceStatusData.push({
              id: element.id,
              name: element.value,
              displayName: element.value,
            } as CommonDropdownModel);
          });
        }
        if (response[1]) this.manufacturerData = response[1]?.value;

        // Asset type data
        if (response[2]) {
          console.log('Asset type response[2]:', response[2]);
          if (Array.isArray(response[2]) && response[2].length > 0) {
            if (response[2][0]?.staticGeneralMaster) {
              this.assetTypeData = response[2][0].staticGeneralMaster;
            }
          }
          console.log('assetTypeData:', this.assetTypeData);
        }
        resolve();
      }).catch(error => {
        console.error('Error in BindMasterData:', error);
        resolve();
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      this.selectedCodeId = selectedColumn ? selectedColumn.id : "";
    }
    if (this.tableComponent) this.tableComponent.refresh();
  }

  onAddNewClick() {
    this.route.navigate(["complaintmanagement/create"]);
  }

  onAssignClick() {
    this.route.navigate(["complaintmanagement/assign/e15219e7-7bc5-4a69-aea4-440d76fb1231"]);
  }


  onClearClick() {
    this.formGroup.reset();
    this.assetDTO = { name: "", id: "", displayName: "", code: "" };
    this.fromDate = null;
    this.toDate = null;
    this.selectedAssetTypeId = "";
    this.tableComponent.refresh();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.onAddNewClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.onSearchClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onClearClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.onExportToCSV();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      const searchInput = document.querySelector('asset-info-search input[type="search"]') as HTMLInputElement;
      if (searchInput) { searchInput.focus(); searchInput.select(); }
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

    const headers = ['Code', 'Complaint Date', 'Asset ID', 'Asset Name', 'Asset Type', 'Priority', 'Status'];
    const csvData = data.map(row => [
      row.code || '',
      row.complaintDate || '',
      row.assetId || '',
      row.assetName || '',
      row.assetType || '',
      row.priority || '',
      row.status || ''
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
}
