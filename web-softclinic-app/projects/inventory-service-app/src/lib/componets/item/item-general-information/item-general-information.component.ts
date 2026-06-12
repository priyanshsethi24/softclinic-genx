import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { ItemUOMAccountModel } from '../../../models/itemUOMAccount-model';
import { CommonDropdownModel, CommonMethod, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { ItemService } from '../../../services/ItemService';
import { ItemAlternateItemsComponent } from '../item-alternate-items/item-alternate-items.component';
import { SharedService } from '../../../services/shared.service';
import { ManufacturevendorsService } from '../../../services/manufacturevendors-service';
import { ItemcategoryService } from '../../../services/itemcategory-service';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, elementAt, switchMap, tap } from 'rxjs/operators';
import { ItemModel } from '../../../models/item-model';

@Component({
  selector: 'invt-item-general-information',
  templateUrl: './item-general-information.component.html',
  styleUrls: ['./item-general-information.component.scss']
})
export class ItemGeneralInformationComponent implements OnInit {
  @ViewChild('itemCategoryCodeDDL', { static: false })
  public itemCategoryCodeDDLComponent: MatSelectComponent;
  @ViewChild('ManufacturerCodeDDL', { static: false })
  public ManufacturerCodeDDLComponent: MatSelectComponent;
  @ViewChild('BaseUomCodeDDL', { static: false })
  public BaseUomCodeDDLComponent: MatSelectComponent;
  @ViewChild('TrackUomCodeDDL', { static: false })
  public TrackUomCodeDDLComponent: MatSelectComponent;



  @Input() item: ItemUOMAccountModel;
  @Input() formGroup: FormGroup;
  @Input() itemuomaccountformGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() itemAlternate: ItemAlternateItemsComponent;
  @Input() mainItem: ItemModel;

  //ItemCategoryData: CommonDropdownModel[] = [];
  //ManufacturerData: CommonDropdownModel[] = [];
  //BaseUOMData: CommonDropdownModel[] = [];
  //TrackUOMData: CommonDropdownModel[] = [];
  batchTrackedDisable = false;
  serializeDisable = false;
  ReuseCountDisabled = true;
  ShareCountDisabled = true;
  serialNumberDisable = true;
  discountDisable = true;
  DefaultUOMValue: any;

  countryData: CommonDropdownModel[] = [];

  manufacturerName: string;
  baseUOMName: string;
  trackUOMName: string;
  manufacturerSearchList: CommonDropdownModel[] = [];
  baseUOMList: CommonDropdownModel[] = [];
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searchFailed: boolean = false;
  userTenantId: string;
  allData: any[];

  countryDisabled: boolean = true;

  constructor(private itemservice: ItemService,
    private formValidationService: FormValidationService,
    private itemcategoryService: ItemcategoryService,
    private manufacturevendorsService: ManufacturevendorsService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public commonmethod: CommonMethod
  ) {
    this.userTenantId = this.commonmethod.getTokenValue("TenantId");
  }

