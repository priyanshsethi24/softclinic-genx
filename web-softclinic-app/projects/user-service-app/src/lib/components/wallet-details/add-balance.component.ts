import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { PaymentLogModel, WalletDetailsModel } from '../../model/wallet-details-model';
import { SharedService } from '../../service/shared.service';
import { ExternalLibraryService } from '../util';
declare let Razorpay: any;
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { RejectedResponse } from 'pck-api';
@Component({
  selector: 'user-add-balance',
  templateUrl: './add-balance.component.html',
  styleUrls: ['./add-balance.component.scss']
})
export class AddBalanceComponent implements OnInit {
  item: WalletDetailsModel = new WalletDetailsModel();
  paymentLog: PaymentLogModel = new PaymentLogModel();
  amount: string = '';
  otherAmount: string = '';
  isCoupon: boolean = false;
  isSaveBill: boolean = true;
  module: string = "ALLERGEN";
  userTenantId: string;
  submitted = false;
  price: number = 0;
  isFirstChecked: boolean = true;
  isSecondChecked: boolean = false;
  isThirdChecked: boolean = false;
  logamount: string = '';
  RAZORPAY_OPTIONS = {
    "key": "",
    "amount": 0,
    "name": "Softclinic GenX",
    "order_id": "",
    "description": "Load Wallet",
    "image": "https://app.softclinicgenx.com/assets/images/sc-ic-live.webp",
    "prefill": {
      "name": "",
      "email": "",
      "contact": "",
      "method": ""
    },
    "modal": {
      "escape": false
    },
    "theme": {
      "color": "#0096C5"
    }
  };

  name = 'Angular';
  showModal = false;
  paymentType: string = 'razorpay';
  razorpayKey: string = '';

  formGroup = new FormGroup({
    Code: new FormControl(""),
    ClientName: new FormControl(""),
    PhoneNumber: new FormControl(""),
    Email: new FormControl(""),
    Address: new FormControl(""),
    State: new FormControl(""),
    Country: new FormControl(""),
    Other: new FormControl(""),
    IsCoupon: new FormControl(null),
    IsSaveBill: new FormControl("", [Validators.required])
  });
  constructor(public common: CommonMethod,
    private sharedService: SharedService,
    private razorpayService: ExternalLibraryService,
    private cd: ChangeDetectorRef,
    private router: Router,
    private location: Location,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) {
    this.userTenantId = this.common.getTokenValue("TenantId");

  }

  ngOnInit(): void {
    this.getClientDetails();
    this.amount = '5000';
    this.onAmountSelection("5000");

    this.sharedService.getPaymentKey(this.paymentType).then((response: any) => {
      this.razorpayKey = response.clientId;
    });

    this.razorpayService
      .lazyLoadLibrary('https://checkout.razorpay.com/v1/checkout.js')
      .subscribe();
  }

  get f() {
    return this.formGroup.controls;
  }

  onAmountSelection(amt) {
    if(amt == "5000") {
      this.isFirstChecked = true;
      this.isSecondChecked = false;
      this.isThirdChecked = false;
      this.otherAmount = '';
      this.formGroup.controls["Other"].setValidators(null);
      this.formGroup.controls["Other"].updateValueAndValidity();
    } else if(amt == "10000") {
      this.isFirstChecked = false;
      this.isSecondChecked = true;
      this.isThirdChecked = false;
      this.otherAmount = '';
      this.formGroup.controls["Other"].setValidators(null);
      this.formGroup.controls["Other"].updateValueAndValidity();
    } else if(amt == '2000') {
      this.isFirstChecked = false;
      this.isSecondChecked = false;
      this.isThirdChecked = true;
      //this.formGroup.controls["Other"].enable();
      this.formGroup.controls["Other"].setValidators([Validators.required, Validators.pattern("^[0-9]+$")]);
      this.formGroup.controls["Other"].updateValueAndValidity();
    } else {

    }
    this.amount = amt;
  }

