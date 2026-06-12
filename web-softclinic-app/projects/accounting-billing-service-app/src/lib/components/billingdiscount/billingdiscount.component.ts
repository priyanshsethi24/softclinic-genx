import { DecimalPipe } from '@angular/common';
import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonDropdownModel, InvoicePayment, MatSelectComponent, ModeOfPayment, PaymentModeComponent, ResourceTranslationService } from 'pck-general-components';
import { InvoicediscountModel } from '../../models/invoicediscount-model';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'acc-billingdiscount',
  templateUrl: './billingdiscount.component.html',
  styleUrls: ['./billingdiscount.component.scss']
})

export class BillingdiscountComponent implements OnInit {
  Discount: string;
  Settlement: string;
  Payment: string;
  submitted = false;
  @ViewChild('bankcontent', { static: true }) bankcontent: TemplateRef<any>;
  @ViewChild('paymentModeComponent', { static: false }) paymentmodeComponent: PaymentModeComponent;
  @ViewChild('DiscounttypeDDL', { static: true })
  private DiscounttypeComponent: MatSelectComponent;
  @Input() item: ModeOfPayment[];
  @Input() invoicePayment: InvoicePayment = new InvoicePayment();
  @Input() itemPayment: ModeOfPayment = new ModeOfPayment();
  // @Input() itemDiscout: AllpaymentModel = new AllpaymentModel();
  @Input() itemDiscout: InvoicediscountModel = new InvoicediscountModel();
//setDefault
  Discountmethod: CommonDropdownModel[] = [];
  Discounttype: CommonDropdownModel[] = [];
  RecommendedByData: CommonDropdownModel[] = [];
  AuthorizedByData: CommonDropdownModel[] = [];
  bankName: any;
  modalReference: NgbModalRef;
  mainBillAmount: number;
  tabindex: number=0;
  showpercentage: boolean=true;
  showperAmount: boolean=false;
 
  constructor(public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    private _decimalPipe: DecimalPipe,
  public sharedService: SharedService) { }

  formGroup = new FormGroup({
    DiscountMethodId: new FormControl(""),
    DiscountTypeId: new FormControl(""),
    DiscountValue: new FormControl(""),
    DiscountAmount :new FormControl(""),
    RecommendedBy: new FormControl(""),
    EmpNumber: new FormControl(""),
    DiscountReason: new FormControl(""),
    AuthorizedBy: new FormControl(""),
    TotalBillAmount: new FormControl(""),
    Status: new FormControl(null),
      employeeDependentDetail: new FormGroup({
      crnumber: new FormControl()
    })
  });

