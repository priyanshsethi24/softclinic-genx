import { Component, OnInit, Input, ViewChild } from "@angular/core";
import { FacilityAddressModel } from "../../../models/facility-address-model";
import {
  CommonDropdownModel,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { FacilityAddressService } from "../../../services/facility-address";
import { ActivatedRoute } from "@angular/router";
import { CityService } from "../../../services/city-service";
import { FormGroup } from "@angular/forms";
import { CountryService } from '../../../services/country-service';
import { DistrictService } from '../../../services/district-service';
import { StateService } from '../../../services/state-service';

@Component({
  selector: "cmn-facility-address",
  templateUrl: "./facility-address.component.html",
  styleUrls: ["./facility-address.component.css"],
})
export class FacilityAddressComponent implements OnInit {

  @ViewChild('CountryDDL', { static: true })
  private countryListComponent: MatSelectComponent;

  @ViewChild('StateDDL', { static: true })
  private stateListComponent: MatSelectComponent;

  @ViewChild('CityDDL', { static: true })
  private cityListComponent: MatSelectComponent;
  @Input()
  item: FacilityAddressModel;
  @Input()
  submitted: boolean;
  @Input() facilityAddressformGroup: FormGroup;
  CountryData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  CityData: CommonDropdownModel[] = [];
  constructor(
    public translationService: ResourceTranslationService,
    private cityService: CityService,
    private districtService: DistrictService,
    private countryService: CountryService,
    private stateService: StateService,
    private route: ActivatedRoute,


  ) { }
  get f() {
    return this.facilityAddressformGroup.controls;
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
        // this.stateListComponent.refresh();
      });
  }
  public onStateSelectedChange(event) {
    this.item.stateId = event;
    this.cityService
      .fetchOdata("stateid eq " + event, "")
      .then((response: any) => {
        this.CityData = response.value;
        // this.cityListComponent.refresh();
      });
  }
  onCitySelectedChange(event) {
    this.item.cityId = event;
  }
}
