import { ChangeDetectorRef, Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { ModelPreventiveMaintenanceDetailsModel, ModelPreventiveMaintenanceModel } from '../../../models/model-preventive-maintenance.model';
import { SharedService } from '../../../services/shared.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ModelPreventiveMaintenanceService } from '../../../services/model-preventive-maintenance-service';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'maintenance-model-preventive-maintenance-details',
  templateUrl: './model-preventive-maintenance-details.component.html',
  styleUrls: ['./model-preventive-maintenance-details.component.css']
})
export class ModelPreventiveMaintenanceDetailsComponent implements OnInit {
  @ViewChild('pmDetailsTable', { static: true }) public tableComponent: InlineEditableTableComponent;
  formGroup: FormGroup;
  item: ModelPreventiveMaintenanceModel = new ModelPreventiveMaintenanceModel();
  itemArray: ModelPreventiveMaintenanceDetailsModel[] = [];
  isSubmitted: boolean = false;
  modelStaticMasterGroupIdMaintenance = ['049b4cc8-b5f0-4b89-b3e9-2ca09e752eaa', "746f4f43-0f58-49f2-9991-a3a955420f4e"]
  manufacturerData: CommonDropdownModel[] = [];
  maintenanceTaskData: CommonDropdownModel[] = [];
  freqData: CommonDropdownModel[] = [];
  selectedItems: any = [];
  isView: boolean = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  itemList: CommonDropdownModel[] = [];
  invName: string = "";
  assetDTO: any = {
    assetId: '',
  };
  modelPreventiveId: string = '';

  constructor(
    private sharedService: SharedService,
    private route: Router,
    public resourceTranslationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private modelPreventiveMaintenanceService: ModelPreventiveMaintenanceService,
    private activeRoute: ActivatedRoute,
    private fb: FormBuilder
  ) { }

  async ngOnInit() {
    this.modelPreventiveId = this.activeRoute.snapshot.params['id'] || '';
    this.bindFormGroup();
    await this.BindMasterData();
    if (this.modelPreventiveId) {
      this.isView = this.activeRoute.snapshot.params['isView'] === 'true';
      this.formGroup.get('manufacturerId').disable();
      await this.modelPreventiveMaintenanceService.getModelPreventiveMaintenanceById(this.modelPreventiveId).then((response) => {
        this.item = response;
        this.formGroup.controls['manufacturerId'].setValue(this.item.manufacturerId);
        this.selectedItems = response.modelPreventiveMaintenanceDetails.map(x => x.maintenanceTaskId);
        this.itemArray = response.modelPreventiveMaintenanceDetails;
        this.item.status = response?.status.toUpperCase();
        this.formGroup.get('Status').setValue(this.item.status === 'ACTIVE' ? true : false);
        this.getAssetById(response?.assetId);
        this.formGroup.get('assetId').disable();
      })
    }
    await this.bindcompo();
    this.initializeSelections();
  }

  bindFormGroup() {
    this.formGroup = this.fb.group({
      manufacturerId: this.fb.control(''),
      assetId: this.fb.control('', Validators.required),
      Status: this.fb.control('ACTIVE'),
    })
  }

  public bindcompo() {
    this.tableComponent.bind(() =>
      new Promise((resolve) => {
        if (this.maintenanceTaskData && this.maintenanceTaskData.length > 0) {
          if (this.itemArray && this.itemArray.length == 0) {
            this.maintenanceTaskData.forEach(x => {
              let obj = new ModelPreventiveMaintenanceDetailsModel();
              obj.maintenanceTaskId = x.id;
              obj.maintenanceTaskName = x.name;
              this.itemArray.push(obj);
            })
          }
          else {
            this.maintenanceTaskData.forEach((x, index) => {
              let found = this.itemArray.find(y => y.maintenanceTaskId == x.id);
              if (found) {
                found.maintenanceTaskName = x.displayName
              }
              else {
                let obj = new ModelPreventiveMaintenanceDetailsModel();
                obj.maintenanceTaskId = x.id;
                obj.maintenanceTaskName = x.name;
                this.itemArray.splice(index, 0, obj);
              }
            })
          }
        }
        resolve(this.itemArray);
      })
    );
    this.tableComponent.refresh();
  }

