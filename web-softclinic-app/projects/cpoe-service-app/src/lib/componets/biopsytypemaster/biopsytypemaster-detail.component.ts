import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { BiopsytypemasterModel } from '../../models/biopsytypemaster-model';
import { BiopsytypemasterService } from '../../services/biopsytypemaster-service';


@Component({
  selector: 'cpoe-biopsytypemaster-detail',
  templateUrl: './biopsytypemaster-detail.component.html',
  styleUrls: ['./biopsytypemaster-detail.component.scss']
})
export class BiopsytypemasterDetailComponent implements OnInit {

  item: BiopsytypemasterModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "BIOPSY_TYPE";
  constructor(private biopsytypemasterService: BiopsytypemasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.biopsytypemasterService
          .getBiopsytypeMaster(id)
          .then((response) => {
            this.item = response;
          });
      }
      else {
        this.item = new BiopsytypemasterModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if(this.item.id) {
        this.biopsytypemasterService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.biopsytypemasterService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    }
    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/biopsytypemaster"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
