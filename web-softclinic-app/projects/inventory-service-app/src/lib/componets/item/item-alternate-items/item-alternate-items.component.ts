import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ItemAlternateModel } from '../../../models/itemAlternate-model';
import { ItemStockStorageModel } from '../../../models/itemStockStorage-model';
import { InlineEditableTableComponent, CommonDropdownModel, FormValidationService, ResourceTranslationService, MatSelectComponent, CommonMethod } from 'pck-general-components';
import { FormGroup } from '@angular/forms';
import { ItemService } from '../../../services/ItemService';
import { ItemUOMAccountModel } from '../../../models/itemUOMAccount-model';
import { ErrorResponse } from 'pck-api';
import { StorageconditionService } from '../../../services/storagecondition-service';
import { ManufacturevendorsService } from '../../../services/manufacturevendors-service';

@Component({
  selector: 'invt-item-alternate-items',
  templateUrl: './item-alternate-items.component.html',
  styleUrls: ['./item-alternate-items.component.scss']
})
export class ItemAlternateItemsComponent implements OnInit {
  @ViewChild('storageCondtionCodeDDL', { static: true })
  public storageCondtionCodeDDLComponent: MatSelectComponent;

  @Input() Alternatedata: ItemAlternateModel[] = [];
  @Input() masterdata: ItemStockStorageModel = new ItemStockStorageModel();
  @Input() itemUOMData: ItemUOMAccountModel = new ItemUOMAccountModel();

  @Input() submitted: boolean;
  @Input() itemalternateitemformGroup: FormGroup;
  @Input() formGroup: FormGroup;

  item: ItemStockStorageModel = new ItemStockStorageModel();

  @ViewChild('AlternateTable', { static: true })
  public AlternateComponent: InlineEditableTableComponent;
  AlternateItemData: CommonDropdownModel[] = [];
  //storageCondtionCodeData: CommonDropdownModel[] = [];

  public errors: ErrorResponse[] = [];

  constructor(
    private itemservice: ItemService,
    private formValidationService: FormValidationService,
    private storageconditionService: StorageconditionService,
    private manufacturevendorsService: ManufacturevendorsService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    this.fetchData();
    this.item = this.masterdata;

    this.storageconditionService
      .fetchOdata("", "")
      .then((response: any) => {
        //this.storageCondtionCodeData = response.value;
        this.storageCondtionCodeDDLComponent.setDataSource(response.value);
      });

    this.bindalterItemlist(this.itemUOMData.itemCategoryCode);
  }

  bindalterItemlist(id: string) {
    this.itemservice.fetchOdata(`ItemuomAccount/ItemCategoryCode eq ${id}`, "")
      .then((response: any) => {
        this.AlternateItemData = response.value;
      });
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  get f() {
    return this.itemalternateitemformGroup.controls;
  }
  public fetchData() {
    this.AlternateComponent.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.Alternatedata.sort((n1, n2) => {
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

  }
  onstorageCondtionCodeSelection(id) {
    this.item.storageCondtionCode = id;
  }
  public getAlternateItem() {
    this.manufacturevendorsService.fetchOdata("vendorType eq 'Manufacturer'", "")
      .then((response) => {
        this.AlternateItemData = response;
      });
  }
  public getAlternateItemData() {
    const data = this.AlternateComponent.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }

  getAlternateItemName(id: string) {
    return this.AlternateItemData.find(x => x.id === id).displayName;
  }

  public addAlternateitem() {
    // let SrNo = this.getSRNumber();
    let item = new ItemAlternateModel;
    item.id = undefined;
    item.srno = 0;
    item.alternateItemCode = undefined;
    this.AlternateComponent.addItem(item);
    item.srno = this.getSRNumber();
  }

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
    let TableRecord = this.AlternateComponent.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srno; }));
    }
    return srno + 1;
  }
}
