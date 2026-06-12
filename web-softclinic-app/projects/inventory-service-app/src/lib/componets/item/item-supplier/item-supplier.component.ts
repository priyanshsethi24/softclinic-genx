import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ItemSupplierModel } from '../../../models/ItemSupplier-model';
import { InlineEditableTableComponent, CommonDropdownModel, FormValidationService, ResourceTranslationService, CommonMethod } from 'pck-general-components';
import { ItemService } from '../../../services/ItemService';
import { ErrorResponse } from 'pck-api';
import { ManufacturevendorsService } from '../../../services/manufacturevendors-service';
import { SharedService } from '../../../services/shared.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'invt-item-supplier',
  templateUrl: './item-supplier.component.html',
  styleUrls: ['./item-supplier.component.scss']
})
export class ItemSupplierComponent implements OnInit {
  @Input() data: ItemSupplierModel[];

  supplierNameData: CommonDropdownModel[] = [];
  durationPeriodUOMData: CommonDropdownModel[] = [];

  @ViewChild('SupplierTable', { static: true })
  public SupplierComponent: InlineEditableTableComponent;


  @ViewChild('SupplierTable', { static: true })
  private tableComponent: InlineEditableTableComponent;

  public errors: ErrorResponse[] = [];
  TimePerioddisable: boolean = true;
  TimePeriodRequired: boolean = false;


  constructor(
    private itemservice: ItemService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService,
    private manufacturevendorsService: ManufacturevendorsService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) { }

  Supplier = new FormGroup({
    LeadTime: new FormControl(),
    TimePeriod: new FormControl("", Validators.required),

  });


  ngOnInit() {
    this.fetchData();

    this.manufacturevendorsService.fetchOdata("vendorType eq 'SUPPLIER'", "")
      .then((response: any) => {
        this.supplierNameData = response.value;
      });

    this.sharedService.getBaseUOMList("uomTypeId eq 'DURATIONPERIOD'", "")
      .then((response: any) => {
        this.durationPeriodUOMData = response.value;
      });
  }

  public fetchData() {
    this.SupplierComponent.bind(() =>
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
    this.tableComponent.validateRow = ((row: ItemSupplierModel) => {
      if(row.supplierCode == null || row.leadTime == null) {
        return 'Please enter the information';
      }
      else if(row.durationPeriodUomCode == null) {
        return 'Please enter the Time Period';
      }
    });
    this.tableComponent.refresh();



  }

  // leadTimeMethod(leadTime) {
  //   if(leadTime == undefined) {
  //     this.TimePeriodRequired = true;
  //     this.Supplier.controls["TimePeriod"].setValidators([Validators.required]);
  //   } else {  (focus)="leadTimeMethod(row.leadTime)"
  //     this.TimePeriodRequired = false;
  //     this.Supplier.controls["TimePeriod"].setValidators(null);
  //   }
  //   this.Supplier.updateValueAndValidity();
  // }

  getSupplierName(id: string) {
    return this.supplierNameData.find(x => x.id === id).displayName;
  }

  getdurationPeriodUOMName(id: string) {
    return this.durationPeriodUOMData.find(x => x.id === id).displayName;
  }

  public getSupplierData() {
    const data = this.SupplierComponent.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }

  public addSupplieritem() {
    let item = new ItemSupplierModel;
    item.id = undefined;
    item.srno = 0;
    item.supplierCode = undefined;
    item.leadTime = undefined;
    item.durationPeriodUomCode = null;
    this.TimePeriodRequired = false;
    this.Supplier.controls["TimePeriod"].setValidators(null);
    this.SupplierComponent.addItem(item);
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
    let TableRecord = this.SupplierComponent.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srno; }));
    }
    return srno + 1;
  }
}
