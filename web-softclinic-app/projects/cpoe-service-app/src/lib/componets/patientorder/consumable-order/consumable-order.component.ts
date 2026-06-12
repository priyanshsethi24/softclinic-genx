import { Component, Input, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, OrderdetailModel, OrdermasterModel, ResourceTranslationService } from 'pck-general-components';
import { ConsumableOrderModel } from '../../../models/consumable-order-model';
import { PatientorderService } from '../../../services/patientorder-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cpoe-consumable-order',
  templateUrl: './consumable-order.component.html',
  styleUrls: ['./consumable-order.component.scss']
})
export class ConsumableOrderComponent implements OnInit {
  @ViewChild('storelist', { static: true })
  public storelistComponent: MatSelectComponent;
  @Input()
  data: OrdermasterModel = new OrdermasterModel();
  @Input()
  item: ConsumableOrderModel = new ConsumableOrderModel();
  @Output() onSaveRecord = new EventEmitter<any>();

  @Input() mainFG: FormGroup;
  @Input() mainsubmitted: boolean;
  @Output() mainFGValidate = new EventEmitter<any>();
  @Input() OrderModuleId: string;
  @Input() OrdermoduleName: string;
  @Input() IsEditRecord: boolean = false;
  @Input() inputModuleName: string = "";
  @Output() onCancelRecord = new EventEmitter<any>();

  // storeData: CommonDropdownModel[] = [];

  formGroup = new FormGroup({
    RequiredQuantity: new FormControl("", Validators.required),
    UnitPrice: new FormControl(null),
    AmountPrice: new FormControl(null),
    Store: new FormControl("", Validators.required),
    AvailableStockQuantity: new FormControl(null),
    InsuranceCoverage: new FormControl(null),
    PreAuthorization: new FormControl(null)
  });
  submitted = false;

  constructor(public translationService: ResourceTranslationService,
    private patientorderService: PatientorderService,
    private formValidationService: FormValidationService,
    private sharedservice: SharedService) { }

  ngOnInit() {
    this.sharedservice.getStoreList("locationtypeId  eq 'STORE'", "")
      .then((response: any) => {
        // this.storeData = response.value;
        this.storelistComponent.setDataSource(response.value);
      });
    this.item.requiredQuantity = 1;
  }

  get f() {
    return this.formGroup.controls;
  }

  oninsuranceCoverageChange(item) {
    this.item.insuranceCoverage = !item.insuranceCoverage;
  }

  onpreAuthorizationRequiredChange(item) {
    this.item.preAuthorizationRequired = !item.preAuthorizationRequired;
  }

  calcamt() {
    this.item.amountPrice = this.item.requiredQuantity * this.item.unitPrice;
    // this.data.orderAmount = this.data.orderAmount > 0 ? this.data.orderAmount + this.item.amountPrice : this.item.amountPrice;
  }

  onTotalPriceChange(item) {
    this.data.orderAmount = this.data.orderAmount > 0 ? this.data.orderAmount + item.amountPrice : item.amountPrice;
  }

  selectstore(event) {
    this.item.store = event;
  }

  save(isSignAndClose: boolean = false) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.mainsubmitted = true;
    if(this.mainFG.invalid) {
      this.mainFGValidate.emit(true);
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.formGroup.markAsUntouched();

    var orderdetail = new OrderdetailModel();
    orderdetail.otherDetail = JSON.stringify(this.item);
    orderdetail.moduleId = this.OrderModuleId;
    orderdetail.moduleName = this.OrdermoduleName;
    orderdetail.iseditmode = this.IsEditRecord;
    this.onSaveRecord.emit(orderdetail);
    if (isSignAndClose)
      this.onCancelRecord.emit(true);
  }

  onCancel() {
    this.onCancelRecord.emit(false);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;

    if(field.text === "requiredQuantity" || field.text === "unitPrice") {
      this.calcamt();
    }
    if(field.text === "amountPrice") {
      this.onTotalPriceChange(this.item);
    }

  }
}
