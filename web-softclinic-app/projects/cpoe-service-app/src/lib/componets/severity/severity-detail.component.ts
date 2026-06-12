import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { SeverityModel } from '../../models/severity-model';
import { SeverityService } from '../../services/severity.service';

@Component({
  selector: 'cpoe-severity-detail',
  templateUrl: './severity-detail.component.html',
  styleUrls: ['./severity-detail.component.scss']
})
export class SeverityDetailComponent implements OnInit {
  item: SeverityModel = new SeverityModel();
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "SEVERITY";

  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;

  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private severityServices: SeverityService) { }


  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.severityServices
          .getSeverity(id)
          .then((response) => {
            this.item = response;
          });
      } else {
        this.item = new SeverityModel();
        this.item.status = "ACTIVE";
      }
    });

  }
  get f() {
    return this.formGroup.controls;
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
        this.severityServices.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            "Your record has been updated !"
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.severityServices.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              "Your record has been saved !"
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
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  private backToList() {
    this.router.navigate(["cpoe/severity"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
