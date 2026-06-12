import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { BankService } from "../../services/bank-service";
import { BankModel } from "../../models/bank-model";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "acc-bank",
  templateUrl: "./bank.component.html",
  styleUrls: ["./bank.component.scss"],
})
export class BankComponent implements OnInit {
  isApiInProgress: boolean = false;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<BankModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  shortName: string = "";
  edit: string = "";
  delete: string = "";
  @Input() tableListName: string = "Bank-list";
  constructor(
    private bankService: BankService,
    private router: Router,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit() {
    this.prepareDataSource();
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
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.bankService
            .getbanks(filter, selectedId)
            .then((response: any) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              resolve(response);
            })
            .catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "shortName") {
      if (selectedColumn) this.shortName = selectedColumn.name;
      else this.shortName = "";
    }
    if (event.columnName === "statusString") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
    this.tableComponent.refresh();
  }
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      // title: "Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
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
    //   icon: "print", title: "Print",
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];
  // ngOnInit() { }

  create() {
    this.router.navigate(["accounts/bank/create"]);
  }

  redirectToEdit(row: BankModel) {
    this.router.navigate(["accounts/bank/edit", row.id]);
  }

  deleteItem(id: string) {
    this.bankService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Alt+Shift+A: Add New Bank
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
      return;
    }

    // Alt+Shift+F: Focus on search box
    if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      event.stopPropagation();
      const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    // Ctrl+S: Refresh/Search
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.tableComponent.refresh();
      return;
    }

    // Alt+Shift+X: Cancel
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.router.navigate(['accounts/bank']);
      return;
    }

    // Escape: Close/Back
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.router.navigate(['accounts/bank']);
      return;
    }
  }
}
