import { state } from '@angular/animations';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, HostListener } from '@angular/core';
import { EmployeeContactDetailModel } from '../../models/employee-contact-detail';
import { FormGroup, Validators, FormControl } from '@angular/forms';
import { ResourceTranslationService, CommonDropdownModel, MatSelectComponent, CommonMethod, Filter } from 'pck-general-components';
import { EmployeeService } from '../../services/employee-service';
import { EmployeeModel, ContactType } from '../../models/employee-model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RegexModel } from 'pck-general-components';
import { SharedService } from '../../services/shared.service';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import jwt_decode from "jwt-decode";

@Component({
  selector: 'hr-employee-contact-detail',
  templateUrl: './employee-contact-detail.component.html',
  styleUrls: ['./employee-contact-detail.component.scss']

})
export class EmployeeContactDetailComponent implements OnInit {
  faPlus = faPlus;
  @Input() mainitem: EmployeeModel;
  @Input() item: EmployeeContactDetailModel[];
  itemcontact: EmployeeContactDetailModel = new EmployeeContactDetailModel();
  @Output()
  onNewRowAdd = new EventEmitter<any>();
  @ViewChild('contactTable', { static: true })

  formGroup: FormGroup;
  submitted: boolean;
  IsVisiblestyleurban: boolean = true;
  IsVisiblestylerular: boolean = false;
  CountryData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  CityData: CommonDropdownModel[] = [];
  DistrictData: CommonDropdownModel[];
  contactTypeData = [];
  contactTypeenumData = [];
  IsEditMode: boolean;
  stateId: string;
  districtId: string;
  cityId: string;
  countryId: string;
  edititemIndex: number = 0;
  ptrn: RegexModel = new RegexModel();
  filter = new Filter();

  @ViewChild('countryDDL', { static: false })
  private countryListComponent: MatSelectComponent;
  @ViewChild('stateDDL', { static: false })
  private stateListComponent: MatSelectComponent;
  @ViewChild('districtDDL', { static: false })
  private districtListComponent: MatSelectComponent;
  @ViewChild('CityDDL', { static: false })
  private cityListComponent: MatSelectComponent;
  country: string;
  state: string;
  district: string;
  city: string;

  constructor(public translationService: ResourceTranslationService,
    private employeeService: EmployeeService,
    private sharedService: SharedService,
    private modalService: NgbModal,
    public common: CommonMethod) {
    // this.contactTypeenumData = Object.keys(this.contactTypeData).filter(f => !isNaN(Number(f)));
  }

  ngOnInit() {
    // this.sharedService.fetctOdataCountryList("", "").then((response: any) => {
    //   this.CountryData = response.value;
    //   this.countryListComponent.refresh();
    //   //  this.cityListComponent.refresh();
    // });
    this.employeeService.fetch_Enum("ContactType").then((response: any) => {
      this.contactTypeData = response;
    });
    this.formGroup = new FormGroup({
      ContactType: new FormControl("", Validators.required),
      Street: new FormControl(null),
      HouseNumber: new FormControl(null),
      Village: new FormControl(null),
      Location: new FormControl(null),
      PostOffice: new FormControl(null),
      CountryName: new FormControl("", Validators.required),
      StateName: new FormControl("", Validators.required),
      DistrictName: new FormControl(null),
      CityName: new FormControl(null),
      Pin: new FormControl(null, [Validators.required, Validators.pattern(this.ptrn.pinCode), Validators.minLength(1)]),
      //Email: new FormControl(null, Validators.email),
      HomePhoneNumber: new FormControl("", [Validators.pattern('[- +()0-9]+'), Validators.minLength(6)]),
      //MobileNumber: new FormControl("", [Validators.required, Validators.pattern(this.ptrn.mobile), Validators.minLength(10), Validators.maxLength(10)]),
    });
    this.ConditionalValidation();


    this.showDataOnForm();
    this.sharedService.fetctOdataCountryList("", "").then((response: any) => {
      this.countryListComponent.setDataSource(response.value);
      this.CountryData = response.value;
      if(this.IsEditMode) {
        this.itemcontact.country = this.countryId;
        this.countryListComponent.selected = this.countryId;
        if(this.countryId) {
          this.onCountrySelectedChange(this.itemcontact.country);
        }
      }
    });

    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    var userId = this.common.getTokenValue("UserId");
    this.sharedService.getUserPreference(userId).then((preferenceResponse) => {
      if(preferenceResponse) {
        var facility = preferenceResponse.facilityId;
        this.sharedService.getGeneralApplication(this.filter).then((applicationResponse) => {
          var found = applicationResponse.body.find(x => x.facilityId == facility);
          this.country = found.defaultCountryId;
          this.state = found.defaultStateId;
          this.district = found.defaultDistrictId;
          this.city = found.defaultCityId;
          this.onCountrySelectedChange(this.country);
        });
      }
    });
    this.showDataOnForm();
    this.ConditionalValidation();
  }