  getAssetById(assetId) {
    this.sharedService.getAssetById(assetId).then((response) => {
      this.assetDTO = response;
      this.invName = response?.name;
      // this.itemSearch.name = response?.name;
      // this.itemSearch.manufacturer = this.getManufacturerName('manufacturer', response?.manufacturerId);
      // this.itemSearch.serialNumber = response?.serialNumber;
      // this.itemSearch.modelName = response?.modelName;
    });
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
      Promise.all<any>([this.sharedService.getAssetNameFilter(term)]).then((response: any) => {
        this.itemList = response[0];
        resolve();
      }).catch(error => {
        console.error('Error in BindMasterSearchData:', error);
        reject(error);
      });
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
    this.formGroup.get('assetId').setValue(event?.item?.id);
    this.item.assetId = event?.item?.id;
  }

  CallBackVehicleInfo(event) {
    this.formGroup.get('assetId').setValue(event?.id);
    this.item.assetId = event?.id;
    console.log('CallBackVehicleInfo', event);
    console.log('formGroup', this.formGroup);
  }


  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.manufacturervendorsOdata("vendorType eq 'MANUFACTURER'", ""),
        this.sharedService.getStaticgeneralmasterlistbyIds(this.modelStaticMasterGroupIdMaintenance)
      ]).then((response: any) => {
        if (!response || !Array.isArray(response)) {
          console.error('Invalid response format:', response);
          resolve();
          return;
        }

        this.manufacturerData = response[0]?.value;

        if (response[1] && response[1].length > 0 && response[1][0].staticGeneralMaster?.length > 0) {
          response[1][0].staticGeneralMaster = response[1][0].staticGeneralMaster.sort((a, b) => a.code - b.code)
          response[1][0].staticGeneralMaster.forEach((element: any) => {
            var obj = new CommonDropdownModel();
            obj.id = element.id;
            obj.name = element.value;
            obj.displayName = element.value;
            current.maintenanceTaskData.push(obj);
          })
        }

        if (response[1] && response[1].length > 0 && response[1][1].staticGeneralMaster?.length > 0) {
          response[1][1].staticGeneralMaster.forEach((element: any) => {
            var obj = new CommonDropdownModel();
            obj.id = element.id;
            obj.name = element.value;
            obj.displayName = element.value;
            current.freqData.push(obj);
          })
        }

        resolve();
      }).catch(error => {
        console.error('Error in BindMasterData:', error);
        resolve();
      });
    });
  }

  onStatusChange(status: string) {
    this.item.status = status;
    this.formGroup.get('Status').setValue(status === 'ACTIVE');
  }

  onModelChange(event) {
    this.item.manufacturerId = event?.id;
  }

  getFreqType(id: string) {
    if (id === undefined) {
      return;
    } else {
      var docname;
      if (this.freqData.length > 0) {
        docname = this.freqData.find(x => x.id === id) ? this.freqData.find(x => x.id === id).displayName : "";
      }
      return docname;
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
    this.item.modelPreventiveMaintenanceDetails = this.tableComponent.dataSource.data.filter(x => x.selectAll === true);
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
      this.onSave();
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

  onSave() {
    console.log('formGroup ===>', this.formGroup);

    this.isSubmitted = true;
    if (this.formGroup.invalid) {
      this.formValidationService.showFailerToast(this.resourceTranslationService.translate("Common.InvalidFormData"));
      this.isSubmitted = false;
      return;
    }

    if (this.itemArray.length === 0) {
      this.formValidationService.showFailerToast(this.resourceTranslationService.translate("MaintenaneManagement.AddTask"));
      this.isSubmitted = false;
      return;
    }

    if (!this.itemArray.some(x => x.selectAll == true)) {
      this.formValidationService.showFailerToast(this.resourceTranslationService.translate("MaintenaneManagement.SelectCheckbox"));
      this.isSubmitted = false;
      return;
    }

    if (this.item.id) {
      this.modelPreventiveMaintenanceService.update(this.item).then((response: any) => {
        this.formValidationService.showSuccessToast(this.resourceTranslationService.translate("Common.UpdateMsg"));
        this.redirectToListingScreen();
      });
    }
    else {
      this.modelPreventiveMaintenanceService.create(this.item).then((response: any) => {
        if (response) {
          this.formValidationService.showSuccessToast(this.resourceTranslationService.translate("Common.SaveMsg"));
          this.redirectToListingScreen();
        }
      });
    }
  }

  redirectToListingScreen() {
    this.route.navigate(['maintenancemanagement/modelpreventivemaintenance']);
  }
}
