import { Component, OnInit, ViewChild, HostListener } from "@angular/core";
import { CityModel } from "../../models/city-model";
import { CityService } from "../../services/city-service";
import { Router, ActivatedRoute } from "@angular/router";
import { ResourceTranslationService, FormValidationService, MatSelectComponent } from "pck-general-components";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import { DistrictService } from '../../services/district-service';
import { CountryService } from '../../services/country-service';
import { StateService } from '../../services/state-service';
import { RejectedResponse } from 'pck-api';
import { RegexModel } from 'pck-general-components';

@Component({
  selector: "cmn-citys-detail",
  templateUrl: "./citys-detail.component.html",
  styleUrls: ["./citys-detail.component.scss"],
})
export class CitysDetailComponent implements OnInit {
  @ViewChild("countryDDL", { static: true })
  private countryListComponent: MatSelectComponent;
  @ViewChild("stateDDL", { static: true })
  private stateListComponent: MatSelectComponent;
  @ViewChild("districtDDL", { static: true })
  private districtListComponent: MatSelectComponent;
  @ViewChild("CityList", { static: true })
  private cityListComponent: MatSelectComponent;

  item: CityModel;

  IsVisiblestylecity: boolean = true;
  IsVisiblestyleTown: boolean = false;
  IsVisiblestyleArea: boolean = false;
  IsDistrictEnable: boolean = false;
  IsPincodeEnable: boolean = false;
  ptrn: RegexModel = new RegexModel();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    CityName: new FormControl("", Validators.required),
    CountryID: new FormControl("", Validators.required),
    StateID: new FormControl("", Validators.required),
    DistrictID: new FormControl("", null),
    Id: new FormControl("", null),
    ShortName: new FormControl(null, Validators.pattern("^[a-zA-Z ]+$")),
    PinCode: new FormControl(null, [Validators.pattern(this.ptrn.pinCode), Validators.maxLength(6)]),
    Status: new FormControl(null),
    Place: new FormControl(null),
    TelephoneNumber: new FormControl(null, Validators.pattern(this.ptrn.phone)),
  });
  submitted = false;
  module: string = "CITY";
  isApiInProgress: boolean = false;

  constructor(private cityService: CityService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public countryService: CountryService,
    private districtService: DistrictService,
    private stateService: StateService) { }

  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    this.save();
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === 'X') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.bindCountryList();
    this.bindStateList();
    this.bindDistrictList();
    this.bindCityList();

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.cityService.getCity(id).then((response) => {
          this.item = response;
          this.formGroup.patchValue({
            CountryID: this.item.countryID,
            StateID: this.item.stateID,
            DistrictID: this.item.districtID,
            Id: this.item.cityId,
          });
          // Load dependent option lists so the pre-selected values are visible.
          // Use setDataSource directly (not refresh()) to avoid the isApiInProgress guard.
          if (this.item.countryID) {
            this.stateService.fetchOdata("CountryID eq " + this.item.countryID, "")
              .then((stateResp: any) => {
                this.stateListComponent.setDataSource(stateResp.value);
              });
          }
          if (this.item.stateID) {
            if (this.item.place === "ISAREA") {
              this.cityService.fetchOdata("stateid eq " + this.item.stateID, "")
                .then((cityResp: any) => {
                  if (this.item.cityId === "00000000-0000-0000-0000-000000000000") {
                    this.item.cityId = "";
                  }
                  this.cityListComponent.setDataSource(cityResp.value);
                });
            } else {
              this.districtService.fetchOdata("stateid eq " + this.item.stateID, "")
                .then((districtResp: any) => {
                  this.districtListComponent.setDataSource(districtResp.value);
                });
            }
          }
          this.radioChange(this.item.place);
        });
      }
      else {
        this.item = new CityModel();
        this.item.status = "ACTIVE";
        this.item.place = "ISCITY";
        this.radioChange("ISCITY");
      }
    });
  }


  private bindCountryList() {
    this.countryListComponent.bind(() =>
      new Promise((resolve, reject) => {
        if(this.isApiInProgress) {
          reject('API already in progress');
          return;
        }
        this.isApiInProgress = true;
        this.countryService.fetchOdata("", "")
          .then((response: any) => {
            this.isApiInProgress = false;
            resolve(response.value);
          })
          .catch((reason) => {
            this.isApiInProgress = false;
            reject(reason);
          });
      })
    );
  }

  private bindStateList() {
    this.stateListComponent.bind(() =>
      new Promise((resolve, reject) => {
        if(this.isApiInProgress) {
          reject('API already in progress');
          return;
        }
        this.isApiInProgress = true;
        if(this.item.countryID) {
          this.stateService.fetchOdata("CountryID eq " + this.item.countryID, "")
            .then((response: any) => {
              this.isApiInProgress = false;
              resolve(response.value);
            })
            .catch((reason) => {
              this.isApiInProgress = false;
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
        if(this.isApiInProgress) {
          reject('API already in progress');
          return;
        }
        this.isApiInProgress = true;
        if(this.item.stateID) {
          this.districtService.fetchOdata("stateid eq " + this.item.stateID, "")
            .then((response: any) => {
              this.isApiInProgress = false;
              resolve(response.value);
            })
            .catch((reason) => {
              this.isApiInProgress = false;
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
        if(this.isApiInProgress) {
          reject('API already in progress');
          return;
        }
        this.isApiInProgress = true;
        if(this.item.stateID) {
          this.cityService.fetchOdata("stateid eq " + this.item.stateID, "")
            .then((response: any) => {
              if(this.item.id) {
                if(this.item.cityId == "00000000-0000-0000-0000-000000000000") {
                  this.item.cityId = "";
                }
                this.cityListComponent.selected = this.item.cityId;
              }
              this.isApiInProgress = false;
              resolve(response.value);
            })
            .catch((reason) => {
              this.isApiInProgress = false;
              reject(reason);
            });
        } else {
          resolve([]);
        }
      })
    );
  }

  public onCountrySelectedChange(event) {
    this.item.countryID = event;
    this.cityListComponent.clear();
    this.districtListComponent.clear();
    this.stateListComponent.clear();
    this.stateListComponent.refresh();
  }

  onCitySelection(event) {
    this.item.cityId = event;
  }
  public onStateSelectedChange(event) {
    this.item.stateID = event;
    this.districtListComponent.clear();
    this.cityListComponent.clear();
    if(this.item.place == "ISAREA") {
      this.cityListComponent.refresh();
    } else {
      this.districtListComponent.refresh();
    }
  }
  onDistrictSelectedChange(event) {
    this.item.districtID = event;
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  radioChange(val) {
    this.IsDistrictEnable = false;
    this.IsPincodeEnable = true;
    this.formGroup.get("DistrictID").clearValidators();
    this.formGroup.get("Id").clearValidators();
    if(val === "ISCITY") {
      this.IsVisiblestylecity = true;
      this.IsVisiblestyleTown = false;
      this.IsVisiblestyleArea = false;
      this.formGroup.get("DistrictID").setValidators(null);
      //   this.formGroup.get("Id").setValidators(null);
    } else if(val === "ISTOWN") {
      this.IsVisiblestylecity = false;
      this.IsVisiblestyleTown = true;
      this.IsVisiblestyleArea = false;
      this.IsDistrictEnable = true;
      this.IsPincodeEnable = false;
      this.formGroup.get("DistrictID").setValidators([Validators.required]);
      //  this.formGroup.get("Id").setValidators(null);
    } else if(val === "ISAREA") {
      this.IsVisiblestylecity = false;
      this.IsVisiblestyleTown = false;
      this.IsVisiblestyleArea = true;
      this.IsPincodeEnable = false;
      this.formGroup.get("Id").setValidators([Validators.required]);
    }
    this.formGroup.get("DistrictID").updateValueAndValidity();
    this.formGroup.get("Id").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }


  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;

    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.place === "ISAREA") {
      this.item.districtID = "00000000-0000-0000-0000-000000000000";
    }
    else {
      this.item.cityId = "00000000-0000-0000-0000-000000000000";
    }

    if(this.item.id) {
      this.cityService.update(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.cityService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["generalmaster/cities"]);
  }
}
