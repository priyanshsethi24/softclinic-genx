import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { DurationmasterModel } from '../../models/durationmaster-model';
import { DurationmasterService } from '../../services/durationmaster-service';

@Component({
  selector: 'cpoe-durationmaster-detail',
  templateUrl: './durationmaster-detail.component.html',
  styleUrls: ['./durationmaster-detail.component.scss']
})
export class DurationmasterDetailComponent implements OnInit {

  item: DurationmasterModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    Days: new FormControl("", [Validators.required, Validators.min(0), Validators.max(9999)]),
    Qty: new FormControl("", [Validators.required, Validators.min(0), Validators.max(9999)])
  });
  submitted = false;
  module: string = "DURATION";
  constructor(private durationmasterService: DurationmasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.durationmasterService
          .getDurationMaster(id)
          .then((response) => {
            this.item = response;
          });
      }
      else {
        this.item = new DurationmasterModel();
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
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if(this.item.id) {
        this.durationmasterService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.durationmasterService.create(this.item).then(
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
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }

  }


  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/durationmaster"]);
  }

}
