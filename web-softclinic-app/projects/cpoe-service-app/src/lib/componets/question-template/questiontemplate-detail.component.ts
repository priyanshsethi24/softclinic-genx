import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { QuestionmasterModel } from '../../models/questionmaster-model';
import { QuestionTemplateDetailModel, tempquestionData } from '../../models/questiontemplate-model';
import { QuestiontemplateformService } from '../../services/questiontemplateform-service';
import { QuestionmasterService } from '../../services/questionmaster-service';

@Component({
  selector: 'cpoe-questiontemplate-detail',
  templateUrl: './questiontemplate-detail.component.html',
  styleUrls: ['./questiontemplate-detail.component.scss']
})
export class QuestiontemplateDetailComponent implements OnInit {

  @ViewChild('formStrengthModelList', { static: true })
  public formStrengthModelList: InlineEditableTableComponent;
  @ViewChild('dataTemp', { static: true }) dataTemp: ElementRef<string>;

  @Input() data: QuestionTemplateDetailModel[] = [];
  @Input() tempdata = [];
  @Input() submitted: boolean;
  title: string;
  questionMasterData: CommonDropdownModel[];
  questions: QuestionmasterModel = new QuestionmasterModel();
  QusetionFormData: CommonDropdownModel[];
  answertype: any;
  selectedanswertype: string = 'TEXT';
  answerplaceholder: string = 'Enter Value';
  answerData: string[] = [];
  selectedCodeId: string = '';
  selectedNameId: string = '';
  constructor(public translationService: ResourceTranslationService,
    private questionmasterService: QuestionmasterService,
    public common: CommonMethod) {
  }

  ngOnInit() {
    this.ServiceData();
    this.fetchData();
  }

  public ServiceData() {
    this.questionmasterService.fetchOdata("", "").then((response: any) => {
      this.questionMasterData = response.value;
    });
  }

  public fetchData() {
    this.formStrengthModelList.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );
  }

  public getData() {
    const data = this.formStrengthModelList.dataSource.data;
    return data;
  }
  getQuestionName(id: string) {
    const item = this.questionMasterData.find(x => x.id === id);
    if (item) return item.displayName;
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if(event.columnName === 'code') {
      if (selectedColumn)
        this.selectedCodeId = selectedColumn.id;
      else
        this.selectedCodeId = '';
    }
    if(event.columnName === 'displayName') {
      if (selectedColumn)
        this.selectedNameId = selectedColumn.id;
      else
        this.selectedNameId = '';
    }
    // this.tableComponent.refresh();
  }

  applyFilter(name) {
    var textdata = name;
    var data = this.data[0].orderBy;
    var tempdata = this.data;
    if(textdata != null && textdata != undefined && textdata != "") {
      const QuestionName = this.questionMasterData.find(
        (x) => x.name === textdata
      );
      if(QuestionName) {
        const datafind = this.data.filter(
          (x) => x.questionId === QuestionName.id
        );
        if(datafind) {
          this.formStrengthModelList.dataSource.data = [];
          //this.data = [];

          for(var i = 0; i < datafind.length; i++) {
            this.formStrengthModelList.addItem(datafind[i]);
            this.formStrengthModelList.applyEdit(datafind[i]);
          }
          //  this.formStrengthModelList.dataSource.data.push(datafind);
          // this.data.push(datafind);
          this.fetchData();
        }
      }
    } else {

      this.formStrengthModelList.dataSource.data = [];
      // this.data = [];
      this.formStrengthModelList.dataSource.data = tempdata;
      // this.data = tempdata;

      this.fetchData();

    }

  }

  getQusetion(id) {
    this.questionmasterService.getQuestionmaster(id).then((response) => {
      this.questions = response;
      console.log(this.questions.pickList);
      console.log(this.questions.answerType);
      var regExpr = /[^a-zA-Z0-9-., ]/g;

      this.questions.pickList = this.questions.pickList.replace(regExpr, "");
      this.answerData = this.questions.pickList.split(",");

      this.selectedanswertype = this.questions.answerType;
      this.answerplaceholder = this.selectedanswertype;
      if(this.selectedanswertype === 'YESNO') {
        this.selectedanswertype = 'TEXT';
        this.answerplaceholder = 'YESNO';
      }
    });

  }
  resetType() {
    this.answerplaceholder = 'Enter a value';
    this.selectedanswertype = 'TEXT';
  }

  resetAllType(row: any) {
    this.answerplaceholder = 'Enter a value';
    this.selectedanswertype = 'TEXT';
    row.defaultValue = "";
  }

  Additem() {
    this.answerplaceholder = 'Enter a value';
    this.selectedanswertype = 'TEXT';
    let item1 = new QuestionTemplateDetailModel();
    item1.id = undefined;
    item1.questionId = undefined;
    item1.templateId = undefined;
    item1.orderBy = undefined;
    item1.defaultValue = undefined;
    const data = this.formStrengthModelList.dataSource.data;
    this.formStrengthModelList.addItem(item1);
  }

}
