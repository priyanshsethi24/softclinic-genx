import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import {
  CommonDropdownModel,
  CommonMethod,
  InlineEditableTableComponent,
  MatSelectComponent,
} from "pck-general-components";
import { FacilitiesModel } from "../../model/facilities-model";
import { SharedService } from "../../service/shared.service";
import { Router } from "@angular/router";
import { UserRoleService } from "../../service/user-role-service";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { UserSubModuleRoleRights } from "../../model/userss-model";

@Component({
  selector: "user-facilities",
  templateUrl: "./facilities.component.html",
  styleUrls: ["./facilities.component.css"],
})
export class FacilitiesComponent implements OnInit {
  @ViewChild("content", { static: true }) content: TemplateRef<any>;
  @ViewChild("roleModal", { static: true }) roleModal: TemplateRef<any>;
  @ViewChild("viewRolesModal", { static: true })
  viewRolesModal: TemplateRef<any>;
  @Input() item: FacilitiesModel[];
  // @Input() itemData : UserSubModuleRoleRights[];
  @Input() isEdit: boolean;
  @Output() onEdit = new EventEmitter<any>();
  facilityItem: FacilitiesModel = new FacilitiesModel();
  @ViewChild("stateTable", { static: true })
  public tableComponent: InlineEditableTableComponent;
  facilityId: any;
  facilityData: any = [];
  roleData: any = [];
  showAll: boolean = true;
  ShowFilter: boolean = false;
  dropdownSettings: IDropdownSettings = {};
  public editButtonEnable: boolean = true;
  modalReference: NgbModalRef;
  currentRow: FacilitiesModel;
  selectedRoles: any[] = [];
  viewRolesList: any[] = [];
  compareRoleById = (a: any, b: any) =>
    a === b || (!!a && !!b && a.item_id === b.item_id);

  constructor(
    private sharedservice: SharedService,
    private router: Router,
    private commonmethod: CommonMethod,
    private userRoleService: UserRoleService,
    public modalService: NgbModal
  ) {
    let tenantId = this.commonmethod.getTokenValue("TenantId");
    this.sharedservice
      .getBussinessAcctountDetailsByTenantId(tenantId)
      .then((response) => {
        if (response != null && response.aclType.toLowerCase() == "basic") {
          this.editButtonEnable = true;
        } else {
          this.editButtonEnable = false;
        }
      });
  }

