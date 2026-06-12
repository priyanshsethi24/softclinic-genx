import { Component, ElementRef, HostListener, Input, OnInit, ViewChild } from "@angular/core";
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
  CommonMethod,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { ChangeUserPassword, UserssModel } from "../../model/userss-model";
import { ModalDismissReasons, NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { UserssService } from "../../service/userss-service";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { SharedService } from "../../service/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "user-userss",
  templateUrl: "./userss.component.html",
  styleUrls: ["./userss.component.css"],
})
export class UserssComponent implements OnInit {
  isApiInProgress: boolean = false;
  @Input() tableListName: string = "Userss-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("content", { static: true }) content: ElementRef;
  item: ChangeUserPassword = new ChangeUserPassword();
  datasource = new MatTableDataSource<UserssModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  closeResult: string;
  public id: string;
  public isadmin: boolean;
  UserAccountData: CommonDropdownModel[] = [];
  userData: CommonDropdownModel[] = [];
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
    private userssService: UserssService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private router: Router,
    private sharedservice: SharedService,
    public common: CommonMethod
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
    this.userssService.getadmin().then((response: any) => {
      this.isadmin = response;
    });
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          Swal.fire({
            title: "Loading...",
            allowOutsideClick: false,
            showCancelButton: false,
            showConfirmButton: false,
            willOpen: () => {
              Swal.showLoading();
            },
          });
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.userssService
            .getUsers(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: UserssModel) => {
                    const userAccount = this.UserAccountData.find(
                      (y) => y.id === element.userAccountStatus
                    );
                    if (userAccount) {
                      element.userAccountStatus = userAccount.displayName;
                    }
                  });
                  Swal.close();
                  this.isApiInProgress = false;
                  resolve(response);
                })
                .catch((reason) => {
                  Swal.close();
                  this.isApiInProgress = false;
                  reject(reason);
                });
            })
            .catch((reason) => {
              Swal.close();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.UserAccountData || current.UserAccountData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.userssService.fetch_Enum("UserAccountStatus"),
        ]).then(function (response: any) {
          current.UserAccountData = response[0];
          resolve();
        });
      } else {
        resolve();
      }
    });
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
    if (event.columnName === "userLogin") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "User.Id",
      name: "id",
      orderBy: "id",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "User.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "User.DisplayName",
      name: "displayName",
      orderBy: "displayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "User.UserLogin",
      name: "userLogin",
      orderBy: "userLogin",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "User.UserAccountStatus",
      name: "userAccountStatus",
      orderBy: "userAccountStatus",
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
  ];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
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
  ];

  create() {
    this.router.navigate(["user/userss/create"]);
  }

  redirectToEdit(row: UserssModel) {
    console.log("Selected User Roles:", row);
    this.router.navigate(["user/userss/edit", row.id]);
  }
  redirectToChangePass(id: string) {
    this.openContact(this.content, id);
  }

  deleteItem(id: string) {
    this.userssService.remove(id).then((response) => {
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
  changePassword(row: UserssModel) {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }
    this.userssService.updatePassword(this.item).then(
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

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}
