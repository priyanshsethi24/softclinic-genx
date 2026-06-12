import { Component, ElementRef, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import {
  ChangeUserPassword,
  UserMastersModel,
} from "../../model/user-masters-model";
import { ModalDismissReasons, NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { UserMastersService } from "../../service/user-masters-service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
@Component({
  selector: "user-user-masters",
  templateUrl: "./user-masters.component.html",
  styleUrls: ["./user-masters.component.scss"],
})
export class UserMastersComponent implements OnInit {
  @Input() tableListName: string = "User-Masters-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("content", { static: true }) content: ElementRef;
  item: ChangeUserPassword = new ChangeUserPassword();
  datasource = new MatTableDataSource<UserMastersModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  closeResult: string;
  public id: string;
  public isadmin: boolean;
  formGroup = new FormGroup(
    {
      NewPassword: new FormControl("", Validators.required),
      ConfirmPassword: new FormControl("", Validators.required),
    },
    {
      validators: this.Matchpassword.bind(this),
    }
  );
  submitted = false;
  edit: string = "";
  change: string = "";

  constructor(
    public modalService: NgbModal,
    private userMastersService: UserMastersService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private router: Router
  ) {}
  get f() {
    return this.formGroup.controls;
  }
  Matchpassword(formGroup: FormGroup) {
    const { value: password } = formGroup.get("NewPassword");
    const { value: confirmPassword } = formGroup.get("ConfirmPassword");
    const matchingControl = formGroup.controls["ConfirmPassword"];

    if (password === confirmPassword) {
      matchingControl.setErrors(null);
    } else {
      matchingControl.setErrors({ mustMatch: true });
    }
  }
  ngOnInit() {
    this.prepareDataSource();
    this.userMastersService.getadmin().then((response: any) => {
      this.isadmin = response;
    });
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.userMastersService
            .getUsers(filter, selectedId)
            .then((response: any) => {
              resolve(response);
            })
            .catch((reason) => {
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
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "User.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DisplayName",
      name: "displayName",
      orderBy: "displayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "User.Phone",
      name: "phone",
      orderBy: "phone",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "User.Email",
      name: "email",
      orderBy: "email",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    //{ label: "Status", name: "statusString", visible: true, orderBy: "", cssClass: "col-md-12 col-sm-12 col-xl-4", isDetail: true, isDefaultColumn: false }
  ];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "User.ChangePassword",
      //title: this.change = this.translationService.translate("User.ChangePassword"),
      click: (row: any) => {
        this.redirectToChangePass(row.id);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        if (this.isadmin == true) {
          return false;
        } else {
          return true;
        }
      },
    },

    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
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
  // ngOnInit() { }

  create() {
    this.router.navigate(["user/users/create"]);
  }

  redirectToEdit(row: UserMastersModel) {
    this.router.navigate(["user/users/edit", row.id]);
  }
  redirectToChangePass(id: string) {
    this.openContact(this.content, id);
  }

  deleteItem(id: string) {
    this.userMastersService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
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
    this.submitted = false;
    const modal = this.modalService.open(content, id);
    this.item.id = id;
    modal.result.then(
      () => {
        console.log("When user closes");
      },
      () => {}
    );
  }
  changePassword(row: UserMastersModel) {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }
    this.userMastersService.updatePassword(this.item).then(
      () => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("showSuccessToast.updated")
        );
        this.modalService.dismissAll();
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }
  cancel() {
    this.modalService.dismissAll();
  }
}
