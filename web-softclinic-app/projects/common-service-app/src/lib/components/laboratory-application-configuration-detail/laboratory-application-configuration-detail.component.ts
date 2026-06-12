import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { LaboratoryApplicationConfigurationModel } from '../../models/laboratory-application-configuration-model';
import { FacilityService } from '../../services/facility-service';
import { LaboratoryApplicationConfigurationService } from '../../services/laboratory-application-configuration-service';

@Component({
  selector: 'cmn-laboratory-application-configuration-detail',
  templateUrl: './laboratory-application-configuration-detail.component.html',
  styleUrls: ['./laboratory-application-configuration-detail.component.scss']
})
export class LaboratoryApplicationConfigurationDetailComponent implements OnInit {
  item: LaboratoryApplicationConfigurationModel = new LaboratoryApplicationConfigurationModel();
  submitted = false;
  facilityData: CommonDropdownModel[] = [];
  formGroup = new FormGroup({
    FacilityId: new FormControl("", Validators.required)
  });
  constructor(public translationService: ResourceTranslationService,
    public facilityService: FacilityService,
    public laboratoryApplicationConfigurationService: LaboratoryApplicationConfigurationService,
    private formValidationService: FormValidationService) { }

  ngOnInit() {
    this.facilityService.fetchOdata("", "").then((response: any) => {
      this.facilityData = response.value;
    });
    this.item.status = "ACTIVE";
  }

  onFacilityIdSelection(id) {
    this.item.facilityId = id;
    this.laboratoryApplicationConfigurationService.getLaboratoryApplicationConfiguration(this.item.facilityId).then((res) => {
      if(res) {
        this.item = res;
      }
      else {
        this.item = new LaboratoryApplicationConfigurationModel();
        this.item.facilityId = id;
      }
    })
  }

  onpackingSleepChange(event) {
    this.item.packingSleepGeneration = !this.item.packingSleepGeneration;
  }

  onexternalPatientLabTestChange(event) {
    this.item.externalPatientLabTest = !this.item.externalPatientLabTest;
  }

  onspecimenNumberChange(event) {
    this.item.specimenNumberGeneration = !this.item.specimenNumberGeneration;
  }

  onSampleCollectionChange(event) {
    this.item.sampleCollectionLabelPrint = !this.item.sampleCollectionLabelPrint;
  }

  onSampleSendingChange(event) {
    this.item.sampleSending = !this.item.sampleSending;
  }

  onSampleRecollectionProcessChange(event) {
    if (this.item.sampleProcess == true)
      this.item.sampleRecollectionProcess = true;
    else
      this.item.sampleRecollectionProcess = false;
  }

  onSampleProcessChange(event) {
    this.item.sampleProcess = !this.item.sampleProcess;
    if (this.item.sampleProcess == true)
      this.item.sampleRecollectionProcess = true;
    else
      this.item.sampleRecollectionProcess = false;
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
        this.laboratoryApplicationConfigurationService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            this.submitted = false;
            this.item = new LaboratoryApplicationConfigurationModel();
            this.item.status = "ACTIVE";
            this.formGroup.markAsUntouched();
            (button as HTMLElement).removeAttribute('disabled');
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      } else {
        this.laboratoryApplicationConfigurationService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.submitted = false;
            this.item = new LaboratoryApplicationConfigurationModel();
            this.item.status = "ACTIVE";
            this.formGroup.markAsUntouched();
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

  onSampleCollectionTypeChange(value) {
    this.item.sampleCollectionType = value;
  }
}
