import { Component, EventEmitter, Output, OnInit, Input } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonDropdownModel, ResourceTranslationService } from 'pck-general-components';
import { billAdjustmentDiscountModel } from '../../../models/bill-adjustment-model';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'acc-bill-adjustment-discount',
  templateUrl: './bill-adjustment-discount.component.html',
  styleUrls: ['./bill-adjustment-discount.component.css']
})
export class BillAdjustmentDiscountComponent implements OnInit {
  @Input() patientDiscountItem: billAdjustmentDiscountModel;
  @Output() closeModal = new EventEmitter<any>();

  item: billAdjustmentDiscountModel = new billAdjustmentDiscountModel();
  submitted: boolean = false;
  DiscounttypeData: CommonDropdownModel[] = [];
  discountMethodData: CommonDropdownModel[] = [];
  RecommendedByData: CommonDropdownModel[] = [];

  formGroup = new FormGroup({
    DiscountType: new FormControl("", null),
    DiscountMethod: new FormControl("", null),
    DiscountValue: new FormControl("", null),
    DiscountAmount: new FormControl("", null),
    RecommendedBy: new FormControl("", null),
    AuthorizedBy: new FormControl("", null),
    DiscountReason: new FormControl("", null)
  });
  disableDiscountField: boolean = false;
  disableAmountField: boolean = true;

  constructor(public translationService: ResourceTranslationService,
    public sharedService: SharedService) { }

  ngOnInit(): void {
    if (this.patientDiscountItem)
      this.item = this.patientDiscountItem;

    this.sharedService.getdiscounttypelist().then((response) => {
      this.DiscounttypeData = response;
      if (!this.patientDiscountItem)
        this.item.discountType = this.DiscounttypeData[0].id;
    });

    this.sharedService.getdiscountmethodlist().then((response) => {
      this.discountMethodData = response;
      if (!this.patientDiscountItem)
        this.item.discountMethod = this.discountMethodData[1].id;
    });

    this.sharedService.getReferredByList("", "").then((response) => {
      this.RecommendedByData = response.value;
    })
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onBackClick() {
    this.item = new billAdjustmentDiscountModel();
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.patientDiscountItem = this.item;
    this.closeModal.emit();
  }

  ondiscounttypeidSelectedChange(event) {
    this.item.discountType = event;
  }
  ondiscountMethodSelectedChange(event) {
    this.item.discountMethod = event;

    if(this.item.discountMethod == "Percentage") {
      this.disableDiscountField = false

    } else {
      this.disableDiscountField = true
    }


    if(this.item.discountMethod == "Amount") {
      this.disableAmountField = false

    } else {
      this.disableAmountField = true
    }
  }

  ondRecommendedBySelectedChange(event) {
    this.item.recommendedBy = event;
  }

  ondAuthorizedBySelectedChange(event) {
    this.item.authorizedBy = event;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
}
