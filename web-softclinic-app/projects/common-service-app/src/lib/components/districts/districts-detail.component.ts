import { Component, OnInit, ViewChild } from "@angular/core";
import { DistrictModel } from "../../models/district-model";
import { DistrictService } from "../../services/district-service";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { FormValidationService, ResourceTranslationService, CommonDropdownModel, MatSelectComponent } from "pck-general-components";
import { CountryService } from '../../services/country-service';
import { StateService } from '../../services/state-service';

@Component({
  selector: "cmn-districts-detail",
  templateUrl: "./districts-detail.component.html",
  styleUrls: ["./districts-detail.component.scss"],
})
export class DistrictsDetailComponent implements OnInit {
  @ViewChild('CountryDDL', { static: true })
  private countryListComponent: MatSelectComponent;
  @ViewChild('StateDDL', { static: true })
  private stateListComponent: MatSelectComponent;

  item: DistrictModel = new DistrictModel();

  fGroup = new FormGroup({
    Code: new FormControl(null),
    DistrictName: new FormControl(null, Validators.required),
    ShortName: new FormControl(null, Validators.pattern("^[a-zA-Z ]+$")),
    Status: new FormControl(null),
    StateID: new FormControl(null, Validators.required),
    CountryID: new FormControl(null, Validators.required),
  });
  countrylist: CommonDropdownModel[] = [];
  stateList: CommonDropdownModel[] = [];
  submitted = false;
  module: string = "DISTRICT";

  constructor(private districtService: DistrictService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public countryService: CountryService,
    private stateService: StateService) { }

  get DistrictFormGroup() {
    return this.fGroup.controls;
  }

  ngOnInit() {
    this.bindCountry();

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.districtService.getDistrict(id).then((response) => {
          this.item = response;
          this.fGroup.patchValue({
            CountryID: this.item.countryID,
            StateID: this.item.stateID,
          });
          this.bindState();
        });

      }
      else {
        this.item = new DistrictModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  private bindCountry() {
    this.countryService
      .fetchOdata("", "")
      .then((response: any) => {
        this.countrylist = response.value;
      });
  }

  private bindState() {
    if(this.item.countryID) {
      this.stateService
        .fetchOdata("CountryID eq " + this.item.countryID, "")
        .then((response: any) => {
          this.stateListComponent.setDataSource(response.value);
        });
    }
  }

  public onCountrySelectedChange(event) {
    this.item.countryID = event;
    this.stateListComponent.clear();
    this.bindState();
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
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

    if(this.fGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.item.id) {
      this.districtService.update(this.item).then(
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
      this.districtService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        }
      );
    }
  }

  onBackClick() {
    this.backToList();
  }
  onStateSelectedChange(event) {
    this.item.stateID = event;
  }
  private backToList() {
    this.router.navigate(["generalmaster/districts"]);
  }
}
