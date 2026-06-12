import { DatePipe } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { MISReportModel } from '../../models/report-model';
import { MISReportService } from '../../services/misreport.service';
import { MisResultsComponent } from './mis-results/mis-results.component';

@Component({
  selector: 'rpv-summary-reports',
  templateUrl: './summary-reports.component.html',
  styleUrls: ['./summary-reports.component.css']
})
export class SummaryReportsComponent implements OnInit {

  @ViewChild("resultComponent", { static: true }) resultComponent: MisResultsComponent;
  formGroup: FormGroup;
  item: MISReportModel = new MISReportModel();
  reportTab: string = '';
  searchTab: string = '';
  resultTab: string = '';
  selectedIndex: number = 0;
  tabDisabled: boolean = false;


  constructor(public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public commonmethod: CommonMethod,
    public mISReportService: MISReportService,
    private datePipe: DatePipe) {
    this.mISReportService.allItem.subscribe((value) => {
      this.finalResult(value);
    })
  }

  ngOnInit(): void {

    this.reportTab = this.translationService.translate("MISReports.ReportTab");
    this.searchTab = this.translationService.translate("MISReports.NewSearch");
    this.resultTab = this.translationService.translate("MISReports.ResultTab");


  }

  onTabClick(event) {
  }

  finalResult(data) {
    this.resultComponent.getResults(data);
    this.selectedIndex = 2;
    this.tabDisabled = true;
  }

}
