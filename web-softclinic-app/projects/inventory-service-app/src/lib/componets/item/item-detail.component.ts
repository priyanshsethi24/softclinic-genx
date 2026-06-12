import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { ItemModel, ItemTaxModel } from "../../models/item-model";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { ItemService } from "../../services/ItemService";
import { Router, ActivatedRoute } from "@angular/router";
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
  CommonMethod,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";
import { ItemStockComponent } from "./item-stock/item-stock.component";
import { ItemStockStorageModel } from "../../models/itemStockStorage-model";
import { ItemUOMAccountModel } from "../../models/itemUOMAccount-model";
import { ItemAlternateModel } from "../../models/itemAlternate-model";
import { ItemFacilityModel } from "../../models/itemFacility-model";
import { ItemSupplierModel } from "../../models/ItemSupplier-model";
import { ItemSupplierComponent } from "./item-supplier/item-supplier.component";
import { ItemPurchaseSalesComponent } from "./item-purchase-sales/item-purchase-sales.component";
import { ItemAlternateItemsComponent } from "./item-alternate-items/item-alternate-items.component";
import { SharedService } from "../../services/shared.service";
import { ItemGeneralInformationComponent } from "./item-general-information/item-general-information.component";
import { ItemAccountCategoryTenentService } from "../../services/itemaccountcategorytenent-service";
import { ItemAddDrugModel } from "../../models/item-drug-add-model";
import { ItemDrugAddComponent } from "./item-drug-add/item-drug-add.component";
import {
  DrugDetailModel,
  DrugRouteofAdministrationModel,
} from "cpoe-service-app";

