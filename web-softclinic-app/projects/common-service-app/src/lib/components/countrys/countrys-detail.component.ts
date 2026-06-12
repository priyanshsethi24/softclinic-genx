import { Component, OnInit } from "@angular/core";
import { CountryModel } from "../../models/country-model";
import { CountryService } from "../../services/country-service";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {FormValidationService,ResourceTranslationService,} from "pck-general-components";
import { RegexModel } from 'pck-general-components';

@Component({
  selector: "cmn-countrys-detail",
  templateUrl: "./countrys-detail.component.html",
  styleUrls: ["./countrys-detail.component.scss"],
})
export class CountrysDetailComponent implements OnInit {
  item: CountryModel;
  ptrn: RegexModel = new RegexModel();
  fGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    CountryName: new FormControl("", Validators.required),
    ShortName: new FormControl(null, Validators.pattern("^[a-zA-Z ]+$")),
    TelephoneCode: new FormControl(null),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "COUNTRY";

  constructor(private countryService: CountryService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get CountryFormGroup() {
    return this.fGroup.controls;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.countryService.getCountry(id).then((response) => {
          this.item = response;

        });
      }
      else {
        this.item = new CountryModel();
        this.item.status = "ACTIVE";
      }
    });
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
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
      this.countryService.update(this.item).then(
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
      this.countryService.create(this.item).then(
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
    this.router.navigate(["generalmaster/countries"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

}
