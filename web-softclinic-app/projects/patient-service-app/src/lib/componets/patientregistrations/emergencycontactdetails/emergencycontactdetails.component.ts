import { Component, OnInit, Input, ViewChild } from "@angular/core";
import { PatientcontactdetailsModel } from "../../../models/patientcontactdetails-model";
import {
  CommonDropdownModel,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { PatientregistrationService } from "../../../services/patientregistration-service";
import { PatientprefixService } from "../../../services/patientprefix-service";
import { PatientemergencycontactdetailsModel } from "../../../models/patientemergencycontactdetails-model";
import { FormGroup, Validators } from '@angular/forms';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: "psa-emergencycontactdetails",
  templateUrl: "./emergencycontactdetails.component.html",
  styleUrls: ["./emergencycontactdetails.component.scss"],
})
export class EmergencycontactdetailsComponent implements OnInit {
  @Input() item: PatientemergencycontactdetailsModel;
  @Input() patientEmergencyContactDetailformGroup: FormGroup;
  @Input() submitted: boolean;
  IsVisiblestyleurban: boolean = true;
  IsVisiblestylerular: boolean = false;

  @ViewChild('PatientprefixIdDDL', { static: false })
  public PatientprefixIdComponent: MatSelectComponent;

  @ViewChild('RelationPrefixDDL', { static: false })
  public RelationPrefixComponent: MatSelectComponent;

  PrefixTypeDatayy: CommonDropdownModel[] = [];
  // districtlist: CommonDropdownModel[];
  PrefixTypeData: CommonDropdownModel[] = [];
  RelationPrefixData: CommonDropdownModel[] = [];
  requiredemergency: boolean = false;
  constructor(
    private patientprefixService: PatientprefixService,
    public translationService: ResourceTranslationService,
    private patientregistrationservice: PatientregistrationService,
    private sharedService: SharedService
  ) { }
  get f() {
    return this.patientEmergencyContactDetailformGroup.controls;
  }

  RelationPrefixDataSelection(event) {
    this.item.relationshipId = event;
  }
  ngOnInit() {
    this.item.residentType = "Urban";
    this.radioChange("Urban");
    // this.sharedService.getCountyList("", "").then((response: any) => {
    //   this.CountryData = response.value;
    // });
    this.patientprefixService.fetchOdata("prefixType eq 'GEENRALPREFIX'", "").then((response: any) => {
      this.PatientprefixIdComponent.setDataSource(response.value);
    });
    this.sharedService.getRelationship("", "").then((response: any) => {
      this.PrefixTypeDatayy = response.value;
      this.RelationPrefixComponent.setDataSource(response.value);
    });

    this.SetEmergencyMandatoryField();
  }
  radioChange(val) {
    if(val === "Urban") {
      this.IsVisiblestyleurban = true;
      this.IsVisiblestylerular = false;
    } else if(val === "Rural") {
      this.IsVisiblestylerular = true;
      this.IsVisiblestyleurban = false;
    }
  }
  SetEmergencyMandatoryField() {
    this.requiredemergency = false;
    if(this.item.contactPersonFirstName) {
      if(this.item.contactPersonFirstName.length > 0) {
        this.requiredemergency = true;
        this.patientEmergencyContactDetailformGroup.get("ContactPersonFirstName").setValidators([Validators.required]);
        this.patientEmergencyContactDetailformGroup.get("ContactPersonLastName").setValidators([Validators.required]);
        this.patientEmergencyContactDetailformGroup.get("Relationship").setValidators([Validators.required]);
        this.patientEmergencyContactDetailformGroup.get("MobileNo").setValidators([Validators.required]);
      } else {
        this.requiredemergency = false;
        this.patientEmergencyContactDetailformGroup.get("ContactPersonFirstName").setValidators(null);
        this.patientEmergencyContactDetailformGroup.get("ContactPersonLastName").setValidators(null);
        this.patientEmergencyContactDetailformGroup.get("Relationship").setValidators(null);;
        this.patientEmergencyContactDetailformGroup.get("MobileNo").setValidators(null);
      }
    }


    this.patientEmergencyContactDetailformGroup.get("ContactPersonFirstName").updateValueAndValidity();
    this.patientEmergencyContactDetailformGroup.get("ContactPersonLastName").updateValueAndValidity();
    this.patientEmergencyContactDetailformGroup.get("Relationship").updateValueAndValidity();;
    this.patientEmergencyContactDetailformGroup.get("MobileNo").updateValueAndValidity();


  }

  // public onCountrySelectedChange(event) {
  //   this.sharedService
  //     .getStateList("", "")
  //     .then((response) => {
  //       this.StateData = response;
  //     });
  // }
  // public onStateViseCitySelectedChange(event) {
  //   this.sharedService
  //     .getstatetvisecityList("", "", event)
  //     .then((response) => {
  //       this.CityData = response;
  //     });
  // }
  onPrefixTypeSelectedChange(event) {
    this.item.prefixId = event;
  }
  public onPatientPrefixSelectedChange(event) {
    this.item.prefixId = event;
    var id = event;
    this.item.relationshipId = "00000000-0000-0000-0000-000000000000";
    this.patientregistrationservice
      .getPatPrefixListSingle(id)
      .then((response) => {
        if(response.relationship != null) {
          this.item.relationshipId = response.relationship;
        }
      });
  }
  // public onStateSelectedChange(event) {
  //   if(this.item.stateId === undefined) {
  //     return "";
  //   }
  //   if(this.item.residentType == "Urban") {
  //     this.onStateViseCitySelectedChange(event);
  //   } else {
  //     this.sharedService
  //       .getDistrictList("", "")
  //       .then((response) => {
  //         this.districtlist = response;
  //       });
  //   }
  // }

  onTextValueChange(field) {
    this.item[field.text] = field.value;

    if("contactPersonFirstName") {
      this.SetEmergencyMandatoryField();
    }
  }
}
