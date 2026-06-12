import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { isThisSecond } from 'date-fns';
import { CommonMethod, ResourceTranslationService } from 'pck-general-components';
import { DailySummaryModel } from '../../model/daily-summary-model';
import { SharedService } from '../../service/shared.service';

@Component({
  selector: 'user-daily-summary-report',
  templateUrl: './daily-summary-report.component.html',
  styleUrls: ['./daily-summary-report.component.scss']
})
export class DailySummaryReportComponent implements OnInit {

  itemTotalTenant: DailySummaryModel = new DailySummaryModel();
  itemPateint: DailySummaryModel = new DailySummaryModel();
  itemAppoinment: DailySummaryModel = new DailySummaryModel();
  itemCounsultation: DailySummaryModel = new DailySummaryModel();
  itemUser: DailySummaryModel = new DailySummaryModel();
  itemBilling: DailySummaryModel = new DailySummaryModel();
  itemTotalInActiveTenant: DailySummaryModel = new DailySummaryModel();
  itemActiveTenants: DailySummaryModel = new DailySummaryModel();
  itemLoginUsers: DailySummaryModel = new DailySummaryModel();

  currentDate: string;

  formGroup = new FormGroup({
    FromDate: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required)
  })
  fromDate: any;
  toDate: any;
  submitted: boolean = false;
  endDate: string;
  constructor(private datepipe: DatePipe, private commonmethod: CommonMethod, public translationService: ResourceTranslationService, private sharedService: SharedService
  ) { }

  ngOnInit() {
    this.fromDate = new Date();
    this.toDate = new Date();
    this.bindlebal();
    this.getCount();
  }

  getCount() {
    this.bindPatientCount(this.fromDate, this.toDate);
    this.bindAppoinmentCount(this.fromDate, this.toDate);
    this.bindCounsultationCount(this.fromDate, this.toDate);
    this.bindUserCount(this.fromDate, this.toDate);
    this.bindBillCount(this.fromDate, this.toDate);
    this.bindTanenantCout(this.fromDate, this.toDate);
    this.bindInAvtiveTanenantCout(this.fromDate, this.toDate);
    this.bindActiveTenantsCout(this.fromDate, this.toDate);
    this.bindLoginUsersCout(this.fromDate, this.toDate);

    this.currentDate = this.datepipe.transform(new Date(this.fromDate), this.commonmethod.datepipeFormat);
    this.endDate = this.datepipe.transform(new Date(this.toDate), this.commonmethod.datepipeFormat);

  }

  bindlebal() {
    this.itemTotalTenant.labelTotal = "DailySummary.TotalTenant";
    this.itemTotalTenant.labelToday = "DailySummary.NewTenant";

    this.itemPateint.labelTotal = "DailySummary.TotalPatients";
    this.itemPateint.labelToday = "DailySummary.NewPatients";

    this.itemAppoinment.labelTotal = "DailySummary.TotalAppoinments";
    this.itemAppoinment.labelToday = "DailySummary.NewAppoinments";

    this.itemCounsultation.labelTotal = "DailySummary.TotalPrescriptions";
    this.itemCounsultation.labelToday = "DailySummary.NewPrescriptions";

    this.itemUser.labelTotal = "DailySummary.TotalUser";
    this.itemUser.labelToday = "DailySummary.NewUser";

    this.itemBilling.labelTotal = "DailySummary.TotalBilling";
    this.itemBilling.labelToday = "DailySummary.NewBilling";

    this.itemTotalInActiveTenant.labelTotal = "DailySummary.TotalInActiveTenant";
    this.itemTotalInActiveTenant.labelToday = "DailySummary.InActiveTenant";

    this.itemActiveTenants.labelTotal = "DailySummary.TotalActiveTenant";
    this.itemActiveTenants.labelToday = "DailySummary.ActiveTenant";

    this.itemLoginUsers.labelTotal = "DailySummary.TotalLoginUsers";
    this.itemLoginUsers.labelToday = "DailySummary.LoginUsers";
  }

  bindPatientCount(formDate, toDate) {
    this.sharedService.getDailyPatientCount(formDate, toDate).then((respones: any) => {
      if(respones) {
        this.itemPateint.totalCount = respones.totalCount;
        this.itemPateint.totalTodayCount = respones.todayCount;
      }
    })
  }

  bindAppoinmentCount(formDate, toDate) {
    this.sharedService.getDailyAppoinmentCount(formDate, toDate).then((respones: any) => {
      if(respones) {
        this.itemAppoinment.totalCount = respones.totalCount;
        this.itemAppoinment.totalTodayCount = respones.todayCount;
      }
    })
  }

  bindCounsultationCount(formDate, toDate) {
    this.sharedService.getDailyPatientConsultationCount(formDate, toDate).then((respones: any) => {
      if(respones) {
        this.itemCounsultation.totalCount = respones.totalCount;
        this.itemCounsultation.totalTodayCount = respones.todayCount;
      }
    })
  }

  bindUserCount(formDate, toDate) {
    this.sharedService.getDailyUserCount(formDate, toDate).then((respones: any) => {
      if(respones) {
        this.itemUser.totalCount = respones.totalCount;
        this.itemUser.totalTodayCount = respones.todayCount;
      }
    })
  }

  bindBillCount(formDate, toDate) {
    this.sharedService.getDailyBillingCount(formDate, toDate).then((respones: any) => {
      if(respones) {
        this.itemBilling.totalCount = respones.totalCount;
        this.itemBilling.totalTodayCount = respones.todayCount;
      }
    })
  }

  bindTanenantCout(formDate, toDate) {
    this.sharedService.getDailyBusinessAccountCount("ACTIVE", formDate, toDate).then((respones: any) => {
      if(respones) {
        this.itemTotalTenant.totalCount = respones.totalCount;
        this.itemTotalTenant.totalTodayCount = respones.todayCount;
      }
    })
  }

  bindInAvtiveTanenantCout(formDate, toDate) {
    this.sharedService.getDailyBusinessAccountCount("INACTIVE", formDate, toDate).then((respones: any) => {
      if(respones) {
        this.itemTotalInActiveTenant.totalCount = respones.totalCount;
        this.itemTotalInActiveTenant.totalTodayCount = respones.todayCount;
      }
    })
  }

  bindActiveTenantsCout(formDate, toDate) {
    this.sharedService.getActiveTenantsCount(formDate, toDate).then((respones: any) => {
      if(respones) {
        this.itemActiveTenants.totalCount = respones.totalCount;
        this.itemActiveTenants.totalTodayCount = respones.todayCount;
      }
    })
  }

  bindLoginUsersCout(formDate, toDate) {
    this.sharedService.getLoginUsersCount(formDate, toDate).then((respones: any) => {
      if(respones) {
        this.itemLoginUsers.totalCount = respones.totalCount;
        this.itemLoginUsers.totalTodayCount = respones.todayCount;
      }
    })
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'FromDate') {
      this.fromDate = datevalue;
    }
    if(fieldName === 'ToDate') {
      this.toDate = datevalue;
    }
  }
  search() {
    this.getCount();
  }
}
