import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ItemFacilityModel } from '../../../models/itemFacility-model';
import { InlineEditableTableComponent, CommonDropdownModel, ResourceTranslationService, FormValidationService, MatSelectComponent, CommonMethod } from 'pck-general-components';
import { ItemService } from '../../../services/ItemService';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ItemUOMAccountModel } from '../../../models/itemUOMAccount-model';
import { ErrorResponse } from 'pck-api';
import { SharedService } from '../../../services/shared.service';
import { ItemcategoryService } from '../../../services/itemcategory-service';

@Component({
  selector: 'invt-item-purchase-sales',
  templateUrl: './item-purchase-sales.component.html',
  styleUrls: ['./item-purchase-sales.component.scss']
})
export class ItemPurchaseSalesComponent implements OnInit {
  @ViewChild('purchaseUomCodeDDL', { static: false })
  public purchaseUomCodeDDLComponent: MatSelectComponent;
  @ViewChild('SalesUOMDDL', { static: false })
  public SalesUOMDDLComponent: MatSelectComponent;

  @Input() data: ItemFacilityModel[] = [];
  @Input() item: ItemUOMAccountModel = new ItemUOMAccountModel();
  @Input() submitted: boolean;
  @Input() itemuomaccountformGroup: FormGroup;

  //item: ItemStockStorageModel = new ItemStockStorageModel();

  @ViewChild('PurchaseSalesTable', { static: true })
  public PurchaseSalesTable: InlineEditableTableComponent;

  @ViewChild('PurchaseSalesTable', { static: true })
  private tableComponent: InlineEditableTableComponent;

  DefaultUOMValue: any;

  facilityData: CommonDropdownModel[] = [];
  pricingMethodData: CommonDropdownModel[] = [];

  //SalesUOMData: CommonDropdownModel[] = [];
  inventoryAccountData: CommonDropdownModel[] = [];
  SaleAccountMData: CommonDropdownModel[] = [];
  SaleAccountData: CommonDropdownModel[] = [];
  StockControlData: CommonDropdownModel[] = [];
  costSalesData: CommonDropdownModel[] = [];
  //PurchaseUOMData: CommonDropdownModel[] = [];
  public errors: ErrorResponse[] = [];
  disableMarkUpPercentage: boolean = true;
  PricingMethodlag: boolean = false;
  MarkUpPercentagereq: boolean = false;

  constructor(
    private itemservice: ItemService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private itemCategoryService: ItemcategoryService,
    private sharedService: SharedService,
    public common: CommonMethod
  ) { }

  itemPurchaseSales = new FormGroup({
    MarkUpPercentage: new FormControl(""),
    PricingMethod: new FormControl("", Validators.required),
  });



  ngOnInit() {
    this.fetchData();

    /*this.sharedService.getBaseUOMList("uomTypeId eq 'INVENTORYUOM'", "")
      .then((response: any) => {
        this.SalesUOMDDLComponent.setDataSource(response.value);
        this.purchaseUomCodeDDLComponent.setDataSource(response.value);

        response.value.forEach(element => {
          if (element.displayName == "Each") {
            this.DefaultUOMValue = element;
          }

        });
        if(this.SalesUOMDDLComponent.selected == "") {
          this.SalesUOMDDLComponent.selected = this.DefaultUOMValue.id;
        }
        if(this.purchaseUomCodeDDLComponent.selected == "") {
          this.purchaseUomCodeDDLComponent.selected = this.DefaultUOMValue.id;
        }
      });*/

    this.itemCategoryService.fetch_Enum("DefaultPricing").then((response) => {
      // response.forEach(element => {
      //   element.displayName = element.name;
      // });
      this.pricingMethodData = response;
    });

    this.sharedService
      .getFacilityList("", "")
      .then((response: any) => {
        this.facilityData = response.value;
      });

    this.item.salesUomCodeName = 'Each';
    this.item.purchaseUomCodeName = 'Each';
  }
  onpurchaseUomCodeChange(id) {
    this.item.purchaseUomCode = id;
  }
  onsalesUomCodeChange(id) {
    this.item.salesUomCode = id;
  }
  oninventoryAccountChange(id) {
    this.item.inventoryAccount = id;
  }
  onsalesAccountCodeChange(id) {
    this.item.salesAccountCode = id;
  }
  onstockAccountCodeChange(id) {
    this.item.salesAccountCode = id;
  }
  oncostSalesAccountCodeChange(id) {
    this.item.costSalesAccountCode = id;
  }
  facilitychange(row: any) {
    if(row.facilityCode) {
      if(row.pricingMethod == undefined) {
        this.PricingMethodlag = true;
      }
      else {
        this.PricingMethodlag = false;
      }
      this.itemPurchaseSales.controls["PricingMethod"].setValidators([Validators.required]);
    }
    else {
      this.PricingMethodlag = false;
      this.itemPurchaseSales.controls["PricingMethod"].setValidators(null);
    }
    this.itemPurchaseSales.updateValueAndValidity();
  }

