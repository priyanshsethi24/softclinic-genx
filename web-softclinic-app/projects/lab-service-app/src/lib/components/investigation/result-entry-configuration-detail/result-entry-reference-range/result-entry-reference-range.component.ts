import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ErrorResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { ResultEntryReferenceRange } from '../../../../models/result-entry-reference-range';
import { InvestigationResultEntryConfigurationDetail } from '../../../../models/investigation-result-entry-configuration-detail';
import { SharedService } from '../../../../services/shared.service';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../../utilities/swal-loader-utility';
import { InvestigationResultTypeService } from '../../../../services/investigation-result-type-service';
@Component({
  selector: 'lab-result-entry-reference-range',
  templateUrl: './result-entry-reference-range.component.html',
  styleUrls: ['./result-entry-reference-range.component.scss']
})
export class ResultEntryReferenceRangeComponent implements OnInit, OnChanges {
  @ViewChild('referenceRangeTable', { static: true }) public referenceRangeTable: InlineEditableTableComponent;
  @Input() item: InvestigationResultEntryConfigurationDetail;
  @Input() formGroup: FormGroup;
  @Input() disableAllFields: boolean = false;

  ResultEntryReferenceRange = new FormGroup({
    gender: new FormControl(null),
    ageFrom: new FormControl(null),
    ageFromUom: new FormControl(null),
    ageTo: new FormControl(null),
    ageToUom: new FormControl(null),
    rangeType: new FormControl(null),
    rangeFrom: new FormControl(null),
    rangeTo: new FormControl(null),
    uom: new FormControl(null),
    sequence: new FormControl(null),
    printReferenceRange: new FormControl(null)
  });

  GenderData: CommonDropdownModel[] = [];
  AgeFromUOMData: CommonDropdownModel[] = [];
  AgeToUOMData: CommonDropdownModel[] = [];
  UOMData: CommonDropdownModel[] = [];
  RangeTypeData: CommonDropdownModel[] = [];
  customeClassMargin1: boolean = false;
  showCreateButton: boolean = false;

  public errors: ErrorResponse[] = [];

  get f() {
    var fg = this.formGroup.controls['resultEntryReferenceRange'] as FormGroup;
    if(this.item.entryType == 'DIRECTENTRY') {
      this.customeClassMargin1 = false;
    } else {
      this.customeClassMargin1 = true;
    }
    return fg;
  }

  constructor(public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public common: CommonMethod, private investigationResultTypeService: InvestigationResultTypeService) { }

  ngOnChanges(changes: SimpleChanges): void {
    // this.configFormGroup
    // this.configItem
    this.formGroup
  }

  ngOnInit(): void {
    console.log(this.disableAllFields);
    this.sharedService.fetch_Enum_From_CPOEService("AppointmentGender").then((response) => {
      this.GenderData = response;
    });

    this.investigationResultTypeService.fetch_Enum("RangeType").then((response) => {
      this.RangeTypeData = response;
      // if(!this.item.id) {
      //   this.item.resultType = "NUMERIC";
      // }
    });

    this.sharedService.getDurationUOMList("uomTypeId eq 'AGEDURATION'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.AgeFromUOMData = response.value;
      this.AgeToUOMData = response.value;
      // this.UOMData = response.value;
    });

