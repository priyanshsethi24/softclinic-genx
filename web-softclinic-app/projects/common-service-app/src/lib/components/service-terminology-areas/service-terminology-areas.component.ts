import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  DataSource,
  SCTableComponent,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { ServiceTerminologyAreaModel } from "../../models/service-terminology-area-model";
import { ServiceTerminologyAreaService } from "../../services/service-terminology-area-service";

@Component({
  selector: "cmn-service-terminology-areas",
  templateUrl: "./service-terminology-areas.component.html",
  styleUrls: ["./service-terminology-areas.component.scss"],
})
export class ServiceTerminologyAreasComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "ServiceTerminologyAreas-list";
  datasource = new MatTableDataSource<ServiceTerminologyAreaModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  constructor(
    public translationService: ResourceTranslationService,
    private serviceTerminologyAreaService: ServiceTerminologyAreaService,
    private router: Router // private translationService: TranslationService, // private translation: ResourceTranslationService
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
          this.serviceTerminologyAreaService
            .getServiceTerminologyAreas(filter, selectedId)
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
    if (event.columnName === "terminologyType") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "terminology") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "ServiceTerminologyArea.TerminologyType",
      name: "terminologyType",
      orderBy: "terminologyType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceTerminologyArea.Terminology",
      name: "terminology",
      orderBy: "terminology",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    //{ label: "Status", name: "statusString", visible: true, orderBy: "", cssClass: "col-md-12 col-sm-12 col-xl-4", isDetail: true, isDefaultColumn: false }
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
    {
      icon: "delete",
      title: "Common.Delete",
      //title: this.delete = this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.deleteItem(row.id);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      title: "Common.Print",
      //title: this.print = this.translationService.translate("Common.Print"),
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];
  // ngOnInit() { }

  create() {
    this.router.navigate(["generalmaster/service-terminology-areas/create"]);
  }

  redirectToEdit(row: ServiceTerminologyAreaModel) {
    this.router.navigate([
      "generalmaster/service-terminology-areas/edit",
      row.id,
    ]);
  }

  deleteItem(id: string) {
    this.serviceTerminologyAreaService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
