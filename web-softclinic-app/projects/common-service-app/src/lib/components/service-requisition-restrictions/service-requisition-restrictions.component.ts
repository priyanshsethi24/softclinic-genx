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
import { ServiceRequisitionRestrictionModel } from "../../models/service-requisition-restriction-model";
import { ServiceRequisitionRestrictionService } from "../../services/service-requisition-restriction-service";

@Component({
  selector: "cmn-service-requisition-restrictions",
  templateUrl: "./service-requisition-restrictions.component.html",
  styleUrls: ["./service-requisition-restrictions.component.scss"],
})
export class ServiceRequisitionRestrictionsComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "ServiceRequisitionRestrictions-list";
  datasource = new MatTableDataSource<ServiceRequisitionRestrictionModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  constructor(
    public translationService: ResourceTranslationService,
    private serviceRequisitionRestrictionService: ServiceRequisitionRestrictionService,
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
          this.serviceRequisitionRestrictionService
            .getServiceRequisitionRestrictions(filter, selectedId)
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
    if (event.columnName === "restrictionOnEmployeeType") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "employeeType") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "ServiceRequisitionRestriction.RestrictionOnEmployeeType",
      name: "restrictionOnEmployeeType",
      orderBy: "restrictionOnEmployeeType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceRequisitionRestriction.EmployeeType",
      name: "employeeType",
      orderBy: "employeeType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceRequisitionRestriction.RestrictionOnEmployeeLocation",
      name: "restrictionOnEmployeeLocation",
      orderBy: "restrictionOnEmployeeLocation",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceRequisitionRestriction.FacilityType",
      name: "facilityType",
      orderBy: "facilityType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Location",
      name: "locationName",
      orderBy: "locationName",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceRequisitionRestriction.RestrictionOnEmployeeStatus",
      name: "restrictionOnEmployeeStatus",
      orderBy: "restrictionOnEmployeeStatus",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceRequisitionRestriction.StatusIds",
      name: "statusIds",
      orderBy: "statusIds",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    //{ label: "Status", name: "statusString", visible: true, orderBy: "", cssClass: "col-md-12 col-sm-12 col-xl-4", isDetail: true, isDefaultColumn: false }
  ];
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
    {
      icon: "delete",
      title: "Common.Delete",
      // title: this.delete = this.translationService.translate("Common.Delete"),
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
      // title: this.print = this.translationService.translate("Common.Print"),
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];
  // ngOnInit() { }

  create() {
    this.router.navigate([
      "generalmaster/service-requisition-restrictions/create",
    ]);
  }

  redirectToEdit(row: ServiceRequisitionRestrictionModel) {
    this.router.navigate([
      "generalmaster/service-requisition-restrictions/edit",
      row.id,
    ]);
  }

  deleteItem(id: string) {
    this.serviceRequisitionRestrictionService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
