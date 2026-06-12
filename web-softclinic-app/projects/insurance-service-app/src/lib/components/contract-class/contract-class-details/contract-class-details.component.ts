import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ContractClass } from '../../../models/contract-class-model';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ContractClassService } from '../../../services/contract-class.service';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'ins-contract-class-details',
  templateUrl: './contract-class-details.component.html',
  styleUrls: ['./contract-class-details.component.scss']
})
export class ContractClassDetailsComponent implements OnInit {
  @Input() item: ContractClass;
  submitted = false;
  module: string = "CONTRACTCLASS";
  @Output() closeModal = new EventEmitter<any>();

  formGroup: FormGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl(null),
    Status: new FormControl(null),
  })

  constructor(public commonmethod: CommonMethod,
    private router: Router,
    private modalService: NgbModal,
    private ContractClassServic: ContractClassService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    var id = this.item.id;
    if(id) {
      this.ContractClassServic.getContractClass(id).then((res) =>
        this.item = res);
    }
    else {
      this.item = new ContractClass();
      this.item.status = "ACTIVE";
      this.item.code = "Auto generated";
    }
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

  saveClass() {
    {
      this.formGroup.controls['Code'].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        return;
      }

      if(this.item.id) {
        this.ContractClassServic.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.onClosePopUp();
        },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      } else {
        this.ContractClassServic.create(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.onClosePopUp();
        },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    }
  }

  onClosePopUp() {
    this.closeModal.emit();
  }

}
