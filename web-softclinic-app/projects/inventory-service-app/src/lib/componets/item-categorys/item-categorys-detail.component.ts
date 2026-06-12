import { Component, OnInit, Input, HostListener } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
  selector: 'invt-item-categorys-detail',
  templateUrl: './item-categorys-detail.component.html',
  styleUrls: ['./item-categorys-detail.component.scss']
})
export class ItemCategorysDetailComponent implements OnInit {
  @Input() item: any = {};
  @Input() formGroup: FormGroup = new FormGroup({});
  @Input() itemCategoryUOMAccountformGroup: FormGroup = new FormGroup({});
  @Input() submitted: boolean = false;

  // Data sources
  itemTypeData: any[] = [];
  SaleAccountMData: any[] = [];
  PurchaseAccountData: any[] = [];
  StockControlMData: any[] = [];
  costSalesData: any[] = [];

  // Disabled states
  invenotryBasedDisabled: boolean = false;
  groupBasedDisabled: boolean = false;
  markUpPercentageDisable: boolean = false;
  serializeDisable: boolean = false;
  batchTrackedDisable: boolean = false;
  SerialNumberDisable: boolean = false;
  module: any;

  button: any;

  constructor() {}

  ngOnInit() {
    if(!this.item.itemcategoryuomaccount) {
      this.item.itemcategoryuomaccount = {};
    }
  }

  onparentIdSelection(id: any) {
    this.item.parentId = id;
  }

  onitemTypeSelection(id: any) {
    this.item.itemType = id;
  }

  onStatusChange(status: any) {
    this.item.status = status;
  }

  onCodeChange(code: any) {
    this.item.code = code;
  }

  onGroupChange(item: any) {
    this.item.groups = !item.groups;
  }

  onInventoryMaintainedChange(item: any) {
    // Implementation for inventory maintained change
  }

  onSerialNumberAutoGenerationChange(item: any) {
    // Implementation for serial number auto generation change
  }

  onKitChange(item: any) {
    // Implementation for kit change
  }

  onbaseUomCodeSelection(id: any) {
    this.item.itemcategoryuomaccount.baseUomCode = id;
  }

  onTrackUomCodeSelection(id: any) {
    this.item.itemcategoryuomaccount.trackUomCode = id;
  }

  onsalesUomCodeSelection(id: any) {
    this.item.itemcategoryuomaccount.salesUomCode = id;
  }

  onpurchaseUomCodeSelection(id: any) {
    this.item.itemcategoryuomaccount.purchaseUomCode = id;
  }

  onsalesAccountCodeSelection(id: any) {
    this.item.itemcategoryuomaccount.salesAccountCode = id;
  }

  onpurchaseAccountCodeSelection(id: any) {
    this.item.itemcategoryuomaccount.purchaseAccountCode = id;
  }

  onstockAccountCodeSelection(id: any) {
    this.item.itemcategoryuomaccount.stockAccountCode = id;
  }

  oncostSalesAccountCodeSelection(id: any) {
    this.item.itemcategoryuomaccount.costSalesAccountCode = id;
  }

  ondefaultPricingMethodSelection(id: any) {
    if(id) {
      this.item.itemcategoryuomaccount.defaultPricingMethod = id;
    }
  }

  isbatchChanged(item: any, field: any) {
    if(field == "batchTracked") {
      // Implementation for batch tracking
    }
  }

  isserializeChanged(item: any, field: any) {
    if(field == "serialized") {
      // Implementation for serialization
    }
  }

  onTextValueChange(field: any) {
    this.item[field.text] = field.value;
  }

  onCategoryTextValueChange(field: any) {
    this.item.itemcategoryuomaccount[field.text] = field.value;
  }

  save(event: any) {
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    try {
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }

      // Simulate save operation
      setTimeout(() => {
        (button as HTMLElement).removeAttribute('disabled');
      }, 1000);
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  onBackClick() {
    // Navigate back
  }

  clearFormGroup() {
    this.formGroup.reset();
    this.itemCategoryUOMAccountformGroup.reset();
  }

  RefreshUomAccountCheckbox(itemcategoryuomaccount: any) {
    if(itemcategoryuomaccount) {
      // Update form with UOM account data
      this.itemCategoryUOMAccountformGroup.patchValue(itemcategoryuomaccount);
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