@Component({
  selector: "invt-item-detail",
  templateUrl: "./item-detail.component.html",
  styleUrls: ["./item-detail.component.scss"],
})
export class ItemDetailComponent implements OnInit {
  itemNameDisplayData: string = "";
  item: ItemModel;
  submitted = false;
  taxAllData: any;
  ItemTypeData: CommonDropdownModel[] = [];
  ItemClassData: CommonDropdownModel[] = [];
  AccountCategoryCodeData: CommonDropdownModel[] = [];
  tabDisable: boolean = true;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    DisplayName: new FormControl("", Validators.required),
    HsnCode: new FormControl("", Validators.pattern("^[a-zA-Z0-9 ]+$")),
    ItemType: new FormControl("", Validators.required),
    Class: new FormControl(""),
    ItemDescription: new FormControl("", [
      Validators.pattern("^[a-zA-Z0-9 ]+$"),
      Validators.maxLength(300),
    ]),
    Status: new FormControl(null),
    itemcountry: new FormControl(null),
    accountCategoryCode: new FormControl(null),
    itemstockstorage: new FormGroup({
      MinimumStock: new FormControl(null, [Validators.maxLength(6)]),
      MaximumStock: new FormControl(null, [Validators.maxLength(7)]),
      ReorderLevel: new FormControl(null, [Validators.maxLength(3)]),
      ReorderQuantity: new FormControl(null, [Validators.maxLength(3)]),
      VedCategoryCode: new FormControl(null),
      StockCountFrequency: new FormControl(null),
      StockIssue: new FormControl(null),
      closingStock: new FormControl(null),
    }),
    itemalternate: new FormGroup({
      StorageCondtionCode: new FormControl(null),
      StorageCondtionDiscription: new FormControl("", [
        Validators.pattern("^[a-zA-Z0-9 ]+$"),
        Validators.maxLength(300),
      ]),
    }),
    itemuomaccount: new FormGroup({
      PurchaseUomCode: new FormControl(null),
      SalesUomCode: new FormControl(null),
      InventoryAccountCode: new FormControl(null),
      SalesAccountCode: new FormControl(null),
      StockAccountCode: new FormControl(null),
      CostSalesAccountCode: new FormControl(null),
      ItemCategoryCode: new FormControl("", Validators.required),
      ManufacturerCode: new FormControl(null),
      BaseUOMCode: new FormControl("", Validators.required),
      TrackUOMCode: new FormControl(""),
      ReuseCount: new FormControl(null),
      ShareCount: new FormControl(null),
    }),
    itemtax: new FormGroup({
      facilityId: new FormControl("", Validators.required),
      taxStructureId: new FormControl("", Validators.required),
      standardTaxValue: new FormControl("", Validators.required),
    }),
    itemDrugAdd: new FormGroup({
      Name: new FormControl(
        this.tabDisable == false ? Validators.required : ""
      ),
      // ItemType: new FormControl("", Validators.required),
      // ItemCategoryCode: new FormControl("", Validators.required),
      // DrugGenericName: new FormControl(""),
      DrugForm: new FormControl(
        this.tabDisable == false ? Validators.required : ""
      ),
      Roa: new FormControl(
        "",
        this.tabDisable == false ? Validators.required : null
      ),
      Strength: new FormControl(""),
      // BaseUomCode: new FormControl(""),
      TrackUomCode: new FormControl(
        this.tabDisable == false ? Validators.required : ""
      ),
      // SalesUomCode: new FormControl(""),
      // PurchaseUomCode: new FormControl(""),
      RequestingUom: new FormControl(
        this.tabDisable == false ? Validators.required : ""
      ),
      DrugGenericId: new FormControl(""),
      UOM: new FormControl(null),
    }),
  });
  itemstockstorageformGroup: FormGroup;
  itemalternateitemformGroup: FormGroup;
  itemuomaccountformGroup: FormGroup;
  itemadddrugformGroup: FormGroup;
  itemtaxformGroup: FormGroup;
  module: string = "ITEM";
  hideAlltabs: boolean = false;
  taxData: any;
  facilityData: any;
  userId: string;
  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = [
    "Backspace",
    "Tab",
    "End",
    "Home",
    "ArrowLeft",
    "ArrowRight",
    "Del",
    "Delete",
  ];
  disableTax: boolean = false;
  userDefinedFacilityId: string;

  allTaxData: any;
  disableAddTax: boolean = false;
  disableDrug: boolean = false;

  @ViewChild("itemGeneralInfo", { static: false })
  public itemGeneralInfo: ItemGeneralInformationComponent;

  @ViewChild("itemStocking", { static: false })
  public itemStocking: ItemStockComponent;

  @ViewChild("itemSupplier", { static: false })
  public itemSupplier: ItemSupplierComponent;

  @ViewChild("itemPurchaseSales", { static: false })
  public itemPurchaseSales: ItemPurchaseSalesComponent;

  @ViewChild("itemAlternate", { static: false })
  public itemAlternate: ItemAlternateItemsComponent;

  @ViewChild("itemDrug", { static: false })
  public itemDrugAddComponent: ItemDrugAddComponent;

  constructor(
    private itemservice: ItemService,
    private router: Router,
    private route: ActivatedRoute,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public commonMethod: CommonMethod,
    public itemAccountCategoryTenentService: ItemAccountCategoryTenentService
  ) {
    this.itemservice.categoryName.subscribe((value) => {
      this.defineTax(value);
    });
  }
  step = 0;
  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.hideAlltabsService();
    this.BindItemStockStorageformgroup();
    this.BindItemAlternateItemformgroup();
    this.Binditemuomaccountformgroup();
    this.Binditemtaxformgroup();
    this.BindItemDrugformgroup();

    this.userId = this.commonMethod.getTokenValue("UserId");
    this.BindMasterData(this.userId);
    this.itemAccountCategoryTenentService.fetchOdata("", "").then((res) => {
      this.AccountCategoryCodeData = res.value;
    });
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        // this.disableDrug = true;
        this.itemadddrugformGroup.controls["Name"].clearValidators();
        this.itemadddrugformGroup.controls["DrugForm"].clearValidators();
        this.itemadddrugformGroup.controls["TrackUomCode"].clearValidators();
        this.itemservice.getitem(id).then((response) => {
          this.item = response;

          if (
            this.item.itemstockstorage === null ||
            this.item.itemstockstorage === undefined
          ) {
            this.item.itemstockstorage = new ItemStockStorageModel();
          }
          if (
            this.item.itemuomaccount === null ||
            this.item.itemuomaccount === undefined
          ) {
            this.item.itemuomaccount = new ItemUOMAccountModel();
          }
          if (
            this.item.itemalternate === null ||
            this.item.itemalternate === undefined
          ) {
            this.item.itemalternate = new Array<ItemAlternateModel>();
          }
          if (
            this.item.itemfacility === null ||
            this.item.itemfacility === undefined
          ) {
            this.item.itemfacility = new Array<ItemFacilityModel>();
          }
          if (
            this.item.itemsupplier === null ||
            this.item.itemsupplier === undefined
          ) {
            this.item.itemsupplier = new Array<ItemSupplierModel>();
          }

          if (this.item.itemCountry != null || undefined) {
            this.item.itemCountry = JSON.parse(this.item.itemCountry);
          }

          if (this.item.itemtax === null || this.item.itemtax === undefined) {
            this.item.itemtax = new ItemTaxModel();
          }
          if (
            this.item.itemDrugAdd === null ||
            this.item.itemDrugAdd === undefined
          ) {
            this.item.itemDrugAdd = new ItemAddDrugModel();
          }
          /*if(this.item.itemuomaccount.itemCategoryCode) {
            this.defineTax(this.item.itemuomaccount.itemCategoryCode)
          }
          if(this.item.itemtax) {
            this.userDefinedFacilityId = this.item.itemtax.facilityId;
          }*/
          if (this.item.itemType != null) {
            // Backend me casing mismatch ho sakti hai (e.g. "Drugs" vs "DRUGS")
            // UI rules match ke liye normalize zaroori hai.
            this.item.itemType = this.item.itemType.toString().toUpperCase();
            this.onitemTypeSelection(this.item.itemType);
            this.formGroup.patchValue({ ItemType: this.item.itemType }, { emitEvent: false });
          }
          if (id) {
            // this.sharedService
            //   .fetchDrugOData("inventoryId eq" + id, "", true)
            //   .then((res) => {
            //     debugger
            //     var datas = res.value;
            //     this.item.itemDrugAdd = res.value;
            //   });
          }

          if (this.item.itemtaxData) {
            const taxfo = this.item.itemtaxData.find(
              (x) => x.itemId === this.item.id
            );
            if (taxfo) {
              this.item.itemtax.facilityId = taxfo.facilityId;
              this.item.itemtax.taxStructureId = taxfo.taxStructureId;
              this.item.itemtax.standardTaxValue = taxfo.standardTaxValue;
              this.item.itemtax.isTaxAvailable = true;
              this.disableTax = false;
              this.item.itemtax.id = taxfo.id;
              this.item.itemtax.itemId = this.item.id;
              this.item.itemtax.changeTax = true;

              // Ensure reactive form values show imported tax values
              this.itemtaxformGroup?.controls["facilityId"]?.setValue(
                this.item.itemtax.facilityId, { emitEvent: false }
              );
              this.itemtaxformGroup?.controls["standardTaxValue"]?.setValue(
                this.item.itemtax.standardTaxValue
              );
              this.itemtaxformGroup?.controls["taxStructureId"]?.setValue(
                this.item.itemtax.taxStructureId
              );
            } else {
              const taxfocat = this.item.itemtaxData.find(
                (x) =>
                  x.categoryId === this.item.itemuomaccount.itemCategoryCode
              );
              if (taxfocat) {
                this.item.itemtax.facilityId = taxfocat.facilityId;
                this.item.itemtax.taxStructureId = taxfocat.taxStructureId;
                // Import flow: taxAllData may not be loaded; prefer taxfocat.standardTaxValue
                this.item.itemtax.standardTaxValue =
                  taxfocat.standardTaxValue ??
                  this.taxAllData?.taxPercentage;
                this.item.itemtax.isTaxAvailable = true;
                this.disableTax = false;
                this.item.itemtax.id = taxfocat.id;
                this.item.itemtax.itemCategoryId = taxfocat.categoryId;
                this.item.itemtax.itemId = this.item.id;
                this.item.itemtax.changeTax = true;
                this.disableAddTax = false;

                // Ensure reactive form values show imported tax values
                this.itemtaxformGroup?.controls["facilityId"]?.setValue(
                  this.item.itemtax.facilityId, { emitEvent: false }
                );
                this.itemtaxformGroup?.controls["standardTaxValue"]?.setValue(
                  this.item.itemtax.standardTaxValue
                );
                this.itemtaxformGroup?.controls["taxStructureId"]?.setValue(
                  this.item.itemtax.taxStructureId
                );
              } else {
                this.item.itemtax.isTaxAvailable = false;
              }
            }
          }

          this.itemAlternate.bindalterItemlist(
            this.item.itemuomaccount.itemCategoryCode
          );
          this.itemDrugAddComponent.getDrugItem(id);
          this.itemGeneralInfo.isbatchChanged(
            this.itemGeneralInfo,
            "batchTracked"
          );
          this.itemGeneralInfo.isserializeChanged(
            this.itemGeneralInfo,
            "serialized"
          );
        });
      } else {
        // this.disableDrug = false;
        this.item = new ItemModel();
        this.item.status = "ACTIVE";
        this.item.itemstockstorage = new ItemStockStorageModel();
        this.item.itemuomaccount = new ItemUOMAccountModel();
        this.item.itemalternate = new Array<ItemAlternateModel>();
        this.item.itemfacility = new Array<ItemFacilityModel>();
        this.item.itemsupplier = new Array<ItemSupplierModel>();
        this.item.itemtax = new ItemTaxModel();
        this.item.itemDrugAdd = new ItemAddDrugModel();
      }
    });

    /*this.itemservice.fetch_Enum("ItemType").then((response) => {
      this.ItemTypeData = response;
    });*/
  }

  onaccountCodeSelection(event) {
    this.item.itemAccountCategoryTenentId = event.id;
  }

  private BindMasterData(userid: string): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.itemservice.fetchItemTypeMasterOdata(
          "",
          "id,name,displayName,itemType &$orderby=code"
        ),
        this.sharedService.gettaxs("status eq 'ACTIVE'", ""),
        this.sharedService.getFacilityList("", ""),
        this.sharedService.getSystemSetting(userid),
        this.sharedService.fetchDrugClasses("", ""),
      ]).then(function (response: any) {
        current.ItemTypeData = response[0].value;
        current.taxData = response[1].value;
        current.facilityData = response[2].value;
        if (response[3].facilityId) {
          current.userDefinedFacilityId = response[3].facilityId;
        }
        current.ItemClassData = response[4].value;
        resolve();
      });
    });
  }

  onFacilitySelection(event) {
    this.item.itemtax.facilityId = event;
    if (!this.item.id) {
      this.sharedService
        .getItemTax(
          event,
          "00000000-0000-0000-0000-000000000000",
          "BOTH",
          this.item.itemuomaccount.itemCategoryCode
        )
        .then((response) => {
          if (response.body[0]) {
            this.item.itemtax.id = response.body[0].id;
            this.item.itemtax.taxStructureId = response.body[0].taxComponentId;
            this.item.itemtax.standardTaxValue = this.taxAllData.taxPercentage;
            this.itemtaxformGroup.controls["standardTaxValue"].setValue(
              this.item.itemtax.standardTaxValue
            );
            this.itemtaxformGroup.controls["taxStructureId"].setValue(
              this.item.itemtax.taxStructureId
            );

            this.disableTax = true;
            this.item.itemtax.changeTax = false;
            this.item.itemtax.isTaxAvailable = true;
            this.disableAddTax = false;
          } else {
            this.disableTax = false;
            this.item.itemtax.changeTax = true;
            this.item.itemtax.isTaxAvailable = false;
            this.disableAddTax = true;
          }
        });
    } else {
      var taxinfo: any;
      if (this.item.itemtaxData) {
        taxinfo = this.item.itemtaxData.find((x) => x.facilityId === event);
      }
      if (taxinfo) {
        this.item.itemtax.id = taxinfo.id;
        this.item.itemtax.taxStructureId = taxinfo.taxStructureId;
        // Import flow me taxAllData undefined ho sakta hai
        this.item.itemtax.standardTaxValue =
          taxinfo.standardTaxValue ?? this.taxAllData?.taxPercentage;
        this.item.itemtax.isTaxAvailable = true;
        this.item.itemtax.applicableTo = "BOTH";

        // Reactive form sync
        this.itemtaxformGroup?.controls["standardTaxValue"]?.setValue(
          this.item.itemtax.standardTaxValue
        );
        this.itemtaxformGroup?.controls["taxStructureId"]?.setValue(
          this.item.itemtax.taxStructureId
        );
      } else {
        this.item.itemtax.isTaxAvailable = false;
      }

      this.item.itemtax.itemCategoryId = this.item.id;
      this.item.itemtax.isItemCategory = false;
    }
  }

  onChangeTaxStructure(event) {
    this.item.itemtax.taxStructureId = event;
    if (this.item.itemtax.taxStructureId) {
      this.sharedService
        .gettax(this.item.itemtax.taxStructureId)
        .then((res) => {
          this.taxAllData = res;
          this.item.itemtax.standardTaxValue = this.taxAllData.taxPercentage;
          this.onTextValueChangeTax(this.item.itemtax.standardTaxValue);
        });
    }
  }

  onitemTypeSelection(id) {
    const normalizedItemType = id?.toString().toUpperCase();
    this.item.itemType = normalizedItemType;
    // Master rows differ across tenants ("Drug"/"Drugs", "IVFluid"/"IVFluids");
    // accept both singular and plural forms after upper-casing.
    if (
      normalizedItemType === "DRUG" ||
      normalizedItemType === "DRUGS" ||
      normalizedItemType === "IVFLUID" ||
      normalizedItemType === "IVFLUIDS"
    ) {
      this.tabDisable = false;
      this.itemadddrugformGroup.get("Roa")?.setValidators(Validators.required);
      this.itemadddrugformGroup.get("Name")?.setValidators(Validators.required);
      this.itemadddrugformGroup
        .get("DrugForm")
        ?.setValidators(Validators.required);
      this.itemadddrugformGroup
        .get("TrackUomCode")
        ?.setValidators(Validators.required);
      this.itemadddrugformGroup
        .get("RequestingUom")
        ?.setValidators(Validators.required);
    } else {
      this.tabDisable = true;
      this.itemadddrugformGroup.get("Roa")?.clearValidators();
      this.itemadddrugformGroup.get("Name")?.clearValidators();
      this.itemadddrugformGroup.get("DrugForm")?.clearValidators();
      this.itemadddrugformGroup.get("TrackUomCode")?.clearValidators();
      this.itemadddrugformGroup.get("RequestingUom")?.clearValidators();
    }
    this.itemadddrugformGroup.get("Roa")?.updateValueAndValidity();
    this.itemadddrugformGroup.get("Name")?.updateValueAndValidity();
    this.itemadddrugformGroup.get("DrugForm")?.updateValueAndValidity();
    this.itemadddrugformGroup.get("TrackUomCode")?.updateValueAndValidity();
    this.itemadddrugformGroup.get("RequestingUom")?.updateValueAndValidity();
  }

  onitemClassSelection(id) {
    this.item.itemClass = id;
  }

  BindItemStockStorageformgroup() {
    this.itemstockstorageformGroup = this.formGroup.get(
      "itemstockstorage"
    ) as FormGroup;
  }
  BindItemAlternateItemformgroup() {
    this.itemalternateitemformGroup = this.formGroup.get(
      "itemalternate"
    ) as FormGroup;
  }
  Binditemuomaccountformgroup() {
    this.itemuomaccountformGroup = this.formGroup.get(
      "itemuomaccount"
    ) as FormGroup;
  }
  Binditemtaxformgroup() {
    this.itemtaxformGroup = this.formGroup.get("itemtax") as FormGroup;
  }
  BindItemDrugformgroup() {
    this.itemadddrugformGroup = this.formGroup.get("itemDrugAdd") as FormGroup;
  }
  onStatusChange(status) {
    this.item.status = status;
    this.item.itemDrugAdd.status = this.item.status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  defineTax(taxInfo) {
    if (
      this.userDefinedFacilityId &&
      (!this.item.id || !this.item.itemtaxData)
    ) {
      if (!this.item.itemtax.facilityId) {
        this.item.itemtax.facilityId = this.userDefinedFacilityId;
      }

      this.sharedService
        .getItemTax(
          this.userDefinedFacilityId,
          "00000000-0000-0000-0000-000000000000",
          "BOTH",
          taxInfo
        )
        .then((response) => {
          if (response.body[0]) {
            this.item.itemtax.taxStructureId = response.body[0].taxComponentId;
            if (this.item.itemtax.taxStructureId) {
              this.sharedService
                .gettax(this.item.itemtax.taxStructureId)
                .then((res) => {
                  this.taxAllData = res;
                  this.item.itemtax.standardTaxValue =
                    this.taxAllData.taxPercentage;
                });
            }
            this.itemtaxformGroup.controls["standardTaxValue"].setValue(
              this.item.itemtax.standardTaxValue
            );
            this.itemtaxformGroup.controls["taxStructureId"].setValue(
              this.item.itemtax.taxStructureId
            );

            // Below Lines of code commented to resolve tax saving issue in item master.
            //   this.disableTax = false;
            //   this.item.itemtax.changeTax = true;
            //   this.item.itemtax.isTaxAvailable = true;
            // } else {
            //   this.disableTax = true;
            //   this.item.itemtax.changeTax = false;
            //   this.item.itemtax.isTaxAvailable = false;
            // }
            this.disableTax = true;
            this.item.itemtax.changeTax = false;
            this.item.itemtax.isTaxAvailable = true;
          } else {
            this.disableTax = false;
            this.item.itemtax.changeTax = true;
            this.item.itemtax.isTaxAvailable = false;
          }
        });
    }
  }

  onChangeTaxCheck(event) {
    if ((event.target as HTMLInputElement).checked == true) {
      this.item.itemtax.changeTax = true;
      this.disableTax = false;
      this.item.itemtax.isTaxAvailable = false;
    } else {
      this.item.itemtax.changeTax = false;
      this.item.itemtax.isTaxAvailable = true;
      // this.item.itemtax.id = '';
      this.disableTax = true;
    }
  }
  fetchData(value) { }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    if (this.tabDisable === false) {
      this.item.itemDrugAdd.displayName = this.item.itemDrugAdd.name;
      // this.item.itemDrugAdd.drugRouteofAdministrations =
      //   Array<DrugRouteofAdministrationModel>();
      this.item.itemDrugAdd.drugGenericStrenghUom =
        "00000000-0000-0000-0000-000000000000";
      this.item.itemDrugAdd.drugGenericStrenghName =
        this.item.itemDrugAdd.drugGenericStrenghName;
      this.item.itemDrugAdd.drugMixtures = [];
      this.item.itemDrugAdd.formCode = this.item.itemDrugAdd.formCode;
      // this.item.itemDrugAdd.code = "Auto Generated";
      this.item.itemDrugAdd.isMapped = false;
      this.item.itemDrugAdd.mixture = false;
      this.item.itemDrugAdd.name = this.item.name;
      this.item.itemDrugAdd.requestingUnitNumber =
        this.item.itemDrugAdd.requestingUnitNumber;
      this.item.itemDrugAdd.requestingUom = this.item.itemDrugAdd.requestingUom;
      this.item.itemDrugAdd.status = "ACTIVE";
      this.item.itemDrugAdd.inventoryId = this.item.id;
      this.item.itemDrugAdd.drugDetails = new Array<DrugDetailModel>();

      if (this.itemDrugAddComponent.checkListData() > 0) {
        let details = new Array<DrugDetailModel>();
        this.sharedService.drugData.subscribe((value) => {
          details = value.map((data) => {
            const ele = new DrugDetailModel();
            ele.genericCode = data.genericCode;
            ele.strengthUom = data.strengthUom;
            ele.strength = data.strength;
            ele.strengthUomDisplaydata = data.strengthUomDisplayName;
            return ele;
          });
          this.item.itemDrugAdd.drugDetails.push(...details);
        });
      }
    } else {
      this.item.itemDrugAdd = null;
      this.formGroup.controls["itemDrugAdd"].clearValidators();
      this.formGroup.controls["itemDrugAdd"].updateValueAndValidity();
    }

    if (
      this.item.itemuomaccount.itemCategoryCode ==
      "00000000-0000-0000-0000-000000000000"
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Item.CategoryValidate")
      );
      return false;
    }

    if (this.item.itemtax.taxStructureId == "") {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Item.TaxValidate")
      );
      return false;
    }

    // let buttonElement =
    //   event.srcElement.disabled === undefined
    //     ? event.srcElement.parentElement
    //     : event.srcElement;
    // button.setAttribute("disabled", true);
    try {
      this.formGroup.markAllAsTouched();
      if (this.itemPurchaseSales)
        this.item.itemfacility = this.itemPurchaseSales.getPurchaseSalesData();
      if (this.itemAlternate)
        this.item.itemalternate = this.itemAlternate.getAlternateItemData();
      if (this.itemSupplier)
        this.item.itemsupplier = this.itemSupplier.getSupplierData();

      this.submitted = true;

      if (this.formGroup.invalid) {
        if (
          this.formGroup.controls["itemuomaccount"] != null &&
          this.formGroup.controls["itemuomaccount"].invalid == true
        ) {
          this.step = 1;
        } else if (
          this.formGroup.controls["itemstockstorage"] != null &&
          this.formGroup.controls["itemstockstorage"].invalid == true
        ) {
          this.step = 2;
        } else if (
          this.formGroup.controls["itemalternate"] != null &&
          this.formGroup.controls["itemalternate"].invalid == true
        ) {
          this.step = 4;
        } else if (
          this.formGroup.controls["itemtax"] != null &&
          this.formGroup.controls["itemtax"].invalid == true
        ) {
          this.step = 6;
        } else if (
          this.formGroup.controls["itemDrugAdd"] != null &&
          this.formGroup.controls["itemDrugAdd"].invalid == true
        ) {
          this.step = 7;
        }
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (this.item.itemuomaccount.purchaseUomCode == undefined) {
        this.item.itemuomaccount.purchaseUomCode =
          "00000000-0000-0000-0000-000000000000";
      }

      if (this.item.itemuomaccount.salesUomCode == undefined) {
        this.item.itemuomaccount.salesUomCode =
          "00000000-0000-0000-0000-000000000000";
      }
      if (
        this.item.itemstockstorage.storageCondtionCode == "" ||
        this.item.itemstockstorage.storageCondtionCode == null ||
        this.item.itemstockstorage.storageCondtionCode == undefined
      )
        this.item.itemstockstorage.storageCondtionCode =
          "00000000-0000-0000-0000-000000000000";

      if (!this.item.itemstockstorage.maximumStock)
        this.item.itemstockstorage.maximumStock = 0;
      if (!this.item.itemstockstorage.minimumStock)
        this.item.itemstockstorage.minimumStock = 0;

      if (this.item.itemCountry) {
        if (this.item.itemCountry.length > 0) {
          this.item.itemCountry = JSON.stringify(this.item.itemCountry);
        } else {
          this.item.itemCountry = JSON.stringify("");
        }
      } else {
        this.item.itemCountry = JSON.stringify("");
      }
      if (this.item.id) {
        this.itemservice.update(this.item).then(
          (response) => {
            if (this.item.itemDrugAdd != null)
              this.sharedService.updateDrug(
                JSON.stringify(this.item.itemDrugAdd),
                this.item.itemDrugAdd.id
              );
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.updated")
            );
            buttonElement.removeAttribute("disabled");
            this.backToList();
            this.item.itemDrugAdd = null;
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
            if (rejected && rejected.errors) {
              this.itemSupplier.showError(rejected.errors);
              this.itemPurchaseSales.showError(rejected.errors);
              this.itemAlternate.showError(rejected.errors);
            }
          }
        );
      } else {
        this.itemservice.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.recordsave")
            );
            buttonElement.removeAttribute("disabled");
            this.backToList();
            this.item.itemDrugAdd = null;
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
            if (rejected && rejected.errors) {
              this.itemSupplier.showError(rejected.errors);
              this.itemPurchaseSales.showError(rejected.errors);
              this.itemAlternate.showError(rejected.errors);
            }
          }
        );
      }
    } catch (error) {
      buttonElement.removeAttribute("disabled");
    }
  }

  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }

  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["inventory/item"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    this.item.itemDrugAdd.name = this.item.name;
  }

  onTextValueChangeTax(field) {
    this.item.itemtax[field.text] = field.value;
    this.item.itemtax.standardTaxValue = this.taxAllData.taxPercentage;
    this.itemtaxformGroup.controls["standardTaxValue"].setValue(
      this.item.itemtax.standardTaxValue
    );
  }

  numberOnly(event) {
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [
      current.slice(0, position),
      event.key == "Decimal" ? "." : event.key,
      current.slice(position),
    ].join("");
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
  }

  hideAlltabsService() {
    var Tenantid = this.commonMethod.getTokenValue("TenantId");
    if (Tenantid == "00000000-0000-0000-0000-000000000000") {
      this.hideAlltabs = false;
    } else {
      this.hideAlltabs = true;
    }
  }

  @HostListener('document:keydown.control.s', ['$event'])
  handleSaveShortcut(event: KeyboardEvent) {
    event.preventDefault();
    const fakeEvent = { target: document.createElement('button') };
    this.save(fakeEvent);
  }

  @HostListener('document:keydown.escape', ['$event'])
  @HostListener('document:keydown.alt.shift.x', ['$event'])
  handleCancelShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.onBackClick();
  }
}
