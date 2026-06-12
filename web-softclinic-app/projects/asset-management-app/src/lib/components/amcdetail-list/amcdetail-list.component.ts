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
import { VehicleService } from "../../services/vehicle.service";
import { DeviceService } from "../../services/device.service";
import Swal from "sweetalert2";
import { HttpResponse } from "@angular/common/http";
import { AMCDetailService } from "../../services/amcdetail.service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "asset-amcdetail-list",
  /*  imports: [
    CommonModule,
    ReactiveFormsModule,
    PckGeneralComponentsModule,
    TableComponent,
    TextColumnComponent,
    AssetInfoSearchComponent,
  ], */
  templateUrl: "./amcdetail-list.component.html",
  //styleUrls: ["./amcdetail-list.component.css"],
})
export class AMCDetailListComponent implements OnInit {
  @ViewChild("listTable", { static: false }) tableComponent!: TableComponent;
  @Input() tableListName: string = "AMC-Details-list";
  formGroup: FormGroup;
  isMobile: boolean = false;
  assetDTO: AssetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };
  amcTypeList: any = [];

  constructor(
    private router: Router,
    private amcDetailService: AMCDetailService,
    private translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private fb: FormBuilder,
    private deviceService: DeviceService
  ) {
    this.isMobile = this.deviceService.isMobile();
  }

  public actionColumns: TableActionColumn[] = [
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
        "c9a63959-02e5-48b3-b3f7-c991d5bd24aa",
      ]);

    Promise.all([getAssetStaticgeneralmaster])
      .then((response: any) => {
        if (response[0] && response[0].length > 0) {
          response[0].forEach((element, index) => {
            if (index === 0 && element?.staticGeneralMaster) {
              this.amcTypeList = element.staticGeneralMaster.map((item) => ({
                id: item.id,
                name: item.value,
                displayName: item.value,
              }));
            }
          });
        }
        if (this.tableComponent) {
          this.bindTable();
          this.tableComponent.refresh();
        }
        Swal.close();
      })
      .catch((error) => {
        Swal.close();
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
          Swal.fire({
            title: "Loading...",
            allowOutsideClick: false,
            showCancelButton: false,
            showConfirmButton: false,
            willOpen: () => {
              Swal.showLoading();
            },
          });
          this.amcDetailService
            .getAMCDetailsList(filter, "", this.assetDTO.id)
            .then((response: HttpResponse<any>) => {
              const transformedData = response.body.map(
                (item: any, index: number) => this.transformAMCData(item, index)
              );
              const updatedResponse = {
                ...response,
                body: transformedData,
              };
              resolve(updatedResponse);
              Swal.close();
            })
            .catch((error) => {
              reject(error);
              Swal.close();
            });
        })
    );
  }

  transformAMCData(asset: any, index: number) {
    return {
      ...asset,
      srNo: index + 1,
      amcStartDate: asset.amcStartDate
        ? new Date(asset.amcStartDate).toLocaleDateString()
        : "",
      amcEndDate: asset.amcEndDate
        ? new Date(asset.amcEndDate).toLocaleDateString()
        : "",
      amcTypeId: this.getStaticMasterNameById(asset.amcTypeId, "amcTypeId"),
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "amcTypeId") {
      dataSource = this.amcTypeList;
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
    this.router.navigate(["/asset/AMC-details/create"]);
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
    this.tableComponent.refresh();
    this.bindTable();
  }

  redirectToEdit(row) {
    this.router.navigate([`/asset/AMC-details/edit/${row?.id}`]);
  }

  CallBackVehicleInfo(event) {
    this.assetDTO = event;

    if (this.isMobile) {
      // this.router.navigate([`asset/asset-registration/view/true/${event.id}`]);
    } else {
      if (!this.assetDTO?.id) return;
      this.tableComponent.refresh();
    }
  }
}
