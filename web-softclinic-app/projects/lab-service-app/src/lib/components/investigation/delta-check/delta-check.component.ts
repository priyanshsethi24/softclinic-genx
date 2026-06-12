import { Component, OnInit, Input, ViewChild, OnChanges, SimpleChanges } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { InvestigationModel } from '../../../models/investigation-model';
import { MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { InvestigationService } from '../../../services/investigation-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'lab-delta-check',
  templateUrl: './delta-check.component.html',
  styleUrls: ['./delta-check.component.scss']
})
export class DeltaCheckComponent implements OnInit, OnChanges {
  @ViewChild('DeltaLimitTypeDDL', { static: false })
  public DeltaLimitTypeDDLComponent: MatSelectComponent;
  @ViewChild('deltaPeriodUomList', { static: false })
  public deltaPeriodUomListComponent: MatSelectComponent;
  @Input()
  item: InvestigationModel;
  @Input()
  submitted: boolean;
  @Input() formGroup: FormGroup;
  @Input() IsDeltaCheckProfile;
  //DeltaLimitTypeData: any = [];
  //DeltaPeriodUomData: any = [];
  isDeltadisabled: boolean = true;
  isdeltaPeriodUomdisabled: boolean = true;
  isdeltaLimitTypedisabled: boolean = true;
  constructor(
    public translationService: ResourceTranslationService,
    private investigationService: InvestigationService,
    private sharedService: SharedService
  ) { }
  ngOnChanges(changes: SimpleChanges): void {
    if(this.IsDeltaCheckProfile) {
      this.isDeltadisabled = this.IsDeltaCheckProfile
    }
  }
  get f() {
    return this.formGroup.controls;
  }
  onDeltaCheckReqChange(item) {
    this.item.deltaCheckRequired = !item.deltaCheckRequired;
  }
  ngOnInit() {
    this.sharedService.getPreparationTimeUOMList("uomTypeId eq 'PERCENTAGEANDAMOUNT'", "")
      .then((response: any) => {
        // this.DeltaLimitTypeData = response.value;
        this.DeltaLimitTypeDDLComponent.setDataSource(response.value);
      });
    this.sharedService.getPreparationTimeUOMList("uomTypeId eq 'DURATIONPERIOD'", "").then((response: any) => {
      //this.DeltaPeriodUomData = response.value;
      this.deltaPeriodUomListComponent.setDataSource(response.value);
    });
  }
  ondeltaCheckRequiredChange(item, field) {
    if(field == "deltaCheckRequired") {
      this.item.deltaCheckRequired = !item.deltaCheckRequired;
      this.isDeltadisabled = !item.deltaCheckRequired;
      this.isdeltaPeriodUomdisabled = !item.deltaCheckRequired;
      this.isdeltaLimitTypedisabled = !item.deltaCheckRequired
      this.ConditionalValidation();
    }
  }
  ondeltaLimitTypeSelection(id) {
    this.item.deltaLimitType = id;
  }
  ondeltaPeriodUomSelection(id) {
    this.item.deltaPeriodUom = id;
  }
  ConditionalValidation() {
    if(this.isDeltadisabled == false) {
      //disabled
      this.formGroup.get("DeltaLimitType").setValidators([
        Validators.required,
      ]);
      this.formGroup.get("DeltaLimitValue").setValidators([
        Validators.required,
      ]);
      this.formGroup.get("DeltaPeriod").setValidators([
        Validators.required,
      ]);
      this.formGroup.get("DeltaPeriodUom").setValidators([
        Validators.required,
      ]);
    } else if(this.isDeltadisabled == true) {
      //enabled
      this.formGroup.get("DeltaLimitType").setValidators(null);
      this.formGroup.get("DeltaLimitValue").setValidators(null);
      this.formGroup.get("DeltaPeriod").setValidators(null);
      this.formGroup.get("DeltaPeriodUom").setValidators(null);
    }
    this.formGroup.get("DeltaLimitType").updateValueAndValidity();
    this.formGroup.get("DeltaLimitValue").updateValueAndValidity();
    this.formGroup.get("DeltaPeriod").updateValueAndValidity();
    this.formGroup.get("DeltaPeriodUom").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
