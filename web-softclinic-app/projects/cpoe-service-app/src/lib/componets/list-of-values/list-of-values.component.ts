import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ErrorResponse } from 'pck-api';
import { CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { ListOfValuesModel } from '../../models/list-of-values-model';
import { SharedService } from '../../services/shared.service';
import { VitalMasterService } from '../../services/vital-master-service';

@Component({
  selector: 'cpoe-list-of-values',
  templateUrl: './list-of-values.component.html',
  styleUrls: ['./list-of-values.component.scss']
})
export class ListOfValuesComponent implements OnInit {


  @ViewChild('listOfValueTable', { static: true }) public listOfValueTable: InlineEditableTableComponent;

  @Input()
  item: ListOfValuesModel;
  @Input()
  ListOfValuesGroup: FormGroup;
  @Input()
  formGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() isScroe: boolean = false;

  public errors: ErrorResponse[] = [];
  public checkDuplicate: boolean = false;
  public invalidInlineFlagListOfValues = 0;
  public invalidInlineRowNumber = 0;

  RequiredBankDetail = false;
  Vendorgrid = false;

  listOfValueGridForm = new FormGroup({
    code: new FormControl(null),
    name: new FormControl(null),
    score: new FormControl(null),
    isDefault: new FormControl(null),
    status: new FormControl(null),
  });


  constructor(private VitalMasterService: VitalMasterService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public common: CommonMethod
  ) {
  }
  addCustomUser = (term) => ({ name: term });
  ngOnInit() {
    this.Vendorgrid = true;
    this.bindcompo();
    this.listOfValueGridForm.updateValueAndValidity();
  }

  get f() {
    return this.formGroup.controls;
  }

  public bindcompo() {
    this.listOfValueTable.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.item);
      })
    );

    // validate of inline grid starts
    this.listOfValueTable.validateRow = ((row: ListOfValuesModel) => {

      var existingRow = this.listOfValueTable.dataSource.data.filter((x) => x.code === row.code &&
        x.name === row.name && x.score === row.score && x.isDefault === row.isDefault && x.status === row.status);
      if(existingRow.length > 1) {
        this.checkDuplicate = true;
        return 'Selected List of Values already added.';
      } else {
        this.checkDuplicate = false;
      }
      if(existingRow[0].code == "" || existingRow[0].code == null || existingRow[0].code == undefined) {
        return 'code can not be blank.';
      }
      if(existingRow[0].name == "" || existingRow[0].name == null || existingRow[0].name == undefined) {
        return 'name can not be blank.';
      }
      if ((existingRow[0].score == "" || existingRow[0].score == null || existingRow[0].score < 0 || existingRow[0].score == undefined) && this.isScroe == false) {
        return 'score must be greater than 0.';
      }
      return;
    });

    this.listOfValueTable.refresh();

  }

  public getData() {
    return this.listOfValueTable.dataSource.data;
  }

  public additem() {
    // let SrNo = this.getSRNumber();
    let item = new ListOfValuesModel();
    item.srno = 0;
    item.id = undefined;
    item.listOfValueId = undefined;
    item.code = "";
    item.name = "";
    item.score = 0;
    item.isDefault = false;
    item.status = true;
    this.listOfValueTable.addItem(item);
    item.srno = this.getSRNumber();
  }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  getSRNumber() {
    let TableRecord = this.listOfValueTable.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srno; }));
    }
    return srno + 1;
  }


}
