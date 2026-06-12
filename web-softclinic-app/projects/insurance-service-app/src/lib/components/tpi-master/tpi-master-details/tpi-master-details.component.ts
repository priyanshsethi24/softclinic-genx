import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { TpiMasterModel } from '../../../models/tpi-master-model';
import { TpiMasterService } from '../../../services/tpi-master.service';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'ins-tpi-master-details',
  templateUrl: './tpi-master-details.component.html',
  styleUrls: ['./tpi-master-details.component.scss']
})
export class TpiMasterDetailsComponent implements OnInit {
  formGroup: FormGroup = new FormGroup({
    Name: new FormControl(null),
    Status: new FormControl(null),
    Code: new FormControl(null)
  });
  @Input() item: TpiMasterModel;
  @Output() closeModal = new EventEmitter<any>();
  submitted = false;
  module: string = "TPIMASTER";
  constructor(private tpiMasterService: TpiMasterService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    var id = this.item.id;
    if(id) {
      this.tpiMasterService.getTpiMaster(id).then((res) =>
        this.item = res);
    }
    else {
      this.item = new TpiMasterModel()
      this.item.status = "ACTIVE";
      this.item.code = "Auto generated";
    }
  }
  onStatusChange(status) {
    this.item.status = status
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.controls['Code'].setValue(this.item.code);
    this.formGroup.markAllAsTouched();

    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.tpiMasterService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.tpiMasterService.create(this.item).then((response) => {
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
}
