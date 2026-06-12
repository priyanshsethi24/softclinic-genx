import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, InlineEditableTableComponent, ResourceTranslationService, CommonMethod } from 'pck-general-components';
import { ReferenceRangeModel } from '../../models/reference-range-model';
import { SharedService } from '../../services/shared.service';
import { VitalMasterService } from '../../services/vital-master-service';

@Component({
  selector: 'cpoe-reference-range-detail',
  templateUrl: './reference-range-detail.component.html',
  styleUrls: ['./reference-range-detail.component.scss']
})
export class ReferenceRangeDetailComponent implements OnInit {

  @ViewChild('referenceRangeTable', { static: true }) public referenceRangeTable: InlineEditableTableComponent;

  @Input()
  item: ReferenceRangeModel;
  @Input()
  referenceRangeformGroup: FormGroup;
  @Input()
  formGroup: FormGroup;
  @Input() submitted: boolean;

  @Output() onChangeGenderAge = new EventEmitter<any>();

  GenderData: CommonDropdownModel[] = [];
  AgeFromUOMData: CommonDropdownModel[] = [];
  AgeToUOMData: CommonDropdownModel[] = [];
  UOMData: CommonDropdownModel[] = [];

  @Input() ageWiseVitalMaster: boolean = false;
  @Input() genderWiseVitalMaster: boolean = false;

  uomFlag: boolean = false;
  minmaxEnable: boolean = false;

  public errors: ErrorResponse[] = [];
  RequiredBankDetail = false;
  Vendorgrid = false;

  ReferenceGrid = new FormGroup({
    gender: new FormControl(null),
    ageFrom: new FormControl(null),
    ageUom: new FormControl(null),
    ageTo: new FormControl(null),
    unitOfMeasurement: new FormControl(null),
    minimumValue: new FormControl(null),
    maximumValue: new FormControl(null),
    uom: new FormControl(null),
    status: new FormControl(null),
  });
  public checkDuplicate: boolean = false;