  ngOnInit() {
    if(this.userTenantId == '00000000-0000-0000-0000-000000000000') {
      this.countryDisabled = false;
    }

    if(this.item.manufacturerCode) {
      this.manufacturevendorsService.fetchOdata("vendorType eq 'MANUFACTURER' and id eq " + this.item.manufacturerCode, "id,name,displayName", true).then((response) => {
        this.manufacturerName = response.value[0]['displayName'];
      });
    }

    if(this.item.baseUomCode) {
      this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and id eq " + this.item.baseUomCode, "id,name,displayName", true).then((response) => {
        this.baseUOMName = response.value[0]['displayName'];
        this.item.purchaseUomCode = response.value[0]['id'];
        this.item.salesUomCode = response.value[0]['id'];
      });
    } else {
      this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and name eq 'Each'", "id,name,displayName", true).then((response) => {
        this.baseUOMName = response.value[0]['displayName'];
        this.item.baseUomCode = response.value[0]['id'];
        this.item.purchaseUomCode = response.value[0]['id'];
        this.item.salesUomCode = response.value[0]['id'];
        console.log(response.value[0])
        this.DefaultUOMValue = response.value[0]['id'];
      });
    }
    if(this.item.trackUomCode) {
      this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and id eq " + this.item.trackUomCode, "id,name,displayName", true).then((response) => {
        this.trackUOMName = response.value[0]['displayName'];
      });
    } else {
      this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and name eq 'Each'", "id,name,displayName", true).then((response) => {
        this.trackUOMName = response.value[0]['displayName'];
        this.item.trackUomCode = response.value[0]['id'];
      });
    }

    /*this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM and name eq 'Each'", "")
      .then((response: any) => {
        //this.BaseUomCodeDDLComponent.setDataSource(response.value);
        //this.TrackUomCodeDDLComponent.setDataSource(response.value);

        console.log(response);
        response.value.forEach(element => {
          if (element.displayName == "Each") {
            this.DefaultUOMValue = element;
          }
        });

        if(this.BaseUomCodeDDLComponent.selected == "") {
          this.BaseUomCodeDDLComponent.selected = this.DefaultUOMValue.id;
        }
        if(this.TrackUomCodeDDLComponent.selected == "") {
          this.TrackUomCodeDDLComponent.selected = this.DefaultUOMValue.id;
        }
      });*/
    this.itemcategoryService
      .fetchOdata("groups eq false", "")
      .then((response: any) => {
        // this.ItemCategoryData = response.value;
        this.itemCategoryCodeDDLComponent.setDataSource(response.value);
      });

    /*this.manufacturevendorsService.fetchOdata("vendorType eq 'MANUFACTURER'", "")
      .then((response: any) => {
        // this.ManufacturerData = response.value;
        this.ManufacturerCodeDDLComponent.setDataSource(response.value);
      });*/


    this.conditionalValidation();

    if(this.item.serialized == true) {
      this.serialNumberDisable = false;
    } else {
      this.serialNumberDisable = true;
    }
    if(this.item.chargeable == true) {
      this.discountDisable = false;
    } else {
      this.discountDisable = true;
    }

    this.sharedService.getCountryList("", "").then((response: any) => {
      this.countryData = response.value;
      this.getClientDetails();
    });

    this.itemuomaccountformGroup.controls['TrackUOMCode'].disable();
    this.itemuomaccountformGroup.controls['PurchaseUomCode'].disable();
    this.itemuomaccountformGroup.controls['SalesUomCode'].disable();
  }

  get f() {
    return this.itemuomaccountformGroup.controls;
  }

  selectedCountries(values: any) {
    this.mainItem.itemCountry = values;
  }

  onManufacturerCodeChange(event) {
    this.item.manufacturerCode = event.item.id;
  }
  onBaseUomCodeChange(event) {
    this.item.baseUomCode = event.item.id;
    this.item.trackUomCode = event.item.id;
    this.trackUOMName = event.item.displayName;
    this.itemuomaccountformGroup.controls['TrackUOMCode'].disable();

    this.item.purchaseUomCode = event.item.id;
    this.item.purchaseUomCodeName = event.item.displayName;
    this.itemuomaccountformGroup.controls['PurchaseUomCode'].disable();

    this.item.salesUomCode = event.item.id;
    this.item.salesUomCodeName = event.item.displayName;
    this.itemuomaccountformGroup.controls['SalesUomCode'].disable();
  }
  onTrackUomCodeChange(event) {
    this.item.trackUomCode = event.item.id;
  }

  onInventoryMaintainedChange(item) {
    this.item.inventoryMaintained = !item.inventoryMaintained;
  }

  // onSerializedChange(item) {
  //   this.item.serialized = !item.serialized;
  // }

  onchargeableChange(item) {
    this.item.chargeable = !item.chargeable;
    if(this.item.chargeable == true) {
      this.discountDisable = false;
    } else {
      this.discountDisable = true;
    }
  }

  onSerialNumberAutoGenerationChange(item) {
    this.item.serialNumberAutoGeneration = !item.serialNumberAutoGeneration;
  }

  ondiscountApplicableChange(item) {
    this.item.discountApplicable = !item.discountApplicable;
  }

  // onbatchTrackedChange(item) {
  //   this.item.batchTracked = !item.batchTracked;
  // }

  onreusableChange(item) {
    this.item.reusable = !item.reusable;
    this.conditionalValidation();
  }

  onSharableToMultiplePatientsChange(item) {
    this.item.sharableToMultiplePatients = !item.sharableToMultiplePatients;
    this.conditionalValidation();
  }

  conditionalValidation() {
    this.ReuseCountDisabled = true;
    // this.itemuomaccountformGroup.get("ReuseCount").clearValidators();

    if(this.item.reusable == true) {
      // this.itemuomaccountformGroup.get("ReuseCount").setValidators([Validators.required]);
      this.ReuseCountDisabled = false;
    }
    // this.itemuomaccountformGroup.get("ReuseCount").updateValueAndValidity();
    this.itemuomaccountformGroup.updateValueAndValidity();

    this.ShareCountDisabled = true;
    this.itemuomaccountformGroup.get("ShareCount").clearValidators();

    if(this.item.sharableToMultiplePatients == true) {
      this.itemuomaccountformGroup.get("ShareCount").setValidators([Validators.required]);
      this.ShareCountDisabled = false;
    }
    this.itemuomaccountformGroup.get("ShareCount").updateValueAndValidity();
    this.itemuomaccountformGroup.updateValueAndValidity();
  }
  onExpiryPeriodApplicableChange(item) {
    this.item.expiryPeriodApplicable = !item.expiryPeriodApplicable;
  }

  isbatchChanged(item, field, isAutoSelectedValue = false) {
    if(field == "batchTracked") {
      if (!isAutoSelectedValue)
        this.item.batchTracked = !item.batchTracked;
      this.serializeDisable = !this.serializeDisable;
      this.serialNumberDisable = true;
    }
  }

  isserializeChanged(item, field, isAutoSelectedValue = false) {
    if(field == "serialized") {
      if (!isAutoSelectedValue)
        this.item.serialized = !item.serialized;
      this.batchTrackedDisable = !this.batchTrackedDisable;


    }
    if(this.item.serialized == true) {
      this.serialNumberDisable = false;
    } else {
      this.serialNumberDisable = true;
    }
  }

  onCategoryChange(id) {
    this.item.itemCategoryCode = id;

    //this.itemAlternate.bindalterItemlist(id);

    this.itemservice.categoryName.next(id);

    this.itemservice.getitemcategoryUOMAccount(id).then(data => {
        if (data != null) {
          // this.item.itemcategoryId = data['itemCategoryCode'];
          this.item.inventoryMaintained = data['inventoryMaintained'];
          this.item.batchTracked = data['batchTracked'];
          //this.item.kit = data['kit'];
          this.item.serialized = data['serialized'];
          this.item.serialNumberAutoGeneration = data['serialNumberAutoGeneration'];
          //this.item.baseUomCode = data['baseUomCode'];

          if(data['baseUomCode'] == '00000000-0000-0000-0000-000000000000') {
            this.item.baseUomCode = this.DefaultUOMValue;
          } else {
            this.item.baseUomCode = data['baseUomCode'];
          }

          if(data['trackUomCode'] == '00000000-0000-0000-0000-000000000000') {
            this.item.trackUomCode = this.DefaultUOMValue;
          } else {
            this.item.trackUomCode = data['trackUomCode'];
          }

          if(data['salesUomCode'] == '00000000-0000-0000-0000-000000000000') {
            this.item.salesUomCode = this.DefaultUOMValue;
          } else {
            this.item.salesUomCode = data['salesUomCode'];
          }

          if(data['purchaseUomCode'] == '00000000-0000-0000-0000-000000000000') {
            this.item.purchaseUomCode = this.DefaultUOMValue;
          } else {
            this.item.purchaseUomCode = data['purchaseUomCode'];
          }

          //  this.item.purchaseAccountCode = data['purchaseAccountCode'];
          this.item.stockAccountCode = data['stockAccountCode'];
          this.item.costSalesAccountCode = data['costSalesAccountCode'];
          // this.item.defaultMarkUpPercentage = data['defaultMarkUpPercentage'];
          // this.item.expiryPeriod = data['expiryPeriod'];
          // this.item.shelfLifeLimitPercentage = data['shelfLifeLimitPercentage'];
          // this.item.defaultPricingMethod = data['defaultPricingMethod'];

          this.serializeDisable = false;
          this.batchTrackedDisable = false;
          this.serialNumberDisable = true;
          if (this.item.batchTracked)
            this.isbatchChanged(this.item, "batchTracked", true);
          if (this.item.serialized)
            this.isserializeChanged(this.item, "serialized", true);
        }
        else {
          this.item = new ItemUOMAccountModel();
        }
      });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }



  manufacturerSearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.filterData = [];
      }),
      switchMap(term => (term === '' || term.toString().length < 2) ? [] :
        new Promise((resolve, reject) => {
          term = term.toLowerCase();
          this.BindMasterManufacturer(term)
            .then(() => {
              resolve(this.manufacturerSearchList);
              return this.manufacturerSearchList;
            });
        })
      ), catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterManufacturer(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.manufacturevendorsService.fetchOdata("vendorType eq 'MANUFACTURER' and contains(tolower(displayName), tolower('" + term + "'))", "")
      ]).then(function (response: any) {
        current.manufacturerSearchList = response[0].value;
        resolve();
      });
    });
  }

  uomSearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.filterData = [];
      }),
      switchMap(term => (term === '' || term.toString().length < 2) ? [] :
        new Promise((resolve, reject) => {
          term = term.toLowerCase();
          this.BindMasterUOM(term)
            .then(() => {
              resolve(this.baseUOMList);
              return this.baseUOMList;
            });
        })
      ), catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterUOM(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM' and contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
      ]).then(function (response: any) {
        current.baseUOMList = response[0].value;
        resolve();
      });
    });
  }

  formatter(value: any) {
    /*if (value.id == "ADDNEW")
      return "";*/
    if(value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  ChangeNumber() {
  }
  ddd: any = [];
  getClientDetails() {
    this.sharedService.getBussinessAcctountDetailsByTenantId(this.userTenantId).then((res: any) => {
      if(res) {
        var contectData = JSON.parse(res.contactDetails);
        if(this.mainItem.itemCountry) {
        } else {
          if(contectData.country) {
            var selCountry = this.countryData.find((x) => x.displayName === contectData.country);
            const selcount: any = [];
            selcount[0] = selCountry.id;
            this.mainItem.itemCountry = selcount;
          }
        }
      }
    })
  }
}
