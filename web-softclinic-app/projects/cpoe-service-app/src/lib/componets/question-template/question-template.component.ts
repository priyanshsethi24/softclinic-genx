import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, InlineEditableTableColumnType, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { QuestiontemplateModel, tempquestionData } from '../../models/questiontemplate-model';
import { QuestiontemplateformService } from '../../services/questiontemplateform-service';
import { QuestiontemplateDetailComponent } from './questiontemplate-detail.component';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { QuestionmasterService } from '../../services/questionmaster-service';
import { MatTableDataSource } from '@angular/material/table';
import { QuestionmasterModel } from '../../models/questionmaster-model';
import { InlineEditableTableColumnComponent } from 'pck-general-components';

@Component({
  selector: 'cpoe-question-template',
  templateUrl: './question-template.component.html',
  styleUrls: ['./question-template.component.scss'],
})
export class QuestionTemplateComponent implements OnInit {
  @ViewChild("previewcontent", { static: true }) previewcontent: ElementRef;
  @ViewChild('formquestionsList', { static: true })
  public formquestionsList: InlineEditableTableComponent;

  public _columns: Array<InlineEditableTableColumnComponent> = [];
  public displayedColumns = [];
  public inlineEditableTableColumnType: typeof InlineEditableTableColumnType = InlineEditableTableColumnType;

  public dataSource: MatTableDataSource<any> = new MatTableDataSource<any>([]);

  @ViewChild('formTempletDetails', { static: false })
  public formTempletDetails: QuestiontemplateDetailComponent;

  item: QuestiontemplateModel = new QuestiontemplateModel();

  questionMaster: QuestionmasterModel = new QuestionmasterModel();
  temp: tempquestionData = new tempquestionData();

  formGroup = new FormGroup({
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    isdate: new FormControl(null),
    issign: new FormControl(null),
    reportheaderdetail: new FormControl(),
    headerdetail: new FormControl(),
    footerdetail: new FormControl(),
    reportfooterdetail: new FormControl()
    // questiontemplatedetail: new FormGroup({
    //   TemplateId: new FormControl(null),
    //   QuestionId: new FormControl(null),
    //   Orderby: new FormControl("", Validators.required),
    //   DefaultValue: new FormControl("", Validators.required)
    // })
  });


