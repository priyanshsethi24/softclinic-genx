import { Component, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { CenterMasterService } from '../../services/center-master-service';
import { CenterMasterModel } from '../../models/center-master-model';
@Component({
  selector: 'nic-center-details',
  templateUrl: './center-details.component.html',
  styleUrls: ['./center-details.component.scss']
})
export class CenterDetailsComponent implements OnInit {
  item: CenterMasterModel = new CenterMasterModel();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    Address: new FormControl(null)
  });
  submitted = false;
  module: string = "CENTER";
  countryData: any;
  stateData: any;
  cityData: any;
  constructor(private centerMasterService: CenterMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.bindAddressData();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.centerMasterService.getCenterMaster(
          id
        ).then((response) => {
          this.item = response;
        });
      }
      else {
        this.item = new CenterMasterModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
  addCity(name) {
    return name;
  }
  addState(name) {
    return name;
  }
  addCountry(name) {
    return name;
  }
  bindAddressData() {
    this.centerMasterService.getCountryList().then((response) => {
      this.countryData = response;
    });
    this.centerMasterService.getStateList().then((response) => {
      this.stateData = response;
    });
    this.centerMasterService.getCityList().then((response) => {
      this.cityData = response;
    });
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

    if(this.item.id) {
      this.centerMasterService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.centerMasterService.create(this.item).then(
        (response) => {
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

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["softcath/center"]);
  }
}
