import { Component, HostListener, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { FrequencymasterModel } from '../../models/frequencymaster-model';
import { FrequencymasterService } from '../../services/frequencymaster-service';

@Component({
  selector: 'cpoe-frequencymaster-detail',
  templateUrl: './frequencymaster-detail.component.html',
  styleUrls: ['./frequencymaster-detail.component.scss']
})
export class FrequencymasterDetailComponent implements OnInit {
  item: FrequencymasterModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    frequencySynonymName: new FormControl(),
    Status: new FormControl(null),
    Value: new FormControl("", [Validators.required, Validators.min(0), Validators.max(9999)]),
    Qty: new FormControl("", [Validators.required, Validators.min(0), Validators.max(9999)])
  });
  submitted = false;
  module: string = "FREQUENCY";
  constructor(private frequencymasterService: FrequencymasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.frequencymasterService
          .getFrequencyMaster(id)
          .then((response) => {
            this.item = response;
          });
      }
      else {
        this.item = new FrequencymasterModel();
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
  onTextValueChange(field, value?) {
    this.item[field.text] = field.value;
    if (value === 'Frequency') {
      if (field.value) {
        this.item.frequencySynonymName = field.value;
      }
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute('disabled');
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.item.id) {
        this.frequencymasterService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.frequencymasterService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (buttonElement as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (buttonElement as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    }
    catch (error) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
    }

  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/frequencymaster"]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      const fakeEvent = { target: document.createElement('button'), srcElement: document.createElement('button') };
      this.save(fakeEvent);
    } else if (event.code === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }
}
