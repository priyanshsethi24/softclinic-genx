import { CommonModule } from "@angular/common";
import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import {
  Filter,
  PckGeneralComponentsModule,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
  TextColumnComponent,
} from "pck-general-components";
import { AssetInfoSearchComponent } from "../commonComponent/asset-info-search/asset-info-search.component";
import { AssetDTO } from "../../models/assetList.model";
import { Router } from "@angular/router";
import { AssetRegistrationService } from "../../services/asset-registration.service";
import { SharedService } from "../../services/shared.service";
import { VehicleService } from "../../services/vehicle.service";
import { DeviceService } from "../../services/device.service";
import Swal from "sweetalert2";
import { HttpResponse } from "@angular/common/http";
import { AssetTransferService } from "../../services/asset-transfer.service";
import { DisposeDetailService } from "../../services/dispose-detail.service";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "asset-dispose-detail-list",
  /*  imports: [
    CommonModule,
    CommonModule,
    ReactiveFormsModule,
    PckGeneralComponentsModule,
    TableComponent,
    TextColumnComponent,
    AssetInfoSearchComponent,
  ], */

  templateUrl: "./dispose-detail-list.component.html",
  // styleUrls: ["./dispose-detail-list.component.css"],
})
export class DisposeDetailListComponent implements OnInit {
  @ViewChild("listTable", { static: false }) tableComponent!: TableComponent;
  @Input() tableListName: string = "Dispose-Detail-list";
  formGroup: FormGroup;
  isMobile: boolean = false;
  currentDepartmentList: any[] = [];
  assetDTO: AssetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };

  constructor(
    private router: Router,
    private disposeDetailService: DisposeDetailService,
    private translationService: ResourceTranslationService,
    private vehicleservice: VehicleService,
    private fb: FormBuilder,
    private deviceService: DeviceService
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

  ngAfterViewInit(): void {
    if (!this.isMobile) {
      this.prepareDataSource();
    }
  }

  prepareDataSource() {
    SwalLoaderUtility.showLoader();
    if (this.tableComponent) {
      this.bindTable();
      this.tableComponent.refresh();
    }
    SwalLoaderUtility.hideLoader();
    //  const getdepartmentlist = this.vehicleservice.getdepartmentlist();

    /*  Promise.all([getdepartmentlist])
      .then((response: any) => {
        this.currentDepartmentList = response[0]?.body;
        if (this.tableComponent) {
          this.bindTable();
          this.tableComponent.refresh();
        }
        Swal.close();
      })
      .catch((error) => {
        Swal.close();
        console.error("Error fetching data:", error);
      }); */
  }

  bindTable() {
    if (!this.tableComponent) {
      return;
    }
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          SwalLoaderUtility.showLoader();
          this.disposeDetailService
            .getAssetdisposalList(filter, "", this.assetDTO.id)
            .then((response: HttpResponse<any>) => {
              const transformedData = response.body.map(
                (item: any, index: number) =>
                  this.transformVehicleData(item, index)
              );
              const updatedResponse = {
                ...response,
                body: transformedData,
              };
              resolve(updatedResponse);
              SwalLoaderUtility.hideLoader();
            })
            .catch((error) => {
              reject(error);
              SwalLoaderUtility.hideLoader();
            });
        })
    );
  }

  transformVehicleData(asset: any, index: number) {
    return {
      ...asset,
      srNo: index + 1,
      transactionDate: asset.transactionDate
        ? new Date(asset.transactionDate).toLocaleDateString()
        : "",
      authorizationDate: asset.authorizationDate
        ? new Date(asset.authorizationDate).toLocaleDateString()
        : "",
      effectiveDisposeDate: asset.effectiveDisposeDate
        ? new Date(asset.effectiveDisposeDate).toLocaleDateString()
        : "",
      currentDepartmentId: this.getStaticMasterNameById(
        asset.currentDepartmentId,
        "currentDepartmentId"
      ),
      disposalType: asset.disposedFlag,
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "currentDepartmentId") {
      dataSource = this.currentDepartmentList;
    }
    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }

    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.value : "";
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
    this.router.navigate(["asset/dispose-details/create"]);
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
    this.router.navigate([`asset/dispose-details/edit/${row?.id}`]);
  }

  redirectToView(row) {
    //this.router.navigate(["vehicle/VehicleRegistration/view/true", row.id]);
  }

  CallBackVehicleInfo(event) {
    this.assetDTO = event;

    if (this.isMobile) {
      // this.router.navigate([`asset/asset-registration/view/true/${event.id}`]);
    } else {
      if (!this.assetDTO?.id) return;
      this.tableComponent.refresh();
      // Swal.fire({
      //   title: "Loading...",
      //   allowOutsideClick: false,
      //   showCancelButton: false,
      //   showConfirmButton: false,
      //   willOpen: () => {
      //     Swal.showLoading();
      //   },
      // });
      // this.disposeDetailService
      //   .getAssetdisposalList(new Filter(), this.assetDTO.id)
      //   .then((response: any) => {
      //     const transformedData = response.body.map(
      //       this.transformVehicleData.bind(this)
      //     );
      //     const updatedResponse = {
      //       ...response,
      //       body: transformedData,
      //     };
      //     if (this.tableComponent) {
      //       this.tableComponent.bind(
      //         () => new Promise((resolve) => resolve(updatedResponse))
      //       );
      //       this.tableComponent.refresh();
      //     }
      //     Swal.close();
      //   })
      //   .catch((error) => {
      //     Swal.close();
      //   });
    }
  }
}
