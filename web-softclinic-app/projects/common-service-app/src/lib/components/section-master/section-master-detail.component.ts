import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidationService, ResourceTranslationService, TableActionColumn } from 'pck-general-components';
import { SectionMasterModel } from '../../models/section-master-model';
import { RejectedResponse } from 'pck-api';
import { SectionMasterService } from '../../services/section-master-service';
import { CommonDropdownModel } from 'pck-general-components';
import { MatSelectComponent } from 'pck-general-components';

@Component({
  selector: 'cmn-section-master-detail',
  templateUrl: './section-master-detail.component.html',
  styleUrls: ['./section-master-detail.component.scss']
})
export class SectionMasterDetailComponent implements OnInit {
  @Input() item: SectionMasterModel;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    SectionType: new FormControl(null),
  });
  @Output() closeModal = new EventEmitter<any>();
  submitted = false;
  module: string = "SECTIONMASTER";
  SectionTypeData: CommonDropdownModel[] = [];
  @ViewChild('SectionTypeDDL', { static: false }) public SectionTypeComponent: MatSelectComponent;

  constructor(private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sectionMasterService: SectionMasterService) { }

  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.sectionMasterService.fetch_Enum("SectionType").then((response) => {
      this.SectionTypeData = response;
      // this.SectionTypeComponent.setDataSource(response);
    });
    this.formGroup.controls['Code'].setValue(this.item.code);
    var id = this.item.id;
    if(id) {
      this.sectionMasterService
        .getsectionmasterById(id)
        .then((response) => {
          this.item = response;
        });
    }
    else {
      this.item = new SectionMasterModel();
      this.item.status = "ACTIVE";
    }
    // });
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.formGroup.controls["Code"].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.id) {
        this.sectionMasterService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.sectionMasterService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"));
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
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onSelectedChange(id) {
    this.item.sectionType = id;
  }
}