  ngOnInit(): void {
    this.mainBillAmount = this.invoicePayment.totalBillAmount;
    this.sharedService.getReferredByList("","").then((response) => {
      this.RecommendedByData = response.value;
    })

    this.sharedService.geaccoutingList("DOCTOR").then((response: any) => {
      this.AuthorizedByData = response.value;
    });

    this.sharedService.getdiscountmethodlist().then((response) => {
      this.Discountmethod = response;
      this.itemDiscout.discountMethod = this.Discountmethod[1].id;
      this.formGroup.patchValue({ DiscountMethodId: this.Discountmethod[1].id });
    })
    this.sharedService.getdiscounttypelist().then((response) => {
      this.Discounttype = response;
      this.itemDiscout.discountType = this.Discounttype[0].id;
      this.formGroup.patchValue({ DiscountTypeId: this.Discounttype[0].id });
    })
   
    this.Discount = this.translationService.translate("mainBilling.Discount");
    this.Settlement = this.translationService.translate("Settlement.Title");
    this.Payment = this.translationService.translate("Payment.Title");

  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    
  }
  OnAddBankfun(event) {
    this.bankName = event;
    this.modalReference = this.modalService.open(this.bankcontent, {
      size: "lg",
    });
  }
  onTextValueChange(field) {
    if(field.text == "discountValue") {
      field.value = Number(field.value);
      if(field.value > 100 || field.value < 0) {
        this.formGroup.controls["DiscountValue"].setErrors({ CustomError: true });
      } else {
        this.formGroup.controls["DiscountValue"].setErrors(null);
        this.onBlurEvent(field.value);
      }
      this.formGroup.updateValueAndValidity();
 

      // this.itemDiscout[field.text] = field.value;
    }
    else if(field.text == "discountAmount") {
      field.value = Number(field.value);
      if(field.value > this.invoicePayment.totalBillAmount  || field.value<0 ) {
        this.formGroup.controls["DiscountAmount"].setErrors({ CustomError: true });
      } else {
        this.formGroup.controls["DiscountAmount"].setErrors(null);
        this.calculatePercentage(field.value);
      }
      this.formGroup.updateValueAndValidity();
 
      }
    else {
      this.item[field.text] = field.value;
    }
    
  }
  onBlurEvent(field: any) {
    this.itemDiscout.discountAmount = Math.round((this.mainBillAmount * field) / 100);
    this.itemDiscout.totalBillAmount = this.mainBillAmount - this.itemDiscout.discountAmount;
    this.invoicePayment.totalBillAmount = this.itemDiscout.totalBillAmount;
    this.invoicePayment.toBeCollected = this.itemDiscout.totalBillAmount;
    
    // Trigger change detection for payment component
    setTimeout(() => {
      this.invoicePayment = { ...this.invoicePayment };
    }, 0);
  }
  // onTabClick(event) {
  //   this.tabindex = Number(event.index);
  //   if(this.itemDiscout.discountAmount && event.index == 0) {
  //     this.invoicePayment.totalBillAmount = this.invoicePayment.totalBillAmount + Number(this.itemDiscout.discountAmount);
  //     this.invoicePayment.toBeCollected = this.invoicePayment.totalBillAmount;
  //   } else {
  //     if(this.itemDiscout.discountAmount)
  //     this.invoicePayment.totalBillAmount = this.invoicePayment.totalBillAmount - Number(this.itemDiscout.discountAmount);
  //     this.invoicePayment.toBeCollected = this.invoicePayment.totalBillAmount;
  //   }
  // }


  calculatePercentage(field: any) {
    if(this.mainBillAmount > 0) {
      this.itemDiscout.discountAmount = field;
      this.itemDiscout.discountValue = Math.round((this.itemDiscout.discountAmount * 100 / this.mainBillAmount) * 100) / 100;
    }
    else {
      this.itemDiscout.discountValue = 0;
    }
    this.itemDiscout.totalBillAmount = this.mainBillAmount - this.itemDiscout.discountAmount;
    this.invoicePayment.totalBillAmount = this.itemDiscout.totalBillAmount;
    this.invoicePayment.toBeCollected = this.itemDiscout.totalBillAmount;
    
    // Trigger change detection for payment component
    setTimeout(() => {
      this.invoicePayment = { ...this.invoicePayment };
    }, 0);
  }
  ondiscountmethodidSelectedChange(event) {
    const currentDiscountAmount = this.itemDiscout.discountAmount || 0;
    this.itemDiscout.discountMethod = event;
    
    if(event == 'Percentage') {
      this.showpercentage = true;
      this.showperAmount = false;
      if(currentDiscountAmount > 0 && this.mainBillAmount > 0) {
        this.itemDiscout.discountValue = Math.round((currentDiscountAmount * 100 / this.mainBillAmount) * 100) / 100;
      }
    } else {
      this.showpercentage = false;
      this.showperAmount = true;
    }
  }

  ondiscounttypeidSelectedChange(event) {
    this.itemDiscout.discountType = event;
  }

  ondrecommendedbySelectedChange(event) {
    this.itemDiscout.recommendedBy = event;
  }

  ondauthorizedbySelectedChange(event) {
    this.itemDiscout.authorizedBy = event;
  }

  onBackClick(){}

 
  onStatusChange(status) {
    //this.item.status = status;
  }

  
}
