import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { PreventiveMaintenanceModel } from '../../../models/preventive-maintenance.model';
import { SharedService } from '../../../services/shared.service';
import { ActivatedRoute, Router } from '@angular/router';
import { PreventiveMaintenanceService } from '../../../services/preventive-maintenance-service';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { itemSearchModel } from '../../../models/purchase-order-model';

@Component({
  selector: 'maintenance-preventive-maintenance-details',
  templateUrl: './preventive-maintenance-details.component.html',
  styleUrls: ['./preventive-maintenance-details.component.scss']
})
export class PreventiveMaintenanceDetailsComponent implements OnInit {

  @ViewChild('pmDetailsTableBasic', { static: false }) public tableComponentBasic: InlineEditableTableComponent;
  @ViewChild('pmDetailsTableExtended', { static: false }) public tableComponentExtended: InlineEditableTableComponent;
  get tableComponent(): InlineEditableTableComponent {
    return this.showOdoMeterAndStatus ? this.tableComponentExtended : this.tableComponentBasic;
  }

  formGroup: FormGroup;
  item: PreventiveMaintenanceModel = new PreventiveMaintenanceModel();
  modelStaticMasterGroupIdMaintenance = ['049b4cc8-b5f0-4b89-b3e9-2ca09e752eaa', "746f4f43-0f58-49f2-9991-a3a955420f4e", "f9b5cd9e-51e0-4ca8-996a-3a1490fc50dd"]
  maintenanceTaskData: CommonDropdownModel[] = [];
  maintenanceStatusData: CommonDropdownModel[] = [];
  manufacturerData: CommonDropdownModel[] = [];
  itemCategoryData: CommonDropdownModel[] = [];
  freqData: CommonDropdownModel[] = [];
  itemArray: PreventiveMaintenanceModel[] = [];
  selectedItems: any = [];
  InvoiceServiceItemData: any[] = [];
  isSubmitted: boolean = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  isView: boolean = false;
  showOdoMeterAndStatus: boolean = false;
  itemList: CommonDropdownModel[] = [];
  itemSearch: itemSearchModel = new itemSearchModel();
  invName: string = "";
  facilityId = '';
  assetDTO: any = {
    assetId: "",
    name: "",
    id: "",
    displayName: "",
    code: "",
    manufactureId: ""
  };
  preventiveMaintenanceId: string = '';

  constructor(private sharedService: SharedService,
    private route: Router,
    private activeRoute: ActivatedRoute,
    private preventiveMaintenanceService: PreventiveMaintenanceService,
    private formValidationService: FormValidationService,
    private resourceTranslationService: ResourceTranslationService,
    private commonMethod: CommonMethod,
    public translationService: ResourceTranslationService,

  ) { }

  async ngOnInit() {
    this.facilityId = this.commonMethod.getTokenValue("FacilityIds");
    this.preventiveMaintenanceId = this.activeRoute.snapshot.params['id'] || '';

    this.bindFormGroup();
    await this.BindMasterData();
    if (this.preventiveMaintenanceId) {
      this.showOdoMeterAndStatus = true;
      this.isView = this.activeRoute.snapshot.params['isView'] === 'true';
      await this.preventiveMaintenanceService.getPreventiveMaintenanceById(this.preventiveMaintenanceId).then((response) => {
        this.item = response;
        this.item.status = this.item.status.toUpperCase();
        this.selectedItems = response.maintenanceTaskId;
        this.itemArray.push(response);
        this.getAssetById(response?.assetId)
        this.formGroup.get('assetId').disable();
      })
    }
    await this.bindcompo();
    this.initializeSelections();
  }

  bindFormGroup() {
    this.formGroup = new FormGroup({
      equipmentId: new FormControl('', [Validators.required]),
      maintenanceStatus: new FormControl(''),
      assetId: new FormControl('')
    });
  }

  public bindcompo() {
    this.tableComponent.bind(() =>
      new Promise((resolve) => {
        if (this.itemArray && this.itemArray.length > 0) {
          this.itemArray.forEach((element) => {

            const foundTask = this.maintenanceTaskData.find((task: any) => task.id === element.maintenanceTaskId)
            if (foundTask) {
              element.maintenanceTaskName = foundTask.displayName
            }

            const foundFreq = this.freqData.find((freq) => freq.id === element.freqTypeId);
            if (foundFreq) {
              element.freqTypeName = foundFreq.displayName
            }
          })
        }
        resolve(this.itemArray);
      })
    );
    this.tableComponent.refresh();
  }

