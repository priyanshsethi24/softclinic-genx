import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { ModelPreventiveMaintenanceModel } from "../../models/model-preventive-maintenance.model";
import {
  CommonDropdownModel,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { ModelPreventiveMaintenanceService } from "../../services/model-preventive-maintenance-service";
import Swal from "sweetalert2";
import { HttpResponse } from "@angular/common/http";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "maintenance-model-preventive-maintenance",
  templateUrl: "./model-preventive-maintenance.component.html",
  styleUrls: ["./model-preventive-maintenance.component.css"],
})
export class ModelPreventiveMaintenanceComponent implements OnInit {
  @Input() tableListName: string = "Model-Preventive-Maintenance-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  formGroup: FormGroup;
  manufacturerData: CommonDropdownModel[] = [];
  assetNameData: CommonDropdownModel[] = [];
  selectedCodeId: string;

  constructor(
    private sharedService: SharedService,
    private route: Router,
    private modelPreventiveMaintenanceService: ModelPreventiveMaintenanceService
  ) { }

  async ngOnInit() {
    await this.BindMasterData();
    this.prepareDataSource();
  }

  async prepareDataSource() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    // Bind Table Data
    this.bindTable();
    Swal.close();
    if (
      this.tableComponent &&
      typeof this.tableComponent.refresh === "function"
    ) {
      this.tableComponent.refresh();
    }
  }

  bindTable() {
    if (this.tableComponent) {
      this.tableComponent.bind(
        (filter) =>
          new Promise((resolve, reject) => {
            Swal.fire({
              title: "Loading...",
              allowOutsideClick: false,
              didOpen: () => {
                Swal.showLoading();
              },
            });
            const selectedId = this.selectedCodeId;
            this.modelPreventiveMaintenanceService
              .getAllModelPreventiveMaintenance(filter, selectedId)
              .then((response: HttpResponse<any>) => {
                const transformedData = response.body.map(
                  this.transformVehicleData.bind(this)
                );
                const updatedResponse = {
                  ...response,
                  body: transformedData,
                };
                resolve(updatedResponse);
                Swal.close();
              })
              .catch((error) => {
                Swal.close();
                reject(error);
              });
          })
      );
    }
  }

  transformVehicleData(modelPreventiveMainatenance: any) {
    return {
      ...modelPreventiveMainatenance,
      assetId: this.getStaticMasterNameById(modelPreventiveMainatenance?.assetId, "assetName"),
      // commissionDate: asset.commissionDate
      //   ? new Date(asset.commissionDate).toLocaleDateString()
      //   : "",
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "assetName") {
      dataSource = this.assetNameData;
    }
    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }
    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.value : "";
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "Common.View",
      click: (row: any) => {
        this.redirectToView(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      Promise.all<any[]>([
        // Promise.all<any>([
        this.sharedService.getAssetNameData(),
        // this.sharedService.manufacturervendorsOdata(
        //   "vendorType eq 'MANUFACTURER'",
        //   ""
        // ),
      ]).then((response: any) => {
        // this.manufacturerData = response[0]?.value;
        this.assetNameData = response[0];
        resolve();
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }

    if (this.tableComponent) {
      this.tableComponent.refresh();
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.onAddNewClick();
    }
  }

  onAddNewClick() {
    this.route.navigate([
      "/maintenancemanagement/modelpreventivemaintenance-details/create",
    ]);
  }

  redirectToEdit(row: ModelPreventiveMaintenanceModel) {
    this.route.navigate([
      "maintenancemanagement/modelpreventivemaintenance-details/edit/false",
      row.id,
    ]);
  }

  redirectToView(row: ModelPreventiveMaintenanceModel) {
    this.route.navigate([
      "maintenancemanagement/modelpreventivemaintenance-details/edit/true",
      row.id,
    ]);
  }
}