  constructor(private VitalMasterService: VitalMasterService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public common: CommonMethod
  ) {
  }
  addCustomUser = (term) => ({ name: term });
  ngOnInit() {
    this.disableAllFieldsonStart();
    this.Vendorgrid = true;
    this.sharedService.fetch_Enum_From_PatientService("Gender").then((response) => {
      this.GenderData = response;
    });

    this.sharedService.getDurationUOMList("uomTypeId eq 'AGEDURATION'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.AgeFromUOMData = response.value;
      this.AgeToUOMData = response.value;
      //   this.UOMData = response.value;
    });
    this.sharedService.getDurationUOMList("uomTypeId eq 'VITALSIGNS'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });

      this.UOMData = response.value;
    });
    this.bindcompo();
  }
  onGenderSelection(id) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {
      this.item.gender = id;
    }


  }
  disableAllFieldsonStart() {
    this.ReferenceGrid.controls["gender"].disable();
    this.ReferenceGrid.controls["ageFrom"].disable();
    this.ReferenceGrid.controls["ageUom"].disable();
    this.ReferenceGrid.controls["ageTo"].disable();
    this.ReferenceGrid.controls["unitOfMeasurement"].disable();
    this.ReferenceGrid.controls["minimumValue"].disable();
    this.ReferenceGrid.controls["maximumValue"].disable();
    this.ReferenceGrid.controls["uom"].disable();
  }
  getGender(id: string) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {

      return this.GenderData.find(x => x.id === id).displayName;
    }


  }
  getAgeToUOM(id: string) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {
      return this.AgeToUOMData.find(x => x.id === id).displayName;
    }
  }
  getAgeFromUOM(id: string) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {
      return this.AgeFromUOMData.find(x => x.id === id).displayName;
    }

  }
  getUOM(id: string) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {
      // return this.UOMData.find(x => x.id === id).displayName;
      var UOMdata = this.UOMData.find(x => x.id === id);
      if(UOMdata) {
        return UOMdata.displayName;
      } else {
        return "";
      }
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  public bindcompo() {
    this.referenceRangeTable.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.item);
      })
    );
    this.referenceRangeTable.validateRow = ((row: ReferenceRangeModel) => {
      this.ReferenceGrid.markAllAsTouched();
      if(!this.ageWiseVitalMaster && !this.genderWiseVitalMaster) {
        return 'Please select Age Wise or Gender Wise under Reference Range';
      }

      if(!!row.minimumValue || !!row.maximumValue) {
        this.ReferenceGrid.controls["uom"].enable();
        this.ReferenceGrid.controls["uom"].setValidators([Validators.required]);
      } else {
        this.ReferenceGrid.controls["uom"].setValidators(null);
        this.ReferenceGrid.controls["uom"].disable();
      }
      if(this.genderWiseVitalMaster && this.ageWiseVitalMaster) {
        var existingType = this.referenceRangeTable.dataSource.data.filter((x) => x.gender === row.gender
          && x.minimumValue === row.minimumValue && x.maximumValue === row.maximumValue && x.uom === row.uom
          && x.ageFrom === row.ageFrom && x.ageUom === row.ageUom
          && x.ageTo === row.ageTo && x.unitOfMeasurement === row.unitOfMeasurement);
        if(existingType.length > 1) {
          this.checkDuplicate = true;
          return 'Selected reference already added.';
        } else {
          this.checkDuplicate = false;
        }
      }
      if(this.genderWiseVitalMaster) {
        if(row.gender == "00000000-0000-0000-0000-000000000000") {
          return "Gender is Required";
        }
        if(row.minimumValue <= 0 || row.minimumValue >= row.maximumValue || row.minimumValue == null) {
          return "Minimum value is Required (Gretar than 0 and less than maximum value)";
        }
        if(row.maximumValue <= 0 || row.minimumValue >= row.maximumValue || row.maximumValue == null) {
          return "Maximum Value Required (Gretar than 0 and minimum value)";
        }
        if(row.uom == "00000000-0000-0000-0000-000000000000" && row.maximumValue && row.minimumValue) {
          return 'UOM is required';
        }
        var existingType = this.referenceRangeTable.dataSource.data.filter((x) => x.gender === row.gender
          && x.minimumValue === row.minimumValue && x.maximumValue === row.maximumValue && x.uom === row.uom);
        if(existingType.length > 1) {
          return 'Selected reference already added.';
        }
        if (row.minimumValue > row.maximumValue)
          return 'Invalid Value (Maximum Value or Maximum Value)';

      }
      if(this.ageWiseVitalMaster) {
        var existingType = this.referenceRangeTable.dataSource.data.filter((x) => x.ageFrom === row.ageFrom && x.ageUom === row.ageUom
          && x.ageTo === row.ageTo && x.unitOfMeasurement === row.unitOfMeasurement && x.minimumValue === row.minimumValue &&
          x.maximumValue === row.maximumValue && x.uom === row.uom);
        if(existingType.length > 1) {
          return 'Selected reference already added.';
        }
        if(row.ageUom == "00000000-0000-0000-0000-000000000000" && row.ageFrom) {
          return 'UOM is required';
        }
        if(row.unitOfMeasurement == "00000000-0000-0000-0000-000000000000" && row.ageTo) {
          return 'UOM is required';
        }
        if(row.ageFrom <= 0 || row.ageFrom >= row.ageTo || row.ageFrom == null) {
          return "AgeFrom value is Required (Gretar than 0 and less than AgeTo value)";
        }
        if(row.ageTo <= 0 || row.ageFrom >= row.ageTo || row.ageTo == null) {
          return "AgeTo Value Required (Gretar than 0 and AgeFrom value)";
        }
        if(row.minimumValue <= 0 || row.minimumValue >= row.maximumValue || row.minimumValue == null) {
          return "Minimum value is Required (Gretar than 0 and less than maximum value)";
        }
        if(row.maximumValue <= 0 || row.minimumValue >= row.maximumValue || row.maximumValue == null) {
          return "Maximum Value Required (Gretar than 0 and minimum value)";
        }
        if(row.uom == "00000000-0000-0000-0000-000000000000" && row.maximumValue && row.minimumValue) {
          return 'UOM is required';
        }
      }
      // validation to check blank row 
      if(row.ageFrom == 0 && row.ageTo == 0 && row.ageUom == "" && row.gender == "" &&
        row.id == undefined && row.maximumValue == 0 && row.minimumValue == 0 &&
        row.referenceRangeId == undefined && row.unitOfMeasurement == "" && row.uom == "") {
        return 'reference can not be blank';
      }
    });

    this.referenceRangeTable.refresh();

  }


  public getData() {
    return this.referenceRangeTable.dataSource.data;
  }

  public additem() {
    let item = new ReferenceRangeModel();

    item.id = undefined;
    item.referenceRangeId = undefined;
    item.gender = "";
    item.ageFrom = 0;
    item.ageUom = "00000000-0000-0000-0000-000000000000";
    item.ageTo = 0;
    item.unitOfMeasurement = "00000000-0000-0000-0000-000000000000";
    item.minimumValue = undefined;
    item.maximumValue = undefined;
    item.uom = "00000000-0000-0000-0000-000000000000";
    item.status = true;

    this.referenceRangeTable.addItem(item);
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

  public fetchData() {
    this.referenceRangeTable.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.item);
      })
    );
  }



  formatTypeChange(row: ReferenceRangeModel) {
    row.uom = '00000000-0000-0000-0000-000000000000';
    if(row.minimumValue > 0 && row.maximumValue > 0) {
      //enable flag
      this.uomFlag = true;
    } else {
      //disable flag
      this.uomFlag = false;
    }
  }

  ageWiseChange() {
    this.ageWiseVitalMaster = !this.ageWiseVitalMaster;
    this.onChangeGenderAge.emit({ Name: "agewise", check: this.ageWiseVitalMaster });

    if(this.ageWiseVitalMaster == true || this.genderWiseVitalMaster == true) {
      this.minmaxEnable = true;
      this.ReferenceGrid.controls["minimumValue"].enable();
      this.ReferenceGrid.controls["maximumValue"].enable();
      this.ReferenceGrid.controls["minimumValue"].setValidators([Validators.required]);
      this.ReferenceGrid.controls["maximumValue"].setValidators([Validators.required]);
    } else {
      this.minmaxEnable = false;
      this.ReferenceGrid.controls["minimumValue"].setValidators(null);
      this.ReferenceGrid.controls["maximumValue"].setValidators(null);
      this.ReferenceGrid.controls["minimumValue"].disable();
      this.ReferenceGrid.controls["maximumValue"].disable();
    }
    if(this.ageWiseVitalMaster == true) {
      this.ReferenceGrid.controls["ageFrom"].enable();
      this.ReferenceGrid.controls["ageUom"].enable();
      this.ReferenceGrid.controls["ageTo"].enable();
      this.ReferenceGrid.controls["unitOfMeasurement"].enable();
      this.ReferenceGrid.controls["ageFrom"].setValidators([Validators.required]);
      this.ReferenceGrid.controls["ageUom"].setValidators([Validators.required]);
      this.ReferenceGrid.controls["ageTo"].setValidators([Validators.required]);
      this.ReferenceGrid.controls["unitOfMeasurement"].setValidators([Validators.required]);
    } else {
      this.ReferenceGrid.controls["ageFrom"].setValidators(null);
      this.ReferenceGrid.controls["ageUom"].setValidators(null);
      this.ReferenceGrid.controls["ageTo"].setValidators(null);
      this.ReferenceGrid.controls["unitOfMeasurement"].setValidators(null);
      this.ReferenceGrid.controls["ageFrom"].disable();
      this.ReferenceGrid.controls["ageUom"].disable();
      this.ReferenceGrid.controls["ageTo"].disable();
      this.ReferenceGrid.controls["unitOfMeasurement"].disable();
    }
  }
  genderWiseChange() {
    this.genderWiseVitalMaster = !this.genderWiseVitalMaster
    this.onChangeGenderAge.emit({ Name: "genderwise", check: this.genderWiseVitalMaster });
    if(this.genderWiseVitalMaster == true || this.ageWiseVitalMaster == true) {
      this.minmaxEnable = true;
      this.ReferenceGrid.controls["minimumValue"].enable();
      this.ReferenceGrid.controls["maximumValue"].enable();
      this.ReferenceGrid.controls["minimumValue"].setValidators([Validators.required]);
      this.ReferenceGrid.controls["maximumValue"].setValidators([Validators.required]);
    } else {
      this.minmaxEnable = false;
      this.ReferenceGrid.controls["minimumValue"].setValidators(null);
      this.ReferenceGrid.controls["maximumValue"].setValidators(null);
      this.ReferenceGrid.controls["minimumValue"].disable();
      this.ReferenceGrid.controls["maximumValue"].disable();
    }
    if(this.genderWiseVitalMaster == true) {
      this.ReferenceGrid.controls["gender"].enable();
      this.ReferenceGrid.controls["gender"].setValidators([Validators.required]);
    } else {
      this.ReferenceGrid.controls["gender"].setValidators(null);
      this.ReferenceGrid.controls["gender"].disable();
    }
  }
}