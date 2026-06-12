import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import {
  CommonDropdownModel,
  Filter,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { DiscountMasterModel } from "../../models/discount-master-model";
import { DiscountMasterService } from "../../services/discount-master-service";
import { Router } from "@angular/router";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "acc-discount-master",
  templateUrl: "./discount-master.component.html",
  styleUrls: ["./discount-master.component.css"],
})
export class DiscountMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Discount-Master-List";

  datasource = new MatTableDataSource<DiscountMasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  shortnameId: string = "";
  telephoneId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  csvdata: any = [];
  isApiInProgress: boolean = false;

  constructor(
    private discountMasterService: DiscountMasterService,
    private router: Router, // private translationService: TranslationService, // private translation: ResourceTranslationService
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private prepareDataSource() {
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
      this.discountMasterService
        .getDiscountMasters(filter, selectedId)
        .then((response: any) => {
          response.body.forEach((element) => {
            var visitType = JSON.parse(element.visitType);
            element.visitType = visitType
              .map((item) => item.displayName)
              .join(", ");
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
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.code == "IND") {
          return false;
        } else {
          return true;
        }
      },
    },
  ];

  create() {
    this.router.navigate(["accounts/discount-master/create"]);
  }

  redirectToEdit(row: DiscountMasterModel) {
    this.router.navigate(["accounts/discount-master/edit", row.id]);
  }

  deleteItem(id: string) {
    this.discountMasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
      return;
    }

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

    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.tableComponent.refresh();
      return;
    }

    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
  }
}
