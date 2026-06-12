import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { Router } from "@angular/router";
import { PreventiveMaintenanceService } from "../../services/preventive-maintenance-service";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";
import { PreventiveMaintenanceModel } from "../../models/preventive-maintenance.model";
import { HttpResponse } from "@angular/common/http";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { PurchaseSearchModel } from "../../models/purchase-order-model";
import { FormControl, FormGroup } from "@angular/forms";

@Component({
  selector: "maintenance-preventive-maintenance",
  templateUrl: "./preventive-maintenance.component.html",
  styleUrls: ["./preventive-maintenance.component.scss"],
})
export class PreventiveMaintenanceComponent implements OnInit {
  @Input() tableListName: string = "Preventive-Maintenance-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  // @ViewChild('vehicleSearch') vehSearch: VehicleInfoSearchComponent;
  vehSearch: any;

  // vehicleModel: VehicleRegistrationModel = new VehicleRegistrationModel();
  vehicleModel: any;
  modelStaticMasterGroupIdMaintenance = [
    "049b4cc8-b5f0-4b89-b3e9-2ca09e752eaa",
    "f9b5cd9e-51e0-4ca8-996a-3a1490fc50dd",
  ];
  modelStaticMasterGroupIdVehicle = [
    "05d7c942-8a53-4193-be0e-eec42bca7a4b",
    "2a535860-7bd5-11ef-b2f6-2cf05d611d62",
  ];
  maintenanceTaskData: CommonDropdownModel[] = [];
  maintenanceStatusData: CommonDropdownModel[] = [];
  manufacturerData: CommonDropdownModel[] = [];
  // modelData: CommonDropdownModel[] = [];
  // vehicleTypeData: CommonDropdownModel[] = [];
  selectedCodeId: string;
  selectedAssetId: string;
  focus$ = new Subject<string>();
  itemList: CommonDropdownModel[] = [];
  click$ = new Subject<string>();
  invName: string = "";
  formGroup: FormGroup;
  assetNameData: CommonDropdownModel[] = [];
  assetDTO: any = {
    assetId: "",
    name: "",
    id: "",
    displayName: "",
    code: "",
  };

  constructor(
    private sharedService: SharedService,
    private route: Router,
    private preventiveMaintenanceService: PreventiveMaintenanceService,
    private commonMethod: CommonMethod,
    private datepipe: DatePipe,
    public translationService: ResourceTranslationService
  ) { }

