import { Component, ElementRef, HostListener, Input, OnInit, ViewChild, TemplateRef } from '@angular/core';
import { NotesQuestionnaireModel, SentencebuilderModel } from '../../models/sentencebuilder-model';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { SentenceBuilderService } from '../../services/sentence-builder-service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormValidationService, ResourceTranslationService, CommonDropdownModel, MatSelectComponent, Filter, CommonMethod } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';
import { SharedService } from '../../services/shared.service';
import { NgbModal, NgbModalOptions, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { catchError, debounceTime, distinctUntilChanged, map, merge } from 'rxjs/operators';
import { Observable, of, Subject } from 'rxjs';
import { SentenceBuildersComponent } from './sentence-builders.component'
import { SentenceToAppearModel } from '../../models/sentencetoappear-model';
import { SentenseToAppearComponent } from './sentense-to-appear/sentense-to-appear.component';
import { SentenceToAppearChildModel } from '../../models/sentencetoappearchild-model';
import { NotesQuestionnaireService } from '../../services/notes-questionnaire-service';
import { SoapnotestamplateService } from '../../services/soapnotestamplate-service';
import { TemplatesectionService } from '../../services/templatesection-service';

@Component({
  selector: 'cpoe-sentence-builder-detail',
  templateUrl: './sentence-builder-detail.component.html',
  styleUrls: ['./sentence-builder-detail.component.scss']
})
export class SentenceBuilderDetailComponent implements OnInit {
  @ViewChild('sectionOrBlockData', { static: true })
  public sectionOrBlockDataComponent: MatSelectComponent;

  @ViewChild('FromAgeUoMDDL', { static: true })
  public FromAgeUoMDDLComponent: MatSelectComponent;

  // Initialise module
  module: string = "SENTENCE_BUILDER";
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('sentenceBuildersComponent', { static: false }) sentenceBuildersComponent: SentenceBuildersComponent;
  @ViewChild('SentenseToAppearComponent', { static: false }) SentenseToAppearComponent: SentenseToAppearComponent;
  @ViewChild('sequencePopupModal', { static: true }) sequencePopupModal: TemplateRef<any>;

  item: SentencebuilderModel;
  edit: boolean = false
  // @Input() item: SentencebuilderModel[];

  submitted = false;
  sequenceNo: any;
  tenantId: any;
  // define drop down  
  templateTitleData: CommonDropdownModel[] = [];
  sentencebuilddata: Array<SentencebuilderModel>;
  existingSequenceNumbers: number[] = [];

  sectionOrBlockData: any[] = [];
  bodySystemData: CommonDropdownModel[] = [];
  questionData: CommonDropdownModel[] = [];
  NotesQue: NotesQuestionnaireModel = new NotesQuestionnaireModel();
  sentenceToAppear: SentenceToAppearModel = new SentenceToAppearModel();
  sentenceToAppearChild: SentenceToAppearChildModel = new SentenceToAppearChildModel();
  sentenceToAppearShowFlag: boolean = true;
  portletData: any;
  // define formGroup
  formGroup = new FormGroup({
    TemplateTitle: new FormControl("", Validators.required),
    SectionOrBlock: new FormControl("", Validators.required),
    BodySystem: new FormControl(null),
    Question: new FormControl("", Validators.required),
    SequenceNo: new FormControl("", Validators.required),
    Status: new FormControl("", Validators.required),
    TextBeforeAnswer: new FormControl(null, Validators.pattern("^[a-zA-Z0-9 ]+$")),
    TextAfterAnswer: new FormControl(null, Validators.pattern("^[a-zA-Z0-9 ]+$")),
    responseAnswer: new FormGroup({
      AnswerOrResponse: new FormControl(null, Validators.pattern("^[a-zA-Z0-9 ]+$")),
      BeforeResponse: new FormControl(null, Validators.pattern("^[a-zA-Z0-9 ]+$")),
      AfterResponse: new FormControl(null, Validators.pattern("^[a-zA-Z0-9 ]+$")),
      Sentence: new FormControl(null, Validators.pattern("^[a-zA-Z0-9 ]+$")),
      HasChildResponse: new FormControl(null),
      Srno: new FormControl(null)
    })
  });

  responseAnswerformGroup: FormGroup;

  constructor(private sentenceBuilderService: SentenceBuilderService,
    private soapnotestamplateService: SoapnotestamplateService,
    private notesquestionnaireservice: NotesQuestionnaireService,
    private router: Router,
    private route: ActivatedRoute,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private templatesectionService: TemplatesectionService,
    public modalService: NgbModal,
    public common: CommonMethod) { }

  ngbModalOptions: NgbModalOptions = {
    size: "lg"
  };
  step = 0;
  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.tenantId = this.common.getTokenValue("TenantId");
    this.responseAnswerformGroup = this.formGroup.controls['responseAnswer'] as FormGroup;
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.sentenceBuilderService.getSentenceBuilderMaster(id).then((response) => {
          this.item = response;
          console.log("Item", this.item)
          if (response.tenantId === this.tenantId) {
            this.edit = true;
          }
          else {
            this.edit = false;
          }
          this.formGroup.patchValue({
            TemplateTitle: this.item.templateTitle,
            SectionOrBlock: this.item.sectionOrBlock,
            BodySystem: this.item.bodySystem,
            Question: this.item.question
          });
          this.getTemplateName(response.templateTitle);
          this.onTemplateTitleSelection(this.item.templateTitle);
          if (this.item === undefined) {
            this.item = new SentencebuilderModel();
            this.item.sentenceToAppears = new Array<SentenceToAppearModel>();
          }
          if (this.item.templateTitle.toString() === "")
            this.item.templateTitle = undefined;
          if (this.item.sectionOrBlock.toString() === "")
            this.item.sectionOrBlock = undefined;
          if (this.item.bodySystem.toString() === "")
            this.item.bodySystem = undefined;
          if (this.item.question.toString() === "")
            this.item.question = undefined;

          if (this.item && this.item.sectionOrBlock && this.item.templateTitle) {
            this.sentenceBuilderService.getbysectionorblockid(this.item.sectionOrBlock, this.item.templateTitle).then((sequenceResponse) => {
              this.sentencebuilddata = sequenceResponse;
              this.existingSequenceNumbers = sequenceResponse.map(item => item.sequenceNo);
            });
          }

          if (this.item.question) {
            this.onQuestionDataSelection(this.item.question, false);
          }

        });
      } else {
        this.item = new SentencebuilderModel();
        this.item.status = "ACTIVE";
      }
    });


    this.templatesectionService.fetch_Enum("SoapType").then((response) => {
      this.FromAgeUoMDDLComponent.setDataSource(response);
    });
    this.soapnotestamplateService.TemplateList().then((response: any) => {
      // condition yes templateTitleData
      response.forEach(element => {
        element.displayName = element.name;
      });
      this.templateTitleData = response;

    });

    this.notesquestionnaireservice.fetchOdata("", "").then((response: any) => {
      this.questionData = response.value;
    });

    this.templatesectionService.fetchOdata("(sectionType eq 'QUESTIONANDANSWERS' or sectionType eq 'SYSTEMDESIGNEDCONTAINERWITHQUESTIONANDANSWERSTEMPLATEFORMDESIGNERCONTAINER') ", "").then((response: any) => {
      this.portletData = response.value;
    });
    let filter = new Filter

    // this.templatesectionService.getAllTemplatesections(filter, "", "QUESTIONANDANSWERS", "", this.item.templateTitle, "").then((response: any) => {
    //   if(response && response.body) {
    //     for(let i = 0; i < response.body.length; i++) {
    //       let tempData = {
    //         id: response.body[i].id,
    //         name: response.body[i].name,
    //         displayName: response.body[i].displayName,
    //       };
    //       this.sectionOrBlockData.push(tempData)
    //     }
    //   }
    // });
    // this.templatesectionService.getAllTemplatesections(filter, "", "SYSTEMDESIGNEDCONTAINERWITHQUESTIONANDANSWERSTEMPLATEFORMDESIGNERCONTAINER", "", this.item.templateTitle, "").then((response: any) => {
    //   if(response && response.body) {
    //     for(let i = 0; i < response.body.length; i++) {
    //       let tempData = {
    //         id: response.body[i].id,
    //         name: response.body[i].name,
    //         displayName: response.body[i].displayName,
    //       };
    //       this.sectionOrBlockData.push(tempData)
    //     }
    //   }
    // });

  }
  onTemplateTitleSelection(id) {
    this.item.templateTitle = id;
    this.getTemplateName(this.item.templateTitle);
    if (this.item.templateTitle) {
      this.soapnotestamplateService.getSoapnotestamplate(this.item.templateTitle).then((response: any) => {
        this.sectionOrBlockData = response.tamplatesectionblockdetail.filter(function (n) { return !this.has(n) }, new Set(this.portletData));
        this.sectionOrBlockDataComponent.setDataSource(this.sectionOrBlockData);
      });
    }
    else {
      this.sectionOrBlockData = [];
      this.sectionOrBlockDataComponent.setDataSource(this.sectionOrBlockData);
    }

  }
  onSectionOrBlockSelection(id) {
    this.item.sectionOrBlock = id;
    this.sentenceBuilderService.getbysectionorblockid(this.item.sectionOrBlock, this.item.templateTitle).then((response) => {
      this.sentencebuilddata = response;
      this.existingSequenceNumbers = response.map(item => item.sequenceNo);
    });

    this.templatesectionService
      .getTemplateSection(this.item.sectionOrBlock)
      .then((response) => {
        this.FromAgeUoMDDLComponent.selected = response.soapType;
        this.item.bodySystem = response.soapType;
      });

  }
  onQuestionDataSelection(id, param) {
    this.SentenseToAppearComponent.clearItem();
    this.item.question = id;
    this.sentenceBuilderService.getNotesQue(this.item.question).then((response) => {
      this.NotesQue = response;
      // if(this.item.sentenceToAppears === undefined) {
      //   this.item.sentenceToAppears = new Array<SentenceToAppearModel>();
      // }
      this.item.sentenceToAppears = new Array<SentenceToAppearModel>();
      // this.sentenceToAppear.sentenceToAppearChildren = new Array<SentenceToAppearChildModel>();
      // inline grid filled by response
      // this.sentenceToAppearShowFlag = true;
      this.NotesQue.answerResponseDetails.forEach((element) => {
        this.sentenceToAppear = new SentenceToAppearModel();
        this.sentenceToAppearChild = new SentenceToAppearChildModel();
        this.sentenceToAppear.srno = element.sno;
        this.sentenceToAppear.answerOrResponse = element.response;
        this.sentenceToAppear.beforeResponse = "";
        this.sentenceToAppear.afterResponse = "";
        this.sentenceToAppear.hasChildResponse = element.havingChildResponse;
        this.sentenceToAppear.sentence = "";
        this.sentenceToAppear.sentenceToAppearChildren = [];
        element.childResponseDetail.forEach((elementchild) => {
          this.sentenceToAppearChild = new SentenceToAppearChildModel();
          this.sentenceToAppearChild.srno = elementchild.sno;
          this.sentenceToAppearChild.answerOrResponse = elementchild.responseAnswer;
          this.sentenceToAppearChild.beforeResponse = "";
          this.sentenceToAppearChild.afterResponse = "";
          this.sentenceToAppearChild.sentence = "";
          this.sentenceToAppear.sentenceToAppearChildren.push(this.sentenceToAppearChild)
        });
        this.item.sentenceToAppears.push(this.sentenceToAppear)
        this.SentenseToAppearComponent.addItem(this.sentenceToAppear);
      });

      if (this.NotesQue.answerResponseDetails.length === 0) {
        this.sentenceToAppear = new SentenceToAppearModel();
        this.SentenseToAppearComponent.clearDate();
        // this.SentenseToAppearComponent.addItem(this.sentenceToAppear);
        // this.item.sentenceToAppears.push(this.sentenceToAppear)
      }

    });
  }
  onBodySystemSelection(id) {
    this.item.bodySystem = id;
  }
  onStatusChange(status) {
    this.item.status = status;
  }
  onNewRowSentenceBuidlerAddClick() {
    this.sentenceBuildersComponent.tableComponent.refresh();
  }

  onSpecimenDetailEdit(event: any) {
    this.openContact(this.content);
  }

  onSentenceNoChange(event) {
    this.sequenceNo = parseInt(event.value);

    if (this.existingSequenceNumbers.includes(this.sequenceNo)) {
      this.formGroup.controls['SequenceNo'].setErrors({ duplicate: true });
      this.formValidationService.showFailerToast('Sequence number already exists');
    } else {
      this.formGroup.controls['SequenceNo'].setErrors(null);
      this.item.sequenceNo = this.sequenceNo;
    }
  }

  openSequencePopup() {
    if (!this.sentencebuilddata || this.sentencebuilddata.length === 0) {
      this.formValidationService.showFailerToast('No existing sequence data found');
      return;
    }

    const modalRef = this.modalService.open(this.sequencePopupModal, {
      size: 'lg',
      backdrop: 'static'
    });
  }

  getSequenceData() {
    if (!this.sentencebuilddata) return [];

    return this.sentencebuilddata.map(item => ({
      sequenceNo: item.sequenceNo,
      displayName: item.notesQuestionnaire && item.notesQuestionnaire.length > 0 
        ? item.notesQuestionnaire[0].displayName 
        : 'N/A'
    }));
  }

  generateNextSequenceNo() {
    if (!this.existingSequenceNumbers || this.existingSequenceNumbers.length === 0) {
      return 1;
    }
    
    const maxSequence = Math.max(...this.existingSequenceNumbers);
    return maxSequence + 1;
  }

  setNextSequenceNo() {
    const nextSequence = this.generateNextSequenceNo();
    this.formGroup.controls['SequenceNo'].setValue(nextSequence);
    
    // Call existing validation method
    this.onSentenceNoChange({ value: nextSequence.toString() });
  }

  public openContact(content) {
    //this.content.find(x => x.id == id)
    const modal = this.modalService.open(content, {
      size: "lg",
    });
    modal.result.then(() => { console.log('When user closes'); }, () => {
      if (this.item.sentenceToAppears.length > 0) {
        this.item.sentenceToAppears.forEach(element => {
          // element.iseditmode = false;
        });
      }
    });
  }

  onBlurGenerateSentence() {
    this.SentenseToAppearComponent.getData();

    this.SentenseToAppearComponent.getData().forEach(element => {
      let tempSentence;
      tempSentence = this.formGroup.controls["TextBeforeAnswer"].value + " " + element.beforeResponse + " " + element.answerOrResponse + " " + element.afterResponse + " " + this.formGroup.controls["TextAfterAnswer"].value;
      element.sentence = tempSentence;
      this.item.textAfterAnswer = this.formGroup.controls["TextAfterAnswer"].value;
      this.item.textBeforeAnswer = this.formGroup.controls["TextBeforeAnswer"].value;
      element.sentenceToAppearChildren.forEach(elementChild => {
        let tempSentenceChild;
        tempSentenceChild = this.formGroup.controls["TextBeforeAnswer"].value + " " + elementChild.beforeResponse + " " + elementChild.answerOrResponse + " " + elementChild.afterResponse + " " + this.formGroup.controls["TextAfterAnswer"].value;
        elementChild.sentence = tempSentenceChild;
        this.item.textAfterAnswer = this.formGroup.controls["TextAfterAnswer"].value;
        this.item.textBeforeAnswer = this.formGroup.controls["TextBeforeAnswer"].value;
      });
    });
    this.SentenseToAppearComponent.refreshData();
  }

  onBackClick() {
    this.backToList();
  }
  private backToList() {
    this.router.navigate(["cpoe/sentencebuilder"]);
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
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.SentenseToAppearComponent.listOfValueTable.isEditMode()) {
      this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.SaveInlineGridOfAnswer"));
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (!this.item.bodySystem)
      this.item.bodySystem = "00000000-0000-0000-0000-000000000000";

    this.item.tenantId = this.tenantId;

    this.item.sentenceToAppears = this.SentenseToAppearComponent.getData();
    if (this.item.id && this.edit === true) {
      this.sentenceBuilderService.update(this.item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      }, (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      });
    } else {
      delete this.item.id; // Remove id property instead of setting to null
      this.sentenceBuilderService.create(this.item).then(
        () => {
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
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  getTemplateName(templatesection) {
    this.templateTitleData.forEach((element => {
      if (element.id == templatesection) {
        this.item.name = element.name;
      }
    }));
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      this.onBackClick();
    } else if (event.ctrlKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        const saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
        if (saveButton) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();
          const mockEvent = { target: saveButton, srcElement: saveButton };
          this.save(mockEvent);
        }
      }, 50);
    } else if (event.altKey && event.shiftKey && event.key === "X") {
      event.preventDefault();
      this.onBackClick();
    }
  }
}
