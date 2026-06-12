import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ErrorResponse } from 'pck-api';
import { InlineEditableTableComponent, CommonMethod } from 'pck-general-components';
import { SentenceToAppearModel } from '../../../models/sentencetoappear-model';
import { SentenceToAppearChildModel } from '../../../models/sentencetoappearchild-model';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cpoe-sentense-to-appear-child',
  templateUrl: './sentense-to-appear-child.component.html',
  styleUrls: ['./sentense-to-appear-child.component.scss']
})
export class SentenseToAppearChildComponent implements OnInit {
  @Input() maindata: SentenceToAppearModel;
  @Input() data: SentenceToAppearChildModel[] = new Array<SentenceToAppearChildModel>();
  @ViewChild('Child', { static: true })
  public Child: InlineEditableTableComponent;

  @ViewChild('answerResponseDetail', { static: false })
  public answerResponseDetail: SentenceToAppearModel;

  @Output() onCloseModel = new EventEmitter<any>();

  @Input() textBefore;
  @Input() textAfter;

  // UOMData: CommonDropdownModel[] = [];
  public errors: ErrorResponse[] = [];
  isEnableIsDefault: boolean = false;
  submitted: boolean;
  formGroup: FormGroup;

  constructor(private sharedService: SharedService,
    public common: CommonMethod) { }

  ngOnInit() {
    this.bindcompo();
    this.fetchData();
  }

  public fetchData() {
    this.Child.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.maindata.sentenceToAppearChildren);
      })
    );
  }

  public refreshData() {
    this.Child.refresh();
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }
  onRowEditBindData(event) {
    this.isEnableIsDefault = true;
  }
  public bindcompo() {
    this.Child.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data.sort((n1, n2) => {
          if(n1.srno > n2.srno) {
            return 1;
          }
          if(n1.srno < n2.srno) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })
    );
    this.Child.refresh();
  }
  getSRNumber() {
    let TableRecord = this.Child.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.sno; }));
    }
    return srno + 1;
  }
  public getData() {
    return this.Child.dataSource.data;
  }

  public addChild() {
    let item2 = new SentenceToAppearChildModel;
    let SrNo = this.getSRNumber();
    item2.srno = SrNo;
    item2.id = undefined;
    this.isEnableIsDefault = false;
    this.Child.addItem(item2);
  }

  public editChild() {
    let item2 = new SentenceToAppearChildModel;
    let SrNo = this.getSRNumber();
    item2.srno = SrNo;
    item2.id = undefined;
    this.isEnableIsDefault = false;
    this.Child.applyEdit(item2);
  }


  addchildResponse() {
    this.submitted = true;
    if(this.formGroup.invalid) {
      return;
    }
  }
  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.data = this.getData();
    this.onCloseModel.emit(true);
  }
  generateSentenceChild(currRow) {
    for(let i = 0; i < this.Child.dataSource.data.length; i++) {
      if(this.Child.dataSource.data[i].id == currRow.id) {
        let tempSentence;
        tempSentence = this.textBefore + " " + this.Child.dataSource.data[i].beforeResponse + " " + this.Child.dataSource.data[i].answerOrResponse + " " + this.Child.dataSource.data[i].afterResponse + " " + this.textAfter;
        currRow.sentence = tempSentence
      }
    }
  }
}

