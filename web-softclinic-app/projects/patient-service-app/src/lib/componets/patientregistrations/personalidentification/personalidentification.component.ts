import { CalendarDateFormatter } from 'angular-calendar';
import { Component, OnInit, OnChanges, SimpleChanges, Input, ViewChild } from "@angular/core";
import { PatientpersonalinfoModel } from "../../../models/patientpersonalinfo-model";
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from "pck-general-components";
import { PatientregistrationService } from "../../../services/patientregistration-service";
import { PatientpersonalidentificationdetailsModel } from '../../../models/patientpersonalidentificationdetails-model';
import { ErrorResponse } from 'pck-api';
import { SharedService } from '../../../services/shared.service';
import { FormControl, FormGroup, MaxLengthValidator, Validators } from '@angular/forms';

@Component({
  selector: "psa-personalidentification",
  templateUrl: "./personalidentification.component.html",
  styleUrls: ["./personalidentification.component.scss"],
})
export class PersonalidentificationComponent implements OnInit, OnChanges {
  @ViewChild('stateTable', { static: true })
  public tableComponent: InlineEditableTableComponent;

  @Input()
  item: PatientpersonalinfoModel = new PatientpersonalinfoModel();
  MaritalStatusData: CommonDropdownModel[] = [];
  NationalityData: CommonDropdownModel[] = [];
  ReligionData: CommonDropdownModel[] = [];
  OccupationData: CommonDropdownModel[] = [];
  OccupationDataDis: CommonDropdownModel[] = [];
  IdentificationTypeData: CommonDropdownModel[] = [];

  @Input()
  data: PatientpersonalidentificationdetailsModel[] = [];

  checkData: any = [];
  dataObj: any;

  public errors: ErrorResponse[] = [];

  formGroup = new FormGroup({
    MaritalStatus: new FormControl(null),
    Nationality: new FormControl(null),
    Religion: new FormControl(null),
    Occupation: new FormControl(null),
  });

  personalIdentificationform = new FormGroup({
    IdentificationTypeId: new FormControl("", Validators.required),
    IdentificationNo: new FormControl("", [Validators.required, Validators.maxLength(25)])
  });

  constructor(
    private patientregistrationservice: PatientregistrationService,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod) { }

  addCustomUser = (term) => ({ name: term });


  ngOnInit() {
    this.sharedService.getmaritalstatus()
      .then((response) => {
        response.forEach(element => {
          element.displayName = element.name;
        });
        this.MaritalStatusData = response;
      });
    this.sharedService.getCountyList("", "").then((response: any) => {
      this.NationalityData = response.value;
    });
    this.sharedService.getIdentificationType("", "").then((response: any) => {
      this.IdentificationTypeData = response.value;

    });
    this.sharedService
      .getreligionList("", "")
      .then((response: any) => {
        this.ReligionData = response.value;
      });
    this.sharedService
      .getoccupationlist("", "")
      .then((response: any) => {
        this.OccupationData = response.value;
      });

    this.bindcompo();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['item'] && this.item) {
      this.formGroup.patchValue({
        MaritalStatus: this.item.maritalStatusId,
        Nationality: this.item.nationalityId,
        Religion: this.item.religionId,
        Occupation: this.item.occupationId,
      });
    }
  }
  public bindcompo() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data.sort((n1, n2) => {
          if(n1.srNo > n2.srNo) {
            return 1;
          }
          if(n1.srNo < n2.srNo) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })
    );
    this.tableComponent.validateRow = ((row: PatientpersonalidentificationdetailsModel) => {
      var existingType = this.tableComponent.dataSource.data.filter((x) => x.identificationTypeId === row.identificationTypeId);
      if(existingType.length > 1) {
        return 'Selected Identification Type already added.';
      }
      return;
    });
    this.tableComponent.refresh();
  }
  nationalitySelection(event) {
    this.item.nationalityId = event;
  }
  maritalStatusIdSelection(event) {
    this.item.maritalStatusId = event;
  }
  onReligionDataSelection(event) {
    this.item.religionId = event;
  }
  OccupationDataSlection(event) {
    this.item.occupationId = event;
  }
  getIdentificationtypeName(id: string) {
    const item = this.IdentificationTypeData.find(x => x.id === id);
    if (item) return item.displayName;
  }

  public getData() {
    return this.tableComponent.dataSource.data;
  }
  public additem() {
    // let SrNo = this.getSRNumber();
    let item = new PatientpersonalidentificationdetailsModel();
    item.id = undefined;
    item.patientId = undefined;
    item.srNo = 0;
    item.identificationTypeId = undefined;
    item.identificationType = "";
    item.identificationNo = "";
    item.validTill = new Date();
    this.tableComponent.addItem(item);
    item.srNo = this.getSRNumber();
  }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
    // this.formValidationService.BindServerErrorsForInlineGrid(this.personalIdentificationform, errors);
  }

  clearItem() {
    this.item = new PatientpersonalinfoModel();
    this.tableComponent.dataSource.data = [];
  }


  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  getSRNumber() {
    let TableRecord = this.tableComponent.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
    }
    return srno + 1;
  }
}
