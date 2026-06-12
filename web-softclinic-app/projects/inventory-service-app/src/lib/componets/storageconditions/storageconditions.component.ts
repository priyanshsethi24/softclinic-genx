import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableColumn,
  TableActionColumn,
  ResourceTranslationService,
} from "pck-general-components";
import { StorageconditionModel } from "../../models/storagecondition-model";
import { MatTableDataSource } from "@angular/material/table";
import { StorageconditionService } from "../../services/storagecondition-service";
import { Router } from "@angular/router";

@Component({
  selector: "invt-storageconditions",
  templateUrl: "./storageconditions.component.html",
  styleUrls: ["./storageconditions.component.scss"],
})
export class StorageconditionsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "StorageCondition-list";

  datasource = new MatTableDataSource<StorageconditionModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";

  constructor(
    private storageconditionService: StorageconditionService,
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
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.storageconditionService
            .getStorageconditions(filter, selectedId)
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
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "specialInstructions") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }

    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Common.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "StorageCondition.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "StorageCondition.SpecialInstructions",
      name: "specialInstructions",
      orderBy: "specialInstructions",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
  ];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
      title: "Common.Edit",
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

  create() {
    this.router.navigate(["inventory/storagecondition/create"]);
  }

  redirectToEdit(row: StorageconditionModel) {
    this.router.navigate(["inventory/storagecondition/edit", row.id]);
  }

  deleteItem(id: string) {
    this.storageconditionService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