  ngOnInit() {
    // let tenantId = this.commonmethod.getTokenValue("TenantId");
    // this.sharedservice.getBussinessAcctountDetailsByTenantId(tenantId).then((response) => {
    //     if (response != null && response.aclType.toLowerCase() == "basic") {
    //         this.editButtonEnable = false;
    //     }
    //     else {
    //         this.editButtonEnable = true;
    //     }
    // }).then(() => {
    this.bindcompo();
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "item_id",
      textField: "item_text",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 10,
      allowSearchFilter: this.ShowFilter,
    };
    // })
  }

  selectClick(row) {
    row.selectAll = !row.selectAll;
    this.tableComponent.checkForIsChecked.next(undefined);
    if (row) {
      this.sharedservice.facilityDepatSelect.next({
        facilityId: row.facilityId,
        selected: row.selectAll,
      });
    }
  }

  public bindcompo() {
    console.log('bindcompo called - isEdit:', this.isEdit, 'item:', this.item);
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          this.BindMasterData().then(() => {
            console.log('After BindMasterData - item:', this.item);
            if (this.isEdit && this.item && this.item.length > 0) {
              console.log('Edit mode - checking assignRole:', this.item[0].assignRole);
              if (this.item[0].assignRole && this.item[0].assignRole.length > 0) {
                console.log('assignRole exists, resolving with item');
                resolve(this.item);
                return;
              }
            }
            if (this.isEdit) {
              this.facilityData.forEach((ele) => {
                if (this.item)
                  if (!this.item.some((e) => e.facilityId === ele.id)) {
                    var facility = this.facilityData.find(
                      (x) => x.id == ele.id
                    );
                    if (facility) {
                      var facilityObj = new FacilitiesModel();
                      facilityObj.id = undefined;
                      facilityObj.facilityId = facility.id;
                      facilityObj.userId = ele.userId;
                      facilityObj.selectAll = false;
                      this.item.push(facilityObj);
                    }
                  }
              });

              let filterRoleData = this.getUnique(this.item, "facilityId");
              filterRoleData.forEach((element) => {
                element.roleId = this.item
                  .filter((x) => x.facilityId == element.facilityId)
                  .map((e) => e.roleId);
              });
              this.item = filterRoleData;

              console.log('Processing edit mode without assignRole');
              const rolePromises = [];
              this.item.forEach((element) => {
                var facility = this.facilityData.find(
                  (x) => x.id == element.facilityId
                );

                if (facility) {
                  element.name = facility.displayName;
                }

                var rolesId = Array.isArray(element.roleId) ? element.roleId : [element.roleId];
                console.log('Element facilityId:', element.facilityId, 'rolesId:', rolesId);
                if (rolesId.length > 0 && rolesId[0]) {
                  rolePromises.push(this.GetRoleList(rolesId, element.facilityId));
                }
              });

              Promise.all(rolePromises).then(() => {
                console.log('All roles fetched, final item:', this.item);
                resolve(this.item);
              });
            } else {
              this.GetRoleList();
              this.facilityData.forEach((element: FacilitiesModel) => {
                element.facilityId = element.id;
                element.id = undefined;
                element.selectAll = false;
              });
              this.item = this.facilityData;
              resolve(this.item);
            }
          });
        })
    );
  }
  getUnique(arr, comp) {
    const unique = arr
      .map((e) => e[comp])
      .map((e, i, final) => final.indexOf(e) === i && i)
      .filter((e) => arr[e])
      .map((e) => arr[e]);
    return unique;
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.facilityData || current.facilityData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getFacilityList("", ""),
        ]).then(function (response: any) {
          current.facilityData = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  GetRoleList(selectedRoles?: any, facilityId?: any): Promise<void> {
    console.log('GetRoleList called - selectedRoles:', selectedRoles, 'facilityId:', facilityId);
    return this.sharedservice.getrolelists().then((responses) => {
      var selectedItem = [];
      var data = responses as any;
      if (selectedRoles) {
        data.forEach((response, Index) => {
          if (selectedRoles.includes(response.item_id)) {
            selectedItem.push(response);
            responses.slice(Index);
          }
        });
        console.log('Selected items for facility', facilityId, ':', selectedItem);
        if (this.item.some((e) => e.facilityId === facilityId)) {
          var facility = this.item.find((x) => x.facilityId == facilityId);
          if (facility) {
            facility.assignRole = selectedItem;
            console.log('Assigned roles to facility:', facility);
          }
        }
      }
      this.roleData = responses;
      this.roleData.sort((a, b) => 0 - (a.item_text > b.item_text ? -1 : 1));
    });
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.item.forEach((element) => {
      element.selectAll = isSelected;
      if (element) {
        this.sharedservice.facilityDepatSelect.next({
          facilityId: element.facilityId,
          selected: isSelected,
        });
      }
    });
  }

  editUserRole(row: FacilitiesModel) {
    console.log(row);
    if (row.assignRole && row.assignRole.length > 0) {
      this.onEdit.emit(row);
      this.userRoleService.roleIdsSubject.next(row);
    }
  }

  // openRoleSelector(row: FacilitiesModel) {
  //   this.currentRow = row;
  //   this.selectedRoles = [];
  //   if (row.assignRole && row.assignRole.length > 0) {
  //     this.selectedRoles = row.assignRole.map(role => 
  //       this.roleData.find(r => r.item_id === role.item_id)
  //     ).filter(r => r);
  //   }
  //   this.modalReference = this.modalService.open(this.roleModal, {
  //     size: "md",
  //   });
  // }

  openRoleSelector(row: FacilitiesModel) {
    this.currentRow = row;

    this.loadRolesAndOpenModal(row);
  }

  private loadRolesAndOpenModal(row: FacilitiesModel) {
    // अगर roleData already loaded है तो direct modal open करें
    if (this.roleData && this.roleData.length > 0) {
      this.openModalWithRoles(row);
      return;
    }

    this.sharedservice.getrolelists().then((responses) => {
      this.roleData = responses;
      this.roleData.sort((a, b) => 0 - (a.item_text > b.item_text ? -1 : 1));
      this.openModalWithRoles(row);
    }).catch((error) => {
      console.error('Error loading roles:', error);
    });
  }

  private openModalWithRoles(row: FacilitiesModel) {
    this.selectedRoles = [];

    if (row.assignRole && row.assignRole.length > 0) {
      this.selectedRoles = row.assignRole.map(role =>
        this.roleData.find(r => r.item_id === role.item_id)
      ).filter(r => r);
    }

    this.modalReference = this.modalService.open(this.roleModal, {
      size: "md",
    });
  }


  saveRoles() {
    if (this.currentRow) {
      const roles = (this.selectedRoles || [])
        .map((r) => (r && r.item_id !== undefined ? r : r?.value))
        .filter((r) => r && r.item_id != null);
      this.currentRow.assignRole = [...roles];
    }
    if (this.modalReference) {
      this.modalReference.close();
    }
    if (this.tableComponent?.checkForIsChecked) {
      this.tableComponent.checkForIsChecked.next(undefined);
    }
  }

  selectAllRoles(event: any) {
    if (event.checked) {
      this.selectedRoles = [...this.roleData];
    } else {
      this.selectedRoles = [];
    }
  }

  isAllSelected(): boolean {
    return this.selectedRoles.length === this.roleData.length && this.roleData.length > 0;
  }

  removeRole(row: FacilitiesModel, role: any) {
    if (row.assignRole) {
      row.assignRole = row.assignRole.filter((r) => r.item_id !== role.item_id);
    }
  }

  viewAllRoles(row: FacilitiesModel) {
    this.viewRolesList = row.assignRole || [];
    this.modalReference = this.modalService.open(this.viewRolesModal, {
      size: "md",
    });
  }
}
