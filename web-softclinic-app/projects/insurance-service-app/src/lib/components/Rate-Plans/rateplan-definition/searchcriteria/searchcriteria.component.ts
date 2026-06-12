import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonDropdownModel, MatSelectComponent } from 'pck-general-components';
import { RatePlanService } from '../../../../services/rateplan.service';
import { SharedService } from '../../../../services/shared.service';
import { RatePlanDefinitionModel } from '../../../../models/reteplan-definition-model';
import { Subject } from 'rxjs';

@Component({
  selector: 'ins-searchcriteria',
  templateUrl: './searchcriteria.component.html',
  styleUrls: ['./searchcriteria.component.scss']
})
export class SearchcriteriaComponent implements OnInit {

  @ViewChild("tariffsName", { static: true }) public tariffsNameSelect: MatSelectComponent;
  @ViewChild("modificationValue", { static: true }) public modificationValueSelect: MatSelectComponent;
  @ViewChild("Roundoff", { static: true }) public RoundoffSelect: MatSelectComponent;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  @Input() searchcriteriaformGroup: FormGroup;
  @Output() Setclasstariffs = new EventEmitter<any>();
  @Input() itemRatePlan: RatePlanDefinitionModel;
  selectedFilter: string;
  baseRateId: string;
  modificationValueData: CommonDropdownModel[] = [];
  filterbyServiceData: CommonDropdownModel[] = [];
  roundOfValueData: CommonDropdownModel[] = [];
  billingclasstariffs: boolean;
  baseRatePlanData: CommonDropdownModel[] = [];

  searchdata: any = [];

  constructor(public sharedService: SharedService,
    public ratplanService: RatePlanService,) { }

  ngOnInit(): void {
    this.searchcriteriaformGroup = new FormGroup({
      tariffsName: new FormControl(null),
      modificationValue: new FormControl(null),
      Roundoff: new FormControl(null),
      filterby: new FormControl(null),
      filtervalue: new FormControl(null),
    });
    this.BindMasterData();
    this.radioChangeService('service');
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_InsuranceService("ModificationValueType"),
        this.sharedService.fetch_Enum_From_InsuranceService("FilterByService"),
        this.sharedService.fetch_Enum_From_InsuranceService("RoundOfValue"),
        this.sharedService.getBaseRatePlan("", ""),
      ]).then(function (response: any) {
        current.modificationValueData = response[0];
        current.filterbyServiceData = response[1];
        current.roundOfValueData = response[2];
        current.baseRatePlanData = response[3].value;
        resolve();
      });
    });
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }

  onBaseRatePlanChange(id) {
    this.itemRatePlan.baseRefTariffId = id;
  }

  radioChange(val) {
    if(val === "standardtariffs") {
      this.billingclasstariffs = false;
    }
    else if(val === "billingclasstariffs") {
      this.billingclasstariffs = true;
    }
    this.Setclasstariffs.emit(this.billingclasstariffs);
  }

  radioChangeService(value) {
    this.searchdata.serviceType = value;
    this.ratplanService.rateServiceType.next(this.searchdata);
    this.selectedFilter = value;
  }

  onApply() {
    this.searchdata.serviceType = this.selectedFilter;
    this.searchdata.baseRateId = this.itemRatePlan.baseRefTariffId;
    this.ratplanService.rateServiceType.next(this.searchdata);
  }
}
