import { CommonModule } from "@angular/common";
import { Component, HostListener, Input, OnInit, ViewChild, TemplateRef } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonMethod,
  CsvExportService,
  Filter,
  PckGeneralComponentsModule,
  ResourceTranslationService,
  TableColumn,
  TableComponent,
  TextColumnComponent,
} from "pck-general-components";
import { AssetRegistrationService } from "../../services/asset-registration.service";
import { TableActionColumn } from "pck-general-components";
import Swal from "sweetalert2";
import { HttpResponse } from "@angular/common/http";
import { SharedService } from "../../services/shared.service";
import { VehicleService } from "../../services/vehicle.service";
import { AssetInfoSearchComponent } from "../commonComponent/asset-info-search/asset-info-search.component";
import { DeviceService } from "../../services/device.service";
import { AssetDTO } from "../../models/assetList.model";

@Component({
  selector: "asset-asset-registration-list",
  /*  imports: [
    CommonModule,
    ReactiveFormsModule,
    PckGeneralComponentsModule,
    TableComponent,
    TextColumnComponent,
    AssetInfoSearchComponent,
  ], */
  templateUrl: "./asset-registration-list.component.html",
  styleUrls: ["./asset-registration-list.component.css"],
})
export class AssetRegistrationListComponent implements OnInit {
  @ViewChild("listTable", { static: false }) tableComponent!: TableComponent;
  @ViewChild("qrModal", { static: true }) qrModal: TemplateRef<any>;
  @Input() tableListName: string = "Asset-Registration-list";
  formGroup: FormGroup;
  isMobile: boolean = false;
  allMasterStaticData: any[] = [];
  assetTypeData: any[] = [];
  locationList: any[] = [];
  departmentList: any[] = [];
  classList: any[] = [];
  assetDTO: AssetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };
  qrValue: string = '';
  modalReference: NgbModalRef;
  assetDetail: any = {};

  constructor(
    private router: Router,
    private assetRegistrationService: AssetRegistrationService,
    private translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private vehicleservice: VehicleService,
    private fb: FormBuilder,
    private deviceService: DeviceService,
    public modalService: NgbModal,
    public common: CommonMethod,
    private csvexportservice: CsvExportService,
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
    {
      icon: "print",
      title: "Common.PrintQR",
      click: (row: any) => {
        this.onPrintQR(row);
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
    const masterStaticPromise =
      this.sharedService.getstaticgeneralmasterlistbyids([
        "686ea617-8931-4bfd-be73-cf5f14b23740",
        "a4a03ade-0e92-4910-a852-6f9dcf81959f",
      ]);
    const getLocations = this.sharedService.getLocationLists("locationTypeId eq 'SPECIFICAREA'", "id,name,displayName,code")

    Promise.all([masterStaticPromise, getLocations])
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
        this.departmentList = []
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
              Swal.close();
            })
            .catch((error) => {
              reject(error);
              Swal.close();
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
      status: asset.status?.toUpperCase() || "INACTIVE",
    };
  }

  transformCSVVehicleData(asset: any) {
    return {
      ...asset,
      departmentName: this.getStaticMasterNameById(asset?.departmentId, "departmentId"),
      commissionDate: asset?.commissionDate ? new Date(asset.commissionDate).toLocaleDateString() : "",
      deliveryDate: asset?.deliveryDate ? new Date(asset?.deliveryDate).toLocaleDateString() : "",
      warrantyStartDate: asset?.warrantyStartDate ? new Date(asset?.warrantyStartDate).toLocaleDateString() : "",
      warrantyEndDate: asset?.warrantyEndDate ? new Date(asset?.warrantyEndDate).toLocaleDateString() : "",
      amcStartDate: asset?.amcStartDate ? new Date(asset?.amcStartDate).toLocaleDateString() : "",
      amcEndDate: asset?.amcEndDate ? new Date(asset?.amcEndDate).toLocaleDateString() : "",
      depreciationStartDate: asset?.depreciationStartDate ? new Date(asset?.depreciationStartDate).toLocaleDateString() : "",
      depreciationEndDate: asset?.depreciationEndDate ? new Date(asset?.depreciationEndDate).toLocaleDateString() : "",
      orderDate: asset?.orderDate ? new Date(asset?.orderDate).toLocaleDateString() : "",
      status: asset.status?.toUpperCase() || "INACTIVE",
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = type ? this[`${type}Data`] : this.allMasterStaticData;
    if (type === "assetType") {
      dataSource = this.assetTypeData;
    }
    if (type === "location") {
      dataSource = this.locationList;
    }
    if (type === "departmentId") {
      dataSource = this.departmentList;
    }

    // if (type === "class") {
    //   dataSource = this.classList;
    // }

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
        case 'KeyE': event.preventDefault(); this.ExportCSV(); break;
        case 'KeyX': event.preventDefault(); this.clearForm(); break;
        case 'KeyF': event.preventDefault();
          const searchInput = document.querySelector<HTMLInputElement>('asset-info-search input[type="search"]');
          if (searchInput) { searchInput.focus(); searchInput.select(); }
          break;
      }
    }
  }

  AddGroup() {
    this.router.navigate(["asset/asset-registration/create"]);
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

  ExportCSV() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.assetRegistrationService
      .getAssetRegistrationALLDataList(filter)
      .then((response: any) => {
        const transformedData = response?.map(
          this.transformCSVVehicleData.bind(this)
        );
        const updatedResponse = {
          ...response,
          body: transformedData,
        };
        this.csvexportservice.exportFileData(
          this.infodetailColumns,
          updatedResponse.body,
          '',
          'Asset List'
        );
        Swal.close();
      })
      .catch((error) => {
        Swal.close();
      });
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
    this.router.navigate([`asset/asset-registration/edit/${row?.id}`]);
  }

  onPrintQR(row) {
    this.assetDetail = row;
    const baseUrl = window.location.origin;
    this.qrValue = `${baseUrl}/AssetDetail/${row?.id}`;
    this.modalReference = this.common.OpenNgbModal(
      this.qrModal,
      false,
      true,
      null,
      "sm",
      "modal-fullscreen appointment-custom",
    );
  }

  printQRCode() {
    this.modalService.dismissAll();
    const printContent = document.getElementById('qrCode-container');
    const canvas = printContent.querySelector('canvas');
    if (canvas) {
      const imgData = canvas.toDataURL('image/png');
      const windowPrint = window.open('', '_blank');
      windowPrint.document.write('<html><head><title>Print QR Code</title>');
      windowPrint.document.write('<style>body{font-family:Arial;padding:20px;text-align:center;}</style>');
      windowPrint.document.write('</head><body>');
      windowPrint.document.write('<div><label>Asset Name: ' + this.assetDetail?.assetName + '</label><br>');
      windowPrint.document.write('<label>Asset Id: ' + this.assetDetail?.code + '</label><br>');
      windowPrint.document.write('<img src="' + imgData + '" style="margin-top:10px;"/></div>');
      windowPrint.document.write('</body></html>');
      windowPrint.document.close();
      windowPrint.focus();
      setTimeout(() => {
        windowPrint.print();
        windowPrint.close();
      }, 250);
    }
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
        .getAssetRegistrationList(new Filter(), this.assetDTO.id)
        .then((response: any) => {
          const transformedData = response.body.map(
            this.transformVehicleData.bind(this)
          );
          const updatedResponse = {
            ...response,
            body: transformedData,
          };
          if (this.tableComponent) {
            this.tableComponent.bind(
              () => new Promise((resolve) => resolve(updatedResponse))
            );
            this.tableComponent.refresh();
          }
          Swal.close();
        })
        .catch((error) => {
          Swal.close();
        });
    }
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "AssetRegistration.Code",
      name: "assetCode",
      orderBy: "assetCode",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.assetName",
      name: "assetName",
      orderBy: "assetName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "AssetRegistration.assetTypeId",
      name: "assetType",
      orderBy: "assetType",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "AssetRegistration.facilityName",
      name: "facilityName",
      orderBy: "facilityName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    // {
    //   label: "AppointmentOutPatient.departmentId",
    //   name: "departmentName",
    //   orderBy: "departmentName",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "AssetRegistration.locationId",
      name: "locationName",
      orderBy: "locationName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.model",
      name: "assetModel",
      orderBy: "assetModel",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.manufactureId",
      name: "manufacturerName",
      orderBy: "manufacturerName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.serialOrEngineNo",
      name: "serialNumber",
      orderBy: "serialNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.deliveryDate",
      name: "deliveryDate",
      orderBy: "deliveryDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.commissionDate",
      name: "commissionDate",
      orderBy: "commissionDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "status",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.vendorId",
      name: "vendorName",
      orderBy: "vendorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.warrantyStartDate",
      name: "warrantyStartDate",
      orderBy: "warrantyStartDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.warrantyEndDate",
      name: "warrantyEndDate",
      orderBy: "warrantyEndDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.warrantyTypeId",
      name: "warrantyType",
      orderBy: "warrantyType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.physicalStatus",
      name: "physicalStatus",
      orderBy: "physicalStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.calibrationType",
      name: "calibrationType",
      orderBy: "calibrationType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.condemnationType",
      name: "condemnationType",
      orderBy: "condemnationType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.technicalSpecifications",
      name: "technicalSpecifications",
      orderBy: "technicalSpecifications",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.amcStartDate",
      name: "amcStartDate",
      orderBy: "amcStartDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.amcEndDate",
      name: "amcEndDate",
      orderBy: "amcEndDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.amcAmount",
      name: "amcAmount",
      orderBy: "amcAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.amcTypeId",
      name: "amcType",
      orderBy: "amcType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.remarks",
      name: "remarks",
      orderBy: "remarks",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.salesAgentId",
      name: "salesAgent",
      orderBy: "salesAgent",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.poNumber",
      name: "poNumber",
      orderBy: "poNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.purchaseCountryId",
      name: "purchaseCountryId",
      orderBy: "purchaseCountryId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.orderDate",
      name: "orderDate",
      orderBy: "orderDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.currencyId",
      name: "currencyId",
      orderBy: "currencyId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.conversionRate",
      name: "conversionRate",
      orderBy: "conversionRate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.purchaseAmountInInr",
      name: "purchaseAmountInInr",
      orderBy: "purchaseAmountInInr",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.amountInPurchasedCurrency",
      name: "amountInPurchasedCurrency",
      orderBy: "amountInPurchasedCurrency",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.depreciationStartDate",
      name: "depreciationStartDate",
      orderBy: "depreciationStartDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.depreciationEndDate",
      name: "depreciationEndDate",
      orderBy: "depreciationEndDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.depreciationTypeId",
      name: "depreciationType",
      orderBy: "depreciationType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AssetRegistration.depreciationPercentage",
      name: "depreciationPercentage",
      orderBy: "depreciationPercentage",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
