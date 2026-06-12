import { Component, Input, OnInit, ViewChild, HostListener } from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";
import { DrugGenericModel } from "../../models/druggeneric-model";
import { DrugGenericService } from "../../services/druggeneric-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "pharmacy-druggeneric",
  templateUrl: "./druggeneric.component.html",
  styleUrls: ["./druggeneric.component.scss"],
})
export class DruggenericComponent implements OnInit {
  @Input() tableListName: string = "DrugGeneric-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<DrugGenericModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  selectedAppGenId: string = "";
  edit: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private druggenericservice: DrugGenericService,
    public common: CommonMethod,
    private router: Router,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.create();
    }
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
            : this.selectedNameId
            ? this.selectedNameId
            : this.selectedTypeId
            ? this.selectedTypeId
            : this.selectedAppGenId;
          this.druggenericservice
            .getDrugGenerics(filter, selectedId)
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
    if (event.columnName === "authorizationRequired") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }

    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "DrugGeneric.code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "DrugGeneric.name",
      name: "displayname",
      orderBy: "displayname",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DrugGeneric.DrugClassfication",
      name: "drugClassisficationName",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DrugGeneric.AuthorizationRequired",
      name: "authorizationrequired",
      orderBy: "authorizationrequired",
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

  create() {
    this.router.navigate(["pharmacy/druggenerics/create"]);
  }

  redirectToEdit(row: DrugGenericModel) {
    this.router.navigate(["pharmacy/druggenerics/edit", row.id]);
  }

  deleteItem(id: string) {
    this.druggenericservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
