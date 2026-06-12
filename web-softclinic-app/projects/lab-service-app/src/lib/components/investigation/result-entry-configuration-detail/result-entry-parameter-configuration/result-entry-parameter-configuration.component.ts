import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { SharedService } from '../../../../services/shared.service';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';

import { ResultEntryParameterConfiguration } from '../../../../models/result-entry-parameter-configuration';
import { InvestigationResultTypeService } from '../../../../services/investigation-result-type-service';
import { InvestigationService } from '../../../../services/investigation-service';
import { ResultEntryCodedElement } from './../../../../models/result-entry-coded-element';
import { ResultEntryReferenceRange } from './../../../../models/result-entry-reference-range';
import { ResultEntryResultText } from './../../../../models/result-entry-result-text';
import { ResultEntryTemplate } from './../../../../models/investigation-result-entry-configuration-detail';

@Component({
  selector: 'lab-result-entry-parameter-configuration',
  templateUrl: './result-entry-parameter-configuration.component.html',
  styleUrls: ['./result-entry-parameter-configuration.component.scss']
})
export class ResultEntryParameterConfigurationComponent implements OnInit, OnChanges {
  modalReference: NgbModalRef;
  @ViewChild('referenceRangeCodedTable', { static: true }) public referenceRangeCodedTable: InlineEditableTableComponent;
  @Input() item: ResultEntryParameterConfiguration[] | any = [];
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  @Output() onCloseModel = new EventEmitter<any>();

  rowResultEntryCodedElement: ResultEntryCodedElement = new ResultEntryCodedElement();
  rowResultEntryResultText: ResultEntryResultText = new ResultEntryResultText();
  rowResultEntryReferenceRange: ResultEntryReferenceRange = new ResultEntryReferenceRange();
  rowResultEntryTemplate: ResultEntryTemplate = new ResultEntryTemplate();
  CodedDataList: CommonDropdownModel[] = [];
  PrintDataList: CommonDropdownModel[] = [
    {
      name: 'Yes',
      id: 'Yes',
      displayName: 'Yes'
    },
    {
      name: 'No',
      id: 'No',
      displayName: 'No'
    }];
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
  ResultEntryTemplate = new Array<ResultEntryTemplate>();
  addCustomUser = (term) => ({ name: term });
  InvestigationData: CommonDropdownModel[] = [];
  filteredInvestigationData: any;
  selectedValue: any;
  searchTxt: any;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  parameterNameDataDisplay: any;
  invName: any;
  parameterNameDataList: any;
  constructor(public translationService: ResourceTranslationService,
    public common: CommonMethod,
    public investigationService: InvestigationService,
    public modalService: NgbModal,
    private investigationResultTypeService: InvestigationResultTypeService,
    public sharedService: SharedService) { }
  ngOnChanges(changes: SimpleChanges): void {
    this.item
    this.formGroup
  }

  ngOnInit() {
    this.investigationResultTypeService.fetch_Enum("InvestigationResultType").then((response) => {
      this.CodedDataList = response;
    });
    this.Vendorgrid = true;

    this.bindcompo();
  }

