import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { AnatomictypemasterModel } from "../../models/anatomictypemaster-model";
import { AnatomictypemasterService } from "../../services/anatomictypemaster-service";

@Component({
  selector: "cpoe-anatomictypemaster",
  templateUrl: "./anatomictypemaster.component.html",
  styleUrls: ["./anatomictypemaster.component.scss"],
})
export class AnatomictypemasterComponent implements OnInit {
  @Input() tableListName: string = "Anatomictypemaster-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<AnatomictypemasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";

  constructor(
    private anatomictypemasterService: AnatomictypemasterService,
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
          this.anatomictypemasterService
            .getAnatomictypemasters(filter, selectedId)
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
      label: "Common.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: true,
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
      checkActionEnabled: true,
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
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
  ];

  create() {
    this.router.navigate(["cpoe/anatomictypemaster/create"]);
  }

  redirectToEdit(row: AnatomictypemasterModel) {
    this.router.navigate(["cpoe/anatomictypemaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.anatomictypemasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
