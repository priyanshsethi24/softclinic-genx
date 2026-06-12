import { Component, ElementRef, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { UserRoleModel } from "../../model/user-role-model";
import { UserRoleService } from "../../service/user-role-service";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import {
  ChangeUserPassword,
  UserMastersModel,
} from "../../model/user-masters-model";
import { SharedService } from "../../service/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "cmn-user-role",
  templateUrl: "./user-role.component.html",
  styleUrls: ["./user-role.component.scss"],
})
export class UserRoleComponent {
  // @ViewChild("listTable", { static: true })
  // listTable: SCTableComponent;
  // public dataSource: DataSource<UserRoleModel> = new DataSource<
  // UserRoleModel
  // >();
  // showIdColumn: boolean = true;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "User-Role-list";

  isApiInProgress: boolean = false;
  datasource = new MatTableDataSource<UserRoleModel>([]);
  selectedCodeId: string = "";
  public doctors: CommonDropdownModel[] = [];
  public patients: CommonDropdownModel[] = [];
  edit: string = "";
  viewMember: string = "";
  closeResult: string;
  public id: any;
  modalReference: NgbModalRef;
  private aclType: string;
  constructor(
    public modalService: NgbModal,
    private userroleService: UserRoleService,
    private router: Router,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private commonmethod: CommonMethod
  ) {}

  ngOnInit() {
    let tenantId = this.commonmethod.getTokenValue("TenantId");
    this.sharedService
      .getBussinessAcctountDetailsByTenantId(tenantId)
      .then((res) => {
        if (res.aclType && res.aclType.toLowerCase() == "basic") {
          this.aclType = "basic";
        } else {
          this.aclType = "advance";
        }
      });
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId;
          this.userroleService
            .getUserroles(filter, selectedId)
            .then((response: any) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              resolve(response);
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
    );
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    // {
    //   label: "UserRole.RoleId",
    //   name: "id",
    //   orderBy: "id",
    //   isFilterAllowed: false,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "UserRole.RoleName",
      name: "name",
      orderBy: "name",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "list",
      title: "Common.ViewMember",
      //title: this.viewMember = this.translationService.translate("Common.ViewMember"),
      click: (row: any) => {
        this.redirectToViewMember(row.id);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  create() {
    if (this.aclType && this.aclType == "basic") {
      this.router.navigate(["user/user-roles/create"]);
    } else {
      this.router.navigate(["user/user-roles-adv/create"]);
    }
  }

  redirectToViewMember(id: string) {
    this.openContact(this.content, id);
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
  public openContact(content, id?: any) {
    this.id = id;
    this.modalReference = this.modalService.open(content, id);
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => {}
    );
  }

  redirectToEdit(row: UserRoleModel) {
    if (this.aclType && this.aclType == "basic") {
      this.router.navigate(["user/user-roles/edit", row.id]);
    } else {
      this.router.navigate(["user/user-roles-adv/edit", row.id]);
    }
  }

  deleteItem(id: string) {
    this.userroleService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
  cancel() {
    this.modalReference.close();
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}
