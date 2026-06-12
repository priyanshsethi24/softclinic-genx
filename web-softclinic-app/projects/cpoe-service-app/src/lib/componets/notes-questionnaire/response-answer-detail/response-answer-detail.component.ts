import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, MatSelectComponent, ResourceTranslationService, TableComponent } from 'pck-general-components';
import { ResponseAnswerModel } from '../../../models/answer-response-model';
import { ChildResponseModel } from '../../../models/child-response-model';
import { NotesQuestionnaireModel } from '../../../models/notes-questionnaire-model';
import { NotesQuestionnaireService } from '../../../services/notes-questionnaire-service';
import { SharedService } from '../../../services/shared.service';
import { ChildResponseComponent } from '../child-response/child-response.component';

@Component({
  selector: 'cpoe-response-answer-detail',
  templateUrl: './response-answer-detail.component.html',
  styleUrls: ['./response-answer-detail.component.scss']
})
export class ResponseAnswerDetailComponent implements OnInit {

  modalReference: NgbModalRef;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('childResponseDetailTableComponent', { static: false })
  private childResponseDetailTableComponent: ChildResponseComponent;
  // @ViewChild('childResponseDetailTableComponent', { static: true }) childResponseDetailTableComponent: ChildResponseComponent;
  @ViewChild('Answer', { static: true })
  public Answer: InlineEditableTableComponent;

  @ViewChild('listvalue', { static: true })
  public listvalue: MatSelectComponent;
  AnswerResponseData: CommonDropdownModel[] = [];
  @Input() item: NotesQuestionnaireModel;
  itemResponse: ResponseAnswerModel;
  @Input() data: ResponseAnswerModel[];
  @Input() info: ChildResponseModel[];
  @Input() responseAnswerformGroup: FormGroup;
  @Input() submitted: boolean;
  childResponseDetail: ChildResponseModel[];
  childOldResponseDetail: ChildResponseModel[];
  edititemIndex: number = 0;
  public saved_data = [];
  public tableComponent: TableComponent;
  ListValueData: CommonDropdownModel[] = [];
  UOMData: CommonDropdownModel[] = [];
  ResponseData: CommonDropdownModel[] = [];
  public errors: ErrorResponse[] = [];
  resTypedisabled: boolean = true;
  isEnableIsDefault: boolean = false;
  disable: boolean = true;
  gridDisable: boolean = true;
  closeResult: string;
  disablechild: boolean = true;
  showBranchDetail: boolean = false;

  responseOrAnswer: boolean = true;
  uomdisabled: boolean = true;

  responseOrAnswerFlag: boolean = false;
  responseRequiredFlag: boolean = false;
  responseAlreadyAddedFlag: boolean = false;

  public clickedOnValidateFunction: boolean = true;

  checkDuplicate: boolean = false;

  formGroup = new FormGroup({
    response: new FormControl(null),
    uoM: new FormControl(null)
  });

  ResponseGrid = new FormGroup({
    answerResponse: new FormControl(null),
    uom: new FormControl(null)
  });

