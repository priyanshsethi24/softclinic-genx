import { id } from "date-fns/locale";
import { Component, ElementRef, Input, OnInit, ViewChild } from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  CommonMethod,
  ResourceTranslationService,
  FormValidationService,
  Filter,
  CsvExportService,
  TableColumn,
  MatSelectComponent,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { DatePipe } from "@angular/common";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import {
  AuditModel,
  HistoryModel,
  UtilityModel,
} from "../../../models/utility-model";
import { UtilityService } from "../../../services/utility-service";
import { elementAt } from "rxjs/operators";
import { SharedService } from "../../../services/shared.service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import moment from "moment";

@Component({
  selector: "lib-audit-list",
  templateUrl: "./audit-list.component.html",
  styleUrls: ["./audit-list.component.scss"],
})
export class AuditListComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("histroyContent", { static: true }) histroyContent: ElementRef;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("user", { static: true }) public userSelect: MatSelectComponent;
  @Input() selectedHistroyId: string;
  @Input() isHistroy: boolean = true;
  @Input() tableListName: string = "Audit-list";
  modalReference: NgbModalRef;
  datasource = new MatTableDataSource<UtilityModel>([]);
  Tabledata: CommonDropdownModel[] = [];
  history: HistoryModel = new HistoryModel();
  auditModel: AuditModel[] = [];
  objAudit = new AuditModel();
  UserData: any = [];
  data: any = [];
  changesNewValue: any = [];
  changesoldValue: any = [];
  changesKey: any = [];
  list: any = [];
  listOld: any = [];
  selectedNameId: string = "";
  selectedUserNameId: string = "";
  selectedTableId: string = "";
  selectedId: string = "";
  closeResult: string;
  old: any;
  new: any;
  showHistroy: boolean = false;
  fromdate: any;
  todate: any;
  tenantId: any;
  UserId: any;
  UsersData: any[] = [];

  constructor(
    private utilityService: UtilityService,
    public common: CommonMethod,
    public datepipe: DatePipe,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    public sharedService: SharedService,
    private formValidationService: FormValidationService,
    private csvexportservice: CsvExportService
  ) {}

  ngOnInit() {
    if (!this.showHistroy) {
      this.UserId = this.common.getTokenValue("UserId");
      this.selectedUserNameId = this.UserId;
      this.BindTodayadate();
      this.BindUserdata();
      this.prepareDataSource();
    }
  }

  formGroup = new FormGroup({
    fromdate: new FormControl("", Validators.required),
    todate: new FormControl("", Validators.required),
    UserId: new FormControl(null),
  });

  private prepareDataSource() {
    this.tenantId = this.common.getTokenValue("TenantId");

    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    this.tableComponent.bind((filter) =>
      this.fetchAuditHistoryData(filter)
        .then((response) => {
          SwalLoaderUtility.hideLoader();
          return response;
        })
        .catch(() => {
          SwalLoaderUtility.hideLoader();
        })
    );
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedId = selectedColumn.name;
      else this.selectedId = "";
    }
    // if(event.columnName === 'userName') {
    //   if (selectedColumn) this.selectedUserNameId = selectedColumn.id;
    //   else this.selectedUserNameId = "";
    // }
    if (event.columnName === "tableName") {
      if (selectedColumn) {
        // element.tableName = this.translationService.translate("AuditLog." + element.tableName);
        // this.selectedTableId = selectedColumn.id;
      } else {
        this.selectedTableId = "";
      }
    }
    this.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.UserData || current.UserData.length == 0) {
        Promise.all<any>([
          this.sharedService.getuserlist("name", "name", ""),
          this.utilityService.fetch_Enum("TableName"),
        ]).then(function (response: any) {
          current.UserData = response[0];
          current.Tabledata = response[1];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.View",
      //title: "View",//this.translationService.translate("Common.View"),
      click: (row: any) => {
        this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: UtilityModel) => {
        if (row.action == "GET" || row.newObject == "") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "edit",
      title: "History", //this.translationService.translate("Common.View"),
      click: (row: any) => {
        this.redirectToHistory(row);
      },
      checkActionEnabled: true,
      enabled: (row: UtilityModel) => {
        if (row.tableId == "00000000-0000-0000-0000-000000000000") {
          return false;
        } else {
          return true;
        }
      },
    },
  ];
  redirectToHistory(row) {
    this.openHistroyContact(this.histroyContent, row);
  }
  redirectToView(row: UtilityModel) {
    if (row.action === "Added") {
      // this.history.newObj = JSON.parse(row.newObject.split(';')[0]);
      var NewObj = row.newObject.split(";");
      this.list = [];
      NewObj.forEach((element, index) => {
        var getIndex = NewObj.indexOf("null");
        if (getIndex >= 0) {
          NewObj.splice(getIndex, 1);
        }
      });
      NewObj.forEach((element, index) => {
        if (NewObj[index] == "null") {
          this.history.newObj = this.list;
          this.history.tableName = row.tableName;
          this.history.name = row.name;
        } else {
          var listObj = JSON.parse(NewObj[index]);
          delete listObj.Id;
          delete listObj.AccessPermissionInto;
          delete listObj.CustomField;
          delete listObj.Snap_id;
          delete listObj.TenantId;
          delete listObj.UgoPermissions;
          delete listObj.CreatedAt;
          delete listObj.CreatedBy;
          delete listObj.LastModifiedAt;
          delete listObj.LastModifiedBy;
          delete listObj.DisplayName;
          this.list.push(listObj);

          this.history.newObj = this.list;
          this.history.tableName = row.tableName;
          this.history.name = row.name;
        }
      });
    } else {
      var NewObj = row.newObject.split(";");
      this.list = [];
      NewObj.forEach((element, index) => {
        var getIndex = NewObj.indexOf("null");
        if (getIndex >= 0) {
          NewObj.splice(getIndex, 1);
        }
      });
      NewObj.forEach((element, index) => {
        if (NewObj[index] == "null") {
          this.history.newObj = this.list;
          this.history.tableName = row.tableName;
          this.history.name = row.name;
        } else {
          var listObj = JSON.parse(NewObj[index]);
          delete listObj.Id;
          delete listObj.AccessPermissionInto;
          delete listObj.CustomField;
          delete listObj.Snap_id;
          delete listObj.TenantId;
          delete listObj.UgoPermissions;
          delete listObj.CreatedAt;
          delete listObj.CreatedBy;
          delete listObj.LastModifiedAt;
          delete listObj.LastModifiedBy;
          delete listObj.DisplayName;
          this.list.push(listObj);

          this.history.newObj = this.list;
          this.history.tableName = row.tableName;
          this.history.name = row.name;
        }
      });
      this.history.newObj = this.list;
      var OldObj = row.oldObject.split(";");
      this.listOld = [];
      OldObj.forEach((element, index) => {
        var getoldIndex = OldObj.indexOf("null");
        if (getoldIndex >= 0) {
          OldObj.splice(getoldIndex, 1);
        }
      });
      OldObj.forEach((element, index) => {
        var listoldObj = JSON.parse(OldObj[index]);
        delete listoldObj.Id;
        delete listoldObj.AccessPermissionInto;
        delete listoldObj.CustomField;
        delete listoldObj.Snap_id;
        delete listoldObj.TenantId;
        delete listoldObj.UgoPermissions;
        delete listoldObj.CreatedAt;
        delete listoldObj.CreatedBy;
        delete listoldObj.LastModifiedAt;
        delete listoldObj.LastModifiedBy;
        delete listoldObj.DisplayName;
        this.listOld.push(listoldObj);
      });
      this.history.oldObj = this.listOld;
      this.history.tableName = row.tableName;
      this.history.userName = row.userName;
      this.history.name = row.name;
    }
    this.openContact(this.content, this.history, row.action.toString());
  }
  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }
  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  public openContact(content, history: HistoryModel, recordMode: string) {
    this.history = history;
    this.old = history.oldObj;
    this.new = history.newObj;
    if (recordMode === "Added") {
      this.different_add(this.new);
      this.old = [];
    } else {
      this.different(this.old, this.new);
    }
    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => {}
    );
  }
  public openHistroyContact(histroyContent, histroyData: UtilityModel) {
    this.selectedHistroyId = histroyData.tableId;
    this.showHistroy = true;
    this.modalReference = this.modalService.open(histroyContent, {
      size: "xl",
    });
    this.modalReference.result.then(
      () => {},
      () => {
        this.selectedHistroyId = undefined;
        this.showHistroy = false;
        this.tableComponent.refresh();
        console.log("When user closes");
      }
    );
  }
  public different(oldObj, newObj) {
    this.objAudit = new AuditModel();
    var keyObj2 = [],
      valueObj2 = [],
      keyObj1 = [],
      valueObj1 = [];
    newObj.forEach((elementNew) => {
      if (elementNew) {
        var newKey = Object.keys(elementNew);
        keyObj2.push(newKey);
        var newValue = Object.values(elementNew);
        valueObj2.push(newValue);
      }
    });
    oldObj.forEach((elementOld) => {
      if (elementOld) {
        var oldKey = Object.keys(elementOld);
        keyObj1.push(oldKey);
        var oldValue = Object.values(elementOld);
        valueObj1.push(oldValue);
      }
    });
    // find max length to iterate
    if (keyObj1.length > keyObj2.length) {
      var biggestOldKey = keyObj1.length;
    } else {
      var biggestNewKey = keyObj2.length;
    }

    this.auditModel = [];
    if (biggestOldKey) {
      for (var i = 0; i < biggestOldKey; i++) {
        if (!(keyObj1[i] == keyObj2[i] && valueObj1[i] == valueObj2[i])) {
          // it prints keys have different values
          console.log(keyObj2[i] + ":" + valueObj2[i]);
          if (valueObj2[i] == null || valueObj2[i] == "") {
            valueObj2[i] = "-";
          }
          if (valueObj1[i] == null || valueObj1[i] == "") {
            valueObj1[i] = "-";
          }
          for (let index = 0; index < keyObj1[i].length; index++) {
            this.objAudit = new AuditModel();
            this.objAudit.key = keyObj1[i][index];

            if (
              valueObj1[i][index] == "01/01/0001 12:00 AM" ||
              valueObj1[i][index] == "01-01-0001 12:00 AM"
            )
              valueObj1[i][index] = "-";
            if (
              valueObj2[i][index] == "01/01/0001 12:00 AM" ||
              valueObj2[i][index] == "01-01-0001 12:00 AM"
            )
              valueObj2[i][index] = "-";

            //To display different values
            if (valueObj1[i][index] !== valueObj2[i][index]) {
              this.objAudit.oldValue = valueObj1[i][index];
              this.objAudit.newValue = valueObj2[i][index];
              this.auditModel.push(this.objAudit);
            }
          }

          // this.changesNewValue.push(valueObj2[i]);
          // this.changesoldValue.push(valueObj1[i]);
          // this.changesKey.push(keyObj1[i]);
        }
      }
    }
    if (biggestNewKey) {
      for (var i = 0; i < biggestNewKey; i++) {
        if (!(keyObj1[i] == keyObj2[i] && valueObj1[i] == valueObj2[i])) {
          // it prints keys have different values
          console.log(keyObj2[i] + ":" + valueObj2[i]);
          if (valueObj2[i] == null || valueObj2[i] == "") {
            valueObj2[i] = "-";
          }
          if (valueObj1[i] == null || valueObj1[i] == "") {
            valueObj1[i] = "-";
          }
          for (let index = 0; index < keyObj2[i].length; index++) {
            this.objAudit = new AuditModel();
            this.objAudit.key = keyObj2[i][index];

            if (
              valueObj1[i][index] == "01/01/0001 12:00 AM" ||
              valueObj1[i][index] == "01-01-0001 12:00 AM"
            )
              valueObj1[i][index] = "-";
            if (
              valueObj2[i][index] == "01/01/0001 12:00 AM" ||
              valueObj2[i][index] == "01-01-0001 12:00 AM"
            )
              valueObj2[i][index] = "-";

            //To display different values
            if (valueObj1[i][index] !== valueObj2[i][index]) {
              this.objAudit.oldValue = valueObj1[i][index];
              this.objAudit.newValue = valueObj2[i][index];
              this.auditModel.push(this.objAudit);
            }
          }
        }
      }
    }
  }
  public different_add(newObj) {
    this.objAudit = new AuditModel();
    var keyObjAdd = [],
      valueObjAdd = [];
    newObj.forEach((elementNew) => {
      if (elementNew) {
        var newKey = Object.keys(elementNew);
        keyObjAdd.push(newKey);
        var newValue = Object.values(elementNew);
        valueObjAdd.push(newValue);
      }
    });
    this.auditModel = [];
    var addI = keyObjAdd.length;
    for (var i = 0; i < addI; i++) {
      // it prints keys have different values
      console.log(keyObjAdd[i] + ":" + valueObjAdd[i]);
      if (valueObjAdd[i] == null || valueObjAdd[i] == "") {
        valueObjAdd[i] = "-";
      }

      for (let index = 0; index < keyObjAdd[i].length; index++) {
        this.objAudit = new AuditModel();
        this.objAudit.key = keyObjAdd[i][index];

        if (
          valueObjAdd[i][index] == "01/01/0001 12:00 AM" ||
          valueObjAdd[i][index] == "01-01-0001 12:00 AM"
        )
          valueObjAdd[i][index] = "-";
        if (
          valueObjAdd[i][index] == "01/01/0001 12:00 AM" ||
          valueObjAdd[i][index] == "01-01-0001 12:00 AM"
        )
          valueObjAdd[i][index] = "-";

        //To display different values
        if (valueObjAdd[i][index]) {
          this.objAudit.newValue = valueObjAdd[i][index];
          this.auditModel.push(this.objAudit);
        }
      }
    }
  }

  transform(value: string): string {
    let first = value.substr(0, 1).toUpperCase();
    return first + value.substr(1).toLowerCase();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") {
      this.fromdate = datevalue._d.toDateString();
      if (this.fromdate == null || this.fromdate == undefined) {
        this.fromdate = "";
      }
    }
    if (fieldName === "ToDate") {
      this.todate = datevalue._d.toDateString();
      if (this.todate == null || this.todate == undefined) {
        this.todate = "";
      }
    }
  }

  searchAuditLog() {
    const startDate = moment(this.fromdate).toDate();
    const endDate = moment(this.todate).toDate();

    if (this.fromdate == undefined || this.fromdate == null) {
      this.formValidationService.showFailerToast("Please select fromdate.");
      return;
    } else if (this.todate == undefined || this.todate == null) {
      this.formValidationService.showFailerToast("Please select todate.");
      return;
    } else {
      if (endDate < startDate) {
        this.formValidationService.showFailerToast(
          "Please select valid fromdate and todate"
        );
        return;
      } else {
        this.tableComponent.refresh();
        this.prepareDataSource();
      }
    }
  }

  clearData() {
    this.fromdate = undefined;
    this.todate = undefined;
    this.UserId = undefined;
    this.selectedUserNameId = undefined;
    this.BindTodayadate();
    this.tableComponent.refresh();
    this.prepareDataSource();
  }

  ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;

    Swal.fire({
      title: "Exporting...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    this.fetchAuditHistoryData(filter)
      .then((response) => {
        this.csvexportservice.exportFileData(
          this.infodetailColumns,
          response.body
        );
        SwalLoaderUtility.hideLoader();
      })
      .catch(() => {
        SwalLoaderUtility.hideLoader();
      });
  }

  private fetchAuditHistoryData(filter: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.utilityService
        .getaudithistoriesByDateFilter(
          filter,
          this.selectedId,
          this.selectedUserNameId,
          this.selectedTableId,
          this.selectedHistroyId,
          this.fromdate,
          this.todate,
          this.tenantId
        )
        .then((response: any) => {
          this.BindMasterData().then(() => {
            if (response && response?.body?.length > 0) {
              response.body.forEach((element: UtilityModel) => {
                element.createdAt = this.datepipe.transform(
                  new Date(Date.parse(element.createdAt)),
                  this.common.dateTimepipeFormat
                );
                const uname = this.UserData.find(
                  (x) => x.id === element.userId
                );
                if (uname) {
                  element.userName = uname.name;
                }
                element.tableName = this.translationService.translate(
                  "AuditLog." + element.tableName
                );
                if (element.action === "Login" || element.action === "Logout") {
                  element.tableName = "User";
                }
                element.status = this.transform(element.status);
              });
              resolve(response);
            } else {
              resolve([]);
            }
          });
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Common.Date",
      name: "createdAt",
      orderBy: "createdAt",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Notification.UserName",
      name: "userName",
      orderBy: "userId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "UserRole.ModuleName",
      name: "tableName",
      orderBy: "tableName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AuditHistory.Operation",
      name: "action",
      orderBy: "action",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AuditHistory.OldObject",
      name: "oldObject",
      orderBy: "action",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AuditHistory.NewObject",
      name: "newObject",
      orderBy: "action",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "status",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  selectChangeUser(event) {
    this.UserId = event;
    this.selectedUserNameId = event;
  }

  BindUserdata() {
    this.sharedService.getuserlist().then((response) => {
      response.forEach((x) => {
        x.displayName = x.name;
      });
      this.UsersData = response;
      console.log("User data is ", this.UsersData);
    });
  }

  BindTodayadate() {
    const today = new Date().toISOString().split("T")[0]; // Format: "YYYY-MM-DD"
    this.fromdate = today;
    this.todate = today;
  }
}
