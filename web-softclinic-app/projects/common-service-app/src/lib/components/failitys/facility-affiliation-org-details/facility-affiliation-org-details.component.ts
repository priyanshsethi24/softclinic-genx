import { Component, OnInit, Input, ViewChild } from "@angular/core";
import { FacilityAffiliationOrgDetailModel } from "../../../models/facility-affiliation-org-detail-model";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  MatSelectComponent
} from "pck-general-components";
import { CityService } from "../../../services/city-service";
import { FormGroup, Validators } from "@angular/forms";
import { CountryService } from '../../../services/country-service';
import { DistrictService } from '../../../services/district-service';
import { StateService } from '../../../services/state-service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: "cmn-facility-affiliation-org-details",
  templateUrl: "./facility-affiliation-org-details.component.html",
  styleUrls: ["./facility-affiliation-org-details.component.css"],
})
export class FacilityAffiliationOrgDetailsComponent implements OnInit {

  @ViewChild('CountryDDL', { static: true })
  private countryListComponent: MatSelectComponent;

  @ViewChild('StateDDL', { static: true })
  private stateListComponent: MatSelectComponent;

  @ViewChild('CityDDL', { static: true })
  private cityListComponent: MatSelectComponent;

  @Input()
  item: FacilityAffiliationOrgDetailModel;
  @Input() submitted: boolean;
  @Input() facilityAffilitionformGroup: FormGroup;
  CountryData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  CityData: CommonDropdownModel[] = [];
  RequiredfacilityOrgDetail = false;

  constructor(
    public translationService: ResourceTranslationService,
    private cityService: CityService,
    private districtService: DistrictService,
    private stateService: StateService,
    private countryService: CountryService,
    private route: ActivatedRoute,

  ) { }

  get f() {
    return this.facilityAffilitionformGroup.controls;
  }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.countryService
          .fetchOdata("", "")
          .then((response: any) => {
            this.CountryData = response.value;
            //  this.countryListComponent.refresh();

          });
        this.stateService
          .fetchOdata("", "")
          .then((response: any) => {
            this.StateData = response.value;
            // this.stateListComponent.refresh();
          });
        this.cityService
          .fetchOdata("", "")
          .then((response: any) => {
            this.CityData = response.value;
            // this.cityListComponent.refresh();
          });
      } else {
        this.countryService
          .fetchOdata("", "")
          .then((response: any) => {
            this.CountryData = response.value;
            //  this.countryListComponent.refresh();

          });

      }
    });

  }
  public onCountrySelectedChange(event) {
    this.item.countryId = event;
    this.stateService
      .fetchOdata("CountryID eq " + event, "")
      .then((response: any) => {
        this.StateData = response.value;
        //   this.stateListComponent.refresh();
      });
  }
  public onStateSelectedChange(event) {
    this.item.stateId = event;
    this.cityService
      .fetchOdata("stateid eq " + event, "")
      .then((response: any) => {
        this.CityData = response.value;
        //  this.cityListComponent.refresh();
      });
  }
  onCitySelectedChange(id) {
    this.item.cityId = id;
    //  this.cityListComponent.refresh();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;

    if(field.text === "facilityAffiliationOrgName") {
      this.SetMandatoryField();
    }
  }

  SetMandatoryField() {
    if(this.item.facilityAffiliationOrgName.length > 0) {
      this.RequiredfacilityOrgDetail = true;

      this.facilityAffilitionformGroup.get("AddressLine1").setValidators([Validators.required]);
      this.facilityAffilitionformGroup.get("CityId").setValidators([Validators.required]);
      this.facilityAffilitionformGroup.get("CountryId").setValidators([Validators.required]);
      this.facilityAffilitionformGroup.get("StateId").setValidators([Validators.required]);
      this.facilityAffilitionformGroup.get("Zip").setValidators([Validators.required]);
    }
    else {
      this.RequiredfacilityOrgDetail = false;

      this.facilityAffilitionformGroup.get("AddressLine1").setValidators(null);
      this.facilityAffilitionformGroup.get("CityId").setValidators(null);
      this.facilityAffilitionformGroup.get("CountryId").setValidators(null);
      this.facilityAffilitionformGroup.get("StateId").setValidators(null);
      this.facilityAffilitionformGroup.get("Zip").setValidators(null);
    }
    this.facilityAffilitionformGroup.get("AddressLine1").updateValueAndValidity();
    this.facilityAffilitionformGroup.get("CityId").updateValueAndValidity();
    this.facilityAffilitionformGroup.get("CountryId").updateValueAndValidity();
    this.facilityAffilitionformGroup.get("StateId").updateValueAndValidity();
    this.facilityAffilitionformGroup.get("Zip").updateValueAndValidity();

    this.facilityAffilitionformGroup.updateValueAndValidity();
  }
}
