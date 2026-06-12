import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import moment from "moment";
import { MatTableDataSource } from "@angular/material/table";
import { DatePipe } from "@angular/common";
import { SharedService } from "../../services/shared.service";
import { Router } from "@angular/router";
import { FormControl, FormGroup } from "@angular/forms";
import { CashManagementModel } from "../../models/cash-management-model";
import { CashManagementService } from "../../services/cash-management-service";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "acc-cash-management",
  templateUrl: "./cash-management.component.html",
  styleUrls: ["./cash-management.component.scss"],
})
export class CashManagementComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<any>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  wardData: any;
  orgData: any;
  patientData: any;
  userList: any;
  isApiInProgress: boolean = false;
  public frmdt: string = "";
  public todt: string = "";
  itemSearch: CashManagementModel = new CashManagementModel();
  formGroup = new FormGroup({
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
  });
  @Input() tableListName: string = "Cash-Management-list";
  dropdownSettings: IDropdownSettings = {};
  showAll = true;
  usersData: any = [];

  constructor(
    public common: CommonMethod,
    public datepipe: DatePipe,
    private sharedService: SharedService,
    private cashManagementService: CashManagementService,
    private router: Router,
    private csvexportservice: CsvExportService
  ) {}

  ngOnInit(): void {
    this.sharedService.getuserlist("name", "name", "").then((response: any) => {
      this.usersData = response;
    });
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();
    this.itemSearch.visitTypeId = "INPATIENT";

    this.prepareDataSource();

    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "name",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 2,
      allowSearchFilter: true,
    };
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        })
    );
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isApiInProgress) {
        reject("API already in progress");
        return;
      }

      this.isApiInProgress = true;

      SwalLoaderUtility.showLoader();
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId;

      this.itemSearch.fromDate = moment(this.itemSearch.fromDate);
      this.itemSearch.toDate = moment(this.itemSearch.toDate);
      this.frmdt = new Date(this.itemSearch.fromDate).toDateString();
      this.todt = new Date(this.itemSearch.toDate).toDateString();

      this.cashManagementService
        .getAllCashManagement(this.itemSearch)
        .then((response: any) => {
          if (response && response.length > 0) {
            var patientids = response.map((k) => k.patientId);
            var userIds = response.map((k) => k.userId);

            this.BindMasterData(patientids, userIds)
              .then(() => {
                response.forEach((element: any) => {
                  element.date = this.datepipe.transform(
                    new Date(Date.parse(element.date)),
                    this.common.datepipeFormat
                  );
                  // element.wardName = this.wardData.find(x => x.id === element.wardId)?.displayName;
                  // element.organizationName = this.orgData.find(x => x.id === element.organizationId)?.displayName;
                  element.patientName = this.patientData.find(
                    (x) => x.id === element.patientId
                  )?.displayName;
                  element.userName = this.userList.find(
                    (x) => x.id === element.userId
                  )?.name;
                });
                SwalLoaderUtility.hideLoader();
                this.isApiInProgress = false;
                resolve(response);
              })
              .catch((reason) => {
                SwalLoaderUtility.hideLoader();
                this.isApiInProgress = false;
                reject(reason);
              });
          } else {
            SwalLoaderUtility.hideLoader();
            this.isApiInProgress = false;
            resolve();
          }
        });
    });
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(this.infodetailColumns, response);
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "CashManagement.VisitType",
      name: "visitTypeId",
      orderBy: "visitTypeId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "CashManagement.Type",
      name: "type",
      orderBy: "type",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "CashManagement.Date",
      name: "date",
      orderBy: "date",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "CashManagement.ReceiptNo",
      name: "receiptNo",
      orderBy: "receiptNo",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.PatientName",
      name: "patientName",
      orderBy: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "CashManagement.CashAmount",
      name: "cashAmount",
      orderBy: "cashAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.ChequeAmount",
      name: "chequeAmount",
      orderBy: "chequeAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.CardAmount",
      name: "cardAmount",
      orderBy: "cardAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.OnlineAmount",
      name: "onlineAmount",
      orderBy: "onlineAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.UserId",
      name: "userName",
      orderBy: "userName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.Remark",
      name: "remark",
      orderBy: "remark",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
  ];

  searchCashManagement(event) {
    this.itemSearch.userIds = this.itemSearch.usersData.map((x) => x.id);
    this.tableComponent.refresh();
  }

  clearAll() {
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();
    this.itemSearch.visitTypeId = "INPATIENT";
    this.tableComponent.refresh();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.itemSearch.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.itemSearch.toDate = datevalue;
    }
  }

  private BindMasterData(patientIds: any, userIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getLocationListExpan(
          "locationtypeId  eq 'WARD'",
          "id,name,displayName",
          false,
          "locationHierarchy"
        ),
        this.sharedService.getPatientListDist(patientIds),
        this.sharedService.getUserListDistinct(userIds),
      ]).then(function (response: any) {
        current.wardData = response[0].value;
        current.patientData = response[1];
        current.userList = response[2];

        resolve();
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code" || event.columnName === "crNo") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    this.tableComponent.refresh();
  }

  onCheckboxChange(item, key) {
    if (key == "allInPatient") {
      this.itemSearch[key] = !item[key];
      this.itemSearch.receipt = this.itemSearch.allInPatient;
      this.itemSearch.deposit = this.itemSearch.allInPatient;
      this.itemSearch.depositRefund = this.itemSearch.allInPatient;
      this.itemSearch.depositeApplied = this.itemSearch.allInPatient;
      if (this.itemSearch.visitTypeId == "OUTPATIENT") {
        this.itemSearch.receiptRefund = this.itemSearch.allInPatient;
      } else {
        this.itemSearch.receiptRefund = false;
      }
    } else {
      this.itemSearch[key] = !item[key];
    }
  }

  async changeRadioButton(event: any) {
    this.itemSearch.visitTypeId = event;
    if (this.itemSearch.visitTypeId == "OUTPATIENT") {
      this.itemSearch.receiptRefund = false;
    }
  }

  onUserSelect(item: any, select: boolean) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.searchCashManagement(event);
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.clearAll();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }
}
