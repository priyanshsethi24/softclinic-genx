import { Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';
import { RejectedResponse } from 'pck-api';
import { ClassMasterModel } from '../../../models/classmaster-model';

@Component({
  selector: 'acc-class-master-detail',
  templateUrl: './class-master-detail.component.html',
  styleUrls: ['./class-master-detail.component.scss']
})
export class ClassMasterDetailComponent implements OnInit {
  @ViewChild('facilitytypeDDL', { static: true }) public facilityComponent: MatSelectComponent;
  @ViewChild('currencytypeDDL', { static: true }) public currencyComponent: MatSelectComponent;

  @Input() bedclassId: string;
  @Output() closeModal = new EventEmitter<any>();
  item: ClassMasterModel;
  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    minDepositAmount: new FormControl(null, Validators.pattern("^[0-9]+$")),
    sequenceNumber: new FormControl(null),
    depositCalculationPerDay: new FormControl(null),
    isPatientsFinancialBillingClass: new FormControl(null),
    facilityId: new FormControl("", Validators.required),
    currencyId: new FormControl(null),
    dailyBedCharge: new FormControl(null),
    dailyConsumable: new FormControl(null),
    hourlyCharges: new FormControl(null),
    depositAmountPerDay: new FormControl(null, Validators.pattern("^[0-9]+$")),
  });
  ShowFilter = true;
  showAll = true;
  dropdownSettings: IDropdownSettings = {};
  sequenceList: any = [{ id: 1, name: '1', displayName: '1' }, { id: 2, name: '2', displayName: '2' }, { id: 3, name: '3', displayName: '3' }, { id: 4, name: '4', displayName: '4' }, { id: 5, name: '5', displayName: '5' }, { id: 6, name: '6', displayName: '6' }, { id: 7, name: '7', displayName: '7' }, { id: 8, name: '8', displayName: '8' }, { id: 9, name: '9', displayName: '9' }, { id: 10, name: '10', displayName: '10' }];
  module: string = "BEDCLASS";
  submitted = false;
  depositCalculationdisabled: boolean = true;
  classData: any;

  BaseCurrencyTypeData: CommonDropdownModel[] = [];
  constructor(private formValidationService: FormValidationService,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    if(!this.item) {
      this.item = new ClassMasterModel();
      this.item.status = "ACTIVE";
    }

    if(this.bedclassId) {
      this.item.id = this.bedclassId;
    }

    this.sharedService.getfacilitylist("", "id,locationid,displayname").then((response: any) => {
      this.facilityComponent?.setDataSource(response.value);
      this.patchClassMatSelectsFromItem();
    });

    this.sharedService.getcurrencylist("", "").then((response: any) => {
      this.BaseCurrencyTypeData = response.value;
      this.currencyComponent?.setDataSource(response.value);
      this.patchClassMatSelectsFromItem();
    });
    this.sharedService.fetchOdataBedClass("", "*").then((res) => {
      this.classData = res.value
    })

    var id = this.item.id;
    if(id) {
      this.sharedService.getBedclass(id).then((response) => {
        this.item = response;
        console.log(this.item.depositCalculationPerDay);
        if(this.item.depositCalculationPerDay) {
          this.depositCalculationdisabled = false;

        }
        else {
          this.depositCalculationdisabled = true;
        }
        this.patchClassMatSelectsFromItem();
      });
    }
    else {
      this.item = new ClassMasterModel();
      this.item.status = "ACTIVE";
    }
    this.patchClassMatSelectsFromItem();
  }

  /** gc-mat-select uses `fControl`; sync facility, currency, and sequence from `item`. */
  private patchClassMatSelectsFromItem(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const z = "00000000-0000-0000-0000-000000000000";
    const fid =
      this.item.facilityId && this.item.facilityId !== z
        ? this.item.facilityId
        : "";
    const cid =
      this.item.currencyId && this.item.currencyId !== z
        ? this.item.currencyId
        : null;
    let seq: number | null = null;
    if (this.item.sequenceNumber != null && this.item.sequenceNumber !== "") {
      const n = Number(this.item.sequenceNumber);
      seq = Number.isNaN(n) ? null : n;
    }
    this.formGroup.patchValue(
      {
        facilityId: fid,
        currencyId: cid,
        sequenceNumber: seq,
      },
      { emitEvent: false },
    );
  }

  oncheckClick(field) {
    if(field === 'isPatientsFinancialBillingClass') {
      this.item.isPatientsFinancialBillingClass = !this.item.isPatientsFinancialBillingClass;
    }
    else if(field === 'dailyBedCharge') {
      this.item.dailyBedCharge = !this.item.dailyBedCharge;
    }
    else if(field === 'dailyConsumable') {
      this.item.dailyConsumable = !this.item.dailyConsumable;
    }
    else if(field === 'hourlyCharges') {
      this.item.hourlyCharges = !this.item.hourlyCharges;
    }
    else if(field === 'isbaseClass') {
      this.item.isBaseClass = !this.item.isBaseClass;
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  save(event?) {
    // Disable save button to prevent double-clicks
    const button = (event?.target?.closest('button[type="submit"]') || document.querySelector('.modal.show .modal-footer button[type="submit"]')) as HTMLButtonElement;
    if (button) button.setAttribute('disabled', 'true');
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        if (button) button.removeAttribute('disabled');
      return;
      }
      if(this.item.isBaseClass == true) {
        const found = this.classData.find(x => x.facilityId === this.item.facilityId && x.isBaseClass === true)
        if(found) {
          this.formValidationService.showFailerToast(this.translationService.translate("BedClass.baseclassValidation"));
          if (button) button.removeAttribute('disabled');
      return;
        }
      }
      if(this.item.id) {
        this.sharedService.updateBedclass(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
          if (button) button.removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            if (button) button.removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.sharedService.createBedclass(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
          if (button) button.removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            if (button) button.removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      }
    }
    catch(error) {
      if (button) button.removeAttribute('disabled');
    }
  }

  onDepositCalculationChange(event) {
    this.item.depositCalculationPerDay = !this.item.depositCalculationPerDay;
    event.isexception = !event.isexception;

    if(event.isexception) {
      this.depositCalculationdisabled = false;
    } else {
      this.depositCalculationdisabled = true;
    }


    this.formGroup.updateValueAndValidity();
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

  addvalues() {
    return name;
  }

  selectChangeHandler(event) {
    this.item.sequenceNumber = event;
  }

  onItemSelect(item: any) { }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onbaseCurrencyIdSelection(event) {
    this.item.currencyId = event;
  }

  onFacilityIdSelection(event) {
    this.item.facilityId = event;
    this.item.currencyId = "00000000-0000-0000-0000-000000000000";
    if (((event && event == "00000000-0000-0000-0000-000000000000") || !event)) {
      this.formGroup.controls["facilityId"].setErrors({ 'required': true });
      this.formGroup.controls["currencyId"].setErrors({ 'required': true });
      this.formGroup.updateValueAndValidity();
      this.formGroup.markAllAsTouched();
    }
    if (this.item.facilityId)
      this.getBaseCurrency(this.item.facilityId);
  }

  getBaseCurrency(facilityId) {
    this.sharedService.getfacilitylist("id eq " + facilityId, "displayName,id,name,baseCurrencyid").then((response: any) => {
      if(this.BaseCurrencyTypeData && response.value[0]) {
        var getCurrency = this.BaseCurrencyTypeData.find(x => x.id === response.value[0].basecurrencyid);
        if(getCurrency) {
          this.item.currencyId = getCurrency.id;
        }
        this.patchClassMatSelectsFromItem();
      }
    });
  }

  radioChange(event) {
    this.item.classType = event;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    const modalElement = document.querySelector('.modal.show');
    if (!modalElement) {
      return;
    }

    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.save();
      return;
    }

    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }

    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}
