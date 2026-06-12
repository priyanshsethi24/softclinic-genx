import { Component, Input, OnInit, Output, ViewChild, EventEmitter } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, InlineEditableTableComponent, ResourceTranslationService, CommonMethod } from 'pck-general-components';
import { ResultEntryCodedElement } from '../../../../models/result-entry-coded-element';
import { SharedService } from '../../../../services/shared.service';

@Component({
  selector: 'lab-result-entry-coded-element',
  templateUrl: './result-entry-coded-element.component.html',
  styleUrls: ['./result-entry-coded-element.component.scss']
})
export class ResultEntryCodedElementComponent implements OnInit {
  @ViewChild('referenceRangeCodedTable', { static: true }) public referenceRangeCodedTable: InlineEditableTableComponent;

  @Input() item: ResultEntryCodedElement[];
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() disableAllFields: boolean = false;

  CodedDataList: CommonDropdownModel[] = [];
  TempResultEntryConfigurationDetailCode = '';
  ageWiseVitalMaster: boolean = false;
  genderWiseVitalMaster: boolean = false;
  customLowWidth = '100px';
  customMediumWidth = '300px';
  customLargeWidth = '650px';
  uomFlag: boolean = false;
  minmaxEnable: boolean = false;
  public errors: ErrorResponse[] = [];
  RequiredBankDetail = false;
  Vendorgrid = false;
  public checkDuplicate: boolean = false;
  addCustomUser = (term) => ({ name: term });

  constructor(public translationService: ResourceTranslationService,
    public common: CommonMethod,
    private sharedService: SharedService
  ) { }

  ngOnInit() {
    this.sharedService.getInvestigationTypeList("InvestigationResultType eq 'CODEDELEMENT'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.CodedDataList = response.value;
    });
    this.Vendorgrid = true;
    this.bindcompo();
  }

  get f() {
    return this.formGroup.controls;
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

  public bindcompo() {
    this.referenceRangeCodedTable.bind(() =>
      new Promise((resolve, reject) => {
        console.log(this.item)
        resolve(this.item);
      })
    );

    this.referenceRangeCodedTable.validateRow = ((row: ResultEntryCodedElement) => {
      this.formGroup.markAllAsTouched();
      var existingType = this.referenceRangeCodedTable.dataSource.data.filter((x) => x.codedElement === row.codedElement
        && x.isDefault === row.isDefault);
      if(existingType.length > 1) {
        return 'Selected entry aleady added.';
      }
      if ((row.codedElement == "00000000-0000-0000-0000-000000000000" || row.codedElement == "" || row.codedElement == undefined) && row.codedElement) {
        return 'Coded element is required';
      }
      if(row.isDefault == true) {
        this.referenceRangeCodedTable.dataSource.data.forEach(element => {
          if (element.codedElement == row.codedElement && element.isDefault == row.isDefault) {
            element.isDefault = true;
          } else {
            element.isDefault = false;
          }
        });
      }
    });

    this.referenceRangeCodedTable.refresh();
  }

  public getData() {
    return this.referenceRangeCodedTable.dataSource.data;
  }

  public additem() {
    let item = new ResultEntryCodedElement();
    item.id = undefined;
    item.seqNo = this.referenceRangeCodedTable.dataSource.data.length + 1;
    item.srNo = undefined;
    item.resultEntryConfigurationDetailCode = this.TempResultEntryConfigurationDetailCode;
    item.codedElement = "00000000-0000-0000-0000-000000000000";
    item.isDefault = false;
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

  public getEditMode() {
    return this.referenceRangeCodedTable.isEditMode();
  }
}
