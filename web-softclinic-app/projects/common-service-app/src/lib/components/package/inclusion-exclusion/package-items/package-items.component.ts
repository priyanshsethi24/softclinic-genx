import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  InlineEditableTableComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { ItemTypes, PackageItems } from "../../../../models/package-model";
import { SharedService } from "../../../../services/shared.service";
@Component({
  selector: "cmn-package-items",
  templateUrl: "./package-items.component.html",
  styleUrls: ["./package-items.component.css"],
})
export class PackageItemsComponent implements OnInit {
  @ViewChild("ItemTypeList", { static: true })
  private ItemTypeListComponent: TableComponent;
  @ViewChild("ItemList", { static: true })
  private ItemListComponent: TableComponent;
  @ViewChild("itemtableComponent", { static: true })
  public itemtableComponent: InlineEditableTableComponent;
  @Input() tableListName: string = "Package-Items-list";
  @Input() itemTypes: ItemTypes[];
  @Input() packageItems: PackageItems[];

  itemSerTypes: ItemTypes = new ItemTypes();
  itemPackAll: PackageItems = new PackageItems();

  itemTypeTabName: string;
  itemTabName: string;

  ItemTypedata: any = [];
  Discountmethod: CommonDropdownModel[] = [];
  itemData: any;
  discountCheck: boolean = true;
  serviceListData: any;
  submitted: boolean = false;
  IsEditMode: boolean;
  directIndex: number = 0;
  edititemIndex: number = 0;
  itemsGpIds: any = [];
  itemsData: any;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;

  submittedSer: boolean = false;
  IsEditModeItems: boolean;
  directIndexSer: number = 0;
  IsEditModeService: boolean = false;

