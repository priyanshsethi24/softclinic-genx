import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ItemStockStorageModel } from '../../../models/itemStockStorage-model';
import { ItemService } from '../../../services/ItemService';
import { FormGroup } from '@angular/forms';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'invt-item-stock',
  templateUrl: './item-stock.component.html',
  styleUrls: ['./item-stock.component.scss']
})
export class ItemStockComponent implements OnInit {
  @ViewChild('StockCountFrequencyDDL', { static: false })
  public StockCountFrequencyDDLComponent: MatSelectComponent;

  VedCategoryData: CommonDropdownModel[] = [];
  //StockCountFrequencyData: CommonDropdownModel[] = [];

  @Input() item: ItemStockStorageModel;
  @Input() submitted: boolean;
  @Input() formGroup: FormGroup;
  @Input() itemstockstorageformGroup: FormGroup;
  StockIssueMethodData: CommonDropdownModel[] = [];

  closingStock: number = 0;

  constructor(
    private itemservice: ItemService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit() {
    this.itemservice.fetch_Enum("VEDCategory").then((response) => {
      this.VedCategoryData = response;
    });

    this.sharedService.fetch_Enum_From_stockIssueMethod("StockIssueMethod").then((response: any) => {
      this.StockIssueMethodData = response;
    });

    this.sharedService.getBaseUOMList("uomTypeId eq 'STOCKCOUNTFREQUENCY'", "").then((response: any) => {
      //this.StockCountFrequencyData = response.value;
      this.StockCountFrequencyDDLComponent.setDataSource(response.value);
    });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.sharedService.getClostingStock("itemId in (" + id + ")", "*").then((response: any) => {
          response.forEach(element => {
            this.closingStock = Number(this.closingStock) + Number(element.ClosingstockQuantity);
          });
        });
      }
    });
  }

  onvedCategoryCodeSelection(id) {
    this.item.vedCategoryCode = id;
  }
  onstockCountFrequencySelection(id) {
    this.item.stockCountFrequency = id;
  }
  get f() {
    return this.itemstockstorageformGroup.controls;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field.text == "maximumStock")
      this.onBlurEvent(field.value, "MaximumStock");
    if (field.text == "reorderLevel")
      this.onBlurEvent(field.value, "ReorderLevel");
    if (field.text == "reorderQuantity")
      this.onBlurEvent(field.value, "ReorderQuantity");
    if (field.text == "minimumStock")
      this.onBlurEvent(field.value, "MinimumStock");
  }

  onBlurEvent(fcName, field: any) {
    var value1 = parseInt(fcName);
    if(value1 < 0) {
      this.itemstockstorageformGroup.controls[field].setErrors({ CustomError: true });
      return;
    }
    var value = parseInt(fcName);
    if(value > 100 && field == "ReorderLevel") {
      this.itemstockstorageformGroup.controls[field].setErrors({ 'maxlength': true });
      return;
    }
    if(value > 100 && field == "ReorderQuantity") {
      this.itemstockstorageformGroup.controls[field].setErrors({ 'maxlength': true });
      return;
    }
    this.itemstockstorageformGroup.updateValueAndValidity();
  }
  onStockIssueSelection(id) {
    this.item.stockIssueMethod = id;
  }
}
