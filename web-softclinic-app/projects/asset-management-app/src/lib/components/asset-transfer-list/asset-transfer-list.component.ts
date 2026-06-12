import { CommonModule } from "@angular/common";
import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import {
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { AssetInfoSearchComponent } from "../commonComponent/asset-info-search/asset-info-search.component";
import { AssetDTO } from "../../models/assetList.model";
import { Router } from "@angular/router";
import { DeviceService } from "../../services/device.service";
import Swal from "sweetalert2";
import { HttpResponse } from "@angular/common/http";
import { AssetTransferService } from "../../services/asset-transfer.service";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "asset-asset-transfer-list",
  templateUrl: "./asset-transfer-list.component.html",
  //styleUrls: ["./asset-transfer-list.component.css"],
})
export class AssetTransferListComponent implements OnInit {
  @ViewChild("listTable", { static: false }) tableComponent!: TableComponent;
  @Input() tableListName: string = "Asset-Transfer-list";
  formGroup: FormGroup;
  isMobile: boolean = false;
  locationList: any[] = [];
  newDepartmentList: any[] = [];
  assetDTO: AssetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };

  constructor(
    private router: Router,
    private assetTransferService: AssetTransferService,
    private translationService: ResourceTranslationService,
    private fb: FormBuilder,
    private deviceService: DeviceService,
    private commonmethod: CommonMethod
  ) {
    this.isMobile = this.deviceService.isMobile();
  }

  public actionColumns: TableActionColumn[] = [
    // {
    //   icon: "visibility",
    //   title: "Common.View",
    //   click: (row: any) => {
    //     this.redirectToView(row);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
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

  ngOnInit(): void {
    this.formGroup = this.fb.group({});
  }

  async ngAfterViewInit() {
    if (!this.isMobile) {
      await this.prepareDataSource();
    }
  }

  async prepareDataSource() {
    SwalLoaderUtility.showLoader();

    try {
      const response: any = await this.commonmethod.getDepartment("");
      if (response?.value && response.value.length > 0) {
        this.newDepartmentList = response.value;
      } else if (Array.isArray(response)) {
        this.newDepartmentList = response;
      }
      console.log("Final department list:", this.newDepartmentList);
    } catch (error) {
      console.error("Error loading departments:", error);
    }

    if (this.tableComponent) {
      this.bindTable();
      this.tableComponent.refresh();
    }
    SwalLoaderUtility.hideLoader();
  }

  bindTable() {
    if (!this.tableComponent) {
      return;
    }
    this.tableComponent.bind(
      (filter) =>
        new Promise(async (resolve, reject) => {
          SwalLoaderUtility.showLoader();

          try {
            const response =
              await this.assetTransferService.getAssetTransferList(
                filter,
                "",
                this.assetDTO.id
              );
            const transformedData = response.body.map(
              this.transformVehicleData.bind(this)
            );
            const updatedResponse = {
              ...response,
              body: transformedData,
            };
            resolve(updatedResponse);
            SwalLoaderUtility.hideLoader();
          } catch (error) {
            console.error("Error:", error);
            reject(error);
            SwalLoaderUtility.hideLoader();
          }
        })
    );
  }

  transformVehicleData(asset: any, index: number) {
    console.log(
      "Transform - DeptID:",
      asset.newDepartmentId,
      "List:",
      this.newDepartmentList
    );
    const deptName = this.getStaticMasterNameById(
      asset.newDepartmentId,
      "newDepartmentId"
    );
    console.log("Found name:", deptName);
    return {
      ...asset,
      srNo: index + 1,
      transferDate: asset.transferDate
        ? new Date(asset.transferDate).toLocaleDateString()
        : "",
      newDepartmentName: deptName,
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "newDepartmentId") {
      dataSource = this.newDepartmentList;
    }
    if (type === "location") {
      dataSource = this.locationList;
    }
    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }

    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.name || found?.value : "";
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.altKey && event.shiftKey) {
      switch (event.code) {
        case 'KeyA': event.preventDefault(); this.AddGroup(); break;
        case 'KeyX': event.preventDefault(); this.clearForm(); break;
        case 'KeyF': event.preventDefault();
          const searchInput = document.querySelector<HTMLInputElement>('asset-info-search input[type="search"]');
          if (searchInput) { searchInput.focus(); searchInput.select(); }
          break;
      }
    }
  }

  AddGroup() {
    this.router.navigate(["asset/asset-transfer/create"]);
  }

  getTranslation(key: string): string {
    return this.translationService.translate(key);
  }

  clearForm(): void {
    this.assetDTO = {
      name: "",
      id: "",
      displayName: "",
      code: "",
    };
    this.bindTable();
    this.tableComponent.refresh();
    if (this.formGroup) {
      this.formGroup.reset();
    }
  }

  onFilterSelect(event: any) {
    // const selectedColumn = event.selected as CommonDropdownModel;
    // if (event.columnName === "clientCode") {
    //   if (selectedColumn) this.selectedClientCodeId = selectedColumn.id;
    //   else this.selectedClientCodeId = "";
    // }
    // if (event.columnName === "vehicleType") {
    //   if (selectedColumn) this.selectVehicleTypeId = selectedColumn.id;
    //   else this.selectVehicleTypeId = "";
    // }
    // if (event.columnName === "status") {
    //   if (selectedColumn) this.selectedStatusId = selectedColumn.id;
    //   else this.selectedStatusId = "";
    // }
    // if (event.columnName === "code") {
    //   if (selectedColumn) this.selectedCodeId = selectedColumn.id;
    //   else this.selectedCodeId = "";
    // }
    // if (event.columnName === "company") {
    //   if (selectedColumn) this.selectedCompanyId = selectedColumn.id;
    //   else this.selectedCompanyId = "";
    // }
    // if (event.columnName === "registrationNo") {
    //   if (selectedColumn) this.selectedRegistrationId = selectedColumn.id;
    //   else this.selectedRegistrationId = "";
    // }
    // if (event.columnName === "registrationNoType") {
    //   if (selectedColumn) this.selectedRegistrationTypeId = selectedColumn.id;
    //   else this.selectedRegistrationTypeId = "";
    // }
    // if (event.columnName === "chassisNumber") {
    //   if (selectedColumn) this.selectedChassisNo = selectedColumn.id;
    //   else this.selectedChassisNo = "";
    // }
    // if (event.columnName === "engineNumber") {
    //   if (selectedColumn) this.selectedEngineNo = selectedColumn.id;
    //   else this.selectedEngineNo = "";
    // }
    // if (event.columnName === "rto") {
    //   if (selectedColumn) this.selectedRtoId = selectedColumn.id;
    //   else this.selectedRtoId = "";
    // }
    // if (event.columnName === "registrationType") {
    //   if (selectedColumn) this.selectedRegistrationNoId = selectedColumn.id;
    //   else this.selectedRegistrationNoId = "";
    // }
    this.tableComponent.refresh();
    this.bindTable();
  }

  redirectToEdit(row) {
    this.router.navigate([`asset/asset-transfer/edit/${row?.id}`]);
  }

  redirectToView(row) {
    //this.router.navigate(["vehicle/VehicleRegistration/view/true", row.id]);
  }

  CallBackVehicleInfo(event) {
    this.assetDTO = event;
    if (this.isMobile) {
      // this.router.navigate([`asset/asset-registration/view/true/${event.id}`]);
    } else {
      this.tableComponent.refresh();
    }
  }
}
