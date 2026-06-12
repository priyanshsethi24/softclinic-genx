import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, Filter, InlineEditableTableComponent, MatSelectComponent, TableActionColumn, TableComponent } from 'pck-general-components';
import { labResultinvestigation, } from '../../models/lab-result-viewer-model';
import { FormControl, FormGroup } from '@angular/forms';
import { SharedService } from '../../services/shared.service';
import { DatePipe } from '@angular/common';
import moment from 'moment';

@Component({
  selector: 'cpoe-lab-result-viewer-investigation',
  templateUrl: './lab-result-viewer-investigation.component.html',
  styleUrls: ['./lab-result-viewer-investigation.component.scss']
})
export class LabResultViewerInvestigationComponent implements OnInit {
  @ViewChild("InvestigationTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  @ViewChild("InvestigationName", { static: true }) public investigationSelect: MatSelectComponent;

  @ViewChild("visitType", { static: true }) public visitTypeSelect: MatSelectComponent;
  @ViewChild("Duration", { static: true }) public DurationSelect: MatSelectComponent;
  @Input() patientId: string;
  item: labResultinvestigation = new labResultinvestigation();
  itemResponse: labResultinvestigation[] = [];
  VisitTypeData: CommonDropdownModel[];
  visitTypeSelectValue: string = "ALL"
  durationEnumData: CommonDropdownModel[];
  iscertified: boolean = false;
  fromDate: string;
  toDate: string;
  date: any;
  customLargeWidth = '650px';
  actionColumns: TableActionColumn[] = [];
  investigationList: any;
  formGroup = new FormGroup({
    InvestigationName: new FormControl(null),
    Duration: new FormControl(null),
    visitType: new FormControl(null),
  });
  filteredData: any[] = [];

  constructor(private sharedService: SharedService,
    public commonmethod: CommonMethod,
    private datepipe: DatePipe
  ) {
  }

  ngOnInit(): void {
    this.BindMasterData();
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.filteredData);
      })
    );
  }

  BindInvDropDown(response) {
    if(response) {
      // var profileIds = response.body.map(x => x.profileId);
      // var parameterIds = response.body.map(x => x.parameterId);
      var investigationIds = response.map(x => x.investigationId);
      var allIds = [...investigationIds].filter((value, index, self) => self.indexOf(value) === index);
      this.sharedService.getAllInvestigationListDistinct(allIds).then((allIdsresponse: any) => {
        /*let alldata = [];
        allIdsresponse.forEach(mnelement => {
          if (mnelement.resultEntryConfigurationDetail.resultType != 'TEXTFILE' && mnelement.resultEntryConfigurationDetail.resultType != 'TEMPLATE') {
            alldata.push(mnelement)
          }
        });*/
        this.investigationSelect.setDataSource(allIdsresponse);
      });
    }
  }

  BindInLineTable() {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = 50;
    var _fromDate = moment(this.fromDate).format('YYYY-MM-DD');
    var _toDate = moment(this.toDate).format('YYYY-MM-DD');
    this.itemResponse = [];
    this.sharedService.getResultEntry(filter, this.patientId, this.iscertified, this.visitTypeSelectValue, _fromDate, _toDate).then((response: any) => {
      response.forEach(mainelement => {
        if (mainelement.resultType != 'TEXTFILE' && mainelement.resultType != 'TEMPLATE' && mainelement.certified == true) {
          this.itemResponse.push(mainelement);
        }
      });
      //this.itemResponse = response;
      var profileIds = this.itemResponse.map(x => x.profileId);
      var parameterIds = this.itemResponse.map(x => x.parameterId);
      var investigationIds = this.itemResponse.map(x => x.investigationId);
      var allIds = [...profileIds, ...parameterIds, ...investigationIds].filter((value, index, self) => self.indexOf(value) === index);
      this.sharedService.getAllInvestigationListDistinct(allIds).then((allIdsresponse: any) => {
        this.investigationList = allIdsresponse;
        if(this.item.investigationName) {
          this.filteredData = this.itemResponse.filter(item => item.investigationId == this.item.investigationName);
        } else {
          this.filteredData = this.itemResponse;
        }
        this.filteredData.forEach(element => {
          element.profileName = allIdsresponse.find(x => x.id == element.profileId)?.displayName;
          element.parameterName = allIdsresponse.find(x => x.id == element.parameterId)?.displayName;
          element.investigationName = allIdsresponse.find(x => x.id == element.investigationId)?.displayName;
          element.createdAt = moment(element.createdAt).utc(true);
          element.createdAt = this.datepipe.transform(new Date(element.createdAt), this.commonmethod.dateTimepipeFormat);
        });
        this.filteredData.sort((a, b) => a.srNo - b.srNo);
        console.log(this.filteredData);
        this.tableComponent.refresh();
      });
    });
  }

  filterDataByInvestigation(investigationId: any) {
    this.item.investigationName = investigationId;
    this.BindInLineTable();
  }

  InvestigationNameChangeHandler(event: any) {
    this.item.investigationName = event;
    this.filterDataByInvestigation(event);
  }

  durationTypeChangeHandler(event: any) {
    this.dateChange(event);
    this.item.duration = event;
    this.BindInLineTable();
  }

  visitTypeChangeHandler(event: any) {
    this.item.visitType = event;
    this.BindInLineTable();
  }

  dateChange(event) {
    event = event.toLowerCase();
    if(event === 'last24hrs') {
      this.fromDate = this.datepipe.transform(new Date, 'yyyy-MM-dd');
      this.toDate = this.datepipe.transform(new Date, 'yyyy-MM-dd');
    }
    else if(event === 'last7days') {
      this.toDate = this.datepipe.transform(new Date, 'yyyy-MM-dd');
      this.fromDate = this.datepipe.transform(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd');
    }
    else if(event === 'last15days') {
      this.toDate = this.datepipe.transform(new Date, 'yyyy-MM-dd');
      this.fromDate = this.datepipe.transform(new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd');
    }
    else if(event === 'last1months') {
      var d = new Date();
      d.setMonth(d.getMonth() - 1);
      this.toDate = this.datepipe.transform(new Date, 'yyyy-MM-dd');
      this.fromDate = this.datepipe.transform(d, 'yyyy-MM-dd');
    }
    else if(event === 'last3months') {
      var d = new Date();
      d.setMonth(d.getMonth() - 3);
      this.toDate = this.datepipe.transform(new Date, 'yyyy-MM-dd');
      this.fromDate = this.datepipe.transform(d, 'yyyy-MM-dd');
    }
    else if(event === 'last6months') {
      var d = new Date();
      d.setMonth(d.getMonth() - 6);
      this.toDate = this.datepipe.transform(new Date, 'yyyy-MM-dd');
      this.fromDate = this.datepipe.transform(d, 'yyyy-MM-dd');
    }
    else if(event === 'last1years') {
      var d = new Date();
      d.setFullYear(d.getFullYear() - 1);
      this.toDate = this.datepipe.transform(new Date, 'yyyy-MM-dd');
      this.fromDate = this.datepipe.transform(d, 'yyyy-MM-dd');
    }
    else {
      var d = new Date();
      d.setFullYear(d.getFullYear() - 2);
      this.toDate = this.datepipe.transform(new Date, 'yyyy-MM-dd');
      this.fromDate = this.datepipe.transform(d, 'yyyy-MM-dd');
    }

  }

  onRowEdit(event) {
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.fetch_Enum_From_PatientService("ApplicableVisitType"),
        this.sharedService.fetch_Enum_From_CPOEService("Duration"),
        this.sharedService.getAllInvByPatId(this.patientId)
      ]).then(function (response) {
        current.visitTypeSelect.setDataSource(response[0]);
        current.visitTypeSelect.selected = response[0].find(a => a.id == 'ALL').id;
        current.DurationSelect.setDataSource(response[1]);
        current.DurationSelect.selected = response[1].find(t => t.id == 'Last3months').id;
        current.dateChange('Last3months'.toLowerCase());
        let alldata = [];
        response[2].body.forEach(nmelement => {
          if (nmelement.resultType != 'TEXTFILE' && nmelement.resultType != 'TEMPLATE') {
            alldata.push(nmelement);
          }
        });

        current.BindInvDropDown(alldata);
        current.BindInLineTable();
        resolve();
      });
    });
  }
}