  async ngOnInit() {
    this.bindFormGroup();
    await this.BindMasterData();
    this.prepareDataSource();
  }
  bindFormGroup() {
    this.formGroup = new FormGroup({
      itemId: new FormControl(""),
    });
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
            filter.orderBy = filter.orderBy ? filter.orderBy : "code";
            const selectedId = this.selectedCodeId;
            this.preventiveMaintenanceService
              .getAllPreventiveMaintenance(
                filter,
                selectedId,
                this.selectedAssetId
              )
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
                reject(error);
              });
          })
      );
    }
  }

  transformVehicleData(preventiveMainatenance: any) {
    return {
      ...preventiveMainatenance,
      assetId: this.getStaticMasterNameById(preventiveMainatenance?.assetId, "assetName"),
      maintenanceStatus: this.getStaticMasterNameById(preventiveMainatenance?.maintenanceStatus, "maintenanceStatus"),
      maintenanceTaskId: this.getStaticMasterNameById(preventiveMainatenance?.maintenanceTaskId, "maintenanceTask"),
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "assetName") {
      dataSource = this.assetNameData;
    }
    if (type === "maintenanceStatus") {
      dataSource = this.maintenanceStatusData;
    }
    if (type === "maintenanceTask") {
      dataSource = this.maintenanceTaskData;
    }
    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }
    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.value : "";
  }

  // private fetchVehicleData(response: PreventiveMaintenanceModel[]) {
  //   let vehicleIds = response.map(x => x.vehicleId);
  //   if (vehicleIds && vehicleIds.length > 0) {
  //     return new Promise((resolve, reject) => {
  //       this.sharedService.getVehicleDataByIds(vehicleIds).then((vehicleResponse: any) => {
  //         if (vehicleResponse && vehicleResponse.length > 0) {
  //           response.forEach((element: any) => {
  //             const foundVehicle = vehicleResponse.find((vehicle: any) => vehicle.id === element.vehicleId)
  //             if (foundVehicle) {
  //               element.registrationNo = foundVehicle.registrationNo
  //             }

  //             if (foundVehicle.model) {
  //               const foundModel = this.modelData.find((model: any) => model.id === foundVehicle.model);
  //               if (foundModel) {
  //                 element.model = foundModel.displayName
  //               }
  //             }

  //             if (foundVehicle.vehicleType) {
  //               const foundVehicleType = this.vehicleTypeData.find((vehicleType: any) => vehicleType.id === foundVehicle.vehicleType);
  //               if (foundVehicleType) {
  //                 element.vehicleType = foundVehicleType.displayName
  //               }
  //             }
  //           })
  //         }
  //         resolve(response);
  //       })
  //     })
  //   }
  // }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.searching = true;
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : new Promise((resolve, reject) => {
            term = term.toLowerCase();
            //var categoryid = this.item.item;
            this.BindMasterSearchData(term).then(() => {
              resolve(this.itemList["body"]);
              return this.itemList["body"];
            });
          })
      ),
      catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getAssetNameFilter(term)]).then(
        function (response: any) {
          current.itemList = response[0];
          resolve();
        }
      );
    });
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  onItemChange(event) {
    this.selectedAssetId = event?.item?.id;
    if (this.tableComponent) {
      this.tableComponent.refresh();
    }
  }

  CallBackVehicleInfo(event) {
    this.selectedAssetId = event?.id;
    if (this.tableComponent) {
      Swal.fire({
        title: "Loading...",
        allowOutsideClick: false,
        showCancelButton: false,
        showConfirmButton: false,
        willOpen: () => {
          Swal.showLoading();
        },
      });
      this.tableComponent.refresh();
    }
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
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getStaticgeneralmasterlistbyIds(
          this.modelStaticMasterGroupIdMaintenance
        ),
        this.sharedService.getAssetNameData(),
        // this.sharedService.manufacturervendorsOdata(
        //   "vendorType eq 'MANUFACTURER'",
        //   ""
        // ),
      ]).then((response: any) => {
        if (
          response[0] &&
          response[0].length > 0 &&
          response[0][0].staticGeneralMaster?.length > 0
        ) {
          response[0][0].staticGeneralMaster =
            response[0][0].staticGeneralMaster.sort((a, b) => a.code - b.code);
          response[0][0].staticGeneralMaster.forEach((element: any) => {
            var obj = new CommonDropdownModel();
            obj.id = element.id;
            obj.name = element.value;
            obj.displayName = element.value;
            current.maintenanceTaskData.push(obj);
          });
        }

        if (
          response[0] &&
          response[0].length > 0 &&
          response[0][1].staticGeneralMaster?.length > 0
        ) {
          response[0][1].staticGeneralMaster.forEach((element: any) => {
            var obj = new CommonDropdownModel();
            obj.id = element.id;
            obj.name = element.value;
            obj.displayName = element.value;
            current.maintenanceStatusData.push(obj);
          });
        }

        if (response[1]) {
          this.assetNameData = response[1];
        }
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

  // CallBackVehicleInfo(vehicleInfo: VehicleRegistrationModel) {
  // CallBackVehicleInfo(vehicleInfo: any) {

  //   this.vehicleModel = vehicleInfo;
  //   this.selectedAssetId = vehicleInfo.id;
  //   if (this.tableComponent) {
  //     this.tableComponent.refresh();
  //   }
  // }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey) {
      switch (event.code) {
        case 'KeyA': event.preventDefault(); this.onAddNewClick(); break;
        case 'KeyX': event.preventDefault(); this.onClearClick(); break;
        case 'KeyF': event.preventDefault();
          const searchInput = document.querySelector<HTMLInputElement>('asset-info-search input[type="search"]');
          if (searchInput) { searchInput.focus(); searchInput.select(); }
          break;
      }
    }
  }

  onAddNewClick() {
    this.route.navigate([
      "maintenancemanagement/preventivemaintenance-details/create",
    ]);
  }

  redirectToEdit(row: PreventiveMaintenanceModel) {
    this.route.navigate([
      "maintenancemanagement/preventivemaintenance-details/edit/false",
      row.id,
    ]);
  }

  redirectToView(row: PreventiveMaintenanceModel) {
    this.route.navigate([
      "maintenancemanagement/preventivemaintenance-details/edit/true",
      row.id,
    ]);
  }

  onClearClick() {
    // this.vehSearch.item.name = '';
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    this.assetDTO = {
      assetId: "",
      name: "",
      id: "",
      displayName: "",
      code: "",
    };
    this.invName = "";
    this.formGroup.reset();
    this.selectedAssetId = "";
    this.tableComponent.refresh();
  }
}
