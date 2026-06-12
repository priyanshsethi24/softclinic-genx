import { Component, HostListener, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { VitalSignChartSectionService } from '../../services/vital-sign-chart-section-service.service';
import { VitalSignChartSectionModel } from '../../models/vital-sign-chart-section-model';

@Component({
  selector: 'cpoe-vital-sign-chart-section-detail',
  templateUrl: './vital-sign-chart-section-detail.component.html',
  styleUrls: ['./vital-sign-chart-section-detail.component.scss']
})
export class VitalSignChartSectionDetailComponent implements OnInit {

  item: VitalSignChartSectionModel = new VitalSignChartSectionModel();
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "VITAL_SIGN_CHART_SECTION";
  fileList: FileList;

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
    private vitalsignchartsectionService: VitalSignChartSectionService) { }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.vitalsignchartsectionService
          .getvitalsignChartSection(id)
          .then((response) => {
            this.item = response;
          });
      } else {
        this.item = new VitalSignChartSectionModel();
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
        this.vitalsignchartsectionService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            "Your record has been updated !"
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.vitalsignchartsectionService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              "Your record has been saved !"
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
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  private backToList() {
    this.router.navigate(["cpoe/vitalsignchartsection"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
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
