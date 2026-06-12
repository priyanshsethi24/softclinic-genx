import { map } from 'rxjs/operators';
import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild, HostListener } from '@angular/core';
import { CommonDropdownModel, CommonMethod, Filter, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { PayScaletypeMaster } from '../../../models/pay-scaletype-master';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';
import { PayScaletypeMasterService } from '../../../services/pay-scaletype-master.service';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'hr-pay-scaletype-master-detail',
  templateUrl: './pay-scaletype-master-detail.component.html',
  styleUrls: ['./pay-scaletype-master-detail.component.css']
})
export class PayScaletypeMasterDetailComponent implements OnInit {

  @Input() item: PayScaletypeMaster;
  submitted = false;
  module: string = "PAY_SCALETYPE_MASTER";
  @Output() closeModal = new EventEmitter<any>();

  @ViewChild("formulamodelcnt", { static: true }) formulamodelcnt: TemplateRef<any>;
  modalReference: NgbModalRef;
  Filter: Filter = new Filter();
  payScaleTypeData: CommonDropdownModel[] = new Array();
  BasicConstant: string = "CTC";

  taxableTypeOptions = [
    { id: "Tax Free", displayName: "Tax Free" },
    { id: "Taxable", displayName: "Taxable" },
    { id: "Reimbursement", displayName: "Reimbursement" }
  ];

  payTypeOptions = [
    { id: "Add", displayName: "Add" },
    { id: "Subtract", displayName: "Subtract" },
  ];

