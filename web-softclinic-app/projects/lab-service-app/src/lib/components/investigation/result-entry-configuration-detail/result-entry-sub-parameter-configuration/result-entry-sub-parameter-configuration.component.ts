import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, InlineEditableTableComponent, ResourceTranslationService, CommonMethod } from 'pck-general-components';
import { ResultEntrySubParameterConfiguration } from '../../../../models/result-entry-sub-parameter-configuration';
import { InvestigationResultTypeService } from '../../../../services/investigation-result-type-service';
import { ResultEntryCodedElement } from './../../../../models/result-entry-coded-element';
import { ResultEntryReferenceRange } from './../../../../models/result-entry-reference-range';
import { ResultEntryResultText } from './../../../../models/result-entry-result-text';
import { InvestigationService } from '../../../../services/investigation-service';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { SharedService } from '../../../../services/shared.service';

@Component({
  selector: 'lab-result-entry-sub-parameter-configuration',
  templateUrl: './result-entry-sub-parameter-configuration.component.html',
  styleUrls: ['./result-entry-sub-parameter-configuration.component.scss']
})
export class ResultEntrySubParameterConfigurationComponent implements OnInit {
  modalReference: NgbModalRef;
  @ViewChild('referenceRangeCodedTable', { static: true }) public referenceRangeCodedTable: InlineEditableTableComponent;

  @Input() item: ResultEntrySubParameterConfiguration[];
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  @Output() onCloseModel = new EventEmitter<any>();

  rowResultEntryCodedElement: ResultEntryCodedElement = new ResultEntryCodedElement();
  rowResultEntryResultText: ResultEntryResultText = new ResultEntryResultText();
  rowResultEntryReferenceRange: ResultEntryReferenceRange = new ResultEntryReferenceRange();
  CodedDataList: CommonDropdownModel[] = [];
  TempResultEntryConfigurationDetailCode = '';
  ageWiseVitalMaster: boolean = false;
  genderWiseVitalMaster: boolean = false;
  lowWidth = '81px';
  customLowWidth = '100px';
  customMediumWidth = '300px';
  customLargeWidth = '650px';
  uomFlag: boolean = false;
  minmaxEnable: boolean = false;
  public errors: ErrorResponse[] = [];
  RequiredBankDetail = false;
  Vendorgrid = false;
  public checkDuplicate: boolean = false;
  ResultEntryCodedElement = new Array<ResultEntryCodedElement>();
  ResultEntryReferenceRange = new Array<ResultEntryReferenceRange>();
  ResultEntryResultText = new Array<ResultEntryResultText>();
  addCustomUser = (term) => ({ name: term });
  latestItem: any;
  InvestigationData: CommonDropdownModel[] = [];
  filteredInvestigationData: CommonDropdownModel[] = [];
  parameterDisplayName: any

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;

  constructor(public translationService: ResourceTranslationService,
    public common: CommonMethod,
    public investigationService: InvestigationService,
    public sharedService: SharedService,
    private investigationResultTypeService: InvestigationResultTypeService,
    public modalService: NgbModal) { }

  ngOnInit() {
    this.investigationResultTypeService.fetch_Enum("InvestigationResultType").then((response) => {
      this.CodedDataList = response;
    });
    this.Vendorgrid = true;
    this.bindcompo();
  }

  public bindcompo() {
    this.referenceRangeCodedTable.bind(() =>
      new Promise((resolve, reject) => {
        var subParameterIds = this.item.map(k => k.subParameterName);
        var parameterIds = this.item.map(k => k.parameterName);
        if(subParameterIds.length === 0) {
          subParameterIds.push('00000000-0000-0000-0000-000000000000');
        }
        if(parameterIds.length === 0) {
          parameterIds.push('00000000-0000-0000-0000-000000000000');
        }
        var invIds = [];
        invIds.push(subParameterIds)
        invIds.push(parameterIds);
        this.BindMasterData(invIds)
          .then(() => {
            this.item.forEach(ele => {
              let found = this.filteredInvestigationData.find(x => x.id == ele.parameterName)
              if(found) {
                ele.parameterDisplayName = found.displayName
              }

              let data = this.filteredInvestigationData.find(x => x.id == ele.subParameterName)
              if(data) {
                ele.subParameterDisplayName = data.displayName
              }

            })
          }).then(() => {
            this.item.sort((a, b) => a.seqNo - b.seqNo)
            resolve(this.item);
          });
      })
    );

    this.referenceRangeCodedTable.validateRow = ((row: ResultEntrySubParameterConfiguration) => {
      this.formGroup.markAllAsTouched();
      var parameterName = this.referenceRangeCodedTable.dataSource.data.filter((x) => x.parameterName === row.parameterName);
      if(parameterName.length > 1) {
        return 'Selected entry aleady added.';
      }
      if(row.parameterName == "00000000-0000-0000-0000-000000000000" || row.parameterName == "" || row.parameterName == undefined) {
        return 'parameterName is required';
      }
      // var subParameterName = this.referenceRangeCodedTable.dataSource.data.filter((x) => x.subParameterName === row.subParameterName);
      // if(subParameterName.length > 1) {
      //   return 'Selected entry aleady added.';
      // }
      if(row.parameterName == "00000000-0000-0000-0000-000000000000" || row.subParameterName == "" || row.subParameterName == undefined) {
        return 'subparameterName is required';
      }
    });

    this.referenceRangeCodedTable.refresh();
  }

