import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { ResultEntryCodedElementComponent } from './result-entry-coded-element/result-entry-coded-element.component';
import { ResultEntryReferenceRangeComponent } from './result-entry-reference-range/result-entry-reference-range.component';
import { ResultEntryResultTextComponent } from './result-entry-result-text/result-entry-result-text.component';
import { InvestigationResultEntryConfigurationDetail } from '../../../models/investigation-result-entry-configuration-detail';
import { InvestigationResultTypeService } from '../../../services/investigation-result-type-service';
import { SharedService } from '../../../services/shared.service';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { ResultEntryTemplateComponent } from './result-entry-template/result-entry-template.component';

@Component({
  selector: 'lab-result-entry-configuration-detail',
  templateUrl: './result-entry-configuration-detail.component.html',
  styleUrls: ['./result-entry-configuration-detail.component.scss']
})
export class ResultEntryConfigurationDetailComponent implements OnInit, OnChanges {
  @ViewChild('resultTypeDDL') public containerTypeDDLComponent: MatSelectComponent;
  @ViewChild('ResultEntryCodedElementComponent') public resultEntryCodedElementComponent: ResultEntryCodedElementComponent;
  @ViewChild('ResultEntryReferenceRangeComponent') public resultEntryReferenceRangeComponent: ResultEntryReferenceRangeComponent;
  @ViewChild('ResultEntryResultTextComponent') public resultEntryResultTextComponent: ResultEntryResultTextComponent;
  @ViewChild('ResultEntryTemplateComponent') public resultEntryTemplateComponent: ResultEntryTemplateComponent;


  @Input() item: InvestigationResultEntryConfigurationDetail;
  @Input() formGroup: FormGroup;
  @Input() configFormGroup: FormGroup;
  @Input() submitted: boolean;
  public directEntrySelected: boolean = true;
  UOMData: CommonDropdownModel[] = [];
  isReq: boolean = false;
  InvestigationResultTypeData: CommonDropdownModel[] = [];
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '7rem',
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
  constructor(private investigationResultTypeService: InvestigationResultTypeService,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService) { }
  ngOnChanges(changes: SimpleChanges): void {
    if(changes && changes.item && changes.item.currentValue && changes.item.currentValue.entryType) {
      if(changes.item.currentValue.entryType == 'PARAMETERENTRY') {
        this.directEntrySelected = false;
      } else {
        this.directEntrySelected = true;
      }

    }
  }

  ngOnInit(): void {
    this.investigationResultTypeService.fetch_Enum("InvestigationResultType").then((response) => {
      this.InvestigationResultTypeData = response;
      if(!this.item.id) {
        this.item.resultType = "NUMERIC";
        this.isReq = true;
      }
    });
    this.sharedService.getDurationUOMList("uomTypeId eq 'LABORATORYUOM'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.UOMData = response.value;
    });
  }

  ngAfterViewInit(): void {
    this.item.entryType = 'PARAMETERENTRY'

  }

  getResultEntryCodedData() {
    return this.resultEntryCodedElementComponent.getData();
  }

  getResultEntryTemplateData() {
    return this.resultEntryTemplateComponent.getData();
  }

  getResultEntryReferenceRangeData() {
    return this.resultEntryReferenceRangeComponent.getData();
  }

  getResultEntryTextData() {
    return this.resultEntryResultTextComponent.item;
  }
  onUomSelection(id) {
    this.item.uom = id;
  }

  onResultTypeSelection(id) {
    if(id != 'NUMERIC') {
      this.isReq = false;
    }
    else {
      this.isReq = true;
    }
    if(this.item.resultEntryCodedElement.length == 0 && this.item.resultEntryReferenceRange.length == 0 && this.item.resultEntryResultText.resultEntryText == '') {
      this.item.resultType = id;
    } else {
      var changeResultType = this.translationService.translate("Common.AreYouSureYouWantToChangeResultType");
      let oldResultType = this.item.resultType
      Swal.fire({
        title: 'Warning',
        text: changeResultType,
        icon: 'question',
        cancelButtonText: "<label>Cancel</label>",
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: "Ok",
      }).then((result) => {
        if(result.value) {
          this.item.resultType = id;
          this.item.resultEntryReferenceRange.splice(0, this.item.resultEntryReferenceRange.length);
          this.item.resultEntryCodedElement.splice(0, this.item.resultEntryCodedElement.length);
          this.item.resultEntryResultText.resultEntryText = '';
        }
        else {
          this.item.resultType = oldResultType;
          this.formGroup.controls["resultType"].setValue(oldResultType);
        }
      });
    }
  }

  onReferenceRangChange(item, field) {
    if(field == "referenceRangeAvaiable") {
      this.item.referenceRangeAvaiable = !item.referenceRangeAvaiable;
    }
  }

  onGenderSpecificRangeChange(item, field) {
    if(field == "genderSpecificRange") {
      this.item.genderSpecificRange = !item.genderSpecificRange;
    }
  }

  onAgeSpecificRangeChange(item, field) {
    if(field == "ageSpecificRange") {
      this.item.ageSpecificRange = !item.ageSpecificRange;
    }
  }
  radioChange(event) {
    // this.item.resultType = '';
    if(this.item.resultEntryCodedElement.length == 0 && this.item.resultEntryReferenceRange.length == 0 && this.item.resultEntryResultText.resultEntryText == '') {
    } else {
      var entryRemove = this.translationService.translate("Common.DirectEntryShouldBeRemoved");
      Swal.fire({
        title: 'Warning',
        text: entryRemove,
        icon: 'question',
        cancelButtonText: "<label>Cancel</label>",
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: "Ok",
      }).then((result) => {
        if(result.value) {
          this.item.resultEntryReferenceRange.splice(0, this.item.resultEntryReferenceRange.length);
          this.item.resultEntryCodedElement.splice(0, this.item.resultEntryCodedElement.length);
          this.item.resultEntryResultText.resultEntryText = '';
          this.item.entryType = 'PARAMETERENTRY';
        }
        else if(event.value == 'PARAMETERENTRY') {
          this.item.entryType = 'DIRECTENTRY';
        }
      });
    }

    if(this.item.resultEntryParameter.length == 0 && this.item.resultEntrySubParameter.length == 0) {
    } else {
      var paraText = this.translationService.translate("Common.ParameterEntryDataShouldBeRemoved");
      Swal.fire({
        title: 'Warning',
        text: paraText,
        icon: 'question',
        cancelButtonText: "<label>Cancel</label>",
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: "Ok",
      }).then((result) => {
        if(result.value) {
          this.item.resultEntryParameter.splice(0, this.item.resultEntryParameter.length);
          this.item.resultEntrySubParameter.splice(0, this.item.resultEntrySubParameter.length);
          this.item.entryType = 'DIRECTENTRY';
        }
        else if(event.value == 'DIRECTENTRY') {
          this.item.entryType = 'PARAMETERENTRY';
        }
      });
    }
  }
}

