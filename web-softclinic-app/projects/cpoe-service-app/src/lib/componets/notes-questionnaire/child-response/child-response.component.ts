import { Component, Input, OnInit, ViewChild, EventEmitter, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { timeInterval, timeout } from 'rxjs/operators';
import { ResponseAnswerModel } from '../../../models/answer-response-model';
import { ChildResponseModel } from '../../../models/child-response-model';
import { SharedService } from '../../../services/shared.service';
import { NotesQuestionnaireService } from '../../../services/notes-questionnaire-service';

@Component({
  selector: 'cpoe-child-response',
  templateUrl: './child-response.component.html',
  styleUrls: ['./child-response.component.scss']
})
export class ChildResponseComponent implements OnInit {

  @Input() maindata: ResponseAnswerModel;
  @Input() data: ChildResponseModel[] = new Array<ChildResponseModel>();
  @Input() oldData: ChildResponseModel[] = new Array<ChildResponseModel>();

  @ViewChild('Child', { static: true })
  public Child: InlineEditableTableComponent;

  @ViewChild('answerResponseDetail', { static: false })
  public answerResponseDetail: ResponseAnswerModel;
  // @ViewChild('childResponseDetail', { static: false })
  // public childResponseDetail: ChildResponseModel;
  @Output() onCloseModel = new EventEmitter<any>();

  UOMData: CommonDropdownModel[] = [];
  public errors: ErrorResponse[] = [];
  isEnableIsDefault: boolean = false;
  submitted: boolean = false;
  disableOK: boolean = false;
  childResponseAlreadyAddedFlag: boolean = false;
  //formGroup: FormGroup;

  childResponseGrid = new FormGroup({
    answerResponse: new FormControl("", Validators.required),
    uom: new FormControl(null),
    responseType: new FormControl(null)
  });

  responseTypeData: any[];

  constructor(private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
    private notesquestionnaireservice: NotesQuestionnaireService) { }

  ngOnInit() {
    // this.data.forEach(element => {
    //   element.isEdit = true;
    // });
    this.notesquestionnaireservice.fetch_Enum("ResponseType").then((response) => {
      this.responseTypeData = (response || []).filter(item =>
        item.id === 'TEXT' || item.id === 'MULTIPLEANSWERS'
      );
    });
    this.getUom();
    this.bindcompo();
    this.fetchData();
  }

  public fetchData() {
    this.Child.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.maindata.childResponseDetail);
      })
    );
  }

  public refreshData() {
    this.Child.refresh();
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if (this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }
  getUom() {
    this.sharedService.getUOMList("uomTypeId eq 'SOAPNOTESMEASUREMENTS'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.UOMData = response.value;
    });
  }
  getUomdata(id: string) {
    const item = this.UOMData.find(x => x.id === id);
    if (item) return item.displayName;
  }
  getResponseTypeData(id: string) {
    const item = this.responseTypeData?.find(x => x.id === id);
    if (item) return item?.displayName || '';
  }

  onResponseTypeChange(row: any) {
    if (row.responseType === 'MULTIPLEANSWERS' && !row.multipleAnswers) {
      row.multipleAnswers = [{ id: 1, answer: '', isEdit: true }];
    }
  }

  addMultipleAnswer(row: any) {
    if (!row.multipleAnswers) row.multipleAnswers = [];
    const newId = row.multipleAnswers.length > 0 ? Math.max(...row.multipleAnswers.map(x => x.id)) + 1 : 1;
    row.multipleAnswers.push({ id: newId, answer: '', isEdit: true });
  }

  editMultipleAnswer(item: any) {
    item.isEdit = true;
  }

  saveMultipleAnswer(item: any) {
    item.isEdit = false;
  }

  cancelMultipleAnswer(item: any, row: any) {
    if (item.answer === '') {
      row.multipleAnswers = row.multipleAnswers.filter(x => x.id !== item.id);
    } else {
      item.isEdit = false;
    }
  }

  deleteMultipleAnswer(item: any, row: any) {
    row.multipleAnswers = row.multipleAnswers.filter(x => x.id !== item.id);
  }
  onRowEditBindData(event) {
    this.isEnableIsDefault = true;
  }
  public bindcompo() {
    this.Child.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data.sort((n1, n2) => {
          if (n1.sno > n2.sno) {
            return 1;
          }
          if (n1.sno < n2.sno) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })
    );
    this.Child.validateRow = ((row: ChildResponseModel) => {
      var existingType = this.Child.dataSource.data.filter((x) => x.responseAnswer === row.responseAnswer);
      if (existingType.length > 1) {
        this.disableOK = true;
        this.childResponseAlreadyAddedFlag = true;
        return 'Selected response already added.';
      }
      this.disableOK = false;
      this.childResponseAlreadyAddedFlag = false;
      return;
    });
    this.Child.refresh();
  }
  getSRNumber() {
    let TableRecord = this.Child.dataSource.data;
    let srno = 0;
    if (TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.sno; }));
    }
    return srno + 1;
  }
  public getData() {
    return this.Child.dataSource.data;
  }

  public addChild() {
    let item2 = new ChildResponseModel;
    item2.sno = 0;
    item2.responseAnswer = "";
    item2.id = undefined;
    item2.uom = undefined;
    this.isEnableIsDefault = false;
    this.Child.addItem(item2);
    item2.sno = this.getSRNumber();
  }

  public editChild() {
    let item2 = new ChildResponseModel;
    let SrNo = this.getSRNumber();
    item2.sno = SrNo;
    item2.responseAnswer = "";
    item2.id = undefined;
    item2.uom = undefined;
    this.isEnableIsDefault = false;
    this.Child.applyEdit(item2);
  }

  addchildResponse() {
    this.submitted = true;
    if (this.childResponseGrid.invalid) {
      return;
      // } if(!this.childResponseGrid.invalid) {
      //   this.disableOK = false;
      // }
    }
  }
  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if (this.Child.isEditMode()) {
      this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.inlinechildresponse"));
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.disableOK == true) {
      this.childResponseAlreadyAddedFlag = true;
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.Selectedresponse"));
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    // this.data.forEach(element => {
    //   element.isEdit = true;
    // });
    this.data = this.getData();
    this.onCloseModel.emit(true);

    this.childResponseAlreadyAddedFlag = false;
  }

}
