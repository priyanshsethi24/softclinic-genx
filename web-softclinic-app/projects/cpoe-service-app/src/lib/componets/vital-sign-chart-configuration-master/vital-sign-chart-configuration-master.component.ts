import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableColumn,
  TableActionColumn,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { VitalSignChartConfigurationModel } from "../../models/vital-sign-chart-configuration-model";
import { Router } from "@angular/router";
import { VitalSignChartConfigurationService } from "../../services/vital-sign-chart-configuration-service";
import { SharedService } from "../../services/shared.service";
import { VitalSignChartSectionService } from "../../services/vital-sign-chart-section-service.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "cpoe-vital-sign-chart-configuration-master",
  templateUrl: "./vital-sign-chart-configuration-master.component.html",
  styleUrls: ["./vital-sign-chart-configuration-master.component.scss"],
})
export class VitalSignChartConfigurationMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "VitalSignChartConfigurationMaster-list";

  datasource = new MatTableDataSource<VitalSignChartConfigurationModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;
  selectedChartCodeId: string = "";
  selectedChartNameId: string = "";
  selectedSpeciality: string = "";
  HasMasterDataAlreadyFetched: boolean = false;
  SpecialityData: CommonDropdownModel[] = [];
  edit: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private VitalSignChartConfigurationService: VitalSignChartConfigurationService,
    private router: Router,
    public SharedService: SharedService,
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
          const selectedId = this.selectedChartCodeId
            ? this.selectedChartCodeId
            : this.selectedChartNameId;
          this.VitalSignChartConfigurationService.getVitalmasterMasters(
            filter,
            selectedId,
            this.selectedSpeciality
          )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach(
                    (element: VitalSignChartConfigurationModel) => {
                      const vendorType = this.SpecialityData.find(
                        (x) => x.id === element.specialty
                      );
                      if (vendorType) {
                        element.specialty = vendorType.displayName;
                      }
                      if (
                        element.specialty ==
                        "00000000-0000-0000-0000-000000000000"
                      ) {
                        element.specialty = "";
                      }
                    }
                  );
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
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.HasMasterDataAlreadyFetched) {
        Promise.all<CommonDropdownModel[]>([
          this.SharedService.fetchOdataEmployeeSpeciality("", ""),
        ]).then(function (response: any) {
          current.SpecialityData = response[0].value;
          resolve();
          current.HasMasterDataAlreadyFetched = true;
        });
      } else {
        resolve();
      }
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedChartCodeId = selectedColumn.id;
      else this.selectedChartCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedChartNameId = selectedColumn.id;
      else this.selectedChartNameId = "";
    }
    if (event.columnName === "specialty") {
      if (selectedColumn) this.selectedSpeciality = selectedColumn.id;
      else this.selectedSpeciality = "";
    }
    this.tableComponent.refresh();
  }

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
  ];

  create() {
    this.router.navigate(["cpoe/vitalsignchartconfiguration/create"]);
  }

  redirectToEdit(row: VitalSignChartConfigurationModel) {
    this.router.navigate(["cpoe/vitalsignchartconfiguration/edit", row.id]);
  }

  deleteItem(id: string) {
    this.VitalSignChartConfigurationService.remove(id).then((response) => {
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