  getAssetById(assetId) {
    this.sharedService.getAssetById(assetId).then((response) => {
      if (!response) return;
      this.assetDTO = response;
      this.invName = response?.name;
      this.itemSearch.name = response?.name;
      this.itemSearch.manufacturer = this.getManufacturerName('manufacturer', response?.manufacturerId);
      this.itemSearch.serialNumber = response?.serialNumber;
      this.itemSearch.modelName = response?.modelName;
    });
  }

  getManufacturerName(type, id: string) {
    let dataSource = [];
    if (type === 'manufacturer') {
      dataSource = this.manufacturerData;
    }
    if (type === 'itemCategory') {
      dataSource = this.itemCategoryData;
    }
    const foundManufacturer = dataSource.find((data: any) => data?.id === id);
    if (foundManufacturer) {
      return foundManufacturer?.displayName || '';
    }
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),

      tap(() => {
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : new Promise((resolve, reject) => {
            term = term.toLowerCase();
            this.BindMasterSearchData(term).then(() => {
              resolve(this.itemList["body"]);
              return this.itemList["body"];
            });
          })
      ),
      catchError(() => {
        return [];
      })
    );

  private BindMasterSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getAssetNameFilter(term)]).then(function (response: any) {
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

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getStaticgeneralmasterlistbyIds(this.modelStaticMasterGroupIdMaintenance),
        this.sharedService.manufacturervendorsOdata("vendorType eq 'MANUFACTURER'", ""),
        this.sharedService.itemCategoriesFetchOdatsa("", "")
      ]).then(function (response: any) {

        if (response[0] && response[0].length > 0 && response[0][0].staticGeneralMaster?.length > 0) {
          response[0][0].staticGeneralMaster = response[0][0].staticGeneralMaster.sort((a, b) => a.code - b.code)
          response[0][0].staticGeneralMaster.forEach((element: any) => {
            var obj = new CommonDropdownModel();
            obj.id = element.id;
            obj.name = element.value;
            obj.displayName = element.value;
            current.maintenanceTaskData.push(obj);
          })
        }

        if (response[0] && response[0].length > 0 && response[0][1].staticGeneralMaster?.length > 0) {
          response[0][1].staticGeneralMaster.forEach((element: any) => {
            var obj = new CommonDropdownModel();
            obj.id = element.id;
            obj.name = element.value;
            obj.displayName = element.value;
            current.freqData.push(obj);
          })
        }

        if (response[0] && response[0].length > 0 && response[0][2].staticGeneralMaster?.length > 0) {
          response[0][2].staticGeneralMaster.forEach((element: any) => {
            var obj = new CommonDropdownModel();
            obj.id = element.id;
            obj.name = element.value;
            obj.displayName = element.value;
            current.maintenanceStatusData.push(obj);
          })
        }

        if (response[1]) {
          current.manufacturerData = response[1]?.value
        }

        if (response[2]) {
          current.itemCategoryData = response[2]?.value
        }

        resolve();
      });
    });
  }

  CallBackVehicleInfo(event) {
    this.itemArray = [];
    if (event?.id) {
      Promise.all([
        this.sharedService.getAssetById(event?.id),
        this.sharedService.getTaskListBasedOnAssetID(event?.id)
      ]).then(([assetResponse, taskResponse]) => {
        this.itemSearch = assetResponse;
        this.formGroup.get('equipmentId').setValue(event?.item?.itemId);
        this.item.manufacturerId = assetResponse?.manufactureId;
        this.itemSearch.manufacturer = this.getManufacturerName('manufacturer', assetResponse?.manufactureId);
        this.itemSearch.itemCategoryCodeName = this.getManufacturerName('itemCategory', assetResponse?.itemuomaccount?.itemCategoryCode);
        this.item.assetId = event?.id;

        if (taskResponse && taskResponse.length > 0 && this.itemArray.length == 0) {
          taskResponse.forEach((ele) => {
            let obj = new PreventiveMaintenanceModel();
            obj.maintenanceTaskId = ele.maintenanceTaskId;
            obj.freqTypeId = ele.freqTypeId;
            obj.freqValue = ele.freqValue;
            obj.grace = ele.grace;
            obj.equipmentId = event?.item?.itemId;
            obj.manufacturerId = this.item.manufacturerId;
            obj.maintenanceStatus = "e7f2d414-8aa7-4fe9-a07f-3960beb79238";
            // obj.facilityId = this.facilityId;
            obj.facilityId = assetResponse?.facilityId;
            obj.assetId = this.item?.assetId;
            this.itemArray.push(obj);
          });
          this.tableComponent.refresh();
        }
      }).catch(error => {
        this.formValidationService.showFailerToast(error);
      });
    }
  }

  onItemChange(event) {
    this.itemArray = [];
    this.itemSearch = event.item;
    this.formGroup.get('equipmentId').setValue(event.item.itemId);
    this.item.manufacturerId = event?.item?.manufactureId;
    this.itemSearch.manufacturer = this.getManufacturerName('manufacturer', this.item.manufacturerId);
    this.itemSearch.itemCategoryCodeName = this.getManufacturerName('itemCategory', event?.item?.itemuomaccount?.itemCategoryCode);
    this.item.assetId = event?.item?.id;

    if (event?.item?.id) {
      this.sharedService.getTaskListBasedOnAssetID(event?.item?.id).then((res) => {
        if (res && res.length > 0 && this.itemArray.length == 0) {
          res.forEach((ele) => {
            let obj = new PreventiveMaintenanceModel();
            obj.maintenanceTaskId = ele.maintenanceTaskId;
            obj.freqTypeId = ele?.freqTypeId;
            obj.freqValue = ele?.freqValue;
            obj.grace = ele?.grace;
            obj.equipmentId = event?.item?.itemId;
            obj.manufacturerId = this.item.manufacturerId;
            obj.maintenanceStatus = "e7f2d414-8aa7-4fe9-a07f-3960beb79238";
            obj.facilityId = this.facilityId;
            obj.assetId = this.item?.assetId;
            this.itemArray.push(obj);
          })
          this.tableComponent.refresh();
        }
      });
    }
  }


  onSelectFilterCheckbox(event, row) {
    row.selectAll = !row.selectAll;
    if (this.selectedItems.includes(row.maintenanceTaskId)) {
      this.selectedItems = this.selectedItems.filter(id => id !== row.maintenanceTaskId);
    } else {
      this.selectedItems.push(row.maintenanceTaskId);
    }
    this.tableComponent.checkForIsChecked.next(null);
    this.filterTableBasedOnCheckbox();
  }

  async filterTableBasedOnCheckbox() {
    this.InvoiceServiceItemData = this.tableComponent.dataSource.data.filter(x => x.selectAll === true);
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.tableComponent.dataSource.data.forEach(x => x.selectAll = isSelected);
    this.selectedItems = this.tableComponent.dataSource.data.map(x => x.maintenanceTaskId);
    this.filterTableBasedOnCheckbox();
  }

  initializeSelections() {
    this.tableComponent.dataSource.data.forEach(x => x.selectAll = false);
    this.tableComponent.checkForIsChecked.next(null);
    this.reapplySelectedRows();
    this.filterTableBasedOnCheckbox();
  }

  reapplySelectedRows() {
    this.tableComponent.dataSource.data.forEach(row => {
      row.selectAll = this.selectedItems.includes(row.maintenanceTaskId);
    });
    this.tableComponent.checkForIsChecked.next(null);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save();
    } else if (event.code === 'Escape' && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      this.redirectToListingScreen();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.redirectToListingScreen();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      const searchInput = document.querySelector<HTMLInputElement>('asset-info-search input[type="search"]');
      if (searchInput) { searchInput.focus(); searchInput.select(); }
    }
  }

  save() {

    if (this.itemArray?.length === 0) {
      this.formValidationService.showFailerToast(this.resourceTranslationService.translate("MaintenaneManagement.TaskRequired"));
      return;
    }

    if (!this.itemArray.some(x => x.selectAll == true)) {
      this.formValidationService.showFailerToast(this.resourceTranslationService.translate("MaintenaneManagement.SelectCheckbox"));
      return;
    }

    this.itemArray = this.itemArray.filter(x => x.selectAll == true);
    if (this.itemArray[0]?.id) {
      this.preventiveMaintenanceService.update(this.itemArray[0]).then((response) => {
        this.formValidationService.showSuccessToast(this.resourceTranslationService.translate("Common.SaveMsg"));
        this.redirectToListingScreen();
      })
    }
    else {
      this.preventiveMaintenanceService.createBulkInsert(this.itemArray).then((response) => {
        if (response) {
          this.formValidationService.showSuccessToast(this.resourceTranslationService.translate("Common.SaveMsg"));
          this.redirectToListingScreen();
        }
      })
    }
  }

  redirectToListingScreen() {
    this.route.navigate(['maintenancemanagement/preventivemaintenance']);
  }

  formatDateForInput(date: any): string {
    if (!date) return '';
    const d = new Date(date);
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onMaintenanceStatusChange(event: string) {
    if (!this.itemArray?.length) return;

    this.itemArray.forEach((element) => {
      element.maintenanceStatus = event;
    });
  }

  clearForm() {
    this.assetDTO = {
      assetId: "",
      name: "",
      id: "",
      displayName: "",
      code: "",
    };
    this.item = new PreventiveMaintenanceModel();
    this.itemArray = [];
    this.itemSearch = new itemSearchModel();
    this.invName = '';
    this.formGroup.reset();
    this.tableComponent.refresh();
  }
}
