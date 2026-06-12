import { Component, OnInit, ViewChild } from "@angular/core";
import { StateModel } from "../../models/state-model";
import { StateService } from "../../services/state-service";
import { Router, ActivatedRoute } from "@angular/router";
import { CommonDropdownModel } from "pck-general-components";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { FormValidationService, ResourceTranslationService, MatSelectComponent } from "pck-general-components";
import { CountryService } from '../../services/country-service';
@Component({
  selector: "cmn-states-detail",
  templateUrl: "./states-detail.component.html",
  styleUrls: ["./states-detail.component.scss"],
})
export class StatesDetailComponent implements OnInit {
  item: StateModel;

  @ViewChild('countryListDDL', { static: true })
  private countryListComponent: MatSelectComponent;

  defaultSelected = 0;
  fGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    StateName: new FormControl("", Validators.required),
    CountryName: new FormControl(null, Validators.required),
    Status: new FormControl(null),
    StateShortName: new FormControl(null, [Validators.pattern("^[a-zA-Z ]+$")]),
  });
  countrylist: CommonDropdownModel[] = [];
  submitted = false;
  module: string = "STATE";
  id: string;
  constructor(private stateService: StateService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private countryService: CountryService) { }
  get StateFormGroup() {
    return this.fGroup.controls;
  }

  ngOnInit() {
    this.countryService
      .fetchOdata("", "")
      .then((response: any) => {

        this.countrylist = response.value;

        this.route.params.subscribe((params) => {
          this.id = params["id"];
          if(this.id) {
            this.stateService.getState(this.id).then((response: StateModel) => {
              this.item = response;
            });
          }
          else {
            this.item = new StateModel();
            this.item.stateType = "IsState";
            this.item.status = "ACTIVE";
          }
        });
      });
  }

  onCountrySelection(id) {
    this.item.countryID = id;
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
      this.stateService.update(this.item).then(
        (response) => {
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
      this.stateService.create(this.item).then(
        (response) => {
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

  private backToList() {
    this.router.navigate(["generalmaster/states"]);
  }
}
