import { Component, EventEmitter, Input, OnInit, Output, ViewChild, HostListener } from '@angular/core';
import { PayScaleMaster } from '../../../models/PayScaleMaster';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Filter, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { PayScaleMasterService } from '../../../services/pay-scale-master-service';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';
import { PayScaleMasterSalaryCalculationComponent } from '../pay-scale-master-salary-calculation/pay-scale-master-salary-calculation.component';
import { PayScaletypeMasterService } from '../../../services/pay-scaletype-master.service';
import { PayScaleMasterSalaryCalculation } from '../../../models/PayScaleMasterSalaryCalculation';

@Component({
  selector: 'hr-pay-scale-master-detail',
  templateUrl: './pay-scale-master-detail.component.html',
  styleUrls: ['./pay-scale-master-detail.component.css']
})
export class PayScaleMasterDetailComponent implements OnInit {

  @Input() item: PayScaleMaster;
  submitted = false;
  module: string = "PAY_SCALE_MASTER";
  @Output() closeModal = new EventEmitter<any>();
  @ViewChild(PayScaleMasterSalaryCalculationComponent, { static: false }) payScaleMasterSalaryCalculation: PayScaleMasterSalaryCalculationComponent;


  Filter: Filter = new Filter();
  selectedtabIndex: any = 0;
  istotalMonthlySalary: boolean = true;
  istotalAnnualSalary: boolean = true;
  isTotalAnnualTaxableAmount: boolean = true;
  istotalTdsAmount: boolean = true;
  ismonthlyTdsAmount: boolean = true;
  istotalTakehomeAmount: boolean = true;
  isdefuctProfessionTax: boolean;

  PayScaletypemasterRecords: any;

  deductProfessionTaxOptions = [
    { id: true, displayName: "Yes" },
    { id: false, displayName: "No" }
  ];

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Status: new FormControl(null),
    payScaleName: new FormControl('', Validators.required),
    basicSalary: new FormControl(null, [Validators.required, Validators.pattern(/^\d+$/)]),
    remarks: new FormControl(''),
    totalMonthlySalary: new FormControl(null),
    totalAnnualSalary: new FormControl(null),
    deductProfessionTaxFlag: new FormControl(false),
    deductProfessionTaxAmount: new FormControl({ value: null, disabled: true }),
    totalAnnualTaxableAmount: new FormControl(null),
    totalTdsAmount: new FormControl(null),
    monthlyTdsAmount: new FormControl(null),
    totalTakehomeAmount: new FormControl(null),
    payScaleMasterSalaryCalculation: new FormControl([])
  });

  constructor(public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private payScaleMasterService: PayScaleMasterService,
    public payScaletypeMasterService: PayScaletypeMasterService) { }

  ngOnInit(): void {

    window.addEventListener('salaryCalcUpdated', () => {
      this.calculateSalaryTotals();
    });

    this.formGroup.controls['Code'].setValue(this.item.code);
    var id = this.item.id;
    if(id) {
      SwalLoaderUtility.showLoader();
      this.payScaleMasterService
        .getPayScaleMasterById(id)
        .then((response) => {
          this.item = response;
          // After you set this.item
          this.formGroup.controls['deductProfessionTaxFlag'].setValue(this.item.deductProfessionTaxFlag);
          if(this.item.deductProfessionTaxFlag === true) {
            this.formGroup.controls['deductProfessionTaxAmount'].enable();
          } else {
            this.formGroup.controls['deductProfessionTaxAmount'].disable();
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
      this.item = new PayScaleMaster()
      this.item.payScaleMasterSalaryCalculation = new Array<PayScaleMasterSalaryCalculation>()
      this.item.status = "ACTIVE";
    }

    this.payScaletypeMasterService.getPayScaletypemaster(this.Filter, "").then((response: any) => {
      this.PayScaletypemasterRecords = response?.body ?? [];
    });
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onBackClick() {
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;

    if(field.text === 'basicSalary') {
      this.calculateSalaryTotals();
    }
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
    saveButton.setAttribute('disabled', true);

    if(!this.item.payScaleName) {
      this.formGroup.controls['payScaleName'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("PayScaleMaster.payScaleNameRequired")
      );
      (saveButton as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.basicSalary) {
      this.formGroup.controls['basicSalary'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("PayScaleMaster.basicSalaryRequired")
      );
      (saveButton as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.deductProfessionTaxFlag && !this.item.deductProfessionTaxAmount) {
      this.formGroup.controls['deductProfessionTaxAmount'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("PayScaleMaster.deductProfessionTaxAmountRequired")
      );
      (saveButton as HTMLElement).removeAttribute('disabled');
      return;
    }

    const salaryCalculationData = this.payScaleMasterSalaryCalculation.getData();
    if(salaryCalculationData.length <= 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("PayScaleMaster.salaryCalculationRequired"));
      this.selectedtabIndex = 1;
      (saveButton as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.submitted = true;
    this.formGroup.controls["Code"].setValue(this.item.code);

    if(this.item.id) {
      this.payScaleMasterService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        (saveButton as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.payScaleMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (saveButton as HTMLElement).removeAttribute('disabled');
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

  allowOnlyNumbers(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;

    // Allow only digits (0-9)
    if(charCode < 48 || charCode > 57) {
      event.preventDefault();
    }

    // this.calculateSalaryTotals();

  }

  onSelectionChange(value, field) {
    if(field === "deductProfessionTaxFlag") {
      this.item.deductProfessionTaxFlag = value;
      this.formGroup.controls['deductProfessionTaxFlag'].setValue(value);

      if(value === true) {
        this.formGroup.controls['deductProfessionTaxAmount'].enable();
      } else {
        this.formGroup.controls['deductProfessionTaxAmount'].disable();
        this.formGroup.controls['deductProfessionTaxAmount'].setValue(null); // optional: clear field
      }
    }
  }


  calculateSalaryTotals() {
    const basicSalary = Number(this.formGroup.controls['basicSalary'].value) || 0;

    const salaryRows = this.payScaleMasterSalaryCalculation?.getData() || [];

    let totalAdditions = 0;
    let totalDeductions = 0;

    for(let row of salaryRows) {
      const amt = Number(row.amount || 0);
      // Custom logic to differentiate additions vs deductions
      // Example: if row.code === 'PF' or 'TDS' => consider as deduction
      const data = this.PayScaletypemasterRecords.find((x) => x.code === row.code);
      if(data) {
        if(data.payType === "Add") {
          totalAdditions += amt;
        }
        else if(data.payType === "Subtract") {
          totalDeductions += amt;
        }
      }
      // const isDeduction = ['PF', 'TDS', 'PROFTAX'].includes((row.code || '').toUpperCase());

      // if(isDeduction) {
      //   totalDeductions += amt;
      // } else {
      //   totalAdditions += amt;
      // }
    }

    const totalMonthlySalary = basicSalary + totalAdditions - totalDeductions;
    const totalAnnualSalary = totalMonthlySalary * 12;

    this.formGroup.controls['totalMonthlySalary'].setValue(totalMonthlySalary);
    this.formGroup.controls['totalAnnualSalary'].setValue(totalAnnualSalary);

    this.item.totalMonthlySalary = totalMonthlySalary;
    this.item.totalAnnualSalary = totalAnnualSalary;
  }


}
