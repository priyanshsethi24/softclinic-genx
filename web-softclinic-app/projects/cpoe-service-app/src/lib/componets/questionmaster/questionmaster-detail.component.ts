import { Component, HostListener, OnInit } from '@angular/core';
import { QuestionmasterModel } from '../../models/questionmaster-model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { QuestionmasterService } from '../../services/questionmaster-service';
import { CommonDropdownModel } from 'pck-general-components';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
@Component({
  selector: 'cpoe-questionmaster-detail',
  templateUrl: './questionmaster-detail.component.html',
  styleUrls: ['./questionmaster-detail.component.scss']
})
export class QuestionmasterDetailComponent implements OnInit {

  item: QuestionmasterModel = new QuestionmasterModel();
  disabled = false;
  ShowFilter = true;
  showAll = true;
  limitSelection = false;
  cities: Array<any> = [];
  selectedItems: Array<any> = [];
  dropdownSettings: IDropdownSettings = {};
  selectedOptions = [];
  checkedValues = [];
  picklist: Array<any> = [];

  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    //Question: new FormControl("", Validators.required),
    AnswerType: new FormControl("", Validators.required),
    // PickList: new FormControl()
  });
  submitted = false;
  anstype: string;
  public picklistselected = false;
  // selectedQuestion: string = '--Select AnswerType--';
  answertypeData: CommonDropdownModel[] = [];

  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "QUESTION";
  constructor(private questionmasterService: QuestionmasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.questionmasterService.fetch_Enum('AnswerType').then((response) => {

      this.answertypeData = response;

      //this.item.answerType;
    });
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.questionmasterService
          .getQuestionmaster(id)
          .then((response) => {
            this.item = response;
            this.item.answerType = response.answerType;

            //  this.selectedQuestion = response.answerType;
            if(response.answerType === "PICKLIST") {
              this.anstype = response.answerType;

              this.picklistselected = true;
              this.item.pickList = JSON.parse(response.pickList);
            }
            else {
              this.anstype = response.answerType;
              this.item.pickList = "";
            }
          });
      }
      else {
        this.item = new QuestionmasterModel();
        this.item.status = "ACTIVE";
      }
    });
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "item_id",
      textField: "item_text",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 2,
      allowSearchFilter: this.ShowFilter,
    };
  }

  get f() {
    return this.formGroup.controls;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      const fakeEvent = { target: document.createElement('button'), srcElement: document.createElement('button') };
      this.save(fakeEvent);
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      this.backToList();
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.backToList();
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);

    try {
      this.formGroup.markAllAsTouched();
      this.item.answerType = this.anstype;
      this.item;
      this.submitted = true;
      if(this.formGroup.invalid) {
        if ((this.item.name == "" || this.item.name == null || this.item.name == undefined) && (this.item.answerType == 'PICKLIST' && this.picklistselected == true && this.item.pickList == null)) {
          this.formGroup.controls['Name'].setValidators(Validators.required);
          this.formGroup.updateValueAndValidity();
        }
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.answerType == 'PICKLIST' && this.picklistselected == true && this.item.pickList == null) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("QuestionMaster.PickList")
        );
      }


      if(this.anstype == "PICKLIST") {
        var tempcondition = '"' + null + '"';
        if(this.item.pickList == tempcondition || this.item.pickList == "null" || this.item.pickList == null || this.item.pickList == "[]" || this.item.pickList.length < 1) {
          (button as HTMLElement).removeAttribute('disabled');
      return;
        }
        this.item.pickList = JSON.stringify(this.item.pickList);

      } else {
        this.item.pickList = JSON.stringify("");
      }
      if(this.item.id) {
        this.questionmasterService.update(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {

        this.questionmasterService.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    }
    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }

  }


  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/questionmaster"]);
  }
  addvalues() {
    return name;
  }

  selectChangeHandler(event) {
    this.anstype = event;
    if(this.anstype === "PICKLIST") {
      this.picklistselected = true;
      this.item.pickList = null;
    }
    if(this.anstype != "PICKLIST") {
      this.picklistselected = false;
    }
    console.log(this.picklistselected);
  }
  onItemSelect(item: any) {
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

}
