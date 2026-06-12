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
import { ServiceEquipmentDetailModel } from "../../models/service-equipment-detail-model";
import { ServiceEquipmentDetailService } from "../../services/service-equipment-detail-service";

@Component({
  selector: "cmn-service-equipment-details",
  templateUrl: "./service-equipment-details.component.html",
  styleUrls: ["./service-equipment-details.component.scss"],
})
export class ServiceEquipmentDetailsComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "ServiceEquipmentDetails-list";

  datasource = new MatTableDataSource<ServiceEquipmentDetailModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";

  constructor(
    public translationService: ResourceTranslationService,
    private serviceEquipmentDetailService: ServiceEquipmentDetailService,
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
          this.serviceEquipmentDetailService
            .getServiceEquipmentDetails(filter, selectedId)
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
    if (event.columnName === "FacilityName") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "equipmentType") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "ServiceEquipmentDetail.FacilityName",
      name: "facilityType",
      orderBy: "facilityType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceEquipmentDetail.EquipmentName",
      name: "equipmentType",
      orderBy: "equipmentType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceEquipmentDetail.EquipmentGroupName",
      name: "equipmentGroupType",
      orderBy: "equipmentGroupType",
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
    this.router.navigate(["generalmaster/service-equipment-details/create"]);
  }

  redirectToEdit(row: ServiceEquipmentDetailModel) {
    this.router.navigate([
      "generalmaster/service-equipment-details/edit",
      row.id,
    ]);
  }

  deleteItem(id: string) {
    this.serviceEquipmentDetailService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