  formGroup = new FormGroup({
    pattern: new FormControl(null),
    itemType: new FormControl("", Validators.required),
    totalLimitAmount: new FormControl(null),
    isLimitAmountFixed: new FormControl(null),
    isLimitAmountCombination: new FormControl(null),
    combinationItemTypes: new FormControl(null),
    isDiscountDistribution: new FormControl(null),
    discountChargeType: new FormControl(null),
    discountChargeValue: new FormControl(null),
    combinationServiceGroup: new FormControl(null),
  });
  actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEditType(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteItemType(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  formGroupItem = new FormGroup({
    itemId: new FormControl(""),
    pattern: new FormControl(null),
    isLimitQuantityFixed: new FormControl(null),
    limitQuantity: new FormControl(null),
    isDiscountDistribution: new FormControl(null),
    discountChargeType: new FormControl(null),
    discountChargeValue: new FormControl(null),
  });
  itemactionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEditItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "",
      // title: "PointOfSale.NormalRange",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return false;
      },
    },
  ];

  constructor(
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    public sharedService: SharedService
  ) {}

  ngOnInit(): void {
    if (!this.itemTypes) {
      this.itemTypes = [];
      this.packageItems = [];
    }
    this.itemSerTypes.pattern = "Include";
    this.itemPackAll.pattern = "Include";
    this.itemTypeTabName = this.translationService.translate(
      "ItemCategory.ItemType"
    );
    this.itemTabName = this.translationService.translate("SubMenu.Item");

    this.prepareDataSource();
    this.prepareDataSourceItem();
  }

  checkboxTick(event, field) {
    if (field === "combination") {
      this.itemSerTypes.isLimitAmountCombination =
        !this.itemSerTypes.isLimitAmountCombination;
    }
    if (field == "amountfixed") {
      this.itemSerTypes.isLimitAmountFixed =
        !this.itemSerTypes.isLimitAmountFixed;
    }
    if (field == "distribution") {
      this.itemSerTypes.isDiscountDistribution =
        !this.itemSerTypes.isDiscountDistribution;

      if (this.itemSerTypes.isDiscountDistribution) {
        this.discountCheck = false;
      } else {
        this.discountCheck = true;
      }
    }
    /*if(field == 'limitquantity') {
      this.itemSerAll.isLimitQuantityFixed = !this.itemSerAll.isLimitQuantityFixed;
    }
    if(field == 'distributionservice') {
      this.itemSerAll.isDiscountDistribution = !this.itemSerAll.isDiscountDistribution;
    }*/
  }

  /*---------- Item Types ---- */
  save(event) {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.addNewItemType();
  }

  addNewItemType() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    if (this.IsEditMode) {
      this.itemSerTypes[this.edititemIndex] = this.itemSerTypes;
      this.itemSerTypes[this.edititemIndex].iseditmode = false;
    } else {
      this.itemSerTypes.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;

      const grpname = this.ItemTypedata.find(
        (x) => x.name === this.itemSerTypes.itemType
      );
      if (grpname) {
        this.itemSerTypes.itemTypeName = grpname.displayName;
      }
      this.itemTypes.push(this.itemSerTypes);
    }
    this.ItemTypeListComponent.refresh();
    this.IsEditMode = false;
    this.itemSerTypes = new ItemTypes();
    this.submitted = false;
    this.itemSerTypes.pattern = "Include";

    this.itemtableComponent.dataSource.data = this.itemTypes;
  }

  public prepareDataSource() {
    this.ItemTypeListComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData().then(() => {
            this.itemTypes.forEach((element) => {
              const grpname = this.ItemTypedata.find(
                (x) => x.name === element.itemType
              );
              if (grpname) {
                element.itemTypeName = grpname.displayName;
              }

              const amontdefined = this.Discountmethod.find(
                (x) => x.id === element.discountChargeType
              );
              if (amontdefined) {
                element.discountChargeTypeName = amontdefined.displayName;
              }
            });
            resolve(this.itemTypes);
          });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetchItemTypeMasterOData(
          "",
          "id,name,displayName,itemType &$orderby=code"
        ),
        this.sharedService.getdiscountmethodlist(),
      ]).then(function (response: any) {
        current.ItemTypedata = response[0].value;
        current.Discountmethod = response[1];
        resolve();
      });
    });
  }

  onItemTypeSelection(event) {
    this.itemSerTypes.itemType = event;
  }

  ondiscountSel(event) {
    this.itemSerTypes.discountChargeType = event;
  }

  onTextValueChange(field) {
    this.itemSerTypes[field.text] = field.value;
  }

  radioChange(val) {
    if (val === "Include") {
      this.itemSerTypes.pattern = val;
    } else {
    }
  }

  public deleteItemType(id: ItemTypes) {
    if (id != null && id != undefined) {
      var indx = this.itemTypes.indexOf(id);
      this.itemTypes.splice(indx, 1);
    }
    this.ItemTypeListComponent.refresh();
    this.itemtableComponent.dataSource.data = this.itemTypes;
  }

  redirectToEditType(row: ItemTypes) {
    this.itemTypes.forEach((s) => (s.iseditmode = false));
    this.itemTypes.find((x) => x == row).iseditmode = true;
    this.edititemIndex = this.itemTypes.findIndex((x) => x == row);
    this.itemSerTypes = row;
    this.ItemTypeListComponent.refresh();
    this.IsEditMode = true;
  }

  /*-------------- save item tab ----------------*/
  saveItem(event) {
    this.formGroupItem.markAllAsTouched();
    this.addNewItem();
  }

  radioChangeS(val) {
    if (val == "Include") {
      this.itemPackAll.pattern = val;
    }
  }

  onTextValueChangePack(field) {
    this.itemPackAll[field.text] = field.value;
  }

  ondiscountService(event) {
    this.itemPackAll.discountChargeType = event;
  }

  redirectToEditItem(row: PackageItems) {
    this.packageItems.forEach((s) => (s.IsEditModeService = false));
    this.packageItems.find((x) => x == row).IsEditModeService = true;
    this.edititemIndex = this.packageItems.findIndex((x) => x == row);
    this.itemPackAll = row;
    this.IsEditModeService = true;
  }

  saveService(event) {
    this.formGroupItem.markAllAsTouched();
    this.addNewItem();
  }

  public prepareDataSourceItem() {
    this.ItemListComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          //console.log(this.packageItems)
          var itemIds = this.packageItems.map((k) => k.itemId);
          //console.log(itemIds)
          this.BindMasterDataSer(itemIds).then(() => {
            this.packageItems.forEach((element) => {
              const grpname = this.serviceListData.find(
                (x) => x.id === element.itemId
              );
              if (grpname) {
                element.itemName = grpname.displayName;
              }

              /*const amontdefined = this.Discountmethod.find(
                  (x) => x.id === element.discountChargeType
                );
                if(amontdefined) {
                  element.discountChargeTypeName = amontdefined.displayName;
                }*/
            });
            resolve(this.packageItems);
          });
        })
    );
  }

  private BindMasterDataSer(itemIds): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getDrugList(
          "id in (" + itemIds + ")",
          "id,name,displayName"
        ),
      ]).then(function (response) {
        current.serviceListData = response[0].value;
        resolve();
      });
    });
  }

  returnselectFunction(event, row) {
    this.itemsGpIds.push(row.itemType);
  }

  addNewItem() {
    this.submittedSer = true;
    if (this.formGroupItem.invalid) {
      return;
    }

    if (this.IsEditModeService) {
      this.packageItems[this.edititemIndex] = this.itemPackAll;
      this.packageItems[this.edititemIndex].IsEditModeService = false;
    } else {
      this.itemPackAll.directIndexSer = this.directIndexSer;
      this.directIndexSer = this.directIndexSer + 1;
      this.packageItems.push(this.itemPackAll);
    }
    //this.prepareDataSourceItem();
    this.ItemListComponent.dataSource.data = this.packageItems;
    this.ItemListComponent.refresh();
    this.IsEditModeService = false;
    this.itemPackAll = new PackageItems();
    this.submittedSer = false;
    this.itemPackAll.pattern = "Include";
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === ""
          ? []
          : new Promise((resolve, reject) => {
              this.BindMasterDataItems(term).then(() => {
                resolve(this.itemData);
                return this.itemData;
              });
            })
      ),
      catchError(() => {
        //this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterDataItems(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getDrugList(
          "contains(tolower((name)),tolower('" +
            term +
            "')) and itemtype in ('" +
            this.itemsGpIds +
            "')",
          "id,name,displayName"
        ),
      ]).then(function (response) {
        current.itemData = response[0].value;
        resolve();
      });
    });
  }

  onItemChange(event) {
    this.itemPackAll.itemId = event.item.id;
    this.itemPackAll.itemName = event.item.displayName;
  }

  deleteItem(id: PackageItems) {
    if (id != null && id != undefined) {
      var indx = this.packageItems.indexOf(id);
      this.packageItems.splice(indx, 1);
    }
    this.ItemListComponent.dataSource.data = this.packageItems;
    this.ItemListComponent.refresh();
  }
}
