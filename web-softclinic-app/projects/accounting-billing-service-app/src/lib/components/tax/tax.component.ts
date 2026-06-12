import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { TaxModel } from "../../models/Tax-model";
import { TaxService } from "../../services/tax-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "acc-tax",
  templateUrl: "./tax.component.html",
  styleUrls: ["./tax.component.scss"],
})
export class TaxComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Tax-list";

  datasource = new MatTableDataSource<TaxModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  ParentTaxdata: CommonDropdownModel[] = [];
  isApiInProgress: boolean = false;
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

  constructor(
    private taxService: TaxService,
    private router: Router,
    public translationService: ResourceTranslationService
  ) {}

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
          this.taxService
            .gettaxs(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: TaxModel) => {
                    const parentName = this.ParentTaxdata.find(
                      (x) => x.id === element.parentId
                    );
                    if (parentName) {
                      element.parentTaxName = parentName.displayName;
                    }
                  });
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
            .catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.ParentTaxdata || current.ParentTaxdata.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.taxService.fetchOdata("", ""),
        ]).then(function (response: any) {
          current.ParentTaxdata = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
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
    this.tableComponent.refresh();
  }
  create() {
    this.router.navigate(["accounts/tax/create"]);
  }

  redirectToEdit(row: TaxModel) {
    this.router.navigate(["accounts/tax/edit", row.id]);
  }

  deleteItem(id: string) {
    this.taxService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Alt+Shift+A: Add New Tax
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
      this.router.navigate(['accounts/tax']);
      return;
    }

    // Escape: Close/Back
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.router.navigate(['accounts/tax']);
      return;
    }
  }
}