  constructor(
    private notesquestionnaireservice: NotesQuestionnaireService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public modalService: NgbModal,
    private route: ActivatedRoute,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    this.formGroup = this.formGroup.controls['formGroup'] as FormGroup;
    //this.data = new ResponseAnswerModel[] = [];

    this.getUom();
    this.getListValues();
    this.bindcompo();

    this.item.uom = JSON.stringify(this.UOMData[0]);

    if(this.item.responseType === 'MULTIPLEANSWERS') {
      this.responseOrAnswerFlag = true;
      this.responseOrAnswer = false;
      this.uomdisabled = false;
      this.ResponseGrid.updateValueAndValidity();
    }
    else {
      this.responseOrAnswerFlag = false;
      this.responseOrAnswer = true;
      this.uomdisabled = true;
      this.ResponseGrid.updateValueAndValidity();
    }

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.notesquestionnaireservice.getNotesQuestionnaire(id).then((response) => {
          this.item = response;
          this.responseAnswerformGroup.patchValue({ uoM: this.item.uom });
          // this.listvalue.onSelectionChange(this.item.responseListValues);
          this.SetControllEnableDisable();


        });
      }
    });
    // this.Answer.createButton = true;

  }

  SetControllEnableDisable() {
    this.disable = true;
    this.gridDisable = true;
    this.uomdisabled = true;
    if(this.item.responseType === 'LISTOFVALUES') {
      this.disable = false;
      this.responseOrAnswer = true;
      this.ResponseGrid.updateValueAndValidity();
      this.getListValues();
      if(this.item.subListValueType != undefined || this.item.subListValueType != null) {
        this.disable = true;
      } else {
        this.disable = false;
      }
    }
    else if(this.item.responseType === 'TEXT' || this.item.responseType === 'MULTIPLEANSWERS') {
      this.gridDisable = false;
      // this.Answer.createButton = true;
      this.responseOrAnswer = false;
      this.uomdisabled = false;
    }
    else {
      this.disable = true;
      this.responseOrAnswer = true;
      this.uomdisabled = true;
      this.ResponseGrid.updateValueAndValidity();
    }
    this.ResponseGrid.updateValueAndValidity();
  }
  getListValues() {
    this.sharedService.fetch_Enum_From_CPOEService("ListOfValues").then((response) => {
      this.ListValueData = response;
    });
  }

  public bindcompo() {
    this.Answer.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data.sort((n1, n2) => {
          if(n1.sno > n2.sno) {
            return 1;
          }
          if(n1.sno < n2.sno) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })
    );


    // functino to check validation of inline grid on record save click
    this.Answer.validateRow = ((row: ResponseAnswerModel) => {

      var existingType1 = this.Answer.dataSource.data.filter((x) => x.response === row.response);
      if(existingType1[0].havingChildResponse == true && existingType1[0].childResponseDetail.length == 0) {
        return 'child response required';
      }
      var existingType = this.Answer.dataSource.data.filter((x) => x.response === row.response);

      if(existingType.length > 1) {
        // this.responseAlreadyAddedFlag = true;
        this.checkDuplicate = true;
        return 'Selected response already added.';
      } else if(existingType[0].response == "" || existingType[0].response == undefined) {
        return 'response or answer can not be blank.';
      }
      // this.responseAlreadyAddedFlag = false;
      this.checkDuplicate = false;
      return;
    });

    this.Answer.refresh();
  }


  getSRNumber() {
    let TableRecord = this.Answer.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.sno; }));
    }
    return srno + 1;
  }

  getUom() {
    this.sharedService.getUOMList("uomTypeId eq 'SOAPNOTESMEASUREMENTS'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.UOMData = response.value;
    });
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }
  public getData() {
    return this.Answer.dataSource.data;
  }

  getUomdata(id: string) {
    const item = this.UOMData.find(x => x.id === id);
    if (item) return item.displayName;
  }

  onRowEditBindData(event) {
    this.isEnableIsDefault = true;
  }
  get f() {
    return this.responseAnswerformGroup.controls;
  }

  onListvalueSelectedChange(id) {
    this.item.responseListValues = id;
  }
  onHavingChildResponseChange(event: any) {
    // if(event.havingChildResponse) {
    //   this.disablechild = false;
    // } else {
    //   this.disablechild = true;
    // }
  }

  public add() {
    let item1 = new ResponseAnswerModel;
    //let SrNo = this.getSRNumber();
    item1.sno = 0;
    item1.response = "";
    item1.id = undefined;
    item1.uom = undefined;
    item1.childResponse = false;
    this.isEnableIsDefault = false;
    item1.childResponseDetail = new Array<ChildResponseModel>();
    this.Answer.addItem(item1);
    item1.sno = this.getSRNumber();
  }
  //Child Response
  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }
  public openContact(content, event) {
    this.showBranchDetail = true;
    this.childOldResponseDetail = event.childResponseDetail;
    if(!event) {
      event = [];
    }
    this.childResponseDetail = event.childResponseDetail;
    this.modalReference = this.modalService.open(content, {
      size: "xl"
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {


      this.childResponseDetailTableComponent.save;
      // content._parentView.component.Answer.dataSource.data[0].childResponseDetail.forEach(element => {
      //   if (!element.isEdit) {
      //     content._parentView.component.Answer.dataSource.data[0].childResponseDetail.splice(content._parentView.component.Answer.dataSource.data[0].childResponseDetail.findIndex(e => e.id === undefined), 1);
      //   }
      // });

    });
  }
  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  onCloseModelPopup(event) {
    this.modalReference.close();
  }
}