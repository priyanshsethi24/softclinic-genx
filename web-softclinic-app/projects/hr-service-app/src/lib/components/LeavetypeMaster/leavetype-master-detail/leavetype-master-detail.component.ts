import { Component, EventEmitter, Input, OnInit, Output, HostListener } from '@angular/core';
import { LeavetypeMaster } from '../../../models/LeavetypeMaster';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { LeavetypeMasterService } from '../../../services/leavetype-master.service';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'hr-leavetype-master-detail',
  templateUrl: './leavetype-master-detail.component.html',
  styleUrls: ['./leavetype-master-detail.component.css']
})
export class LeavetypeMasterDetailComponent implements OnInit {

  @Input() item: LeavetypeMaster;
  submitted = false;
  module: string = "LEAVETYPE_MASTER";
  @Output() closeModal = new EventEmitter<any>();

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Status: new FormControl(null),
    leavetype: new FormControl("", Validators.required),
    description: new FormControl(""),
  });

  constructor(
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private LeavetypeMasterService: LeavetypeMasterService) { }

  ngOnInit(): void {
    this.formGroup.controls['Code'].setValue(this.item.code);
    var id = this.item.id;
    if(id) {
      SwalLoaderUtility.showLoader();
      this.LeavetypeMasterService
        .getLeavetypemasterById(id)
        .then((response) => {
          this.item = response;
          SwalLoaderUtility.hideLoader();
        }, (rejected: RejectedResponse) => {
          SwalLoaderUtility.hideLoader();
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
        ).catch((error) => {
          SwalLoaderUtility.hideLoader();
          this.formValidationService.showFailerToast("Invalid Data");
        })
    }
    else {
      this.item = new LeavetypeMaster()
      this.item.status = "ACTIVE";
    }
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onBackClick() {
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    this.save(event);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    }
    if (event.altKey && event.shiftKey && (event.key === 'X' || event.key === 'x')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  save(event) {
    const button = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);

    if(!this.item.leavetype) {
      this.formGroup.controls['leavetype'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("LeavetypeMaster.leavetyperequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.submitted = true;
    this.formGroup.controls["Code"].setValue(this.item.code);

    if(this.item.id) {
      this.LeavetypeMasterService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
      },
        (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          if(rejected.errors[0].field === "Leavetype") {
            this.formValidationService.showFailerToast(
              this.translationService.translate("LeavetypeMaster.LeaveTypeExist")
            );
          }
          else {
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        });
    } else {
      this.LeavetypeMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          if(rejected.errors[0].field === "Leavetype") {
            this.formValidationService.showFailerToast(
              this.translationService.translate("LeavetypeMaster.LeaveTypeExist")
            );
          }
          else {
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        }
      );
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  Oncheck(event) {
    if(event.checked === true) {
      this.item.unpaidLeave = true;
    }
    else {
      this.item.unpaidLeave = false;
    }
    this.formGroup.controls["unpaidLeave"].setValue(this.item.unpaidLeave);
  }
}
