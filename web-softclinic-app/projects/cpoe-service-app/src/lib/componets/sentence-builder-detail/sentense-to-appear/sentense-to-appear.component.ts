import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, InlineEditableTableComponent, ResourceTranslationService, TableComponent, CommonMethod } from 'pck-general-components';
import { SentencebuilderModel } from '../../../models/sentencebuilder-model';
import { SentenceToAppearModel } from '../../../models/sentencetoappear-model';
import { SentenceToAppearChildModel } from '../../../models/sentencetoappearchild-model';
import { SharedService } from '../../../services/shared.service';
import { SentenseToAppearChildComponent } from '../sentense-to-appear-child/sentense-to-appear-child.component';

@Component({
  selector: 'cpoe-sentense-to-appear',
  templateUrl: './sentense-to-appear.component.html',
  styleUrls: ['./sentense-to-appear.component.scss']
})
export class SentenseToAppearComponent implements OnInit {

  modalReference: NgbModalRef;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('childResponseDetailTableComponent', { static: false }) childResponseDetailTableComponent: SentenseToAppearChildComponent;
  @ViewChild('listOfValueTable', { static: true }) public listOfValueTable: InlineEditableTableComponent;
  AnswerResponseData: CommonDropdownModel[] = [];
  @Input() item: SentencebuilderModel;
  itemResponse: SentenceToAppearModel;
  @Input() data: SentenceToAppearModel[];
  @Input() info: SentenceToAppearChildModel[];
  // @Input() responseAnswerformGroup: FormGroup;
  @Input() submitted: boolean;

  @Input() textBefore;
  @Input() textAfter;

  childResponseDetail: SentenceToAppearChildModel[];
  edititemIndex: number = 0;

  public tableComponent: TableComponent;
  ListValueData: CommonDropdownModel[] = [];
  UOMData: CommonDropdownModel[] = [];
  ResponseData: CommonDropdownModel[] = [];
  public errors: ErrorResponse[] = [];
  resTypedisabled: boolean = true;
  isEnableIsDefault: boolean = false;
  disable: boolean = true;
  closeResult: string;
  sentenceToAppearChildren = new Array<SentenceToAppearChildModel>();
  // formGroup = new FormGroup({
  //   response: new FormControl(null),
  //   uoM: new FormControl(null)
  // })

  constructor(
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public modalService: NgbModal,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    // this.formGroup = this.formGroup.controls['formGroup'] as FormGroup;
    //this.data = new ResponseAnswerModel[] = [];

    this.getUom();
    this.getParameterType();
    this.bindcompo();
  }

  getParameterType() {
    this.sharedService.fetch_Enum_From_CPOEService("VitalSignParameterTypes").then((response) => {
      this.ListValueData = response;
    });
  }

  public bindcompo() {
    this.listOfValueTable.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data?.sort((n1, n2) => {
          if(n1.srno > n2.srno) {
            return 1;
          }
          if(n1.srno < n2.srno) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData ?? []);
      })
    );
    this.listOfValueTable.refresh();
  }
  getSRNumber() {
    let TableRecord = this.listOfValueTable.dataSource.data;
    let srno = 0;
    if(this.listOfValueTable.dataSource.data.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.sno; }));
    }
    return srno + 1;
  }

  getUom() {
    this.sharedService.getUOMList("", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.UOMData = response.value;
    });
  }

  // public geterror(rowIndex: number, fieldName: String): string {
  //   if(this.errors && this.errors.length > 0) {
  //     var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
  //     if (error) return error.message;
  //   }
  //   return '';
  // }
  public getData() {
    return this.listOfValueTable.dataSource.data;
  }

  public refreshData() {
    this.listOfValueTable.refresh();
  }

  public clearDate() {
    this.listOfValueTable.dataSource.data = [];
  }

  getUomdata(id: string) {
    const item = this.UOMData.find(x => x.id === id);
    if (item) return item.displayName;
  }

  onRowEditBindData(event) {
    this.isEnableIsDefault = true;
  }
  // get f() {
  //   return this.responseAnswerformGroup.controls;
  // }
  public add() {
    let item1 = new SentenceToAppearModel;
    // let SrNo = this.getSRNumber();
    item1.srno = 0;
    item1.id = undefined;
    item1.childResponse = false;
    this.isEnableIsDefault = false;
    item1.sentenceToAppearChildren = new Array<SentenceToAppearChildModel>();
    this.listOfValueTable.addItem(item1);
    item1.srno = this.getSRNumber();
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
  public openContact(content, event, row) {
    if(!event) {
      event = [];
    }
    this.sentenceToAppearChildren = new Array<SentenceToAppearChildModel>();
    for(var i = 0; i < row.sentenceToAppearChildren.length; i++) {
      this.sentenceToAppearChildren.push(row.sentenceToAppearChildren[i]);
    }

    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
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
  public addItem(sentenseToAppear: any) {
    // this.data = [];    
    if(sentenseToAppear.sentenceToAppearChildren != undefined) {
      if(sentenseToAppear.sentenceToAppearChildren.length != 0) {
        // sentenseToAppear.sentenceToAppearChildren.forEach(childData => {
        //   this.sentenceToAppearChildren.push(childData)
        // });
        for(let i = 0; i < sentenseToAppear.sentenceToAppearChildren.length; i++) {
          this.sentenceToAppearChildren.push(sentenseToAppear.sentenceToAppearChildren[i]);
        }
      }
      if (this.childResponseDetailTableComponent)
        this.childResponseDetailTableComponent.bindcompo();
    }
    this.data.push(sentenseToAppear);
    this.bindcompo();
  }
  public clearItem() {
    this.data = [];
  }
  setSentense(event, event1, event2) {
    if(this.itemResponse === undefined) {
      this.itemResponse = new SentenceToAppearModel();
      this.itemResponse.sentence = "";
    }
    this.itemResponse.sentence += event;
    this.itemResponse.sentence += " ";
    this.itemResponse.sentence += event1;
    this.itemResponse.sentence += " ";
    this.itemResponse.sentence += event2;
    return this.itemResponse.sentence
  }
  generateSentence(currRow) {
    for(let i = 0; i < this.data.length; i++) {
      if(this.data[i].id == currRow.id) {
        let tempSentence;
        tempSentence = this.textBefore + " " + this.data[i].beforeResponse + " " + this.data[i].answerOrResponse + " " + this.data[i].afterResponse + " " + this.textAfter;
        currRow.sentence = tempSentence
      }
    }
    this.listOfValueTable.refresh();
  }
}
