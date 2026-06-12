import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, HostListener } from '@angular/core';
import { ShiftMaster } from '../../../models/ShiftMaster';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';
import { ShiftMasterService } from '../../../services/shift-master-service';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { SharedService } from '../../../services/shared.service';
import { ViewChild } from '@angular/core';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';

@Component({
  selector: 'hr-shift-master-detail',
  templateUrl: './shift-master-detail.component.html',
  styleUrls: ['./shift-master-detail.component.css']
})
export class ShiftMasterDetailComponent implements OnInit {

  @ViewChild(NgMultiSelectDropDownModule, { static: false })
  dropdownRef: NgMultiSelectDropDownModule;

  @Input() item: ShiftMaster;
  submitted = false;
  module: string = "SHIFT_MASTER";
  @Output() closeModal = new EventEmitter<any>();

  dropdownSettings: IDropdownSettings = {
    singleSelection: false,
    defaultOpen: false,
    idField: 'id',
    textField: 'displayName',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    enableCheckAll: true,
    itemsShowLimit: 2,
    allowSearchFilter: true,
  };

  workingDaysData = [
    { id: 'SUNDAY', displayName: 'Sunday' },
    { id: 'MONDAY', displayName: 'Monday' },
    { id: 'TUESDAY', displayName: 'Tuesday' },
    { id: 'WEDNESDAY', displayName: 'Wednesday' },
    { id: 'THURSDAY', displayName: 'Thursday' },
    { id: 'FRIDAY', displayName: 'Friday' },
    { id: 'SATURDAY', displayName: 'Saturday' }
  ];

  selectedWorkingDays: any[] = [];

  formGroup = new FormGroup({
    Code: new FormControl(""),
    Status: new FormControl(null),
    shiftName: new FormControl("", Validators.required),
    startTime: new FormControl("", Validators.required),
    endTime: new FormControl("", Validators.required),
    // workingDays: new FormControl("", Validators.required),
    workingDays: new FormControl([]),
  });


  // workingDaysData = [];


  constructor(public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private ShiftMasterService: ShiftMasterService,
    private sharedService: SharedService,
    private cdRef: ChangeDetectorRef) { }

  ngOnInit(): void {


    // console.log("workingDaysData:", this.workingDaysData);

    // this.dropdownSettings = {
    //   singleSelection: false,
    //   defaultOpen: false,
    //   idField: 'id',
    //   textField: 'displayName',
    //   selectAllText: 'Select All',
    //   unSelectAllText: 'UnSelect All',
    //   enableCheckAll: true,
    //   itemsShowLimit: 2,
    //   allowSearchFilter: true,

    // };


    // this.sharedService.fetch_Enum_From_CommonService("FilterType").then((res) => {
    //   this.workingDaysData = res;
    // })



    this.formGroup.controls['Code'].setValue(this.item.code);
    var id = this.item.id;
    if(id) {
      SwalLoaderUtility.showLoader();
      this.ShiftMasterService
        .getShiftMasterById(id)
        .then((response) => {
          this.item = response;
          if(this.item.workingDays) {
            try {
              const selectedObjects = JSON.parse(this.item.workingDays);
              const selectedIds = selectedObjects.map(x => x.id);
              const selectedItems = this.workingDaysData.filter(day => selectedIds.includes(day.id));
              // this.formGroup.controls['workingDays'].setValue(selectedItems);
              // this.formGroup.controls['workingDays'].updateValueAndValidity();
              this.cdRef.detectChanges();
              setTimeout(() => {
                this.formGroup.controls['workingDays'].setValue(selectedItems);
              }, 0);

              this.formGroup.controls['workingDays'].updateValueAndValidity();
              // this.cdRef.detectChanges();

            } catch(err) {
              console.error('Failed to parse workingDays JSON:', err);
            }
          }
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
      this.item = new ShiftMaster()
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

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  onItemSelect(item: any) {
    let selected = this.formGroup.controls['workingDays'].value;
    // this.item.workingDays = selected.map(x => x.id).join(',');
    this.item.workingDays = selected;
  }


  onDeSelect(item: any) {
    const selected = this.formGroup.controls['workingDays'].value || [];
    // this.item.workingDays = selected.map(x => x.id).join(',');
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

    if(!this.item.shiftName) {
      this.formGroup.controls['shiftName'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("ShiftMaster.shiftNamerequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.startTime) {
      this.formGroup.controls['startTime'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("ShiftMaster.startTimerequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.endTime) {
      this.formGroup.controls['endTime'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("ShiftMaster.endTimerequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    const selectedDays = this.formGroup.controls['workingDays'].value || [];
    // this.item.workingDays = selectedDays.map(x => x.id).join(',');
    this.item.workingDays = JSON.stringify(selectedDays);


    this.submitted = true;
    this.formGroup.controls["Code"].setValue(this.item.code);

    if(this.item.id) {
      this.ShiftMasterService.update(this.item).then((response) => {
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
      this.ShiftMasterService.create(this.item).then(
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
}

