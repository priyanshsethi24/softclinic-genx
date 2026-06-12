import { Component, ElementRef, OnInit, ViewChild, Input, EventEmitter, Output } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { MandatoryQuestionnaireMasterModel } from "../../models/mandatory-questionnaire-masters-model";
import { MandatoryQuestionnaireMasterService } from "../../services/mandatory-questionnaire-masters-service";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
} from "pck-general-components";

@Component({
  selector: "cmn-mandatory-questionnaire-masters-detail",
  templateUrl: "./mandatory-questionnaire-masters-detail.component.html",
  styleUrls: ["./mandatory-questionnaire-masters-detail.component.scss"],
})
export class MandatoryQuestionnaireMastersDetailComponent implements OnInit {
  //item: MandatoryQuestionnaireMasterModel;
  
  @Input() id: string;
  item: MandatoryQuestionnaireMasterModel;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    // Type: new FormControl("", Validators.required),
  });
  submitted = false;
  module: string = "MANDATORY_QUESTIONNAIRE";
  @Output() closeModal = new EventEmitter<any>();
  QuestionTypeList: CommonDropdownModel[] = [];
  constructor(private mandatoryQuestionnaireMasterService: MandatoryQuestionnaireMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.mandatoryQuestionnaireMasterService.fetch_Enum("MandatoryQuestionnaireType").then((response) => {
      this.QuestionTypeList = response;

    });
   // this.route.params.subscribe((params) => {
    //  var id = params["id"];
      if(this.id) {
        this.mandatoryQuestionnaireMasterService
          .getMandatoryQuestionnaireMaster(this.id)
          .then((response) => {
            this.item = response;

          });
      }
      else {
        this.item = new MandatoryQuestionnaireMasterModel();
        this.item.status = "ACTIVE";
      }
    //});
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  // onQuestionTypeListSelection(event) {
  //   this.item.type = event;
  // }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.mandatoryQuestionnaireMasterService
        .update(this.item)
        .then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
    } else {
      this.mandatoryQuestionnaireMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    //this.router.navigate(["generalmaster/mandatory-questionnaire"]);
	this.closeModal.emit();
  }

}
