import { CommonModule } from "@angular/common";
import {
  AfterViewInit,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  PckGeneralComponentsModule,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
  TextColumnComponent,
} from "pck-general-components";
import { AssetRegistrationService } from "../../../services/asset-registration.service";
import { SharedService } from "../../../services/shared.service";
import { VehicleService } from "../../../services/vehicle.service";
import { VehicleRegistrationModel } from "../../../models/vehicle-registration.model";
import { HttpResponse } from "@angular/common/http";

@Component({
  selector: "asset-list",
  /*  imports: [
    CommonModule,
    ReactiveFormsModule,
    PckGeneralComponentsModule,
    TableComponent,
    TextColumnComponent,
  ], */
  templateUrl: "./asset-list.component.html",
  styleUrls: ["./asset-list.component.css"],
})
export class AssetListComponent implements OnInit, AfterViewInit {
  @ViewChild("listTable", { static: false }) tableComponent!: TableComponent;
  @Output() onAssetSelect = new EventEmitter<any>();
  @Input() tableListName: string = "Asset-list";
  isLoading = false;
  assetTypeData: any = [];
  classList: any = [];
  locationList: any = [];

  constructor(
    private router: Router,
    private assetRegistrationService: AssetRegistrationService,
    private translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private vehicleservice: VehicleService
  ) { }

  ngOnInit(): void { }

  ngAfterViewInit(): void {
    this.prepareDataSource();
  }

  onItemSelect(row: any) {
    const assetDTO = {
      name: row?.name,
      id: row?.id,
      displayName: row?.displayName || row?.name,
      code: row?.code,
    };
    this.onAssetSelect.emit(assetDTO);
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    // Handle filter selection
  }

  prepareDataSource() {
    this.isLoading = true;
    const masterStaticPromise =
      this.sharedService.getstaticgeneralmasterlistbyids([
        "686ea617-8931-4bfd-be73-cf5f14b23740",
        "a4a03ade-0e92-4910-a852-6f9dcf81959f",
      ]);
    const getLocations = this.sharedService.getLocationLists("locationTypeId eq 'SPECIFICAREA'", "id,name,displayName,code")

    Promise.all([masterStaticPromise])
      .then((response: any) => {
        response[0].forEach((element, index) => {
          if (index === 0) {
            this.assetTypeData = element?.staticGeneralMaster;
          }
          if (index === 1) {
            this.classList = element?.staticGeneralMaster;
          }
        });
        this.locationList = response[1]?.value;
        if (this.tableComponent) {
          this.bindTable();
          this.tableComponent.refresh();
        }
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
      });
  }

  bindTable() {
    if (!this.tableComponent) {
      return;
    }
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.isLoading = true;
          this.assetRegistrationService
            .getAssetRegistrationList(filter)
            .then((response: HttpResponse<any>) => {
              const transformedData = response.body.map(
                this.transformVehicleData.bind(this)
              );
              const updatedResponse = {
                ...response,
                body: transformedData,
              };
              resolve(updatedResponse);
              this.isLoading = false;
            })
            .catch((error) => {
              reject(error);
              this.isLoading = false;
            });
        })
    );
  }

  transformVehicleData(asset: any) {
    return {
      ...asset,
      assetTypeId: this.getStaticMasterNameById(asset.assetTypeId, "assetType"),
      locationId: this.getStaticMasterNameById(asset.locationId, "location"),
      // classId: this.getStaticMasterNameById(asset.classId, "class"),
      commissionDate: asset.commissionDate
        ? new Date(asset.commissionDate).toLocaleDateString()
        : "",
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "assetType") {
      dataSource = this.assetTypeData;
    }
    if (type === "location") {
      dataSource = this.locationList;
    }
    if (type === "class") {
      dataSource = this.classList;
    }

    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }

    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.value : "";
  }
}
