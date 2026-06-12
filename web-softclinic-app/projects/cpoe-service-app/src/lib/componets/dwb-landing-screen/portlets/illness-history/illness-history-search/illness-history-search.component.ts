import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { PatientConsultationSoapNotesService } from '../../../../../../lib/services/patient-consultation-soap-notes-service';

@Component({
  selector: 'cpoe-illness-history-search',
  templateUrl: './illness-history-search.component.html',
  styleUrls: ['./illness-history-search.component.scss']
})
export class IllnessHistorySearchComponent implements OnInit {
  hideTxt: boolean = true;
  @Input() cancelBtn: boolean = false;
  @Input() presentingIllness: string = "";
  @Output() onCancelClick = new EventEmitter();
  @Output() sendData = new EventEmitter();
  @Output() OnSelectClick = new EventEmitter();
  @Output() onCloseClick = new EventEmitter<any>();
  presentingIllnessList = [];
  item: any;
  constructor(public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
  }

  onCreate(event) { }

  public hideTextArea() {
    if(this.hideTxt) {
      this.hideTxt = false;
    }
    else
      this.hideTxt = true;
  }
  getData() {
    return this.presentingIllness
  }

  presentingIllnessChange(event) {
    this.sendData.emit(this.presentingIllness);
  }
  onCancel() {
    this.onCancelClick.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.item = this.patientConsultationSoapNotesService.item;
    if(this.presentingIllness) {
      this.item.presentingIllness = JSON.stringify(this.presentingIllness);
    }
    if(this.item.assesmentPlan) {
      this.item.assesmentPlan = JSON.stringify(this.item.assesmentPlan);
    }
    if(this.item.id) {
      this.patientConsultationSoapNotesService
        .update(this.item)
        .then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
        },
          (rejected: RejectedResponse) => {
            // this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
    } else {
      this.patientConsultationSoapNotesService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
        },
        (rejected: RejectedResponse) => {
          // this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }
  addCustomUser = (term) => ({ id: term, name: term });
}
