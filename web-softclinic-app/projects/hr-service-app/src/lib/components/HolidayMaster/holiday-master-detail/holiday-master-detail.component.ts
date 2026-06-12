import { Component, EventEmitter, Input, OnInit, Output, HostListener } from '@angular/core';
import { HolidayMaster } from '../../../models/holiday-master';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { HolidayMasterService } from '../../../services/holiday-master-service';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'hr-holiday-master-detail',
  templateUrl: './holiday-master-detail.component.html',
  styleUrls: ['./holiday-master-detail.component.css']
})
export class HolidayMasterDetailComponent implements OnInit {

  @Input() item: HolidayMaster;
  submitted = false;
  module: string = "HOLIDAY_MASTER";
  @Output() closeModal = new EventEmitter<any>();

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Status: new FormControl(null),
    holidayName: new FormControl("", Validators.required),
    holidayDate: new FormControl(""),
    optionalHoliday: new FormControl(""),
    recurringHoliday: new FormControl(""),
    holidayPayApplicable: new FormControl(""),
  });

  constructor(public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private HolidayMasterService: HolidayMasterService) { }

  ngOnInit(): void {
    this.formGroup.controls['Code'].setValue(this.item.code);
    var id = this.item.id;
    if(id) {
      SwalLoaderUtility.showLoader();
      this.HolidayMasterService
        .getHolidayMasterById(id)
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
      this.item = new HolidayMaster()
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
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);

    if(!this.item.holidayName) {
      this.formGroup.controls['holidayName'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("HolidayMaster.HolidayNameRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.holidayDate) {
      this.formGroup.controls['holidayDate'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("HolidayMaster.HolidayDateRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.submitted = true;
    this.formGroup.controls["Code"].setValue(this.item.code);
    if(this.item.id) {
      this.HolidayMasterService.update(this.item).then((response) => {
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
      this.HolidayMasterService.create(this.item).then(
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

  Oncheck(event, fieldName) {
    if(fieldName == "optionalHoliday") {
      this.item.optionalHoliday = event.checked;
    }
    if(fieldName == "recurringHoliday") {
      this.item.recurringHoliday = event.checked;
    }
    if(fieldName == "holidayPayApplicable") {
      this.item.holidayPayApplicable = event.checked;
    }
    this.formGroup.controls["optionalHoliday"].setValue(this.item.optionalHoliday);
    this.formGroup.controls["recurringHoliday"].setValue(this.item.recurringHoliday);
    this.formGroup.controls["holidayPayApplicable"].setValue(this.item.holidayPayApplicable);
  }

  onDateChange(datevalue) {
    this.item.holidayDate = datevalue;
  }
}