  payPeriodOptions = [
    { id: "Monthly", displayName: "Monthly" },
    { id: "Final Settlement", displayName: "Final Settlement" },
  ];



  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Status: new FormControl(null),
    PayScaletype: new FormControl("", Validators.required),
    TaxableType: new FormControl("", Validators.required),
    PayType: new FormControl("", Validators.required),
    PayPeriod: new FormControl("", Validators.required),
    Formula: new FormControl(""),
    Description: new FormControl(""),
    FormulaFor: new FormControl(""),
    FormulaForData: new FormControl(""),
  });

  constructor(public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private payScaletypeMasterService: PayScaletypeMasterService,
    public common: CommonMethod) { }

  ngOnInit(): void {
    this.formGroup.controls['Formula'].disable();
    this.formGroup.controls['Code'].setValue(this.item.code);
    var id = this.item.id;
    if(id) {
      SwalLoaderUtility.showLoader();
      this.payScaletypeMasterService
        .getPayScaletypemasterById(id)
        .then((response) => {
          this.item = response;
          this.item.formulafordata = this.item.formula;
          this.formGroup.patchValue({
            TaxableType: this.item.taxableType,
            PayType: this.item.payType,
            PayPeriod: this.item.payPeriod,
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
      this.item = new PayScaletypeMaster()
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

    if(!this.item.payScaletype) {
      this.formGroup.controls['PayScaletype'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("PayScaletypeMaster.PayScaleTyperequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.taxableType) {
      this.formGroup.controls['TaxableType'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("PayScaletypeMaster.TaxableTyperequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.payType) {
      this.formGroup.controls['PayType'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("PayScaletypeMaster.Typerequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.payPeriod) {
      this.formGroup.controls['PayPeriod'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("PayScaletypeMaster.PayPeriodrequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.submitted = true;
    this.formGroup.controls["Code"].setValue(this.item.code);

    if(this.item.id) {
      this.payScaletypeMasterService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
      },
        (rejected: RejectedResponse) => {
          if(rejected.errors[0].field === "PayScaletype") {
            this.formValidationService.showFailerToast(
              this.translationService.translate("PayScaletypeMaster.PayScaletypeExist")
            );
          }
          else {
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        });
    } else {
      this.payScaletypeMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          if(rejected.errors[0].field === "PayScaletype") {
            this.formValidationService.showFailerToast(
              this.translationService.translate("PayScaletypeMaster.PayScaletypeExist")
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

  onSelectionChange(value, field) {
    if(field === "TaxableType") {
      this.item.taxableType = value;
      this.formGroup.controls['TaxableType'].setValue(value);
    }
    else if(field === "PayType") {
      this.item.payType = value;
      this.formGroup.controls['PayType'].setValue(value);
    }
    else if(field === "PayPeriod") {
      this.item.payPeriod = value;
      this.formGroup.controls['PayPeriod'].setValue(value);
    }
  }

  async openFormulaDialog() {
    // this.item.formulafordata = "";
    // this.item.formulafor = "";
    // this.BasicConstant = "";
    await this.getPayScaleTypeData();

    if(this.payScaleTypeData?.length <= 0) {
      this.item.formulafordata = this.BasicConstant;
    }
    else {
      this.item.formulafordata = "";
      this.item.formulafor = "";
    }

    this.modalReference = this.common.OpenNgbModal(
      this.formulamodelcnt,
      false,
      true,
      null,
      "md");
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  map(arg0: (x: any) => { id: any; name: any; displayName: any; }): import("pck-general-components").CommonDropdownModel[] {
    throw new Error('Method not implemented.');
  }

  public async getPayScaleTypeData() {
    try {
      this.Filter.perPage = 1500;

      const response = await this.payScaletypeMasterService.getPayScaletypemaster(this.Filter, "");

      if(response && response.body) {
        const result = response.body;
        this.payScaleTypeData = result.map((x: any) => ({
          id: x.code,
          name: x.payScaletype,
          displayName: x.payScaletype
        }));
        console.log('PayScale type data loaded:', this.payScaleTypeData);
      } else {
        console.warn('PayScale type data response is empty or invalid:', response);
      }

    } catch(error) {
      console.error('Error loading PayScale type data', error);
    }
  }


  allowedCharactersRegex = /^[a-zA-Z0-9+-/*%]*$/;

  // onKeyPressValidate(event: KeyboardEvent) {
  //   const key = event.key;
  //   const isAllowed = this.allowedCharactersRegex.test(key);

  //   if(!isAllowed) {
  //     event.preventDefault();
  //   }
  // }

  onKeyPressValidate(event: KeyboardEvent): void {
    const allowedPattern = /^[0-9+\-*/%]$/;

    // Allow control keys like Backspace, Tab, Arrow keys
    if(event.key === 'Backspace' ||
      event.key === 'Tab' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'Delete'
    ) {
      return;
    }

    // Block if not allowed
    if (!allowedPattern.test(event.key)) {
      event.preventDefault();
    }
  }


  // onPasteValidate(event: ClipboardEvent) {
  //   const pasteData = event.clipboardData?.getData('text') || '';
  //   if (!this.allowedCharactersRegex.test(pasteData)) {
  //     event.preventDefault();
  //   }
  // }

  onPasteValidate(event: ClipboardEvent): void {
    const pastedInput: string = event.clipboardData?.getData('text') || '';
    const validPattern = /^[0-9+\-*/%\s]+$/;

    if (!validPattern.test(pastedInput)) {
      event.preventDefault();
    }
  }




  onPayScaleTypeChange(event) {
    this.item.formulafor = event;
    this.item.formulafordata = this.item.formulafordata + "(" + event + ")";
  }

  onFormulaForDataChange(field) {
    this.item.formulafordata = field.value;
  }

  ClearFormula() {
    this.item.formula = "";
    this.formGroup.controls['Formula'].setValue(null);
  }


  clearFormulaData() {
    this.item.formulafor = "";
    this.item.formulafordata = "";
    this.formGroup.controls['FormulaFor'].setValue(null);
    this.formGroup.controls['FormulaForData'].setValue(null);
  }

  confirmAndClearFormulaData() {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will clear the formula data!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, clear it!',
      cancelButtonText: 'No, cancel',
      reverseButtons: true,
      customClass: {
        confirmButton: 'btn btn-primary',
        cancelButton: 'btn btn-primary'
      }
    }).then((result) => {
      if(result.isConfirmed) {
        this.clearFormulaData();
        Swal.fire(
          'Cleared!',
          'Formula data has been cleared.',
          'success'
        );
      } else if(result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire(
          'Cancelled',
          'Your formula data is safe',
          'info'
        );
      }
    });
  }

  ConfirmFormulaData() {
    Swal.fire({
      title: 'Are you sure?',
      text: 'This will confirm the formula data!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, confirm it!',
      cancelButtonText: 'No, cancel',
      reverseButtons: true,
      customClass: {
        confirmButton: 'btn btn-primary',
        cancelButton: 'btn btn-primary'
      }
    }).then((result) => {
      if(result.isConfirmed) {
        Swal.fire(
          'Confirm!',
          'Formula data Confirm .',
          'success'
        );
        this.item.formula = this.item.formulafordata;
        this.modalReference.close();
      } else if(result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire(
          'Cancelled',
          'Your formula data is not confirm',
          'info'
        );
      }
    });
  }
}

