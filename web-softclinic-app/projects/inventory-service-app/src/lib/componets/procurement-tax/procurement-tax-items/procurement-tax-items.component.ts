import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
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
import { TaxStructureApplicableItem } from "../../../models/procurement-tax-model";
import { ItemcategoryService } from "../../../services/itemcategory-service";
import { ItemService } from "../../../services/ItemService";
import { ProcurementTaxService } from "../../../services/procurement-tax-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "invt-procurement-tax-items",
  templateUrl: "./procurement-tax-items.component.html",
  styleUrls: ["./procurement-tax-items.component.css"],
})
export class ProcurementTaxItemsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Procurement-Tax-Items-list";
  @Input() item: TaxStructureApplicableItem[];
  @Input() facilityId: string;
  applicableItem: TaxStructureApplicableItem = new TaxStructureApplicableItem();
  //item: TaxStructureApplicableItem[];
  facilityData: any;

  formGroup = new FormGroup({
    itemCategoryId: new FormControl("", Validators.required),
    isItemCategory: new FormControl(null),
  });

  submitted: boolean;
  searchType: string;
  IsEditMode: boolean;
  edititemIndex: number = 0;
  categoryData: CommonDropdownModel[] = [];
  itemData: any = [];
  itemList: CommonDropdownModel[] = [];
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  itemName: string;
  checkSameCatItem: any;

  constructor(
    public commonmethod: CommonMethod,
    private itemService: ItemService,
    private itemcategoryService: ItemcategoryService,
    public procurementTaxService: ProcurementTaxService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
    }
    this.radioChange("itemCategory");
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData().then(async () => {
            var ids = this.item.map((x) => x.itemCategoryId);
            if (ids.length > 0) {
              await this.ItemMasterData(ids).then(() => {
                this.item.forEach((element) => {
                  if (element.isItemCategory) {
                    const catData = this.categoryData.find(
                      (x) => x.id === element.itemCategoryId
                    );
                    if (catData) {
                      element.itemName = catData.displayName;
                    }
                  } else {
                    const appTo = this.itemData.find(
                      (x) => x.id === element.itemCategoryId
                    );
                    if (appTo) {
                      element.itemName = appTo.displayName;
                    }
                  }
                });
              });
            }
            resolve(this.item);
          });
          resolve(this.item);
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getFacilityList("", ""),
      ]).then(function (response: any) {
        current.facilityData = response[0].value;
        resolve();
      });
    });
  }

  private ItemMasterData(itemsId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.itemService.fetchOdata(
          "id in (" + itemsId + ")",
          "id,displayName,name,code"
        ),
        this.itemcategoryService.fetchOdata(
          "id in (" + itemsId + ")",
          "id,displayName,name,code"
        ),
      ]).then(function (response: any) {
        current.itemData = response[0].value;
        current.categoryData = response[1].value;

        resolve();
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
              this.BindMasterSearchData(term, this.searchType).then(() => {
                if (this.searchType === "itemName") {
                  resolve(this.itemList["body"]);
                  return this.itemList["body"];
                } else if (this.searchType === "itemCategory") {
                  resolve(this.itemList);
                  return this.itemList["value"];
                }
              });
            })
      ),
      catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterSearchData(term, type): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getSearchItem(term, type)]).then(
        function (response: any) {
          if (type == "itemCategory") {
            // current.itemList = response[0].value;
            const itemType = response[0].value;
            itemType.forEach((element: CommonDropdownModel) => {
              element.displayName = element.name;
              element.id = element.id;
              current.itemList.push(element);
            });
            resolve();
          } else {
            current.itemList = response[0];
          }
          resolve();
        }
      );
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  onItemChange(event) {
    this.sharedService
      .checkSameCatItem(this.facilityId, event.item.id)
      .then((response: any) => {
        this.checkSameCatItem = response.body;
        if (this.checkSameCatItem.length > 0) {
          this.invName = "";
          this.formValidationService.showFailerToast(
            this.translationService.translate("Procurement.SameCatItem")
          );
          return;
        } else {
          this.applicableItem.itemCategoryId = event.item.id;
          this.invName = event.item.name;
          this.applicableItem.itemName = event.item.name;
        }
      });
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
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  selectType(applicableItem) {
    this.applicableItem.isItemCategory = !applicableItem.isItemCategory;
  }

  save(event: any) {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.addNewItem();
  }

  addNewItem() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.applicableItem;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.item.push(this.applicableItem);
    }
    //this.editItem.push(this.applicableItem);
    //this.procurementTaxService.itemDetails.next(this.applicableItem);
    this.invName = "";
    this.tableComponent.refresh();
    this.applicableItem = new TaxStructureApplicableItem();
    this.applicableItem.isItemCategory = true;
    this.radioChange("itemCategory");
    this.submitted = false;
  }

  redirectToEdit(row: TaxStructureApplicableItem) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    this.applicableItem = row;
    this.invName = row.itemName;
    this.applicableItem.itemName = row.itemName;
    this.IsEditMode = true;
  }

  deleteItem(row: TaxStructureApplicableItem) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }

  radioChange(type) {
    if (type == "itemCategory") {
      this.searchType = "itemCategory";
      this.applicableItem.isItemCategory = true;
    } else {
      this.searchType = "itemName";
      this.applicableItem.isItemCategory = false;
    }
  }
}
