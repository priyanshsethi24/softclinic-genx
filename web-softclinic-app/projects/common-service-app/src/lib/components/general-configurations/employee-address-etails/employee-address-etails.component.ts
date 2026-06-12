import { GeneralApplicationConfigurationModel } from './../../../models/general-application-configuration-model';
import { CityService } from './../../../services/city-service';
import { StateService } from './../../../services/state-service';
import { DistrictService } from './../../../services/district-service';
import { CountryService } from './../../../services/country-service';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatSelectComponent, CommonDropdownModel } from 'pck-general-components';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cmn-employee-address-etails',
  templateUrl: './employee-address-etails.component.html',
  styleUrls: ['./employee-address-etails.component.scss']
})
export class EmployeeAddressEtailsComponent implements OnInit {
  @ViewChild("CountryDDL", { static: true })
  private countryListComponent: MatSelectComponent;
  @ViewChild("StateDDL", { static: true })
  private stateListComponent: MatSelectComponent;
  @ViewChild("CityDDL", { static: true })
  private cityListComponent: MatSelectComponent;
  @ViewChild("DistDDL", { static: true })
  private districtListComponent: MatSelectComponent;

  @ViewChild('LanguageDDL', { static: false })
  public languageComponent: MatSelectComponent;

  @Input() enableDropdwon: boolean = true;

  //item: CityModel = new CityModel();
  @Input() item: GeneralApplicationConfigurationModel = new GeneralApplicationConfigurationModel()
  LanguageData: CommonDropdownModel[] = [];

  constructor(public countryService: CountryService,
    private districtService: DistrictService,
    private router: Router,
    public sharedService: SharedService,
    private route: ActivatedRoute,
    private stateService: StateService,
    private cityService: CityService,) { }


  @Input() submitted: boolean;
  @Input() EmployeeAddresseDtailsformgroup: FormGroup;
  @Input() formGroup: FormGroup;

  citydataData: CommonDropdownModel[] = [];


  ngOnInit(): void {
    this.bindCountryList();
    this.bindStateList();
    this.bindCityList();
    this.bindDistrictList();



    this.sharedService.getCityList("", "").then((response: any) => {
      this.citydataData = response.value;
    });

    this.sharedService.fetch_Enum_language("Language").then((response) => {
      this.languageComponent.setDataSource(response);
    });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
      }
      else {
        this.item.status = "ACTIVE";

      }
    });
  }
  get f() {
    return this.EmployeeAddresseDtailsformgroup.controls;
  }

  private bindCountryList() {
    this.countryListComponent.bind(() =>
      new Promise((resolve, reject) => {
        this.countryService.fetchOdata("", "")
          .then((response: any) => {
            resolve(response.value);
          })
          .catch((reason) => {
            reject(reason);
          });
      })
    );
  }

  private bindStateList() {
    this.stateListComponent.bind(() =>
      new Promise((resolve, reject) => {
        if(this.item.defaultCountryId) {
          this.stateService.fetchOdata("CountryID eq " + this.item.defaultCountryId, "")
            .then((response: any) => {
              resolve(response.value);
            })
            .catch((reason) => {
              reject(reason);
            });
        } else {
          resolve([]);
        }
      })
    );
  }

  private bindCityList() {
    this.cityListComponent.bind(() =>
      new Promise((resolve, reject) => {
        if(this.item.defaultStateId) {
          this.cityService.fetchOdata("stateid eq " + this.item.defaultStateId, "")
            .then((response: any) => {
              if(this.item.id) {
                if(this.item.defaultCityId == "00000000-0000-0000-0000-000000000000") {
                  this.item.defaultCityId = "";
                }
                this.cityListComponent.selected = this.item.defaultCityId;
              }
              resolve(response.value);
            })
            .catch((reason) => {
              reject(reason);
            });
        } else {
          resolve([]);
        }
      })
    );
  }

  private bindDistrictList() {
    this.districtListComponent.bind(() =>
      new Promise((resolve, reject) => {
        if(this.item.defaultStateId) {
          this.districtService.fetchOdata("stateid eq " + this.item.defaultStateId, "")
            .then((response: any) => {
              resolve(response.value);
            })
            .catch((reason) => {
              reject(reason);
            });
        } else {
          resolve([]);
        }
      })
    );
  }


  onPrimarylanguageChange(event) {
  }

  onCountryChange(event) {
    this.item.defaultCountryId = event;

    this.stateListComponent.refresh();
    this.cityListComponent.refresh();
  }

  public onStateChange(event) {
    this.item.defaultStateId = event;
    this.cityListComponent.refresh();
    this.districtListComponent.refresh();
    this.stateListComponent.refresh();
    this.cityListComponent.refresh();
  }

  onCityChange(event) {
    this.item.defaultCityId = event;
    this.cityListComponent.refresh();
    this.districtListComponent.refresh();
    this.stateListComponent.refresh();
    this.cityListComponent.refresh();
  }

  onDistChange(event) {
    this.item.defaultDistrictId = event;
  }

  onTownofCityChange(event) {
    this.item.defaultTownAreaCityId = event;
  }

  public refreshDropwon() {
    this.stateListComponent.refresh();
    this.districtListComponent.refresh();
    this.cityListComponent.refresh();
  }

  onLanguageSelectedChange(event) {
    this.item.language = event;
  }

}
