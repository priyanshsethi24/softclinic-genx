import { Component, OnInit, Input, EventEmitter, Output, ViewChild, HostListener } from "@angular/core";
import { ReferralsModel } from "../../models/referrals-model";
import { ReferralsService } from "../../services/referrals-service";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
  MatSelectComponent,
  Filter,
  CommonMethod,
} from "pck-general-components";
import { CityService } from "../../services/city-service";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { CountryService } from '../../services/country-service';
import { DistrictService } from '../../services/district-service';
import { StateService } from '../../services/state-service';
import { RegexModel } from 'pck-general-components';
import { SharedService } from '../../services/shared.service';
import jwt_decode from "jwt-decode";


@Component({
  selector: "cmn-referralss-detail",
  templateUrl: "./referralss-detail.component.html",
  styleUrls: ["./referralss-detail.component.scss"],
})
export class ReferralssDetailComponent implements OnInit {
  @Input() isVisibleTitle: boolean = true;
  @Output() onSaveClick: EventEmitter<any> = new EventEmitter<any>();
  @Output() onCancelClick: EventEmitter<any> = new EventEmitter<any>();

  @Input() item: ReferralsModel;
  @Output() closeModal = new EventEmitter<any>();

  @ViewChild('CountryDDL', { static: true })
  private countryListComponent: MatSelectComponent;

  @ViewChild('StateDDL', { static: true })
  private stateListComponent: MatSelectComponent;

  @ViewChild('CityDDL', { static: true })
  private cityListComponent: MatSelectComponent;

  @ViewChild('districtDDL', { static: true })
  private districtListComponent: MatSelectComponent;

  @Input() referredname: string;
  @Input() referredBy: string;
  countrylist: CommonDropdownModel[] = [];
  statelist: CommonDropdownModel[] = [];
  districtlist: CommonDropdownModel[] = [];
  citylist: CommonDropdownModel[] = [];
  labeltest: string;

  filter = new Filter();

  IsVisiblestyleurban: boolean = true;
  IsVisiblestylerular: boolean = false;
  ptrn: RegexModel = new RegexModel();
  fGroup = new FormGroup({
    ReferredName: new FormControl("", Validators.required),
    AddressLine1: new FormControl(""),
    CountryID: new FormControl(""),
    StateID: new FormControl(""),
    DistrictID: new FormControl(null),
    CityID: new FormControl(""),
    HomePhone: new FormControl("", [Validators.pattern(this.ptrn.phone), Validators.minLength(6)]),
    MobilePhone: new FormControl("", [Validators.pattern(this.ptrn.mobile), Validators.minLength(9), Validators.maxLength(10), Validators.required]),
    PIN: new FormControl(null, Validators.pattern("^[0-9]+$")),
    EmailAddress: new FormControl(null),
    Street: new FormControl(null),
    Location: new FormControl(null),
    Village: new FormControl(null),
    PostOffice: new FormControl(null),
    Status: new FormControl(null)
  });
  submitted = false;
  referredbyHospitalasterisk: boolean = false;
  referredbyDoctorasterisk: boolean = false;
  referredbyOtherasterisk: boolean = false;

  isModal: boolean = false;

  countryIdData: any;
  stateIdData: any;
  cityIdData: any;
  ReferredbyLable: string;
  referredName: string;

  constructor(private cityService: CityService,
    private stateService: StateService,
    private referralsService: ReferralsService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private modalService: NgbModal,
    private countryService: CountryService,
    private districtService: DistrictService,
    private sharedService: SharedService,
    public common: CommonMethod) { }

