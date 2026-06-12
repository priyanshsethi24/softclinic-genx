import { CommonModule } from "@angular/common";
import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
} from "@angular/core";
import { MatExpansionModule } from "@angular/material/expansion";
import { ResourceTranslationService } from "pck-general-components";
import Swal from "sweetalert2";
import { AssetRegistrationService } from "../../../services/asset-registration.service";
import { SharedService } from "../../../services/shared.service";
import { VehicleService } from "../../../services/vehicle.service";

@Component({
  selector: "asset-info-card",
  //standalone: true,
  // imports: [CommonModule, MatExpansionModule],
  templateUrl: "./asset-info-card.component.html",
  styleUrls: ["./asset-info-card.component.css"],
})
export class AssetInfoCardComponent implements OnInit, OnChanges {
  @Input() assetId = "";
  expand = false;
  panelOpenState = false;
  item: any = {};
  groupList: any = [];
  assetTypeList: any = [];
  classList: any = [];
  manufactureList: any = [];
  departmentList: any = [];
  depreciationTypeList: any = [];

  constructor(
    public translationService: ResourceTranslationService,
    private assetRegistrationService: AssetRegistrationService,
    private sharedService: SharedService,
    private vehicleservice: VehicleService
  ) {}

  getTranslation(key: string): string {
    return this.translationService.translate(key);
  }

  ngOnInit(): void {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes["assetId"]) {
      if (this.assetId) {
        this.getDropdownData();
      } else {
        this.item = {};
      }
    }
  }

  getDropdownData() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    const getAssetStaticgeneralmaster =
      this.sharedService.getstaticgeneralmasterlistbyids([
        "686ea617-8931-4bfd-be73-cf5f14b23740",
        "a4a03ade-0e92-4910-a852-6f9dcf81959f",
        "dd0b46ef-098d-462d-8eb4-198d0b57decf",
      ]);
    // const getdivisionlist = this.vehicleservice.getdivisionlist();
    /*   const getallmasterstatictypelist =
      this.vehicleservice.getallmasterstatictypelist(); */
    const getdepartmentlist = this.vehicleservice.getdepartmentlist();

    Promise.all([
      getAssetStaticgeneralmaster,
      // getdivisionlist,
      // getallmasterstatictypelist,
      getdepartmentlist,
    ])
      .then((response: any) => {
        // Handle first response - static general master
        if (response[0] && response[0].length > 0) {
          response[0].forEach((element, index) => {
            if (index === 0 && element?.staticGeneralMaster) {
              this.assetTypeList = element.staticGeneralMaster.map((item) => ({
                id: item.id,
                name: item.value,
                displayName: item.value,
              }));
            }
            if (index === 1 && element?.staticGeneralMaster) {
              this.classList = element.staticGeneralMaster.map((item) => ({
                id: item.id,
                name: item.value,
                displayName: item.value,
              }));
            }
            if (index === 2 && element?.staticGeneralMaster) {
              this.depreciationTypeList = element.staticGeneralMaster.map(
                (item) => ({
                  id: item.id,
                  name: item.value,
                  displayName: item.value,
                })
              );
            }
          });
        }

        // Handle second response - division list
        if (response[1]?.body) {
          this.groupList = response[1].body.map((item) => ({
            id: item.id,
            name: item.name || item.value,
            displayName: item.displayName || item.name || item.value,
          }));
        }

        // Handle third response - master static type list
        if (response[2]?.body) {
          response[2].body.forEach((element) => {
            if (
              element?.id === "2a535861-7bd5-11ef-b2f7-2cf05d611d62" &&
              element?.staticGeneralMaster
            ) {
              this.manufactureList = element.staticGeneralMaster.map(
                (item) => ({
                  id: item.id,
                  name: item.value,
                  displayName: item.value,
                })
              );
            }
          });
        }

        if (response[3]?.body) {
          this.departmentList = response[3].body.map((item) => ({
            id: item.id,
            name: item.name || item.value,
            displayName: item.displayName || item.name || item.value,
          }));
        }

        this.getAssetByID();
      })
      .catch((err) => {
        console.error("Error fetching dropdown data:", err);
        Swal.close();
        // Still call getAssetByID even if dropdown data fails
        this.getAssetByID();
      });
  }

  getAssetByID() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    this.assetRegistrationService
      .getAssetRegistrationById(this.assetId)
      .then((res) => {
        this.item = res?.body;
        console.log("Original assetTypeId:", this.item?.assetTypeId);
        console.log("AssetTypeList:", this.assetTypeList);

        this.item.assetTypeId = this.getNameById(
          this.item?.assetTypeId,
          "assetType"
        );
        console.log("Converted assetTypeId:", this.item.assetTypeId);

        this.item.classId = this.getNameById(this.item?.classId, "class");
        this.item.groupId = this.getNameById(this.item?.groupId, "group");
        this.item.manufactureId = this.getNameById(
          this.item?.manufactureId,
          "manufacture"
        );
        this.item.departmentId = this.getNameById(
          this.item?.departmentId,
          "department"
        );
        if (this.item.assetDepreciationDetails) {
          this.item.assetDepreciationDetails.depreciationTypeId =
            this.getNameById(
              this.item?.assetDepreciationDetails?.depreciationTypeId,
              "depreciation"
            );
        }

        Swal.close();
      })
      .catch((err) => {
        Swal.close();
      });
  }

  getNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "assetType") {
      dataSource = this.assetTypeList;
    }
    if (type === "class") {
      dataSource = this.classList;
    }
    if (type === "group") {
      dataSource = this.groupList;
    }
    if (type === "manufacture") {
      dataSource = this.manufactureList;
    }
    if (type === "department") {
      dataSource = this.departmentList;
    }
    if (type === "depreciation") {
      dataSource = this.depreciationTypeList;
    }

    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }

    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.value : "";
  }
}
