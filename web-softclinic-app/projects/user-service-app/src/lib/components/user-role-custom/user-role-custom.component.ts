import { Component, OnInit, ElementRef, ViewChild, Input } from "@angular/core";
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
import { DatePipe } from "@angular/common";
import { UserRoleCustomModel } from "../../model/user-role-custom-model";
import { UserRoleCustomService } from "../../service/user-role-custom-service";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import {
  ChangeUserPassword,
  UserMastersModel,
} from "../../model/user-masters-model";

@Component({
  selector: "user-user-role-custom",
  templateUrl: "./user-role-custom.component.html",
  styleUrls: ["./user-role-custom.component.css"],
})
export class UserRoleCustomComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "User-Role-Custom-list";

  // @ViewChild('memberList', { static: false })
  public id: any;
  selectedCodeId: string = "";
  datasource = new MatTableDataSource<UserRoleCustomModel>([]);
  modalReference: NgbModalRef;
  constructor(
    private router: Router,
    private userrolecustomService: UserRoleCustomService,
    public modalService: NgbModal,
    public datepipe: DatePipe,
    public common: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId;
          this.userrolecustomService
            .getUserroles(filter, selectedId)
            .then((response: any) => {
              response.body.forEach((element: UserRoleCustomModel) => {
                if (element.lastModifiedAt)
                  element.lastModifiedAt = this.datepipe.transform(
                    new Date(element.lastModifiedAt),
                    this.common.dateTimepipeFormat
                  );
              });
              resolve(response);
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  create() {
    this.router.navigate(["user/user-roles-custom/create"]);
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    } else event.columnName === "code";
    {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "UserRole.RoleId",
      name: "id",
      orderBy: "id",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "UserRoleCustom.RoleName",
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
    {
      icon: "delete",
      title: "Common.Delete",
      //title: this.viewMember = this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.redirectToViewMember(row.id);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "list",
      title: "UserRoleCustom.Duplicate",
      //title: this.viewMember = this.translationService.translate("Common.Delete"),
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

  redirectToEdit(row: UserRoleCustomModel) {
    this.router.navigate(["user/user-roles-custom/edit", row.id]);
  }

  redirectToViewMember(id: string) {
    this.openContact(this.content, id);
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
}
