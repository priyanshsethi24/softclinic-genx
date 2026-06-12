import { Component, EventEmitter, Input, OnInit, Output, HostListener } from '@angular/core';
import { LeaveReasonMaster } from '../../../models/leave-reason-master';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, FormValidationService, ResourceTranslationService, Filter } from 'pck-general-components';
import { LeaveReasonMasterService } from '../../../services/leave-reason-master.service';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';
import { LeavetypeMasterService } from '../../../services/leavetype-master.service';
import { fil } from 'date-fns/locale';

@Component({
  selector: 'hr-leave-reason-master-detail',
  templateUrl: './leave-reason-master-detail.component.html',
  styleUrls: ['./leave-reason-master-detail.component.scss']
})
export class LeaveReasonMasterDetailComponent implements OnInit {

  @Input() item: LeaveReasonMaster;
  submitted = false;
  module: string = "LEAVE_REASON_MASTER";
  @Output() closeModal = new EventEmitter<any>();

  Filter: Filter = new Filter();
  leaveTypeData: CommonDropdownModel[] = [];

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Status: new FormControl(null),
    leaveReason: new FormControl("", Validators.required),
    interval: new FormControl("", Validators.required),
    leaveType: new FormControl("", Validators.required),
    description: new FormControl(""),
  });

  constructor(public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private leaveReasonMasterService: LeaveReasonMasterService,
    private leaveTypeMasterService: LeavetypeMasterService) { }

  ngOnInit(): void {
    this.bindLeaveType();
    this.formGroup.controls['Code'].setValue(this.item.code);
    var id = this.item.id;
    if(id) {
      SwalLoaderUtility.showLoader();
      this.leaveReasonMasterService
        .getLeaveReasonById(id)
        .then((response) => {
          this.item = response;
          this.formGroup.patchValue({
            leaveType: this.item.leaveType,
          }, { emitEvent: false });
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
      this.item = new LeaveReasonMaster()
      this.item.status = "ACTIVE";
    }
  }


  async bindLeaveType(): Promise<void> {
    this.Filter.perPage = 1500;
    const leaveTypePromise = this.leaveTypeMasterService.getLeavetypemaster(this.Filter, "").then((response: any) => {
      this.leaveTypeData = response.body.map((x: any) => ({
        id: x.id,
        name: x.leavetype,
        displayName: x.leavetype,
      }));
    });
    await Promise.all([leaveTypePromise]);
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
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);

    if(!this.item.leaveReason) {
      this.formGroup.controls['leaveReason'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("LeaveReasonMaster.leaveReasonRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.interval) {
      this.formGroup.controls['interval'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("LeaveReasonMaster.intervalRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    const intervalPattern = /^[0-9]+$/;
    if (!intervalPattern.test(this.item.interval.toString())) {
      this.formGroup.controls['interval'].setErrors({ invalidNumber: true });
      this.formValidationService.showFailerToast(
        "Please enter only numbers in leave interval"
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.leaveType) {
      this.formGroup.controls['leaveType'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("LeaveReasonMaster.leaveTypeRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.submitted = true;
    this.formGroup.controls["Code"].setValue(this.item.code);

    if(this.item.id) {
      this.leaveReasonMasterService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.leaveReasonMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onSelectionChange(value, field) {
    if(field === "leaveType") {
      this.item.leaveType = value;
      this.formGroup.controls['leaveType'].setValue(value);
    }
  }

  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;

    // Allow only digits (0-9)
    if(charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

}

