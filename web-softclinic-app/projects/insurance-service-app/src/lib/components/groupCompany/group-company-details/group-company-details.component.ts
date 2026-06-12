import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { GroupCompanyModel } from '../../../models/group-company-model';
import { GroupCompanyService } from '../../../services/group-company.service';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'ins-group-company-details',
  templateUrl: './group-company-details.component.html',
  styleUrls: ['./group-company-details.component.scss']
})
export class GroupCompanyDetailsComponent implements OnInit {

  formGroup: FormGroup = new FormGroup({
    Name: new FormControl(null),
    Status: new FormControl(null),
    Code: new FormControl(null)
  });
  @Input() item: GroupCompanyModel;
  @Output() closeModal = new EventEmitter<any>();
  submitted = false;
  module: string = "GROUP";

  constructor(private GroupCompanyService: GroupCompanyService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    var id = this.item.id;
    if(id) {
      this.GroupCompanyService.getGroupCompany(id).then((res) =>
        this.item = res);
    }
    else {
      this.item = new GroupCompanyModel()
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
      this.GroupCompanyService.update(this.item).then((response) => {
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
      this.GroupCompanyService.create(this.item).then((response) => {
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

