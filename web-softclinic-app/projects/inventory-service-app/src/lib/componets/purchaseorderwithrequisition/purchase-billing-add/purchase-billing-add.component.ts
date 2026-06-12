import { DecimalPipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { BillingDetailModel, PurchaseOrderModel } from '../../../models/purchase-order-model';
import { PurchaseOrderService } from '../../../services/purchase-order-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'invt-purchase-billing-add',
  templateUrl: './purchase-billing-add.component.html',
  styleUrls: ['./purchase-billing-add.component.css']
})
export class PurchaseBillingAddComponent implements OnInit {

  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;


  @Output() closeModal = new EventEmitter<any>();
  @Input() editItem: BillingDetailModel;
  @Input() itemcheck: PurchaseOrderModel;

  submitted: boolean = false;
  currencyData: any;
  frmreq: boolean = true;
  formData: any = [{ "id": "Yes", "name": "Yes" }, { "id": "No", "name": "No" }];

  billStock: BillingDetailModel = new BillingDetailModel();

  formGroup = new FormGroup({
    description: new FormControl("", Validators.required),
    formula: new FormControl(""),
    currencyId: new FormControl(""),
    itemCategoryName: new FormControl(""),
    amount: new FormControl(""),
    exchangeRate: new FormControl(""),
    debitAmount: new FormControl(""),
    creditAmount: new FormControl(""),
    formRequired: new FormControl(""),
    formName: new FormControl(""),
    formReceived: new FormControl(""),
    isPring: new FormControl(""),
    isAddToStock: new FormControl(""),
  });

  constructor(public sharedservice: SharedService,
    private _decimalPipe: DecimalPipe,
    public common: CommonMethod,
    private purchaseOrderService: PurchaseOrderService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    if(this.billStock.purchaseOrderId) {
      ///this.itemStock.itemBatch = this.editItem.itemBatch;
      //this.batchShow = 1;
    } else {
      //this.billStock = new BillingDetailModel()
      this.setCurrency(this.itemcheck.facilityId)
    }
    console.log(this.itemcheck)
    this.BindMasterData();
  }

  ngOnChanges(changes: SimpleChanges) {
    console.log(changes.editItem)
    if(changes.editItem.currentValue) {
      this.billStock = changes.editItem.currentValue;
    }
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getBaseCurrencyList("", "")
      ]).then(function (response: any) {
        current.currencyData = response[0].value;
        resolve();
      });
    });
  }

  savenew(event) {
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      return;
    }

    this.purchaseOrderService.billingInfoDetail.next(this.billStock);
    this.billStock = new BillingDetailModel()
    this.closeModal.emit('refresh');
  }

  onGroupCheck(event) {
    if(event.checked == false) {
      this.billStock.isPrint = false;
    } else {
      this.billStock.isPrint = true;
    }
  }

  onStockCheck(event) {
    if(event.checked == false) {
      this.billStock.isAddToStock = false;
    } else {
      this.billStock.isAddToStock = true;
    }
  }

  onBackClick() {
    this.closeModal.emit('close');
  }

  onTextValueChange(field) {
    this.billStock[field.text] = field.value;
  }

  onFormSelection(event) {
    if(event == 'Yes') {
      this.frmreq = false;
      this.formGroup.controls["formName"].setErrors({ required: true });
      this.formGroup.controls["formReceived"].setErrors({ required: true });
    } else {
      this.frmreq = true;
      this.billStock.formName = '';
      this.billStock.formReceived = '';
      this.formGroup.controls['formName'].setErrors(null);
      this.formGroup.controls['formReceived'].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
    this.billStock.formRequired = event;
  }

  onTextAreaValueChange(field) {
    this.billStock[field.text] = field.value;
  }

  onadvcurr(event) {
    this.billStock.currencyId = event;
  }

  setCurrency(facilityid) {
    this.sharedservice.getFacilityInfo("id eq " + facilityid, "displayName, id, name, baseCurrencyid").then((response: any) => {
      if(response.value && response.value.length > 0) {
        this.billStock.currencyId = response.value[0].basecurrencyid
      }
    });
  }

}