  pricingMethodchange(row: any) {
    if(row.pricingMethod == undefined) {
      this.PricingMethodlag = true;
      this.itemPurchaseSales.controls["PricingMethod"].setValidators([Validators.required]);
    }
    else {
      this.PricingMethodlag = false;
      this.itemPurchaseSales.controls["PricingMethod"].setValidators(null);
    }

    if(row.pricingMethod == "MARKUPPRICE") {
      this.disableMarkUpPercentage = false;
      this.MarkUpPercentagereq = true;
      this.itemPurchaseSales.controls["MarkUpPercentage"].setValidators([Validators.required]);
    } else {
      this.disableMarkUpPercentage = true;
      this.MarkUpPercentagereq = false;
      this.itemPurchaseSales.controls["MarkUpPercentage"].setValidators(null);
    }
    this.itemPurchaseSales.updateValueAndValidity();
  }



  public fetchData() {
    this.PurchaseSalesTable.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data.sort((n1, n2) => {
          if(n1.srno > n2.srno) {
            return 1;
          }
          if(n1.srno < n2.srno) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })
    );
    this.tableComponent.validateRow = ((row: ItemFacilityModel) => {
      if(row.markUpPercentage <= 100) {
      } else {
        return 'MarkUp Percentage should be between 0 and 100.';
      }
      if(row.facilityCode && !row.pricingMethod) {
        return 'Pricing Method Requried';
      }
      if(!row.facilityCode) {
        return 'Facility Requried';
      }
      if(!row.sellingPrice) {
        return 'Selling Price Requried and It can not be blank or zero';
      }
      if(!row.markUpPercentage && !this.disableMarkUpPercentage) {
        return 'MarkUp Percentage Requried and It can not be blank or zero';
      }

    });
    this.tableComponent.refresh();
  }

  public getPurchaseSalesData() {
    const data = this.PurchaseSalesTable.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }

  get f() {
    return this.itemuomaccountformGroup.controls;
  }

  getFacilityName(id: string) {
    if(id != undefined) {
      return this.facilityData.find(x => x.id === id)?.displayName;
    } else {
      return undefined;
    }

  }

  getPricingMethodName(id: string) {
    if(id == undefined) {
      return undefined;
    } else {
      return this.pricingMethodData.find(x => x.id === id).displayName;
    }
  }

  public addPurchaseSalesitem() {
    let item = new ItemFacilityModel;
    item.id = undefined;
    item.srno = 0;
    item.facilityCode = undefined;
    item.pricingMethod = undefined;
    item.markUpPercentage = 0;
    item.sellingPrice = 0;
    this.PricingMethodlag = false;
    this.itemPurchaseSales.controls["PricingMethod"].setValidators(null);
    this.MarkUpPercentagereq = false;
    this.disableMarkUpPercentage = true;
    this.itemPurchaseSales.controls["MarkUpPercentage"].setValidators(null);
    this.tableComponent.addItem(item);
    this.PurchaseSalesTable.addItem(item);
    item.srno = this.getSRNumber();

  }

  // onInventoryRowEdit(pricingMethod) {
  //   if(pricingMethod == "MARKUPPRICE") {
  //     this.disableMarkUpPercentage = true;
  //   } else {
  //     this.disableMarkUpPercentage = false;
  //   }

  // }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  getSRNumber() {
    let TableRecord = this.PurchaseSalesTable.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srno; }));
    }
    return srno + 1;
  }

  numberOnly(event): boolean {
    if(event.target.value > 100) {
      event.target.value = 100;
      return false;
    } else {
      return true;
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