    this.sharedService.getDurationUOMList("uomTypeId eq 'LABORATORYUOM'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.UOMData = response.value;
    });

    // this.sharedService.getDurationUOMList("uomTypeId", "").then((response: any) => {
    //   response.value.forEach(element => {
    //     element.displayName = element.name;
    //   });

    //   this.UOMData = response.value;
    // });
    this.fetchData();
  }

  getGender(id: string) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {
      if (this.GenderData)
        return this.GenderData.find(x => x.id === id) ? this.GenderData.find(x => x.id === id).displayName : '';
    }
  }

  getRangeType(id: string) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {
      if (this.RangeTypeData)
        return this.RangeTypeData.find(x => x.id === id) ? this.RangeTypeData.find(x => x.id === id).displayName : '';
    }
  }

  getAgeToUOM(id: string) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {
      if (this.AgeFromUOMData)
        return this.AgeToUOMData.find(x => x.id === id) ? this.AgeToUOMData.find(x => x.id === id).displayName : '';
    }
  }

  getAgeFromUOM(id: string) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {
      if (this.AgeFromUOMData)
        return this.AgeFromUOMData.find(x => x.id === id) ? this.AgeFromUOMData.find(x => x.id === id).displayName : '';
    }
  }

  getUOM(id: string) {
    if(id === undefined || id == "" || id == "00000000-0000-0000-0000-000000000000") {
      return;
    } else {
      if (this.UOMData)
        return this.UOMData.find(x => x.id === id) ? this.UOMData.find(x => x.id === id).displayName : '';
    }
  }

  formatTypeChange(row: ResultEntryReferenceRange) {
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
        console.log(this.item)
        resolve(this.item.resultEntryReferenceRange);
      })
    );
    this.referenceRangeTable.validateRow = ((row: ResultEntryReferenceRange) => {
      this.formGroup.markAllAsTouched();

      if(this.item.referenceRangeAvaiable && !this.item.ageSpecificRange && !this.item.genderSpecificRange) {
        var existingType = this.referenceRangeTable.dataSource.data.filter((x) => x.rangeType === row.rangeType
          && x.rangeFrom === row.rangeFrom && x.rangeTo === row.rangeTo && x.unit === row.unit);
        if(existingType.length > 1) {
          return 'Selected reference already added.';
        }

        if (row.rangeFrom >= row.rangeTo)
          //// return 'Invalid Value (Range From Value or Range From Value)';
          return 'Invalid Value (Range From value must be less than Range To value)';
      }
      if(this.item.ageSpecificRange && this.item.genderSpecificRange) {
        var existingType = this.referenceRangeTable.dataSource.data.filter((x) => x.gender === row.gender
          && x.ageFrom === row.ageFrom && x.ageFromUom === row.ageFromUom && x.ageTo === row.ageTo
          && x.ageToUom === row.ageToUom && x.rangeType === row.rangeType && x.rangeFrom === row.rangeFrom && x.rangeTo === row.rangeTo);
        if(existingType.length > 1) {
          return 'Selected reference already added.';
        }
      }
      if(this.item.genderSpecificRange) {
        if(row.gender == "00000000-0000-0000-0000-000000000000" || !row.gender) {
          return "Gender is Required";
        }
        if(this.item.referenceRangeAvaiable) {
          if(row.rangeType == "00000000-0000-0000-0000-000000000000" && row.rangeFrom && row.rangeTo) {
            return 'Range Type is required';
          }
          /*  if(row.rangeFrom <= 0 || row.rangeFrom == null) {
             return "Range From value is Required (Gretar than 0 and less than Range To value)";
           }
           if(row.rangeTo <= 0 || row.rangeTo == null) {
             return "Range To Value Required (Gretar than 0 and Range From value)";
           } */
          var existingTypeForGenderAndRange = this.referenceRangeTable.dataSource.data.filter((x) => x.gender === row.gender
            && x.rangeFrom === row.rangeFrom && x.rangeTo === row.rangeTo && x.rangeType === row.rangeType);
          if(existingTypeForGenderAndRange.length > 1) {
            return 'Selected reference already added.';
          }
        }
        var existingTypeForGender = this.referenceRangeTable.dataSource.data.filter((x) => x.gender === row.gender);
        if(existingTypeForGender.length > 1) {
          return 'Selected reference already added.';
        }
        if (row.rangeFrom >= row.rangeTo)
          //// return 'Invalid Value (Range From Value or Range From Value)';
          return 'Invalid Value (Range From value must be less than Range To value)';

      }
      if(this.item.ageSpecificRange) {
        if(row.ageFromUom == "00000000-0000-0000-0000-000000000000" && row.ageFromUom) {
          return 'Age From UOM is required';
        }
        if(row.ageToUom == "00000000-0000-0000-0000-000000000000" && row.ageToUom) {
          return 'Age To UOM is required';
        }
        if(row.ageFrom == null) {
          //// return "Age From value is Required (Greater than 0 and less than Age To value)";
          return "Age From value is Required (Age from value and Age to value cannot be same)";
        }
        if(row.ageTo == null) {
          return "Age To Value Required (greater than AgeFrom value)";
        }

        if(row.ageFrom >= row.ageTo) {
          if(row.ageFromUom && row.ageToUom && row.ageFromUom == row.ageToUom) {
            return 'Invalid Value (Age From value must be less than Age To value)';
          }
        }


        if(this.item.referenceRangeAvaiable) {
          if(row.rangeType == "00000000-0000-0000-0000-000000000000" && row.rangeFrom && row.rangeTo) {
            return 'Range Type is required';
          }
          /*  if(row.rangeFrom <= 0 || row.rangeFrom >= row.rangeTo || row.rangeFrom == null) {
             //return "Range From value is Required (Gretar than 0 and less than Range To value)";
             return "Range From value is Required (Range From value and Range To value cannot be same)";
 
           }
           if(row.rangeTo <= 0 || row.rangeFrom >= row.rangeTo || row.rangeTo == null) {
             return "Range To Value Required (Gretar than 0 and Range From value)";
           } */
          var existingTypeForAgeAndRange = this.referenceRangeTable.dataSource.data.filter((x) => x.ageFrom === row.ageFrom && x.ageFromUom === row.ageFromUom
            && x.ageTo === row.ageTo && x.ageToUom === row.ageToUom && x.rangeType === row.rangeType &&
            x.rangeFrom === row.rangeFrom && x.rangeTo === row.rangeTo);
          if(existingTypeForAgeAndRange.length > 1) {
            return 'Selected reference aleady added.';
          }
          if (row.rangeFrom >= row.rangeTo)
            return 'Invalid Value (Range From Value or Range From Value)';

        }
      }
      // validation to check blank row 
      if(row.ageFrom == 0 && row.ageTo == 0 && row.ageFromUom == "00000000-0000-0000-0000-000000000000" && row.gender == "00000000-0000-0000-0000-000000000000" &&
        row.id == undefined && row.rangeTo == 0 && row.rangeFrom == 0 && row.ageToUom == "00000000-0000-0000-0000-000000000000" && row.rangeType == "00000000-0000-0000-0000-000000000000") {
        return 'reference can not be blank';
      }
    });
  }

  public getData() {
    return this.referenceRangeTable.dataSource.data;
  }

  public additem() {
    let item = new ResultEntryReferenceRange();

    item.sequence = this.referenceRangeTable.dataSource.data.length + 1;
    item.id = undefined;
    item.resultEntryConfigurationDetailCode = '';
    item.gender = "00000000-0000-0000-0000-000000000000";
    item.ageFrom = 0;
    item.ageFromUom = "00000000-0000-0000-0000-000000000000";
    item.ageTo = 0;
    item.ageToUom = "00000000-0000-0000-0000-000000000000";
    item.rangeType = "00000000-0000-0000-0000-000000000000";
    item.rangeFrom = 0;
    item.rangeTo = 0;
    item.unit = "00000000-0000-0000-0000-000000000000";
    item.printReferenceRange = '';

    this.referenceRangeTable.addItem(item);
    console.log("item??????", item);

    // item.srNo = this.getSRNumber();
  }

  getSRNumber() {
    let TableRecord = this.referenceRangeTable.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
    }
    return srno + 1;
  }

  fnreferenceRangeAvaiable() {
    var changeIt = this.translationService.translate("Common.AreYouSureYouWantToChangeIt");
    if(this.referenceRangeTable.dataSource.data.length > 0) {
      Swal.fire({
        title: 'Warning',
        text: changeIt,
        icon: 'question',
        cancelButtonText: "<label>Cancel</label>",
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: "Ok",
      }).then((result) => {
        if(result.value) {
          if(this.item.referenceRangeAvaiable == false) {
            this.item.genderSpecificRange = false;
            this.item.ageSpecificRange = false;
          }
          this.referenceRangeTable.dataSource.data = [];
        } else {
          this.item.referenceRangeAvaiable = !this.item.referenceRangeAvaiable;
          if(this.item.referenceRangeAvaiable == true) {
            this.showCreateButton = true;
          } else {
            this.showCreateButton = false;
          }
        }
      });
    }
    if(this.item.resultType == 'NUMERIC') {
      this.showCreateButton = !this.item.referenceRangeAvaiable;
    } else {
      this.showCreateButton = true;
    }
  }

  fngenderSpecificRange() {
    this.item.genderSpecificRange = !this.item.genderSpecificRange;
  }

  fnageSpecificRange() {
    this.item.ageSpecificRange = !this.item.ageSpecificRange;
  }

  public getEditMode() {
    return this.referenceRangeTable.isEditMode();
  }

}

