import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";
import { DrugClassModel } from "../../models/drugclass-model";
import { DrugClassService } from "../../services/drugclass-service";

@Component({
  selector: "pharmacy-drugclasss",
  templateUrl: "./drugclasss.component.html",
  styleUrls: ["./drugclasss.component.scss"],
})
export class DrugclasssComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<DrugClassModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  selectedAppGenId: string = "";
  edit: string = "";
  @Input() tableListName: string = "DrugClass-list";

  constructor(
    private drugclassservice: DrugClassService,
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
            : this.selectedNameId
            ? this.selectedNameId
            : this.selectedTypeId
            ? this.selectedTypeId
            : this.selectedAppGenId;
          this.drugclassservice
            .getDrugClasses(filter, selectedId)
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
    if (event.columnName === "narcoticDrug") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }

    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "DrugClass.code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "DrugClass.name",
      name: "displayname",
      orderBy: "displayname",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DrugClass.Narcotic",
      name: "narcoticDrug",
      orderBy: "narcoticDrug",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "status",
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

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.create();
    }
  }

  create() {
    this.router.navigate(["pharmacy/drugclass/create"]);
  }

  redirectToEdit(row: DrugClassModel) {
    this.router.navigate(["pharmacy/drugclass/edit", row.id]);
  }

  deleteItem(id: string) {
    this.drugclassservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