  get ReferralsFormGroup() {
    return this.fGroup.controls;
  }

  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    this.save();
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === 'X' || event.key === 'x')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngOnInit() {
    this.referredName = "Referrals.ReferredNameHospital"
    this.countryService
      .fetchOdata("", "")
      .then((response: any) => {
        this.countrylist = response.value;
        // this.countryListComponent.refresh();
      });

    //this.route.params.subscribe((params) => {
    //var id = params["id"];
    if (this.item && this.item.id) {
      var id = this.item.id;
      if (id) {
        this.referralsService.getReferrals(id).then((response) => {
          this.item = response;
          this.fGroup.patchValue({
            CountryID: this.item.countryID,
            StateID: this.item.stateID,
            CityID: this.item.cityID,
            DistrictID: this.item.districtID,
          });

          //   this.radioChange(response.areaType);

          if (this.item.areaType == "RURAL") {
            this.IsVisiblestylerular = true;
            this.IsVisiblestyleurban = false;
            this.item.countryName = "";
            this.item.stateName = "";
            this.item.districtName = "";
            //this.item.postOffice = "";
            //this.item.addressLine1 = "";
            //this.item.village = "";
            this.item.location = "";
            this.item.cityName = "";
          }
          this.conditionalValidation(this.item);
          var stateid = response.stateID;
          var cityid = response.cityID;
          var districtlistid = response.districtID;
          this.stateService
            .fetchOdata("", "")
            .then((response: any) => {
              this.statelist = response.value;
              this.item.stateID = stateid;
              this.stateListComponent.dataSource = response.value;
              this.stateListComponent.selected = stateid;
              this.stateListComponent.refresh();

            });
          this.districtService
            .fetchOdata("", "")
            .then((response: any) => {
              this.districtlist = response.value;
              this.item.districtID = districtlistid;
              this.districtListComponent.dataSource = response.value;
              this.districtListComponent.selected = districtlistid;
              this.districtListComponent.refresh();
            });
          this.cityService
            .fetchOdata("", "")
            .then((response: any) => {
              this.citylist = response.value;
              this.item.cityID = cityid;
              this.cityListComponent.dataSource = response.value;
              this.cityListComponent.selected = cityid;
              this.cityListComponent.refresh();
            });

        });
      }
    }
    else {
      this.item = new ReferralsModel();
      this.item.status = "ACTIVE";
      this.item.referredBy = this.referredBy;
      this.item.areaType = "URBAN";
      this.item.referredName = this.referredname;
      // this.radioChange("URBAN");
      this.conditionalValidation(this.item);
      if (this.referredname) {
        this.isModal = true;
      }

      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      var userId = this.common.getTokenValue("UserId");
      this.sharedService.getUserPreference(userId).then((preferenceResponse) => {
        if (preferenceResponse) {
          var facility = preferenceResponse.facilityId;
          this.sharedService.getGeneralApplication(this.filter).then((Response) => {
            var foundOut = Response.body.find(x => x.facilityId == facility);
            this.countryIdData = foundOut.defaultCountryId;
            this.stateIdData = foundOut.defaultStateId;
            this.cityIdData = foundOut.defaultCityId;
            this.onCountrySelectedChange(this.countryIdData)
          });
        }
      });
    }
    //});
  }
  public onStateViseCitySelectedChange(event) {
    if (event != '' && event === this.item.stateID) {
      this.cityService
        .fetchOdata("stateid eq " + event, "")
        .then((response: any) => {

          if (this.cityIdData) {
            this.item.cityID = this.cityIdData
            const cityData = response.value.find((x) => x.id == this.item.cityID);
            if (cityData) {
              this.cityListComponent.selected = this.item.cityID
              this.cityListComponent.dataSource = this.citylist;
            }
          }
          this.citylist = response.value;
          this.cityListComponent.dataSource = this.citylist;
          // this.cityListComponent.selected = "";
          this.cityListComponent.refresh();
        });
    } else {
      this.citylist = [];
      this.districtlist = [];
    }
    this.cityListComponent.dataSource = this.citylist;
    this.cityListComponent.selected = "";
    this.cityListComponent.refresh();
    this.districtListComponent.dataSource = this.districtlist;
    this.districtListComponent.selected = "";
    this.districtListComponent.refresh();

  }
  public onStateSelectedChange(event) {
    this.item.stateID = event;
    if (this.item.stateID === undefined) {
      return "";
    }
    if (this.item.areaType == "URBAN") {
      this.onStateViseCitySelectedChange(event);
    } else {

      if (event != '' && event === this.item.stateID) {
        this.districtService.
          fetchOdata("stateId eq " + event, "")
          .then((response: any) => {
            this.districtlist = response.value;
            this.districtListComponent.dataSource = this.districtlist;
            this.districtListComponent.selected = "";
            this.districtListComponent.refresh();
          });
      } else {
        this.districtlist = [];
      }
      this.districtListComponent.dataSource = this.districtlist;
      this.districtListComponent.selected = "";
      this.districtListComponent.refresh();

    }
  }

  public onCountrySelectedChange(event) {
    this.item.countryID = event;
    if (event != '' && event === this.item.countryID) {
      this.stateService
        .fetchOdata("CountryID eq " + event, "")
        .then((response: any) => {

          if (this.stateIdData) {
            this.item.stateID = this.stateIdData
            const stateData = response.value.find(
              (x) => x.id === this.item.stateID
            );
            if (stateData) {
              this.stateListComponent.selected = this.item.stateID;
              this.onStateViseCitySelectedChange(this.item.stateID);
              this.onStateSelectedChange(this.item.stateID);
            }
          }

          this.statelist = response.value;
          this.stateListComponent.dataSource = this.statelist;
          this.stateListComponent.selected = "";
          this.stateListComponent.refresh();
        });
    }
    else {
      this.statelist = [];
      this.districtlist = [];
      this.citylist = [];
    }

    this.stateListComponent.dataSource = this.statelist;
    this.stateListComponent.selected = "";
    this.stateListComponent.refresh();
    this.cityListComponent.dataSource = this.citylist;
    this.cityListComponent.selected = "";
    this.cityListComponent.refresh();
    this.districtListComponent.dataSource = this.districtlist;
    this.districtListComponent.selected = "";
    this.districtListComponent.refresh();
    ``
  }

  onDistrictSelectedChange(event) {
    this.item.districtID = event;
  }
  onCitySelectedChange(event) {
    this.item.cityID = event;
  }
  onStatusChange(status) {
    this.item.status = status;
  }


  radioChange(val) {
    if (val === "URBAN") {
      this.IsVisiblestyleurban = true;
      this.IsVisiblestylerular = false;
      this.item.location = "";
      this.item.street = "";
      this.item.emailAddress = "";
      this.item.homePhone = "";
      this.item.postOffice = "";
      this.item.mobilePhone = "";
      this.item.addressLine1 = "";
      this.item.pin = "";
      this.item.areaType = "URBAN"

    } else if (val === "RURAL") {
      this.IsVisiblestylerular = true;
      this.IsVisiblestyleurban = false;
      this.item.countryName = "";
      this.item.stateName = "";
      this.item.districtName = "";
      this.item.postOffice = "";
      this.item.addressLine1 = "";
      this.item.village = "";
      this.item.location = "";
      this.item.cityName = "";
      this.item.areaType = "RURAL"
    }

    this.ConditionalValidation();
  }
  ConditionalValidation() {
    /*if(this.IsVisiblestyleurban == true) {
      this.fGroup.get("DistrictID").setValidators(null);
      this.fGroup.get("CityID").setValidators([Validators.required]);
    } else if(this.IsVisiblestylerular == true) {
      this.fGroup.get("DistrictID").setValidators([Validators.required]);
      this.fGroup.get("CityID").setValidators(null);
    }
    this.fGroup.get("DistrictID").updateValueAndValidity();
    this.fGroup.get("CityID").updateValueAndValidity();
    this.fGroup.updateValueAndValidity();*/
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    this.fGroup.markAllAsTouched();
    this.submitted = true;
    this.fGroup.controls['CityID'].setValue(this.item.cityID);
    if (this.fGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.item.mobilePhone == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.MobileNotAllow")
      );
      return;
    }

    if (this.item.id) {
      this.referralsService.update(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        }
      );
    } else {
      this.referralsService.create(this.item).then(
        (respone: any) => {
          if (this.isVisibleTitle === true) {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            this.backToList();
          } else {
            this.onSaveClick.emit({ name: this.item.referredName, id: respone.id });
          }
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        }
      );
    }
  }

  public onreferredtoChange(event) {
    this.item.referredName = "";
    this.item.referredBy = event.value;
    this.conditionalValidation(this.item);
  }


  conditionalValidation(item) {
    //this.fGroup.get("HomePhone").clearValidators();
    //this.fGroup.get("MobilePhone").clearValidators();
    this.referredbyDoctorasterisk = false;
    this.referredbyHospitalasterisk = false;
    this.referredbyOtherasterisk = false;


    if (item.referredBy == "ReferredbyDoctor") {
      this.referredbyDoctorasterisk = true;
      this.referredName = "Referrals.ReferredbyName"
      //this.fGroup.get("MobilePhone").setValidators([Validators.pattern(this.ptrn.mobile), Validators.minLength(9), Validators.maxLength(10)]);
    }
    else if (item.referredBy == "ReferredbyHospital") {
      this.referredbyHospitalasterisk = true;
      this.referredName = "Referrals.ReferredNameHospital"
      //this.fGroup.get("HomePhone").setValidators([Validators.required, Validators.pattern(this.ptrn.phone), Validators.minLength(6)]);
    } else if (item.referredBy == "ReferredbyOther") {
      this.referredbyOtherasterisk = true;
      this.referredName = "Referrals.ReferredbyOther"
    }

    /*if(this.IsVisiblestyleurban == true) {
      this.fGroup.get("DistrictID").setValidators(null);
      this.fGroup.get("CityID").setValidators([Validators.required]);
    } else if(this.IsVisiblestylerular == true) {
      this.fGroup.get("DistrictID").setValidators([Validators.required]);
      this.fGroup.get("CityID").setValidators(null);
    }
    this.fGroup.get("DistrictID").updateValueAndValidity();
    this.fGroup.get("CityID").updateValueAndValidity();


    this.fGroup.get("MobilePhone").updateValueAndValidity();
    this.fGroup.get("HomePhone").updateValueAndValidity();
    this.fGroup.updateValueAndValidity();*/
  }

  onBackClick() {
    if (this.isVisibleTitle === true) {
      this.backToList();
    } else {
      this.onCancelClick.emit();
    }
  }
  private backToList() {
    //this.router.navigate(["generalmaster/referrals"]);
    this.closeModal.emit();
  }

  onBlur(event) {
    console.log(event)

  }
}


