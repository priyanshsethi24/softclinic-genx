import { AfterViewInit, Component, Input, OnInit, SimpleChanges, OnChanges, ViewChild } from '@angular/core';
import { InvestigationResultTypeService } from '../../../services/investigation-result-type-service';
import { SharedService } from '../../../services/shared.service';
import { CommonDropdownModel, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { FormGroup } from '@angular/forms';
import { InvestigationResultEntryConfigurationDetail } from '../../../models/investigation-result-entry-configuration-detail';
import Swal from 'sweetalert2';
import { ResultEntryCodedElementComponent } from '../result-entry-configuration-detail/result-entry-coded-element/result-entry-coded-element.component';
import { ResultEntryReferenceRangeComponent } from '../result-entry-configuration-detail/result-entry-reference-range/result-entry-reference-range.component';
import { ResultEntryResultTextComponent } from '../result-entry-configuration-detail/result-entry-result-text/result-entry-result-text.component';
import { ResultEntryTemplateComponent } from '../result-entry-configuration-detail/result-entry-template/result-entry-template.component';

@Component({
  selector: 'lab-parameter-definition',
  templateUrl: './parameter-definition.component.html',
  styleUrls: ['./parameter-definition.component.scss']
})
export class ParameterDefinitionComponent implements OnInit, OnChanges, AfterViewInit {
  @ViewChild('ResultEntryCodedElementComponent') public resultEntryCodedElementComponent: ResultEntryCodedElementComponent;
  @ViewChild('ResultEntryReferenceRangeComponent') public resultEntryReferenceRangeComponent: ResultEntryReferenceRangeComponent;
  @ViewChild('ResultEntryResultTextComponent') public resultEntryResultTextComponent: ResultEntryResultTextComponent;
  @ViewChild('ResultEntryTemplateComponent') public resultEntryTemplateComponent: ResultEntryTemplateComponent;

  InvestigationResultTypeData: CommonDropdownModel[] = [];
  UOMData: CommonDropdownModel[] = [];
  @Input() formGroup: FormGroup;
  @Input() item: InvestigationResultEntryConfigurationDetail;
  @Input() InvestigationType: string = "";
  isReq: boolean = false;
  @ViewChild('resultTypeDDL', { static: false }) resultTypeComponent: MatSelectComponent;
  @ViewChild('uomDDL', { static: false }) uomComponent: MatSelectComponent;
  InvestigationResultTypeDataSource: CommonDropdownModel[] = [];

  constructor(private investigationResultTypeService: InvestigationResultTypeService,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.investigationResultTypeService.fetch_Enum("InvestigationResultType").then((response) => {
      this.InvestigationResultTypeData = response;
      this.InvestigationResultTypeDataSource = response;
      if(!this.item.id) {
        this.item.resultType = "NUMERIC";
        this.isReq = true;
      }

      if (this.item.id && this.InvestigationType?.toLowerCase() == 'nonclinical') {
        this.InvestigationResultTypeDataSource = this.InvestigationResultTypeData.filter(x => x.displayName.toLowerCase() == 'display' || x.displayName.toLowerCase() == 'text')
      }
      setTimeout(() => this.syncResultTypeAndUomFromModel(), 0);
    });
    this.sharedService.getDurationUOMList("uomTypeId eq 'LABORATORYUOM'", "").then((response: any) => {
      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.UOMData = response.value;
      setTimeout(() => this.syncResultTypeAndUomFromModel(), 0);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['item'] || changes['InvestigationType']) {
      setTimeout(() => this.syncResultTypeAndUomFromModel(), 0);
    }
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.syncResultTypeAndUomFromModel(), 0);
  }

  /** Align nested FormControls and gc-mat-select with item after async loads (Angular 13+ / gc-mat-select). */
  private syncResultTypeAndUomFromModel(): void {
    if (!this.item || !this.formGroup) {
      return;
    }
    const rt = this.item.resultType ?? null;
    const uom = this.item.uom ?? null;
    this.formGroup.get('resultType')?.patchValue(rt, { emitEvent: false });
    this.formGroup.get('uom')?.patchValue(uom, { emitEvent: false });
    if (this.resultTypeComponent && this.InvestigationResultTypeDataSource?.length) {
      this.resultTypeComponent.setDataSource(this.InvestigationResultTypeDataSource);
    }
    if (this.resultTypeComponent) {
      this.resultTypeComponent.selected = rt;
    }
    if (this.uomComponent && this.UOMData?.length) {
      this.uomComponent.setDataSource(this.UOMData);
    }
    if (this.uomComponent) {
      this.uomComponent.selected = uom;
    }
  }

  onResultTypeSelection(id) {
    if(id != 'NUMERIC') {
      this.isReq = false;
    }
    else {
      this.isReq = true;
    }
    const codedLen = this.item.resultEntryCodedElement?.length ?? 0;
    const refLen = this.item.resultEntryReferenceRange?.length ?? 0;
    const textEmpty = !this.item.resultEntryResultText?.resultEntryText;
    if(codedLen === 0 && refLen === 0 && textEmpty) {
      this.item.resultType = id;
      this.formGroup.get('resultType')?.patchValue(id, { emitEvent: false });
      if (this.resultTypeComponent) {
        this.resultTypeComponent.selected = id;
      }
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
          this.formGroup.get('resultType')?.patchValue(id, { emitEvent: false });
          if (this.resultTypeComponent) {
            this.resultTypeComponent.selected = id;
          }
          this.item.resultEntryReferenceRange.splice(0, this.item.resultEntryReferenceRange.length);
          this.item.resultEntryCodedElement.splice(0, this.item.resultEntryCodedElement.length);
          this.item.resultEntryResultText.resultEntryText = '';
        }
        else {
          this.item.resultType = oldResultType;
          this.formGroup.controls["resultType"].setValue(oldResultType);
          if (this.resultTypeComponent) {
            this.resultTypeComponent.selected = oldResultType;
          }
        }
      });
    }
  }

  onUomSelection(id) {
    this.item.uom = id;
    this.formGroup.get('uom')?.patchValue(id ?? null, { emitEvent: false });
    if (this.uomComponent) {
      this.uomComponent.selected = id ?? null;
    }
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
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

}

