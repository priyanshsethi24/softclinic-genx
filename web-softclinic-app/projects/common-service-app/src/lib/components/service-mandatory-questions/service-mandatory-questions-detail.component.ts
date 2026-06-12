import { Component, OnInit, Input, ViewChild } from "@angular/core";
import { ServiceMandatoryQuestionService } from "../../services/service-mandatory-question-service";
import { ActivatedRoute } from "@angular/router";
import { ServiceMandatoryQuestionModel } from "../../models/service-mandatory-question-model";
import { CommonDropdownModel, ResourceTranslationService, InlineEditableTableComponent } from "pck-general-components";
import { MandatoryQuestionnaireMasterService } from "../../services/mandatory-questionnaire-masters-service";
import { MandatoryQuestionnaireMasterModel } from "../../models/mandatory-questionnaire-masters-model";
import { FormGroup } from '@angular/forms';
@Component({
  selector: "cmn-service-mandatory-questions-detail",
  templateUrl: "./service-mandatory-questions-detail.component.html",
  styleUrls: ["./service-mandatory-questions-detail.component.scss"],
})
export class ServiceMandatoryQuestionsDetailComponent implements OnInit {
  @ViewChild('serviceMandatoryQuestion', { static: true })
  public serviceMandatoryQuestion: InlineEditableTableComponent;
  @Input() data: ServiceMandatoryQuestionModel[] = [];
  @Input()
  item: ServiceMandatoryQuestionModel;
  @Input() ServiceMandatoryQuestionformGroup: FormGroup;
  @Input() submitted: boolean;
  MandatoryQuestionData: CommonDropdownModel[] = [];
  ServiceData: CommonDropdownModel[] = [];
  //selectedCompany;
  itemmodel: MandatoryQuestionnaireMasterModel = new MandatoryQuestionnaireMasterModel();
  constructor(
    private serviceMandatoryQuestionService: ServiceMandatoryQuestionService,
    public mandatoryQuestionnaireMasterService: MandatoryQuestionnaireMasterService,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit() {
    this.mandatoryQuestionnaireMasterService.fetchOdata("", "").then((response: any) => {
      this.MandatoryQuestionData = response.value;
    });
    this.bindcompo();
  }
  public bindcompo() {
    this.serviceMandatoryQuestion.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );
    this.serviceMandatoryQuestion.refresh();
  }

  getMandatoryQuestionName(id: string) {
    // if(id === undefined) {
    //   return;
    // } else {
    //   return this.MandatoryQuestionData.find(x => x.id === id).displayName;
    // }

    if (this.MandatoryQuestionData == undefined || this.MandatoryQuestionData == null || this.MandatoryQuestionData.length <= 0) { return ""; }
    return this.MandatoryQuestionData.find(x => x.id === id) ? this.MandatoryQuestionData.find(x => x.id === id).displayName : "";
  }

  public getData() {
    return this.serviceMandatoryQuestion.dataSource.data;
  }

  public setData(data) {
    this.serviceMandatoryQuestion.dataSource.data = data;
  }

  public additem() {
    let item = new ServiceMandatoryQuestionModel();
    item.questionId = undefined;
    this.serviceMandatoryQuestion.addItem(item);
  }

  onStatusChange(item) {
    this.item.checked = !item.checked;
  }
  get f() {
    return this.ServiceMandatoryQuestionformGroup.controls;
  }
  addTagFn(name) {
    this.itemmodel = new MandatoryQuestionnaireMasterModel();
    this.itemmodel.name = name;
    this.itemmodel.displayName = name;
    return new Promise((resolve) => {
      this.mandatoryQuestionnaireMasterService
        .create(this.itemmodel)
        .then((response) => { });
    });
  }
}
