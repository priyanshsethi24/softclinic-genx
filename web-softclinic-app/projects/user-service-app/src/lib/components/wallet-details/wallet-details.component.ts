import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonMethod } from 'pck-general-components';
import { WalletDetailsCountModel, WalletDetailsModel } from '../../model/wallet-details-model';
import { SharedService } from '../../service/shared.service';
import { WalletDetailsService } from '../../service/wallet-details.service';

@Component({
  selector: 'user-wallet-details',
  templateUrl: './wallet-details.component.html',
  styleUrls: ['./wallet-details.component.scss']
})
export class WalletDetailsComponent implements OnInit {
  item: WalletDetailsModel = new WalletDetailsModel();
  countItem: WalletDetailsCountModel = new WalletDetailsCountModel();
  formGroup = new FormGroup({
    Code: new FormControl(""),
    ClientName: new FormControl(""),
    PhoneNumber: new FormControl(""),
    Email: new FormControl(""),
    Address: new FormControl(""),
    State: new FormControl(""),
    Country: new FormControl("")
  });

  submitted = false;
  module: string = "ALLERGEN";
  userTenantId: string;
  totalPrescriptionsCount: any = 0;
  fromDate: any;
  toDate: any;
  currentAvibaleBalance: any = "0.00";

  constructor(private sharedService: SharedService, public commonmethod: CommonMethod,
    private decimalPipe: DecimalPipe,
    public datepipe: DatePipe,
    public common: CommonMethod,
    private router: Router,
    public walletDetailsService: WalletDetailsService
  ) {
    this.userTenantId = this.commonmethod.getTokenValue("TenantId");

  }

  ngOnInit() {
    var date = new Date();
    this.fromDate = new Date(date.getFullYear(), date.getMonth(), 1);
    this.toDate = new Date();
    this.item = new WalletDetailsModel();
    this.getClientDetails();
    //this.bindCountAll(this.fromDate, this.toDate);
    this.walletDetailsService.getInternalTokenCloud().subscribe((res: any) => {
      if (res.status.toLowerCase() === 'success'.toLowerCase()) {
        this.walletDetailsService.setCloudToken(res.Accesstoken);
        this.bindCount();
        this.walletDetailsService.getCredit().then((res: any) => {
          console.log("hii clode credit " + res)
        })
      }
    })

  }

  bindCount() {
    this.bindCounsultationCount(this.fromDate, this.toDate, this.userTenantId);
    this.bindSmsOrWatsappCount(this.fromDate, this.toDate, "SMS", this.userTenantId);
    this.bindSmsOrWatsappCount(this.fromDate, this.toDate, "Whatsapp", this.userTenantId);
    this.bindSmsOrWatsappCount(this.fromDate, this.toDate, "Mail", this.userTenantId);
    this.bindBillCount(this.fromDate, this.toDate, "LABORATORY", this.userTenantId);
    this.getAvilableBalance();
    this.getLastRechargeBalance();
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
        this.formGroup.updateValueAndValidity();
      }
    })
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
  onCodeChange(code) {
    this.item.code = code;
  }

  mapObject(data) {
    for(const key in this.item) {
      if (key in data)
        this.item[key] = data[key];
    }
  }

  bindCounsultationCount(formDate, toDate, tenantId) {
    this.walletDetailsService.getDailyPrescptionAsVisitEntryCountLicenseService(formDate, toDate, tenantId).then((respones: any) => {
      if(respones) {
        this.countItem.totalPrescriptionsCount = respones.todayCount;
      }
    })
  }

  bindSmsOrWatsappCount(formDate, toDate, type, tenantId) {
    this.walletDetailsService.getSmsOrEmailOrWhatsappByTenantIdLicenseService(formDate, toDate, type, tenantId).then((respones: any) => {
      if(respones) {
        if (type == "SMS")
          this.countItem.totalSMSCount = respones.todayCount;
        if (type == "Whatsapp")
          this.countItem.totalWhatsAppMsgCount = respones.todayCount;
        if (type == "Mail")
          this.countItem.totalEmailCount = respones.todayCount;

      }
    })
  }

  bindBillCount(formDate, toDate, type, tenantId) {
    this.walletDetailsService.getDailyBillCountLicenseService(formDate, toDate, type, tenantId).then((respones: any) => {
      if(respones) {
        if (type == "LABORATORY")
          this.countItem.totaLabBillCount = respones.todayCount;
        if (type == "OUTPATIENT")
          this.countItem.totalWhatsAppMsgCount = respones.todayCount;
      }
    })
  }

  getAvilableBalance() {
    this.walletDetailsService.getDailyAvilableBalanceOrLastRechargeLicenseService(this.userTenantId).then((respones: any) => {
      if(respones) {
        this.currentAvibaleBalance = this.decimalPipe.transform(Number(respones.balance), "1.2-2");
      }
    });
  }

  getLastRechargeBalance() {
    this.walletDetailsService.getDailyAvilableBalanceOrLastRechargeLicenseService(this.userTenantId, true).then((respones: any) => {
      if(respones) {
        this.countItem.lastrechargeAmount = this.decimalPipe.transform(Number(respones.creditAmount), "1.2-2");
        this.countItem.lastRechargeDate = this.datepipe.transform(new Date(respones.createdAt), this.common.datepipeFormat);

      }
    });
  }

  bindCountAll(formDate, toDate) {
    // this.sharedService.getDailyLicenceSyncCount(formDate, toDate, this.userTenantId).then((res: any) => {
    //   var countSms = res.find(x => x.type.toLowerCase() == "sms");
    //   var countWhatsapp = res.find(x => x.type.toLowerCase() == "whatsapp");
    //   var countMail = res.find(x => x.type.toLowerCase() == "mail");
    //   var countPrescription = res.find(x => x.type.toLowerCase() == "prescription");
    //   var countLaboratory = res.find(x => x.type.toLowerCase() == "laboratory");
    //   if(countSms) {
    //     this.countItem.totalSMSCount = countSms.todayCount;
    //   }
    //   if(countWhatsapp) {
    //     this.countItem.totalWhatsAppMsgCount = countWhatsapp.todayCount;
    //   }
    //   if(countMail) {
    //     this.countItem.totalEmailCount = countMail.todayCount;
    //   }
    //   if(countPrescription) {
    //     this.countItem.totalPrescriptionsCount = countPrescription.todayCount;
    //   }
    //   if(countLaboratory) {
    //     this.countItem.totaLabBillCount = countLaboratory.todayCount;
    //   }
    // })
  }

  onAddBalance() {
    this.router.navigate(["user/addbalance"]);
  }
}
