import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from "@angular/core";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  Filter,
  SharedService as PckSharedService,
  CommonMethod,
  MatSelectComponent,
  FormValidationService
} from "pck-general-components";
import { PatientregistrationService } from "../../../services/patientregistration-service";
import { PatientprefixService } from "../../../services/patientprefix-service";
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SharedService } from '../../../services/shared.service';
import jwt_decode from "jwt-decode";
import { PatientAddressModel } from '../../../models/patient-address-model';
import { PatientAddressService } from '../../../services/patient-address.service';
import { Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
@Component({
  selector: "psa-contactdetails",
  templateUrl: "./contactdetails.component.html",
  styleUrls: ["./contactdetails.component.scss"],
})
export class ContactdetailsComponent implements OnInit {
  @Input()
  item: PatientAddressModel;
  @Input() PatientAddressDetailformGroup: FormGroup;
  @Input() submitted: boolean;


  @ViewChild('CountryDDL', { static: true })
  private countryListComponent: MatSelectComponent;

  @ViewChild('StateDDL', { static: true })
  private stateListComponent: MatSelectComponent;

  @ViewChild('CityDDL', { static: true })
  private cityListComponent: MatSelectComponent;

  @ViewChild('districtDDL', { static: true })
  private districtListComponent: MatSelectComponent;
  @Output() CallBackOnSave = new EventEmitter<any>();
  IsVisiblestyleurban: boolean = true;
  IsVisiblestylerular: boolean = false;
  hideButton: boolean = false;
  CountryData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  CityData: CommonDropdownModel[] = [];
  RelationPrefixData: CommonDropdownModel[] = [];
  DistrictData: CommonDropdownModel[];
  userId = this.common.getTokenValue("UserId");
  filter = new Filter();
  constructor(public translationService: ResourceTranslationService,
    private patientregistrationservice: PatientregistrationService,
    private formValidationService: FormValidationService,
    private router: Router,
    private patientaddressservice: PatientAddressService,
    private PatientprefixService: PatientprefixService,
    private sharedService: SharedService,
    private pckSharedService: PckSharedService,
    public common: CommonMethod) { }
  get f() {
    return this.PatientAddressDetailformGroup.controls;
  }
  ngOnInit() {
    this.BindFormGroup();
    this.BindMasterData();
    //this.radioChange("Urban");

    // this.sharedService.getCountyList("", "").then((response: any) => {
    //   this.CountryData = response.value;
    // });
    this.sharedService.geRelationList("", "").then((response) => {
      this.RelationPrefixData = response;
    });
    //this.ConditionalValidation();
  }
  ConditionalValidation() {
    if(this.IsVisiblestyleurban == true) {
      // this.PatientAddressDetailformGroup.get("DistrictName").setValidators(null);
      this.PatientAddressDetailformGroup.get("CityName").setValidators([Validators.required]);
    } else if(this.IsVisiblestylerular == true) {
      // this.PatientAddressDetailformGroup
      //   .get("DistrictName")
      //   .setValidators([Validators.required]);
      this.PatientAddressDetailformGroup.get("CityName").setValidators(null);
    }
    //this.PatientAddressDetailformGroup.get("DistrictName").updateValueAndValidity();
    this.PatientAddressDetailformGroup.get("CityName").updateValueAndValidity();
    this.PatientAddressDetailformGroup.updateValueAndValidity();
  }

  radioChange(val) {
    if(val === "change") {
      if(this.item.defaultFlag === false) {
        this.item.defaultFlag = true
      } else {
        this.item.defaultFlag = false
      }
    }
  }

  BindFormGroup() {
    this.PatientAddressDetailformGroup = new FormGroup({
      encryptedAddressOne: new FormControl(""),
      encryptedAddressTwo: new FormControl(""),
      encryptedAddressThree: new FormControl(""),
      cityId: new FormControl(""),
      encryptedCityCode: new FormControl(""),
      district: new FormControl(""),
      DistrictName: new FormControl(""),
      stateId: new FormControl(""),
      stateCode: new FormControl(""),
      countryId: new FormControl(""),
      countryCode: new FormControl(""),
      Pincode: new FormControl(""),
      contactOne: new FormControl(""),
      contactTwo: new FormControl(""),
      mobileNo: new FormControl(""),
      emailId: new FormControl(""),
      contactPersonFirstName: new FormControl(""),
      contactPersonMiddleName: new FormControl(""),
      contactPersonLastName: new FormControl(""),
      relationshipId: new FormControl(""),
      //residentType: new FormControl('Urban'), // Default value
    });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if ((!current.CountryData || current.CountryData.length == 0)
        || (!current.StateData || current.StateData.length == 0)
        || (!current.DistrictData || current.DistrictData.length == 0)
        || (!current.CityData || current.CityData.length == 0)) {
        Promise.all<any>([
          this.sharedService.getCountyList("", ""),
          this.sharedService.getStateList("", ""),
          this.sharedService.getstatetvisecityList("", ""),
          this.sharedService.getDistrictList("", ""),
        ]).then(function (response: any) {
          current.CountryData = response[0].value;
          current.StateData = response[1].value;
          current.CityData = response[2].value;
          current.DistrictData = response[3].value;

          resolve();
        });

        try {
          var token, decoded;
          token = localStorage.getItem("access_token");
          decoded = jwt_decode(token);
          this.sharedService.getUserPreference(this.userId).then((preferenceResponse) => {
            if(preferenceResponse) {
              var facility = preferenceResponse.facilityId;
              this.sharedService.getgeneralApplicationconfiguration(this.filter).then((response) => {
                var foundOut = response.body.find(x => x.facilityId == facility);
                this.item.countryId = foundOut.defaultCountryId;
                this.onCountrySelectedChange(this.item.countryId)
              })
            }
          })
        }
        catch(error) {
          console.error("Error subscribing to preferenceSubject:", error);
        }
      }
      else {
        resolve();
      }
    });
  }
  public onCountrySelectedChange(event) {
    this.item.countryId = event;
    if(event !== '' && event !== undefined) {
      this.sharedService
        .getStateList("CountryID eq " + event, "")
        .then((response: any) => {

          // if(this.stateIdData) {
          //   this.item.stateID = this.stateIdData
          //   const stateData = response.value.find(
          //     (x) => x.id === this.item.stateID
          //   );
          //   if(stateData) {
          //     this.stateListComponent.selected = this.item.stateID;
          //     this.onStateViseCitySelectedChange(this.item.stateID);
          //     this.onStateSelectedChange(this.item.stateID);
          //   }
          // }
          this.item.countryCode = this.CountryData.find(x => x.id == event).name;
          this.StateData = response.value;
          this.stateListComponent.dataSource = this.StateData;
          this.stateListComponent.selected = "";
          this.stateListComponent.refresh();
        });
    }
    else {
      this.item.countryCode = '';
      this.item.stateId = '';
      this.item.cityId = '';
      this.StateData = [];
      this.DistrictData = [];
      this.CityData = [];
    }

    this.stateListComponent.dataSource = this.StateData;
    this.stateListComponent.selected = "";
    this.stateListComponent.refresh();
    this.cityListComponent.dataSource = this.CityData;
    this.cityListComponent.selected = "";
    this.cityListComponent.refresh();
    this.districtListComponent.dataSource = this.DistrictData;
    this.districtListComponent.selected = "";
    this.districtListComponent.refresh();
  }
  public onStateViseCitySelectedChange(event) {
    if(event != '' && event !== undefined) {
      this.sharedService.getstatetvisecityList("stateid eq " + event, "").then((response: any) => {

        // if(this.cityIdData) {
        //   this.item.cityID = this.cityIdData
        //   const cityData = response.value.find((x) => x.id == this.item.cityID);
        //   if(cityData) {
        //     this.cityListComponent.selected = this.item.cityID
        //     this.cityListComponent.dataSource = this.citylist;
        //   }
        // }
        this.item.stateCode = this.StateData.find(x => x.id == event).name;
        this.CityData = response.value;
        console.log("SatateBy City", this.CityData);
        this.cityListComponent.dataSource = this.CityData;
        //this.cityListComponent.selected = "";
        this.cityListComponent.refresh();
      });
    } else {
      this.item.stateCode = '';
      this.CityData = [];
      this.DistrictData = [];
    }
    this.cityListComponent.dataSource = this.CityData;
    this.cityListComponent.selected = "";
    this.cityListComponent.refresh();
    this.districtListComponent.dataSource = this.DistrictData;
    this.districtListComponent.selected = "";
    this.districtListComponent.refresh();
  }

  public onStateSelectedChange(event) {
    this.item.stateId = event;
    if(this.item.stateId === undefined || this.item.stateId === '') {
      this.item.stateCode = '';
      this.item.cityId = '';
      this.CityData = [];
      this.DistrictData = [];
      return "";
    }
    this.onStateViseCitySelectedChange(event);
  }
  oncitySelectedChange(event) {
    if(event === undefined || event === '') {
      this.item.cityId = '';
      this.item.encryptedCityCode = '';
      return "";
    }
    this.item.cityId = event;
    this.item.encryptedCityCode = this.CityData.find(x => x.id == event).name;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    this.hideButton = true;
    if (!this.validateField(this.item.encryptedAddressOne, "Common.HouseNoReq")) (button as HTMLElement).removeAttribute('disabled');
      return;
    if (!this.validateField(this.item.countryId, "Common.CountryReq")) (button as HTMLElement).removeAttribute('disabled');
      return;
    if (!this.validateField(this.item.stateId, "Common.StateReq")) (button as HTMLElement).removeAttribute('disabled');
      return;
    if (!this.validateField(this.item.cityId, "Common.CityReq")) (button as HTMLElement).removeAttribute('disabled');
      return;

    this.item.entryFrom = "SOFTCLINICGENX";
    this.item.status = "ACTIVE";
    this.patientaddressservice.create(this.item).then((response) => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.SaveMsg")
      );
      //this.close();
      this.CallBackOnSave.emit(this.item);
      //this.router.navigate(["pharmacy/pharmacypos"]);
    },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.PatientAddressDetailformGroup, rejected);

        if (rejected && rejected.errors)
          console.log("Create Error", rejected.errors)
        // this.item.showError(rejected.errors);

        //this.hideSave = false;
      }
    );

  }

  private validateField(field: string, errorMessageKey: string): boolean {
    if (!field || field.trim() === '') {
      this.formValidationService.showFailerToast(this.translationService.translate(errorMessageKey));
      this.hideButton = false;
      return false;
    }
    return true;
  }
  onBackClick() {
    this.PatientAddressDetailformGroup.reset();
  }
}
