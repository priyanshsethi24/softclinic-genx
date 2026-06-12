
import { AfterViewInit, Component, HostListener, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { CommonMethod, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { ResponseAnswerModel } from '../../models/answer-response-model';
import { NotesQuestionnaireModel, SubListTypeModel } from '../../models/notes-questionnaire-model';
import { NotesQuestionnaireService } from '../../services/notes-questionnaire-service';
import { ChildResponseComponent } from './child-response/child-response.component';
import { ResponseAnswerDetailComponent } from './response-answer-detail/response-answer-detail.component';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { SharedService } from '../../services/shared.service';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
@Component({
  selector: 'cpoe-notes-questionnaire-detail',
  templateUrl: './notes-questionnaire-detail.component.html',
  styleUrls: ['./notes-questionnaire-detail.component.scss']
})
export class NotesQuestionnaireDetailComponent implements OnInit, AfterViewInit {
  @ViewChild(ResponseAnswerDetailComponent, { static: false }) ResponseAnswerDetail: ResponseAnswerDetailComponent;
  @ViewChild(ChildResponseComponent, { static: false }) ChildResponseDetail: ChildResponseComponent;
  @ViewChild('cpoeresponseanswer', { static: false })
  public responseAnswerDetailComponent: ResponseAnswerDetailComponent;
  dropdownSettings: IDropdownSettings = {};
  jsonData: Array<{ id: any, displayName: string }>;
  @ViewChild('tableContent', { static: true }) tableModelContent: TemplateRef<any>;

  // listType = [
  //   { id: 'DOCTOR', displayName: 'Doctor' },
  //   { id: 'EMPLOYEE', displayName: 'Employee' },
  //   { id: 'SERVICE', displayName: 'Service' },
  //   { id: 'CUSTOMIZED', displayName: 'Customized' },
  //   { id: 'ITEM', displayName: 'Item' }
  // ];

  // SubListType = [
  //   { id: 1, name: 'SpecialityList', displayName: 'SpecialityList' },
  //   { id: 2, name: 'EmployeeList', displayName: 'EmployeeList' },
  //   { id: 3, name: 'ServiceType', displayName: 'ServiceType' },
  //   { id: 4, name: 'CategoryType', displayName: 'CategoryType' }
  // ];


  public childResponseAlreadyAddedFlag: boolean = false;
  item: NotesQuestionnaireModel;
  data: ResponseAnswerModel;
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "NOTES_QUESTIONNAIRE";
  fileList: FileList;

  @ViewChild("responseTypeDDL", { static: false })
  private responseTypeComponent: MatSelectComponent;
  @ViewChild('applicableGenderDDL', { static: false })
  public applicableGenderComponent: MatSelectComponent;
  public oldItem;
  public firstClickListOfValues = 0;
  public userSelectionPopUp = 'cancel';
  services: any[] = [];

  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    ResponseType: new FormControl("", Validators.required),
    ListType: new FormControl(null),
    SubListType: new FormControl(null),
    CustomizedInput: new FormControl(null),
    ApplicableGender: new FormControl("", Validators.required),
    Status: new FormControl(null),
    SupressInPrint: new FormControl(null),
    ShowAnswer: new FormControl(null),
    ShowNotes: new FormControl(null),
    ShowOmitAction: new FormControl(null),
    DrawingPadHeight: new FormControl(null),
    DrawingPadWidth: new FormControl(null),
    subListValue: new FormControl(null),
    responseAnswer: new FormGroup({
      listValue: new FormControl(null),
      response: new FormControl(null),
      uoM: new FormControl(null),
      havingChild: new FormControl(null),
      childResponse: new FormControl(null)
    }),
  });
  submitted = false;
  disable = true;
  gridDisable = true;
  responseAnswerformGroup: FormGroup;
  responseOrAnswer: boolean = true;
  subListTypeModel: any[] = [];
  showListTypes: boolean = false;
  showSubListTypes: boolean = false;
  showCustomizedInput: boolean = false;
  listType: string;
  SubListType: string
  isTableSelect: boolean = false;
  uomdisabled: boolean = true;
  specialityList: any;
  serviceList: any;
  itemList: any;
  modalReference: NgbModalRef;
  employeeType: any;

  constructor(private notesquestionnaireservice: NotesQuestionnaireService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public SharedService: SharedService,
    public commonmethod: CommonMethod) { }
  ngAfterViewInit(): void {
    this.ChildResponseDetail.Child.dataSource.data[0].forEach(element => {
      element.isEdit = true;
    });
  }
  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.SharedService.fetchOdataservicetypemasters("", "").then((res) => {
      this.serviceList = res.value;
    });
    this.SharedService.itemCategoriesFetchOdatsa("", "").then((res) => {
      this.itemList = res.value;
    });
    this.responseAnswerformGroup = this.formGroup.controls['responseAnswer'] as FormGroup;
    this.item = new NotesQuestionnaireModel();

    this.notesquestionnaireservice.fetch_Enum("AppointmentGender").then((response) => {
      this.applicableGenderComponent.setDataSource(response);
      this.item.applicableGender = "BOTH";
    });

    this.notesquestionnaireservice.fetch_Enum("ResponseType").then((response) => {
      this.responseTypeComponent.setDataSource(response);
    });
    this.SharedService.fetch_Enum_From_CPOEService("SpnoteDocEmpSrvList").then((response) => {
      this.listType = response;
    });
    this.SharedService.fetch_Enum_From_EmpService("EmployeeCategorys").then((response) => {
      this.employeeType = response;
    });

    this.SharedService.getspecialitylist("", "").then((res) => {
      this.specialityList = res.value;
    });

    if (this.item.responseType === 'TEXT' || this.item.responseType === 'MULTIPLEANSWERS') {
      this.item.responses = "";
    }

    if (this.item.responseType === 'DATEANDTIME') {
      this.item.responses = "";
    }

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.notesquestionnaireservice.getNotesQuestionnaire(id).then((response) => {
          this.item = response;
          this.formGroup.patchValue({
            ResponseType: this.item.responseType,
            ApplicableGender: this.item.applicableGender,
            ListType: this.item.subListValueType
          });

          if (response.showNotes == true) {
            this.item.showNotes = true;
          }
          else {
            this.item.showNotes = false;
          }

          if (response.showOmitAction == true) {
            this.item.showOmitAction = true;
          }
          else {
            this.item.showOmitAction = false;
          }
          if (this.item.subListValue && this.item.subListValue != undefined) {
            this.subListTypeModel = JSON.parse(this.item.subListValue);
            this.item.subListValue = JSON.parse(this.item.subListValue);
          } else {
            this.subListTypeModel = [];
          }
          // if(response.subListValue && response.subListValueType === "CUSTOMIZED") {
          //   var subList = JSON.parse(response.subListValue);
          //   this.item.subListValue = subList[0].displayName;
          // }
          if (this.item.responseType === "LISTOFVALUES") {
            this.showListTypes = true;
          } else {
            this.showListTypes = false;
          }

          if (this.item.responseType === "TABLE") {
            this.isTableSelect = true;
          } else {
            this.isTableSelect = false;
          }
          if (this.item.subListValueType != null || this.item.subListValueType != undefined) {
            this.showSubListTypes = true;
            this.customizeTypeChange(this.item.subListValueType);
          } else {
            this.showSubListTypes = false;
          }
          this.ResponseorAnswer();
        });
      }
      else {
        this.item = new NotesQuestionnaireModel();
        this.item.answerResponseDetails = new Array<ResponseAnswerModel>();
        this.item.status = "ACTIVE";
        this.subListTypeModel = Array<SubListTypeModel>();
      }
    });

    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: true,
      itemsShowLimit: 3,
      allowSearchFilter: true,
    };

  }

  onapplicableGenderSelectedChange(event) {
    this.item.applicableGender = event;
  }
  ResponseorAnswer() {
    if (this.item.responseType === 'MULTIPLEANSWERS') {
      this.responseAnswerDetailComponent.responseOrAnswerFlag = true;
      this.responseOrAnswer = false;
      this.uomdisabled = false;
      // this.responseAnswerDetailComponent.responseRequiredFlag = true;
      this.responseAnswerDetailComponent.ResponseGrid.controls['answerResponse'].enable()
      this.responseAnswerDetailComponent.ResponseGrid.controls['answerResponse'].setValidators([Validators.required])
      this.responseAnswerDetailComponent.ResponseGrid.controls['uom'].enable()

    }
    else {

      this.uomdisabled = true;
      this.responseOrAnswer = true;
      // this.responseAnswerDetailComponent.responseRequiredFlag = false;
      this.responseAnswerDetailComponent.ResponseGrid.controls['answerResponse'].disable()
      this.responseAnswerDetailComponent.ResponseGrid.controls['answerResponse'].setValidators(null)
      this.responseAnswerDetailComponent.ResponseGrid.controls['uom'].disable()
      this.responseAnswerDetailComponent.responseOrAnswerFlag = false;

    }
  }

  onresponsetypeSelectedChange(event) {
    // after confirmation
    // on cancel revert the old selected response type
    // alert box for cancel confirmation  

    this.oldItem = this.item.responseType;

    if (this.responseAnswerDetailComponent.Answer.dataSource.data.length > 0 && event == 'LISTOFVALUES') {
      var changeResponseType = this.translationService.translate("Common.AreYouSureYouWantToChangeResponseType");
      Swal.fire({
        title: 'Warning',
        text: changeResponseType,
        icon: 'question',
        cancelButtonText: "<label>Cancel</label>",
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: "Ok",
      }).then((result) => {
        if (result.value) {
          this.responseAnswerDetailComponent.Answer.dataSource.data = [];
          this.item.answerResponseDetails = [];
          // this.responseAnswerformGroup.get("listValue").setValidators([Validators.required]);
        }
        if (result.value == undefined) {
          this.item.responseType = this.oldItem;
          this.responseAnswerDetailComponent.Answer.refresh();
          this.formGroup.controls["ResponseType"].setValue(this.oldItem);
          // this.responseAnswerformGroup.get("listValue").setValidators(null);
          this.responseAnswerDetailComponent.disable = true;
        }
      });
    }

    this.item.responseType = event;
    this.gridDisable = true;
    // this.showListTypes = (event === 'LISTOFVALUES');
    if (event === "LISTOFVALUES") {
      this.showListTypes = true;
    } else {
      this.showListTypes = false;
    }

    if (event === "TABLE") {
      this.isTableSelect = true;
    } else {
      this.isTableSelect = false;
    }
    this.showSubListTypes = false;
    this.showCustomizedInput = false;


    if (this.item.responseType == 'LISTOFVALUES' || this.item.responseType == 'MULTIPLEANSWERS') {
      this.item.showAnswers = true;
      this.disable = false;
    }
    else {
      this.item.showAnswers = false;
      this.disable = true;
    }

    this.ResponseorAnswer();
    this.responseAnswerDetailComponent.item.responseType = event;
    this.responseAnswerDetailComponent.SetControllEnableDisable();
    this.ConditionalValidationListValue();
  }

  onValueChange(field, value) {
    // this.item[field] = value.target.value;
    // this.jsonData = [{
    //   id: value.target.value,
    //   displayName: value.target.value
    // }];
    // this.item.subListValue = JSON.stringify(this.jsonData);
  }
  ConditionalValidationListValue() {
    if (this.item.responseType === "LISTOFVALUES") {
      // this.responseAnswerformGroup.get("listValue").setValidators([Validators.required]);
      this.responseAnswerDetailComponent.Answer.dataSource.data = [];
    } else {
      // this.responseAnswerformGroup.get("listValue").setValidators(null);
    }
    // this.responseAnswerformGroup.get("listValue").updateValueAndValidity();
    this.responseAnswerformGroup.updateValueAndValidity();
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onItemSelect(selectedItem: any, isSelected: boolean) {
    if (selectedItem) {
      if (isSelected) {
        if (!this.subListTypeModel.some(i => i.id === selectedItem.id)) {
          this.subListTypeModel.push(selectedItem);
        }
      } else {
        const index = this.subListTypeModel.findIndex(i => i.id === selectedItem.id);
        if (index !== -1) {
          this.subListTypeModel.splice(index, 1);
        }
      }
      this.item.subListValue = JSON.stringify(this.subListTypeModel);
    }
  }

  onSelectAll(items: any) {
    this.subListTypeModel = [...items];
    this.item.subListValue = JSON.stringify(this.subListTypeModel);
  }

  onDeSelectAll() {
    this.subListTypeModel = [];
    this.item.subListValue = JSON.stringify(this.subListTypeModel);
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onShowanswerChange(item) {
    this.item.showAnswers = !item.showAnswers;
  }
  onShownoteChange(item, field) {
    this.item.showNotes = !item.showNotes;
  }
  onShowomitactionChange(item, field) {
    this.item.showOmitAction = !item.showOmitAction;
  }
  onSupressinprintChange(item) {
    this.item.supressInPrint = !item.supressinprint;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  customizeTypeChange(event: any) {
    if (this.item.subListValueType != event) {
      this.item.subListValue = null;
      this.SubListType = this.SubListType;
    }
    else {
      this.item.subListValue = this.item.subListValue;
    }
    if (event == 'DOCTOR') {
      this.SubListType = this.specialityList;
    }
    if (event == 'EMPLOYEE') {
      this.SubListType = this.employeeType;
    }
    if (event == 'SERVICE') {
      this.SubListType = this.serviceList;
    }
    if (event == 'ITEM') {
      this.SubListType = this.itemList;
    }

    // this.showCustomizedInput = (event === 'CUSTOMIZED');
    if (((event === 'DOCTOR') || (event === 'EMPLOYEE') || (event === 'SERVICE') || (event === 'ITEM'))) {
      this.showSubListTypes = true;
    } else {
      this.showSubListTypes = false;
    }
    this.item.subListValueType = event;
    this.responseAnswerDetailComponent.SetControllEnableDisable();
  }


  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    let tableData;
    this.notesquestionnaireservice.sendTableData.subscribe((value) => {
      tableData = value;
      if (value != null || value != undefined) {
        this.item.colNo = value.columns;
        this.item.colHeader = value.columnHeaders;
        this.item.rowNo = value.rows;
        this.item.rowHeader = value.rowHeaders;
      }

      console.log("TableData : -" + tableData);
    });

    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);

    try {
      this.formGroup.markAllAsTouched();

      if (this.item.responseType != null && this.item.responseType == 'TABLE' && tableData == null) {
        this.formValidationService.showFailerToast(this.translationService.translate('NotesQuestionnaire.TableConfigValidation'));
        (buttonElement as HTMLElement).removeAttribute('disabled');
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.item.responseType === 'LISTOFVALUES' || this.item.responseType === 'TEXT' || this.item.responseType === 'CALENDAR' || this.item.responseType === 'DRAWINGPADSMALL' || this.item.responseType === 'DRAWINGPADMEDIUM' || this.item.responseType === 'DRAWINGPADLARGE' || this.item.responseType === 'DATEANDTIME' || this.item.responseType === 'TABLE') {
        // this.responseAnswerformGroup.get("listValue").setValidators([Validators.required]);
        this.responseAnswerDetailComponent.Answer.dataSource.data = [];

      } else {
        if (this.responseAnswerDetailComponent.Answer.dataSource.data.length == 0) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.responserequired"));
          (buttonElement as HTMLElement).removeAttribute('disabled');
          (buttonElement as HTMLElement).removeAttribute('disabled');
          return;
        } else if (this.responseAnswerDetailComponent.Answer.isEditMode() || this.responseAnswerDetailComponent.checkDuplicate) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.gridresponse"));
          (buttonElement as HTMLElement).removeAttribute('disabled');
          (buttonElement as HTMLElement).removeAttribute('disabled');
          return;
        } else if (this.responseAnswerDetailComponent.responseAlreadyAddedFlag) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.inlinegridresponse"));
          (buttonElement as HTMLElement).removeAttribute('disabled');
          (buttonElement as HTMLElement).removeAttribute('disabled');
          return;
        }
      }
      if (typeof (this.item.subListValue) != 'string') {
        this.item.subListValue = JSON.stringify(this.item.subListValue);
      }
      this.item;
      this.submitted = true;
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute('disabled');
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }
      // if(event.columnHeaders) {
      //   this.item.colNo = event.columns;
      //   this.item.colHeader = event.columnHeaders;
      //   this.item.rowNo = event.rows;
      //   this.item.rowHeader = event.rowHeaders;
      // }

      if (this.item.id) {
        // this.jsonData = [{
        //   id: this.item.subListValue,
        //   displayName: this.item.subListValue
        // }];
        // console.log(this.jsonData)
        // if(this.item.subListValueType === "CUSTOMIZED") {
        //   this.item.subListValue = JSON.stringify(this.jsonData);
        // }
        this.item.responseListValues = this.ResponseAnswerDetail.item.responseListValues;

        this.notesquestionnaireservice.update(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.backToList();
          this.OnModalContentClose();
        }, (rejected: RejectedResponse) => {
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        // this.jsonData = [{
        //   id: this.item.subListValue,
        //   displayName: this.item.subListValue
        // }];
        // if(this.item.subListValueType === "CUSTOMIZED") {
        //   this.item.subListValue = JSON.stringify(this.jsonData);
        // }
        this.notesquestionnaireservice.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (buttonElement as HTMLElement).removeAttribute('disabled');
            this.backToList();
            this.OnModalContentClose();
          },
          (rejected: RejectedResponse) => {
            (buttonElement as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    }
    catch (error) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/notesquestionnaires"]);
  }

  OnModalContentClose() {
    this.modalReference.close();
    // this.discountEnableDisabled();
  }

  TableConfigModalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(this.tableModelContent, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }

  tableConfiguration() {
    this.TableConfigModalpopup();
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

}

