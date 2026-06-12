import { Component, OnInit } from '@angular/core';
import { StorageconditionModel } from '../../models/storagecondition-model';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { StorageconditionService } from '../../services/storagecondition-service';
import { Router, ActivatedRoute } from '@angular/router';
import { ResourceTranslationService, FormValidationService } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'invt-storageconditions-detail',
  templateUrl: './storageconditions-detail.component.html',
  styleUrls: ['./storageconditions-detail.component.scss']
})
export class StorageconditionsDetailComponent implements OnInit {
  item: StorageconditionModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    SpecialInstructions: new FormControl("", [Validators.pattern("^[a-zA-Z0-9- ]*$"), Validators.maxLength(300)]),
  });

  module: string = "STORAGE_CONDITION";
  submitted = false;
  constructor(private storageConditionService: StorageconditionService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService) { }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.storageConditionService.getStoragecondition(id).then((response) => {
          this.item = response;
        });
      }
      else {
        this.item = new StorageconditionModel();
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

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if(this.item.id) {
        this.storageConditionService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.storageConditionService.create(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      }

    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }


  }
  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["inventory/storagecondition"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
}