  private BindMasterData(parameterIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getInvestigationData(parameterIds),
      ]).then(function (response: any) {
        current.filteredInvestigationData = response[0];
        if(current.filteredInvestigationData && current.filteredInvestigationData.length > 0) {
          current.filteredInvestigationData.forEach(ele => {
            console.log(current.item)
            let found = current.item.find(x => x.parameterName == ele.id);
            if(found) {
              if(ele.resultEntryConfigurationDetail != null) {
                found.resultEntryResultText = ele.resultEntryConfigurationDetail.resultEntryResultText
                found.resultEntryCodedElement = ele.resultEntryConfigurationDetail.resultEntryCodedElement
                found.resultEntryReferenceRange = ele.resultEntryConfigurationDetail.resultEntryReferenceRange
                found.resultEntryTemplate = ele.resultEntryConfigurationDetail.resultEntryTemplate
                found.ageSpecificRange = ele.resultEntryConfigurationDetail.ageSpecificRange
                found.genderSpecificRange = ele.resultEntryConfigurationDetail.genderSpecificRange
                found.referenceRangeAvaiable = ele.resultEntryConfigurationDetail.referenceRangeAvaiable
              }
            }
          })
        }
        resolve();
      });
    });
  }

  public bindcompo() {
    this.referenceRangeCodedTable.bind(() =>
      new Promise((resolve, reject) => {
        var parameterIds = this.item.map(k => k.parameterName);
        if(parameterIds.length === 0) {
          parameterIds.push('00000000-0000-0000-0000-000000000000');
        }
        this.BindMasterData(parameterIds)
          .then(() => {
            console.log(this.item)
            this.item.forEach(ele => {
              ele.print == true ? ele.printDisplay = 'Yes' : ele.printDisplay = 'No';
            })
            this.item.sort((a, b) => a.seqNo - b.seqNo)
            resolve(this.item);
          });
      })
    );
    this.referenceRangeCodedTable.validateRow = ((row: ResultEntryParameterConfiguration) => {
      this.formGroup.markAllAsTouched();
      console.log(this.referenceRangeCodedTable.dataSource.data)
      var existingType = this.referenceRangeCodedTable.dataSource.data.filter((x) => x.parameterDisplayName === row.parameterDisplayName);
      if(existingType.length > 1) {
        return 'Selected entry aleady added.';
      }
      if(row.parameterName == "00000000-0000-0000-0000-000000000000" || row.parameterName == "" || row.parameterName == undefined) {
        return 'Coded element is required';
      }
    });
    this.referenceRangeCodedTable.refresh();

  }

  get f() {
    return this.formGroup.controls;
  }

  get fReferenceRange() {
    var fg = this.formGroup.controls['resultEntryReferenceRange'] as FormGroup;
    return fg;
  }

  getCodedElement(id: string) {
    // if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
    //   return;
    // } else {
    //   return this.CodedDataList.find(x => x.id === id).displayName;
    // }
    if (this.CodedDataList == undefined || this.CodedDataList == null || this.CodedDataList.length <= 0) { return ""; }
    return this.CodedDataList.find(x => x.id === id) ? this.CodedDataList.find(x => x.id === id).displayName : "";
  }

  public getData() {
    return this.referenceRangeCodedTable.dataSource.data;
  }

  public setData(data) {
    this.referenceRangeCodedTable.dataSource.data = data;
  }
  onRowEditClick(item: any) {
    if(this.referenceRangeCodedTable.dataSource.data.length > 0) {
      this.referenceRangeCodedTable.dataSource.data.forEach(element => {
        if (typeof (element.parameterName) != "string") {
          element.parameterName = element.parameterName.id;
        }
      });
      var parameterName = this.referenceRangeCodedTable.dataSource.data.map(x => x.parameterName);
      this.sharedService.getInvestigationData(parameterName).then((response: any) => {
        this.parameterNameDataDisplay = response.value;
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

  onRowDeleteClick(item: any) {
    if(this.referenceRangeCodedTable.dataSource.data.length > 0) {
      if (this.referenceRangeCodedTable.dataSource.data.find(x => x.hasSubParameter === true)) {
        this.setSeqNumber(item)
        this.investigationService.isSubparam = true;
      }
      else {
        this.setSeqNumber(item)
        this.investigationService.isSubparam = false;
      }
    }
    else {
      this.investigationService.isSubparam = false;
    }
  }

  private setSeqNumber(item) {
    let data = this.referenceRangeCodedTable.dataSource.data.filter(x => x.seqNo > item.seqNo)
    if(data && data.length > 0) {
      data.forEach(item => {
        item.seqNo = item.seqNo - 1;
      })
    }
  }

  public additem() {
    let item = new ResultEntryParameterConfiguration();
    item.id = undefined;
    item.seqNo = this.referenceRangeCodedTable.dataSource.data.length + 1;
    item.srNo = undefined;
    item.resultEntryConfigurationDetailCode = this.TempResultEntryConfigurationDetailCode;
    item.resultType = "00000000-0000-0000-0000-000000000000";
    item.hasSubParameter = false;
    item.parameterName = item.parameterName;
    item.resultEntryCodedElement = [];
    item.resultEntryReferenceRange = [];
    item.resultEntryResultText = new ResultEntryResultText();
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

  public openContact(content, event, row) {
    if(!event) {
      event = [];
    }
    if(row.resultType == "TEXT") {
      this.rowResultEntryResultText = row.resultEntryResultText;
    }
    if(row.resultType == "NUMERIC") {
      this.rowResultEntryReferenceRange = row;
    }
    if(row.resultType == "CODEDELEMENT") {
      this.rowResultEntryCodedElement = row.resultEntryCodedElement;
    }
    if(row.resultType == "TEMPLATE") {
      this.rowResultEntryTemplate = row.resultEntryTemplate;
    }

    this.modalReference = this.modalService.open(content, {
      size: "lg",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
    });
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.getData();
    this.modalReference.close();
  }
  formatter(value: any) {
    if (value.name)
      return value.name;
  }

  onInvestigationNameSelection(event, row) {
    console.log(event, 'event..')
    row.parameterName = event.item.id;
    row.resultEntryReferenceRange = []
    row.resultEntryCodedElement = []
    row.resultEntryTemplate = [];
    if(row.parameterName) {
      this.sharedService.getInvestigationData(row.parameterName).then((response) => {
        console.log('onInvestigationNameSelection', response)
        var invData = response[0];
        row.parameterDisplayName = invData.displayName ? invData.displayName : '';
        row.resultType = invData.resultEntryConfigurationDetail && invData.resultEntryConfigurationDetail != null ? invData.resultEntryConfigurationDetail.resultType : '';
        row.ageSpecificRange = invData.resultEntryConfigurationDetail && invData.resultEntryConfigurationDetail != null ? invData.resultEntryConfigurationDetail.ageSpecificRange : '';
        row.genderSpecificRange = invData.resultEntryConfigurationDetail && invData.resultEntryConfigurationDetail != null ? invData.resultEntryConfigurationDetail.genderSpecificRange : '';
        row.referenceRangeAvaiable = invData.resultEntryConfigurationDetail && invData.resultEntryConfigurationDetail != null ? invData.resultEntryConfigurationDetail.referenceRangeAvaiable : '';
        if(invData.resultEntryConfigurationDetail && invData.resultEntryConfigurationDetail != null) {
          if(invData.resultEntryConfigurationDetail.resultEntryReferenceRange.length > 0) {
            invData.resultEntryConfigurationDetail.resultEntryReferenceRange.forEach(ele => {
              let obj = new ResultEntryReferenceRange()
              obj.srNo = ele.srNo;
              obj.gender = ele.gender;
              obj.ageFrom = ele.ageFrom;
              obj.ageFromUom = ele.ageFromUom;
              obj.ageTo = ele.ageTo;
              obj.ageToUom = ele.ageToUom;
              obj.rangeType = ele.rangeType;
              obj.rangeFrom = ele.rangeFrom;
              obj.rangeTo = ele.rangeTo;
              obj.unit = ele.unit;
              obj.sequence = ele.sequence;
              row.resultEntryReferenceRange.push(obj);
            })
          }

          if(invData.resultEntryConfigurationDetail.resultEntryCodedElement.length > 0) {
            invData.resultEntryConfigurationDetail.resultEntryCodedElement.forEach(ele => {
              let obj = new ResultEntryCodedElement()
              obj.isDefault = ele.isDefault;
              obj.codedElement = ele.codedElement;
              obj.seqNo = ele.seqNo;
              row.resultEntryCodedElement.push(obj);
            })
          }

          if(invData.resultEntryConfigurationDetail.resultEntryTemplate.length > 0) {
            invData.resultEntryConfigurationDetail.resultEntryTemplate.forEach(ele => {
              let obj = new ResultEntryTemplate()
              obj.templateId = ele.templateId;
              obj.templateName = ele.templateName;
              obj.isDefault = ele.isDefault;
              obj.directEdit = ele.directEdit;
              obj.iseditmode = ele.iseditmode;
              row.resultEntryTemplate.push(obj);
            })
          }

          if(invData.resultEntryConfigurationDetail.resultEntryResultText && invData.resultEntryConfigurationDetail.resultEntryResultText != null) {
            let obj = new ResultEntryResultText()
            obj.resultEntryText = invData.resultEntryConfigurationDetail.resultEntryResultText.resultEntryText;
            row.resultEntryResultText = obj;
          }
        }

        // this.getInvestigationDetails(invData.id)
      });
    }
  }

  getInvestigationDetails(id) {
    this.investigationService.getinvestigation(id).then((response) => {
      console.log('getInvestigationDetails', response)
    })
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
        this.investigationService.BindInv(term, '2c1ece91-d043-4b02-85d0-4ab836199487')
      ]).then(function (response) {
        current.InvestigationData = current.investigationService.investigationData;
        resolve();
      });
    });
  }

  editDataBind(event: any) {
    this.sharedService.getInvestigationData(event.parameterName).then((response: any) => {
      event.parameterName = response[0];
    });
  }

  onValueChange(field, row) {
    row.print = field.checked
    row.printDisplay = field.checked ? 'Yes' : 'No';
    // field.value.toLowerCase() == "no" ? row.print = false : row.print = true;
  }
}
