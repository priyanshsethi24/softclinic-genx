import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { MacroDataModel } from "../../models/macro-data-model";
import { MacroDataService } from "../../services/macro-data-service";
import { Router } from "@angular/router";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "lab-macro-data",
  templateUrl: "./macro-data.component.html",
  styleUrls: ["./macro-data.component.scss"],
})
export class MacroDataComponent implements OnInit {
  @Input() tableListName: string = "Macro-Data-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<MacroDataModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  edit: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private macroData: MacroDataService,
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
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.macroData
            .gemacrodatas(filter, selectedId, this.selectedStatus)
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

    if (event.columnName === "statusString") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
    this.tableComponent.refresh();
  }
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

  @HostListener("window:keydown", ["$event"])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "A") {
      event.preventDefault();
      this.create();
    }
  }

  create() {
    this.router.navigate(["laboratory/macro-data/create"]);
  }

  redirectToEdit(row: MacroDataModel) {
    this.router.navigate(["laboratory/macro-data/edit", row.id]);
  }

  deleteItem(id: string) {
    this.macroData.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
