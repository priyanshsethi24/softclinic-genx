import { Component, OnInit } from '@angular/core';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { MISReportModel } from '../../../models/report-model';
import { MISReportService } from '../../../services/misreport.service';

@Component({
  selector: 'rpv-list-mis-reports',
  templateUrl: './list-mis-reports.component.html',
  styleUrls: ['./list-mis-reports.component.css']
})
export class ListMisReportsComponent implements OnInit {

  savedGroups: any = [];
  savedReports: any = [];
  searchPara: MISReportModel = new MISReportModel();
  activeState = '';
  selectedActiveState = '';
  perPage = 10;
  page = 1;

  constructor(public mISReportService: MISReportService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService) { }

  ngOnInit(): void {
    this.mISReportService.getSavedReports().then((response: any) => {
      this.savedGroups = response;
    });


  }

  next(event) {
    if(this.searchPara.filters.page) {
      this.mISReportService.allItem.next(this.searchPara);
    } else {
      this.formValidationService.showFailerToast(this.translationService.translate("MISReports.ReportErrorMsg"));
    }
  }

  checkReport(moduleId) {
    this.activeState = moduleId;
    this.searchPara.moduleId = moduleId;
    var info = this.savedGroups.find(x => x.reportModuleName == moduleId);
    this.savedReports = info.reportGroupRelationChildData;
  }

  checkSelectedReport(reportData) {
    this.selectedActiveState = reportData.id;
    this.searchPara.filters.filterChildData = reportData.filters.filterChildData;
    this.searchPara.filters.perPage = this.perPage;
    this.searchPara.filters.page = this.page;
    this.searchPara.tenantId = reportData.tenantId;
    this.searchPara.reportType = reportData.reportType;
    this.searchPara.fields = reportData.fieldData;
  }
}