  get f() {
    return this.formGroup.controls;
  }

  getCodedElement(id: string) {
    if (this.CodedDataList == undefined || this.CodedDataList == null || this.CodedDataList.length == 0) { return ""; }
    return this.CodedDataList.find(x => x.id === id) ? this.CodedDataList.find(x => x.id === id).displayName : "";
  }

  private BindMasterData(ids: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getInvestigationData(ids),
      ]).then(function (response: any) {
        current.filteredInvestigationData = response[0];
        resolve();
      });
    });
  }

  public getData() {
    return this.referenceRangeCodedTable.dataSource.data;
  }

  public additem() {
    let item = new ResultEntrySubParameterConfiguration();
    item.id = undefined;
    item.seqNo = this.referenceRangeCodedTable.dataSource.data.length + 1;
    item.srNo = undefined;
    item.resultEntryConfigurationDetailCode = this.TempResultEntryConfigurationDetailCode;
    item.resultType = "00000000-0000-0000-0000-000000000000";
    item.subParameterName = "";
    item.parameterName = "";
    item.resultEntryCodedElement;
    item.resultEntryReferenceRange;
    item.resultEntryResultText;
    this.referenceRangeCodedTable.addItem(item);
    // item.seqNo = this.getSRNumber();
  }

  getSRNumber() {
    let TableRecord = this.referenceRangeCodedTable.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.seqNo; }));
    }
    return srno + 1;
  }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  public fetchData() {
    this.referenceRangeCodedTable.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.item);
      })
    );
  }
  public openContact(content, event, row) {
    if(!event) {
      event = [];
    }
    if(row.resultType == "TEXT") {
      this.rowResultEntryResultText = row;
    }
    if(row.resultType == "NUMERIC") {
      this.rowResultEntryReferenceRange = row;
    }
    if(row.resultType == "CODEDELEMENT") {
      this.rowResultEntryCodedElement = row;
    }

    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
    });
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.getData();
    this.modalService.dismissAll();
  }
  onInvestigationNameSelection(event, row) {
    row.parameterName = event.item.id;
    if(row.parameterName) {
      this.sharedService.getInvestigationData(row.parameterName).then((response) => {
        var invData = response[0];
        row.parameterDisplayName = invData.displayName ? invData.displayName : '';
      });
    }
  }

  onRowEditClick(item: any) {
    if(this.referenceRangeCodedTable.dataSource.data.length > 0) {
      this.referenceRangeCodedTable.dataSource.data.forEach(element => {
        if (typeof (element.parameterName) != "string") {
          element.parameterName = element.parameterName.id;
        }
        if (typeof (element.subParameterName) != "string") {
          element.subParameterName = element.subParameterName.id;
        }
      });
      var parameterName = this.referenceRangeCodedTable.dataSource.data.map(x => x.parameterName);
      this.sharedService.getInvestigationData(parameterName).then((response: any) => {
        this.parameterDisplayName = response.value;
      });

      if (this.referenceRangeCodedTable.dataSource.data.find(x => x.hasSubParameter === true)) {
        this.investigationService.isSubparam = true;
      }
      else {
        this.investigationService.isSubparam = false;
      }
    }
    else {
      this.investigationService.isSubparam = false;
    }
  }

  onsubParameterNameSelection(event, row) {
    row.subParameterName = event.item.id;
    if(row.subParameterName) {
      this.sharedService.getInvestigationData(row.subParameterName).then((response) => {
        var invData = response[0];
        row.subParameterDisplayName = invData.displayName ? invData.displayName : '';
      });
    }
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterDataInvestigationName(term)
            .then(() => {
              resolve(this.InvestigationData);
              return this.InvestigationData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterDataInvestigationName(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.investigationService.BindInvestigation(term)
      ]).then(function (response) {
        current.InvestigationData = current.investigationService.investigationData;
        resolve();
      });
    });
  }
  editDataBind(event: any) {
    var ids = [event.parameterName, event.subParameterName];
    this.sharedService.getInvestigationData(ids).then((response: any) => {
      event.parameterName = response[1];
      event.subParameterName = response[0];
      return event;
    });
  }

}