  submitted = false;
  private lastInserted: number[] = [];
  headerdata: SafeHtml;
  foooterdata: SafeHtml;
  reportheaderdata: SafeHtml;
  reportfooterdata: SafeHtml;
  data: object;
  TempArrayOfQuestion: Array<tempquestionData> = [];
  modal;
  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    private qusetiontempaletservice: QuestiontemplateformService,
    private questionMasterService: QuestionmasterService,
    public translationService: ResourceTranslationService,
    private sanitizer: DomSanitizer,
    public modalService: NgbModal) { }

  transform(value) {
    return this.sanitizer.bypassSecurityTrustHtml(value);
  }

  ngAfterContentInit() {
    this.displayedColumns = ["tempQuestion", "tempAnswerTtype"];
    if(this._columns) {
      this._columns.forEach((column) => {
        this.displayedColumns.push(column.dataValue);
      });

    }
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.qusetiontempaletservice.getQusetiontemplet(id).then((response) => {

          this.item = response;

          if(response.isDate == true) {
            this.item.isDate = true;

          }
          else {
            this.item.isDate = false;
          }

          if(response.isSign == true) {
            this.item.isSign = true;
          }
          else {
            this.item.isSign = false;
          }

        });
      }
      else {
        this.item = new QuestiontemplateModel();
        this.item.status = "ACTIVE";
        this.item.questiontemplatedetail = [];
      }
    });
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
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      this.item.questiontemplatedetail = this.formTempletDetails.getData();
      if(this.item.questiontemplatedetail == null || this.item.questiontemplatedetail.length <= 0 || this.item.questiontemplatedetail[0].questionId == undefined) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("QuestionTemplate.AddQuestion")
        );
        (button as HTMLElement).removeAttribute('disabled');
        return false;
      }

      var postItem: any = this.item;
      if(this.item.id) {
        this.qusetiontempaletservice.update(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.qusetiontempaletservice.create(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }
          ,
          (rejected: RejectedResponse) => {


            try {
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            } catch(error) {
              console.log(error);
            }
          }
        );
      }

    }
    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }

  }

  onStatusChange(item) {
    this.item.checked = !item.checked;
  }

  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '15rem',
    minHeight: '5rem',
    placeholder: 'Enter text here...',
    translate: 'no',
    customClasses: [
      {
        name: 'quote',
        class: 'quote',
      },
      {
        name: 'redText',
        class: 'redText'
      },
      {
        name: 'titleText',
        class: 'titleText',
        tag: 'h1',
      },
    ],

  };

  get f() {
    return this.formGroup.controls;
  }

  onchargeisdateChange(item) {
    this.item.isDate = !item.isDate;
  }

  onchargeissignChange(item) {
    this.item.isSign = !item.isSign;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/questiontemplate"]);
  }

  getPreview() {
    if (this.sanitizer.bypassSecurityTrustHtml(this.item.headerDetail) == undefined || this.item.headerDetail == undefined) {
      this.headerdata = "<div></div>";
    }
    else if (this.sanitizer.bypassSecurityTrustHtml(this.item.footerDetail) == undefined || this.item.footerDetail == undefined) {
      this.foooterdata = "<div></div>";
    }
    if (this.sanitizer.bypassSecurityTrustHtml(this.item.reportHeaderDetail) == undefined || this.item.reportHeaderDetail == undefined) {
      this.reportheaderdata = "<div></div>";
    }
    else if (this.sanitizer.bypassSecurityTrustHtml(this.item.reportFooterDetail) == undefined || this.item.reportFooterDetail == undefined) {
      this.reportfooterdata = "<div></div>";
    }
    else {
      this.headerdata = this.sanitizer.bypassSecurityTrustHtml(this.item.headerDetail);
      this.foooterdata = this.sanitizer.bypassSecurityTrustHtml(this.item.footerDetail);
      this.reportheaderdata = this.sanitizer.bypassSecurityTrustHtml(this.item.reportHeaderDetail);
      this.reportfooterdata = this.sanitizer.bypassSecurityTrustHtml(this.item.reportFooterDetail);
    }


    var QuestionsId = this.item.questiontemplatedetail.map(x => x.questionId);

    var questionMasterList: QuestionmasterModel[] = [];

    this.questionMasterService.fetchOdata("", "displayName,id,answerType,pickList").then((response: any) => {
      questionMasterList = response.value;
      for(var i = 0; i < QuestionsId.length; i++) {
        this.temp = new tempquestionData();

        const mainQuestion = questionMasterList.find(
          (x) => x.id === this.item.questiontemplatedetail[i].questionId
        );
        this.temp.tempQuestion = mainQuestion.displayName;
        this.temp.tempAnswerTtype = mainQuestion.answerType;
        this.temp.tempPickList = JSON.parse(mainQuestion.pickList);
        this.temp.tempOrderBy = this.item.questiontemplatedetail[i].orderBy;
        if(mainQuestion.answerType == "YESNO") {
          this.temp.defaultValue = this.item.questiontemplatedetail[i].defaultValue.toLocaleLowerCase();
        } else {
          this.temp.defaultValue = this.item.questiontemplatedetail[i].defaultValue;
        }
        this.TempArrayOfQuestion.push(this.temp);
        // console.log(this.temp);
      }

      if(this.TempArrayOfQuestion.length > 0) {
        this.TempArrayOfQuestion.sort(function (a, b) {
          return a.tempOrderBy - b.tempOrderBy;
        });
        this.dataSource.data = this.TempArrayOfQuestion;
        this.modal = this.modalService.open(this.previewcontent, {
          ariaLabelledBy: 'modal-basic-title',
          size: "lg",
        });

      }
      this.modal.result.then(() => { console.log('When user closes'); }, () => {
        if(this.TempArrayOfQuestion.length > 0) {
          this.TempArrayOfQuestion = [];
        }
      });
    });
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

}