  showDataOnForm() {
    if (this.item.find(x => x.iseditmode == true)) {
      this.itemcontact = this.item.find(x => x.iseditmode == true);
      this.IsEditMode = true;
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
      this.radioChange(this.itemcontact.residentType);

      this.countryId = this.itemcontact.country;
      this.stateId = this.itemcontact.state;
      this.districtId = this.itemcontact.district;
      this.cityId = this.itemcontact.city;
      this.countryListComponent.selected = this.countryId;
      this.stateListComponent.selected = this.stateId;
      this.districtListComponent.selected = this.districtId;
      this.cityListComponent.selected = this.cityId;
      this.onCountrySelectedChange(this.countryId);
    }
  }

  additemcontact() {
    this.submitted = true;
    if(this.itemcontact.residentType == "Urban") {
      // if(this.itemcontact.village == undefined || this.itemcontact.village == null) {
      // }
      // if(this.itemcontact.district == undefined || this.itemcontact.district == null || this.itemcontact.district == "") {
      // }
      this.itemcontact.village = "";
      this.itemcontact.district = "00000000-0000-0000-0000-000000000000";
      // this.formGroup.get("CityName").setErrors({ 'required': true });
      // this.formGroup.get("HouseNumber").setErrors({ 'required': true });
      // this.formGroup.get("Street").setErrors({ 'required': true });

    } else {
      this.formGroup.get("CityName").setErrors(null);
      this.formGroup.get("HouseNumber").setErrors(null);
      this.formGroup.get("Street").setErrors(null);

    }
    this.formGroup.updateValueAndValidity();
    if(this.formGroup.invalid) {
      return;
    }

    //  this.mainitem.mobileNumber = this.itemcontact.mobileNumber;
    //  this.mainitem.emailAddress = this.itemcontact.emailAddress;
    if(this.IsEditMode) {
      this.item[this.edititemIndex].countryName = this.CountryData.find((x) => x.id === this.itemcontact.country).displayName;
      if(this.itemcontact.district && this.itemcontact.residentType === "Rural") {
        this.item[this.edititemIndex].cityName = "";
        this.itemcontact.cityName = "";
        this.item[this.edititemIndex].districtName = this.DistrictData.find((x) => x.id === this.itemcontact.district).displayName;
      }
      this.item[this.edititemIndex].stateName = this.StateData.find((x) => x.id === this.itemcontact.state).displayName;
      if(this.itemcontact.city && this.itemcontact.residentType === "Urban") {
        this.item[this.edititemIndex].districtName = "";
        this.itemcontact.districtName = "";
        this.item[this.edititemIndex].cityName = this.CityData.find((x) => x.id === this.itemcontact.city).displayName;
      }
      this.item[this.edititemIndex] = this.itemcontact;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      if(this.itemcontact.district && this.itemcontact.residentType === "Rural") {
        this.itemcontact.city = "00000000-0000-0000-0000-000000000000";
      }
      else if(this.itemcontact.city && this.itemcontact.residentType === "Urban") {
        this.itemcontact.district = "00000000-0000-0000-0000-000000000000";
      }
      this.item.push(this.itemcontact);
      this.onNewRowAdd.emit(this.itemcontact);
    }
    this.IsEditMode = false;
    this.itemcontact = new EmployeeContactDetailModel();
    //this.modalService.dismissAll();
    this.submitted = false;
    this.formGroup.markAsUntouched();
    this.formGroup.updateValueAndValidity();
  }

