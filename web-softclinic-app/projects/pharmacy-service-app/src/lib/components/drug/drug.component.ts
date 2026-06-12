import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  Filter,
  ResourceTranslationService,
} from "pck-general-components";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";
import { DrugModel } from "../../models/drug-model";
import { DrugService } from "../../services/drug-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "pharmacy-drug",
  templateUrl: "./drug.component.html",
  styleUrls: ["./drug.component.scss"],
})
export class DrugComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Drug-list";

  datasource = new MatTableDataSource<DrugModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  selectedAppGenId: string = "";
  edit: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private drugService: DrugService,
    public common: CommonMethod,
    private router: Router,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource(false);
  }
  private prepareDataSource(isforsynchronous) {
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
            : this.selectedNameId
            ? this.selectedNameId
            : this.selectedTypeId
            ? this.selectedTypeId
            : this.selectedAppGenId;
          this.drugService
            .getDrugs(filter, selectedId, isforsynchronous)
            .then((response: any) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              resolve(response);
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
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
      label: "Drug.name",
      name: "displayname",
      orderBy: "displayname",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DrugGeneric.Title",
      name: "drugGenericName",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Drug.DrugStrength",
      name: "drugGenericStrenghName",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DrugForm.Title",
      name: "drugFormname",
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
    {
      label: "Drug.Mapped",
      name: "isMapped",
      orderBy: "isMapped",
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

  create() {
    var filter = new Filter(1, 10, "", "asc", [], "", undefined);
    this.drugService
      .getDrugs(filter, undefined, true)
      .then((response: any) => {
        location.reload();
      })
      .catch((reason) => {});
  }

  redirectToEdit(row: DrugModel) {
    this.router.navigate(["pharmacy/drug/edit", row.id]);
  }

  deleteItem(id: string) {
    this.drugService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
