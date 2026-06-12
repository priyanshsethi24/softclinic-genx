import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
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
import { VitalSignChartSectionModel } from "../../models/vital-sign-chart-section-model";
import { SharedService } from "../../services/shared.service";
import { VitalSignChartSectionService } from "../../services/vital-sign-chart-section-service.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "cpoe-vital-sign-chart-section",
  templateUrl: "./vital-sign-chart-section.component.html",
  styleUrls: ["./vital-sign-chart-section.component.scss"],
})
export class VitalSignChartSectionComponent implements OnInit {
  @Input() tableListName: string = "VitalSignChartSection-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<VitalSignChartSectionModel>([]);
  vitalsignchartsectionlist: CommonDropdownModel[];
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private VitalsignChartSection: VitalSignChartSectionService,
    public sharedservice: SharedService,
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
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.VitalsignChartSection.getvitalsignChartSections(
            filter,
            selectedId
          )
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
    // // {
    // //   icon: "delete",
    // //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    // //   click: (row: any) => {
    // //     this.deleteItem(row.id);
    // //   },
    // //   checkActionEnabled: false,
    // //   enabled: (row: any) => {
    // //     return true;
    // //   },
    // // },
  ];

  create() {
    this.router.navigate(["cpoe/vitalsignchartsection/create"]);
  }

  redirectToEdit(row: VitalSignChartSectionModel) {
    this.router.navigate(["cpoe/vitalsignchartsection/edit", row.id]);
  }

  deleteItem(id: string) {
    this.VitalsignChartSection.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.create();
    }
  }
}