  ConditionalValidation() {
    if(this.IsVisiblestyleurban == true) {
      this.formGroup.get("DistrictName").setValidators(null);
      this.formGroup.get("DistrictName").setValue("");
      this.formGroup.get("CityName").setValidators([Validators.required]);
      this.formGroup.get("Village").setValidators(null);
      this.formGroup.get("Village").setValue("");
      this.formGroup.get("Street").setValidators([Validators.required]);
      this.formGroup.get("HouseNumber").setValidators([Validators.required]);
    } else if(this.IsVisiblestylerular == true) {
      this.formGroup.get("DistrictName").setValidators([Validators.required]);
      this.formGroup.get("Village").setValidators([Validators.required]);
      this.formGroup.get("CityName").setValidators(null);
      this.formGroup.get("CityName").setValue("");
      this.formGroup.get("Street").setValidators(null);
      this.formGroup.get("Street").setValue("");
      this.formGroup.get("HouseNumber").setValidators(null);
      this.formGroup.get("HouseNumber").setValue("");
    }
    this.formGroup.get("DistrictName").updateValueAndValidity();
    this.formGroup.get("CityName").updateValueAndValidity();
    this.formGroup.get("Village").updateValueAndValidity();
    this.formGroup.get("Street").updateValueAndValidity();
    this.formGroup.get("HouseNumber").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  radioChange(val) {
    if(val === "Urban") {
      this.IsVisiblestyleurban = true;
      this.IsVisiblestylerular = false;


    } else if(val === "Rural") {
      this.IsVisiblestylerular = true;
      this.IsVisiblestyleurban = false;
    }
    this.ConditionalValidation();
  }


  public onCountrySelectedChange(event) {
    this.itemcontact.country = event;
    this.cityListComponent.clear();
    this.districtListComponent.clear();
    this.sharedService.fetctOdataStateDataList("CountryID eq " + event, "").then((response: any) => {
      this.StateData = response.value;
      this.stateListComponent.setDataSource(response.value);

      if(this.country == undefined || this.country == null || this.country == "00000000-0000-0000-0000-000000000000" && !this.IsEditMode) {
        this.stateListComponent.selected = "";
      }
      else {
        this.itemcontact.state = this.state;
        this.onStateNameSelection(this.itemcontact.state);
      }

      if(this.IsEditMode) {
        const currRec = response.value.find(
          (x) => x.id === this.stateId
        );
        if(currRec) {
          this.stateListComponent.selected = this.stateId;
          this.onStateNameSelection(this.stateId);
        }
        else {
          this.stateId = '';
          this.onStateNameSelection(this.stateId);
        }
      }
    });
  }

  get EmpContactAddressformGroup() {
    return this.formGroup.controls;
  }

  onStateNameSelection(id) {
    this.itemcontact.state = id;
    this.sharedService.fetctOdataCityList("stateid eq " + id, "").then((response: any) => {
      this.CityData = response.value;
      this.cityListComponent.setDataSource(response.value);

      if (this.city == undefined || this.city == null || this.city == "00000000-0000-0000-0000-000000000000")
        this.cityListComponent.selected = "";
      else if (!this.IsEditMode)
        this.itemcontact.city = this.city;
      else {
        this.itemcontact.city = this.cityId;
        this.city = this.cityId;
      }

      if(this.IsEditMode) {
        const currRec = response.value.find(
          (x) => x.id === this.cityId
        );
        if(currRec) {
          this.cityListComponent.selected = this.cityId;
        }
        else {
          this.cityId = '';
        }
      }
    });
    this.sharedService.fetctOdataDistrictsList("stateid eq " + id, "")
      .then((response: any) => {
        this.DistrictData = response.value;
        this.districtListComponent.setDataSource(response.value);

        if (this.district == undefined || this.district == null || this.district == "00000000-0000-0000-0000-000000000000")
          this.districtListComponent.selected = "";
        else if (!this.IsEditMode)
          this.itemcontact.city = this.city;
        else
          this.itemcontact.city = this.cityId;

        if(this.IsEditMode) {
          const currRec = response.value.find(
            (x) => x.id === this.districtId
          );
          if(currRec) {
            this.districtListComponent.selected = this.districtId;
          }
          else {
            this.districtId = '';
          }
        }
      });
  }

  onRowEdit(item: any) {
  }
  onRowDelete(item: any) {
  }

  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    this.save(event);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onClearClick();
    }
    if (event.altKey && event.shiftKey && (event.key === 'X' || event.key === 'x')) {
      event.preventDefault();
      this.onClearClick();
    }
  }

  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.additemcontact();
  }

  /*onBackClick() {
    this.itemcontact = new EmployeeContactDetailModel();
    this.IsEditMode = false;
    if(this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
    this.modalService.dismissAll();
  }*/

  onClearClick() {
    this.itemcontact = new EmployeeContactDetailModel();
    this.IsEditMode = false;
    if(this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
  }

  onCitySelectedChange(id) {
    this.itemcontact.city = id;
  }
  onDistrictSelectedChange(id) {
    this.itemcontact.district = id;
  }
  onContactTypeSelectedChange(id) {
    this.itemcontact.contactType = id;
  }

  onTextValueChange(field) {
    this.itemcontact[field.text] = field.value;
  }
}