import { Component, OnInit } from '@angular/core';
import { NationalityModel } from '../../models/nationality-model';
import { NationalityService } from '../../services/nationality-service';
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { FormValidationService, ResourceTranslationService, } from "pck-general-components";
import { RegexModel } from 'pck-general-components';

@Component({
  selector: 'cmn-nationality-detail',
  templateUrl: './nationality-detail.component.html',
  styleUrls: ['./nationality-detail.component.scss']
})
export class NationalityDetailComponent implements OnInit {
  item: NationalityModel;
  ptrn: RegexModel = new RegexModel();
  fGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "NATIONALITY";

  constructor(private nationalityService: NationalityService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get NationalityFormGroup() {
    return this.fGroup.controls;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.nationalityService.getNationality(id).then((response) => {
          this.item = response;
        });
      }
      else {
        this.item = new NationalityModel();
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
      this.nationalityService.update(this.item).then(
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
      this.nationalityService.create(this.item).then(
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
    this.router.navigate(["generalmaster/nationalitys"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

}