  onTextValueChange(field) {
    //this.item[field.text] = field.value;
    this.otherAmount = field.value
    this.item.other = field.value;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onCouponChnage() {
    this.isCoupon = !this.isCoupon;
  }

  onSaveBillChnage() {
    //this.IsSaveBill = !this.isSaveBill;
  }
  getClientDetails() {
    this.sharedService.getBussinessAcctountDetailsByTenantId(this.userTenantId).then((res: any) => {
      if(res) {
        var contectData = JSON.parse(res.contactDetails);
        this.item = contectData;
        this.item.email = res.email;
        this.item.name = res.displayName;
        this.item.code = res.code;
        this.formGroup.disable();
        this.formGroup.controls["Other"].enable();
        this.formGroup.updateValueAndValidity();
      }
    })
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  goBack() {
    this.location.back();
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.controls["Code"].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if (!this.razorpayKey) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("WalletDetails.PaymentKeyMissing")
        );
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }
      this.RAZORPAY_OPTIONS.key = this.razorpayKey;

      if(this.otherAmount != '') {
        this.RAZORPAY_OPTIONS.amount = Number(this.otherAmount) * 100;
        this.logamount = this.otherAmount;
      } else {
        this.RAZORPAY_OPTIONS.amount = Number(this.amount) * 100;
        this.logamount = this.amount;
      }

      this.paymentLog.price = this.logamount;
      this.paymentLog.startDate = new Date();
      this.paymentLog.transactionId = '';
      this.paymentLog.userId = this.common.getTokenValue("UserId");
      this.paymentLog.transactionStatus = 'PENDING';

      /*if (Number.isInteger(this.amount / 100)) {
      } else {
        //this.formValidationService.showFailerToast(
        // this.translationService.translate("WalletDetails.AmountError"));
        //(button as HTMLElement).removeAttribute('disabled');
        //this.amount = 0;
        //this.onAmountSelection(0);
        //(button as HTMLElement).removeAttribute('disabled');
      return;
      }*/
      if (Number(this.logamount) < 5000) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("WalletDetails.MinimumAmount")
        );
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if (Number(this.logamount) % 100 == 0) { } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("WalletDetails.Multiple100")
        );
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      this.RAZORPAY_OPTIONS.prefill.name = this.item.name;
      this.RAZORPAY_OPTIONS.prefill.email = this.item.email;
      this.RAZORPAY_OPTIONS.prefill.contact = this.item.phone;
      this.RAZORPAY_OPTIONS['modal.ondismiss'] = this.popupClosed.bind(this); //this.popupClosed(event);
      this.RAZORPAY_OPTIONS['handler'] = this.razorPaySuccessHandler.bind(this);
      let razorpay = new Razorpay(this.RAZORPAY_OPTIONS);
      this.sharedService.addPaymentLog(this.paymentLog).then((response) => {
        this.paymentLog.id = response.id;
        razorpay.open();
        document.getElementById("recharge-button").removeAttribute("disabled");
      });

    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  public isFloat(value) {
    if (
      typeof value === 'number' &&
      !Number.isNaN(value) &&
      !Number.isInteger(value)
    ) {
      return true;
    }

    return false;
  }

  public popupClosed(res) {
    document.getElementById("recharge-button").removeAttribute("disabled");
    this.paymentLog.endDate = new Date();
    this.paymentLog.transactionStatus = 'CANCELLED';
    this.sharedService.updatePaymentLog(this.paymentLog);
    this.paymentLog = new PaymentLogModel();
  }

  public razorPaySuccessHandler(response) {
    this.paymentLog.endDate = new Date();
    this.paymentLog.transactionId = response.razorpay_payment_id;
    this.paymentLog.transactionStatus = 'COMPLETE';


    this.sharedService.updatePaymentLog(this.paymentLog).then((response) => {
      Swal.fire({
        title: '<span style="font-size:15px;">Your SoftClinic GenX wallet recharge for <span style="color:#00a9de;">&#8377;' + this.logamount + '</span> is successfully completed. </span><br /><span style="font-size:15px;">The recharge amount is created to your wallet.</span><br /><span style="font-size:15px;">Thank you</span>',
        icon: 'success',
        cancelButtonText: "<label>Thanks</label>",
        showCancelButton: false,
        confirmButtonColor: '#00a9de',
        cancelButtonColor: '#00a9de',
        confirmButtonText: "Close",
        customClass: {
          container: "swal-blur",
          popup: "swal-popup-pay"
        },
      }).then((result) => {
        if(result.value) {
          this.router.navigate(["user/wallet"]);
        }
      });
    }, (rejected: RejectedResponse) => {
      document.getElementById("recharge-button").removeAttribute("disabled");
      this.formValidationService.BindServerErrors(this.formGroup, rejected);
    });


    //this.razorpayResponse = `Razorpay Response`;
    //this.showModal = true;
    this.cd.detectChanges()
    //document.getElementById('razorpay-response').style.display = 'block';
  }
}

