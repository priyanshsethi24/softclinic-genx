import { state } from '@angular/animations';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter, HostListener } from '@angular/core';
import { EmployeeContactDetailModel } from '../../models/employee-contact-detail';
import { FormGroup, Validators, FormControl, FormsModule, FormArray, FormBuilder } from '@angular/forms';
import { ResourceTranslationService, CommonDropdownModel, MatSelectComponent, CommonMethod, Filter } from 'pck-general-components';
import { EmployeeService } from '../../services/employee-service';
import { NewEmployeeModel } from '../../models/new-employee-model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RegexModel } from 'pck-general-components';
import { SharedService } from '../../services/shared.service';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import jwt_decode from "jwt-decode";
import { PayScaletypeMasterService } from '../../services/pay-scaletype-master.service';
import { PayScaleMasterSalaryCalculation } from '../../models/PayScaleMasterSalaryCalculation';
import { EmployeeSalaryModel } from '../../models/employee-salary-model';
import { id } from '@swimlane/ngx-charts';
// import { debug } from 'console';

@Component({
  selector: 'hr-employee-salary-detail',
  templateUrl: './employee-salary-detail.component.html',
  styleUrls: ['./employee-salary-detail.component.css']
})


export class EmployeeSalaryDetailComponent implements OnInit {
  faPlus = faPlus;
  @Input() mainitem: NewEmployeeModel;
  @Input() item: EmployeeSalaryModel[];
  itemsalary: EmployeeSalaryModel = new EmployeeSalaryModel();
  // @Output() onSalaryEdit = new EventEmitter<any>();
  @Output() onSalaryEdit = new EventEmitter<EmployeeSalaryModel[]>();
  // @Output()
  // onNewRowAdd = new EventEmitter<any>();
  // @ViewChild('salaryTable', { static: true })
  employeeSalaryDetail: EmployeeSalaryModel[] = [];

  formGroup: FormGroup;
  submitted: boolean;
  IsVisiblestyleurban: boolean = true;
  IsVisiblestylerular: boolean = false;
  CountryData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  CityData: CommonDropdownModel[] = [];
  DistrictData: CommonDropdownModel[];
  contactTypeData = [];
  contactTypeenumData = [];
  IsEditMode: boolean;
  stateId: string;
  districtId: string;
  cityId: string;
  countryId: string;
  edititemIndex: number = 0;
  ptrn: RegexModel = new RegexModel();
  filter = new Filter();
  annualCTC: number;
  annualCTCLabel: string = "Annual CTC";
  displayedColumns: string[] = ['component', 'calculation_type', 'monthly', 'annually'];
  dataSource = [];
  tableForm: FormGroup;
  calMonthly: number;
  calAnnually: number;
  lstPayScaleList: any[];
  constructor(public translationService: ResourceTranslationService,
    private employeeService: EmployeeService,
    private sharedService: SharedService,
    private modalService: NgbModal,
    public common: CommonMethod,
    private PayScaletypeMasterService: PayScaletypeMasterService,
    private fb: FormBuilder) {
    // this.contactTypeenumData = Object.keys(this.contactTypeData).filter(f => !isNaN(Number(f)));
  }

  ngOnInit() {
    this.formGroup = new FormGroup({
      annualCTC: new FormControl(),
      fControl: new FormControl()
    });
    console.log("item" + this.item);
    // if(this.item.length > 0) {
    //   this.annualCTC = this.item[0].annual_salary;
    //   this.employeeSalaryDetail = this.item;
    // }


    this.showDataOnForm();

    // this.ConditionalValidation();
  }

  getAnualCTCData(event) {
    this.filter.page = 1;
    this.filter.perPage = 10000;
    this.annualCTC = event.value;
    new Promise((resolve, reject) => {
      const selectedId = '';
      console.log("check datasource:" + this.dataSource);
      var objectTempSalary;
      this.PayScaletypeMasterService
        .getPayScaletypemaster(this.filter, selectedId)
        .then((response: any) => {
          this.lstPayScaleList = response.body;
          objectTempSalary = response.body.map(item => {
            const matchedData = this.employeeSalaryDetail.find(
              x => x.component === item.payScaletype
            );
            return {
              id: matchedData?.id || null,
              pay_scale_type_master_id: item.id,
              component: item.payScaletype,
              calculation_type: item.formula,
              monthly: this.onNameChange(item, '', this.annualCTC / 12, item.payType, 'monthly'),
              annually: this.onNameChange(item, '', this.annualCTC, item.payType, 'annually'),
              annual_salary: this.annualCTC
            };
          });
          this.employeeSalaryDetail = objectTempSalary;

          this.getTable();
        })
        .catch((reason) => {
          reject(reason);
        });
    })

  }

  getTable(): void {
    console.log(this.employeeSalaryDetail);
    if(this.employeeSalaryDetail.length > 0) {
      this.employeeSalaryDetail.sort(
        (a, b) => Number(b.monthly) - Number(a.monthly)
      );
    }
    this.dataSource = this.employeeSalaryDetail;
    this.tableForm = this.fb.group({
      rows: this.fb.array(this.dataSource.map(row => this.fb.group({
        component: [{ value: row.component, disabled: true }],
        calculation_type: [{ value: row.calculation_type, disabled: true }],
        monthly: [row.monthly],
        annually: [row.annually],
        pay_scale_type_master_id: [row.pay_scale_type_master_id],
        id: [row.id],
      })))
    });

    this.item = this.employeeSalaryDetail;
    this.totalMonthly(1);
    this.totalAnnual(1);
  }

  // getFooter() {
  //   this.totalMonthly(2);
  //   this.totalAnnual(2);
  // }
  getFooter(index?: number, fieldChanged?: 'monthly' | 'annually') {
    if(index !== undefined && fieldChanged) {
      const group = this.rows.at(index);
      const monthlyCtrl = group.get('monthly');
      const annuallyCtrl = group.get('annually');

      if(fieldChanged === 'monthly') {
        const monthly = parseFloat(monthlyCtrl?.value || '0');
        const roundedAnnual = Math.round(monthly * 12 * 100) / 100;
        annuallyCtrl?.setValue(roundedAnnual, { emitEvent: false });
      } else if(fieldChanged === 'annually') {
        const annually = parseFloat(annuallyCtrl?.value || '0');
        const roundedMonthly = Math.round((annually / 12) * 100) / 100;
        monthlyCtrl?.setValue(roundedMonthly, { emitEvent: false });
      }
    }

    this.totalMonthly(2);
    this.totalAnnual(2);
  }
  get rows(): FormArray {
    return this.tableForm.get('rows') as FormArray;
  }

  getRowControl(index: number, field: string): FormControl {
    return this.rows.at(index).get(field) as FormControl;
  }

  setRecords(item) {
    this.filter.page = 1;
    this.filter.perPage = 1000;
    new Promise((resolve, reject) => {
      const selectedId = '';
      this.PayScaletypeMasterService
        .getPayScaletypemaster(this.filter, selectedId)
        .then((response: any) => {
          this.employeeSalaryDetail = item.map(item => ({
            id: item.id,
            pay_scale_type_master_id: item.pay_scale_type_master_id,
            component: response.body.find(x => x.id === item.pay_scale_type_master_id)?.payScaletype,
            calculation_type: item.calculation_type,
            monthly: item.monthly,
            annually: item.annually,
            annual_salary: item.annual_salary,
          }));
          // resolve(response);

          console.log(this.employeeSalaryDetail);
          this.item = this.employeeSalaryDetail;
          // this.totalMonthly;
          // this.totalAnnual;
          this.getTable();
        })
        .catch((reason) => {
          reject(reason);
        });
    })

  }
  showDataOnForm() {
    // this.employeeSalaryDetail = this.item;
    // if (this.item.find(x => x.iseditmode == true)) {
    //   this.itemcontact = this.item.find(x => x.iseditmode == true);
    //   this.IsEditMode = true;
    //   this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
    //   this.radioChange(this.itemcontact.residentType);

    //   this.countryId = this.itemcontact.country;
    //   this.stateId = this.itemcontact.state;
    //   this.districtId = this.itemcontact.district;
    //   this.cityId = this.itemcontact.city;
    //   this.countryListComponent.selected = this.countryId;
    //   this.stateListComponent.selected = this.stateId;
    //   this.districtListComponent.selected = this.districtId;
    //   this.cityListComponent.selected = this.cityId;
    //   this.onCountrySelectedChange(this.countryId);
    // }
  }

  redirectToEdit(row: EmployeeSalaryModel) {
    this.item.forEach(s => s.iseditmode = false);
    this.item.find(x => x == row).iseditmode = true;
    this.onSalaryEdit.emit(this.item);
  }

  additemcontact() {
    this.submitted = true;
    if(this.IsEditMode) {
      this.item = this.employeeSalaryDetail;
      this.item[this.edititemIndex].iseditmode = false;
    }
    else {
      this.item = this.employeeSalaryDetail;
      this.onSalaryEdit.emit(this.employeeSalaryDetail);
    }
    this.IsEditMode = false;
    this.itemsalary = new EmployeeSalaryModel();
    //this.modalService.dismissAll();
    this.submitted = false;
    this.formGroup.markAsUntouched();
    this.formGroup.updateValueAndValidity();
  }

  ConditionalValidation() {
    if(this.IsVisiblestyleurban == true) {
      this.formGroup.get("DistrictName").setValidators(null);
      this.formGroup.get("DistrictName").setValue("");
      this.formGroup.get("CityName").setValidators([Validators.required]);
      this.formGroup.get("Village").setValidators(null);
      this.formGroup.get("Village").setValue("");
      this.formGroup.get("Street").setValidators([Validators.required]);
      this.formGroup.get("HouseNumber").setValidators([Validators.required]);
    } else if(this.IsVisiblestylerular == true) {
      this.formGroup.get("DistrictName").setValidators([Validators.required]);
      this.formGroup.get("Village").setValidators([Validators.required]);
      this.formGroup.get("CityName").setValidators(null);
      this.formGroup.get("CityName").setValue("");
      this.formGroup.get("Street").setValidators(null);
      this.formGroup.get("Street").setValue("");
      this.formGroup.get("HouseNumber").setValidators(null);
      this.formGroup.get("HouseNumber").setValue("");
    }
    this.formGroup.get("DistrictName").updateValueAndValidity();
    this.formGroup.get("CityName").updateValueAndValidity();
    this.formGroup.get("Village").updateValueAndValidity();
    this.formGroup.get("Street").updateValueAndValidity();
    this.formGroup.get("HouseNumber").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  radioChange(val) {
    if(val === "Urban") {
      this.IsVisiblestyleurban = true;
      this.IsVisiblestylerular = false;


    } else if(val === "Rural") {
      this.IsVisiblestylerular = true;
      this.IsVisiblestyleurban = false;
    }
    this.ConditionalValidation();
  }


  get EmpContactAddressformGroup() {
    return this.formGroup.controls;
  }

  onRowEdit(item: any) {
  }
  onRowDelete(item: any) {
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
      this.onClearClick();
    }
    if (event.altKey && event.shiftKey && (event.key === 'X' || event.key === 'x')) {
      event.preventDefault();
      this.onClearClick();
    }
  }

  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    const updatedValues = this.tableForm.value.rows.map((row, index) => ({
      id: this.dataSource[index].id,
      ...row
    }));
    console.log('Saved Data:', updatedValues);

    // this.formGroup.markAllAsTouched();
    // this.additemcontact();
  }

  /*onBackClick() {
    this.itemcontact = new EmployeeContactDetailModel();
    this.IsEditMode = false;
    if(this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
    this.modalService.dismissAll();
  }*/

  onClearClick() {
    this.itemsalary = new EmployeeSalaryModel();
    this.IsEditMode = false;
    if(this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
  }

  onTextValueChange(field) {
    this.itemsalary[field.text] = field.value;
  }

  totalMonthly(type): void {
    if(type == 1) {
      this.calMonthly = (this.employeeSalaryDetail || [])
        .filter(item => typeof item.monthly === 'number') // Filter out undefined
        .reduce((sum, item) => sum + item.monthly, 0);
    }
    else {
      this.calMonthly = this.rows.controls.reduce((sum, group) => {
        const val = group.get('monthly')?.value;
        return sum + (parseFloat(val) || 0);
      }, 0);
    }
  }

  totalAnnual(type): void {
    if(type == 1) {
      this.calAnnually = (this.employeeSalaryDetail || [])
        .filter(item => typeof item.annually === 'number') // Filter out undefined
        .reduce((sum, item) => sum + item.annually, 0);
    }
    else {
      this.calAnnually = this.rows.controls.reduce((sum, group) => {
        const val = group.get('annually')?.value;
        return sum + (parseFloat(val) || 0);
      }, 0);
    }
  }

  onNameChange(row: PayScaleMasterSalaryCalculation, selectedName: string, annualCTC: number, payType, duration: string) {
    row.payScaleName = selectedName;
    const matched = row;

    if(matched) {
      if(row.formula != undefined && matched.formula != undefined) {
        const components = row.formula.split(/([+\-*%/^])/).map(s => s.trim());
        console.log(components);
        if (components.some(x => x.includes("(") && x.includes(")"))) {
          console.log("This is not a normal formula , i has code with operator and number");
          return this.calculateFormulaWithCodes(components, row, annualCTC, payType);
        }
        else {
          if(duration == "annually") {
            if(components.length === 1) {
              const value = Number(components[0]);
              if (!isNaN(value)) {
                components.length = 0;
                components.push((value * 12).toString());
              }
            }
          }
          return this.BasicSalary_With_NoCode(components, row, annualCTC, payType);
        }
      }
    }
  }

  calculateFormulaWithCodes(components: string[],
    row: PayScaleMasterSalaryCalculation,
    annualCTC: number,
    payType: string
  ) {
    let formulaWithValues = '';
    const basicSalary = annualCTC;

    const response = this.lstPayScaleList || [];
    const formulaMap = new Map<string, string>();

    // Create a map of code -> formula
    response.forEach((item: any) => {
      const code = item.code || '';
      formulaMap.set(code, item.formula); // e.g., '00003' -> 'CTC%10'
    });
    // var symbol = "";
    for(const component of components) {
      // var codeFirst = component.slice(1, -1);
      // if(codeFirst != "") {
      //   var actualItemFirst = response.find(x => x.code === codeFirst);
      //   symbol = actualItemFirst.payType === 'Subtract' ? '-' : '';
      // }

      if (component.toLowerCase() === 'basic') {
        const basicFormula = response.find(x => x.payScaletype === "basic");

        if(basicFormula) {
          let value = basicFormula.formula.replace(/CTC/g, basicSalary.toString());
          value = value.replace(/%(\d+(\.\d+)?)/g, '*$1/100');
          formulaWithValues += `(${eval(value)})`;
        } else {
          formulaWithValues += '0';
        }
      }

      else if (component.startsWith('(') && component.endsWith(')')) {
        const code = component.slice(1, -1);
        const actualItem = response.find(x => x.code === code);

        if(actualItem) {
          let rawFormula = formulaMap.get(code) || '0';

          // rawFormula = rawFormula.replace(/CTC/g, basicSalary.toString());
          // rawFormula = rawFormula.replace(/%(\d+(\.\d+)?)/g, '*$1/100');

          // try {
          //   const value = eval(rawFormula);
          //   formulaWithValues += `${symbol}(${value})`;
          // } catch(e) {
          //   console.warn(`Failed to evaluate formula for (${code})`, e);
          //   formulaWithValues += '0';
          // }

          try {
            const resolvedFormula = resolveFormula(rawFormula, basicSalary, formulaMap);
            const value = eval(resolvedFormula);
            formulaWithValues += `(${value})`;
          } catch(e) {
            console.warn(`Failed to evaluate formula for (${code})`, e);
            formulaWithValues += '0';
          }
        } else {
          formulaWithValues += '0';
        }
      }

      else if (['+', '-', '*', '/', '%', '(', ')'].includes(component)) {
        formulaWithValues += ` ${component} `;
      }

      else if (!isNaN(Number(component))) {
        formulaWithValues += component;
      }

      else {
        formulaWithValues += '0';
      }
    }

    console.log('Evaluating final formula:', formulaWithValues);

    try {
      //formulaWithValues = formulaWithValues.replace("%", "/");

      if (formulaWithValues.includes('%')) {
        // Replace CTC with actual salary
        let value = formulaWithValues.replace(/\s+/g, "").replace(/CTC/g, basicSalary.toString());

        // Replace percentage cases like "number%5" or "CTC%5" with "*5/100"
        value = value.replace(/(\d+|\))%(\d+(\.\d+)?)/g, '$1*$2/100');

        formulaWithValues = value;
      }

      let result = eval(formulaWithValues);

      if(result < 0) {
        console.warn("Result is negative:", result);
      }
      var symbol = payType === 'Subtract' ? '-' : '';
      result = symbol + "" + result;
      result = Math.round(result);
      row.amount = result;
      return result;
    } catch(err) {
      console.error('Error evaluating formula:', formulaWithValues, err);
      row.amount = 0;
      return 0;
    }
  }



  BasicSalary_With_NoCode(components: string[], row: PayScaleMasterSalaryCalculation, annualCTC, payType: string) {
    let formulaWithValues = components.map(item => {
      if (item === 'CTC') {
        console.log('Annual ctc:', annualCTC);
        return annualCTC; // basic salary
      }
      return item;
    }).join('');
    formulaWithValues = formulaWithValues.replace(/(\d+)%(\d+)/g, (match, baseValue, percentage) => {
      console.log('Match found:', match);
      console.log('Base Value:', baseValue);
      console.log('Percentage Value:', percentage);
      return `${baseValue}*${percentage}/100`;
    });

    console.log('Formula with values:', formulaWithValues);
    try {
      let result = eval(formulaWithValues);
      if(result < 0) {
        console.log("Invalid formula: Result is negative");
        row.amount = result; // Store the result even if it's negative
      }
      if (result % 1 !== 0) { // Check if the result has a decimal point
        result = Math.round(result); // Round to nearest integer
        row.amount = result;
        console.log('Rounded Result:', result);
      }
      row.amount = result; // Set the calculated amount if it's valid
      if (payType == 'Subtract')
        row.amount = -Math.abs(row.amount);
      return row.amount;
    } catch(error) {
      console.error('Error evaluating formula:', error);
      row.amount = 0;
    }
  }

  allowOnlyNumber(event: KeyboardEvent, currentValue: string) {
    const charCode = event.which ? event.which : event.keyCode;
    const char = event.key;

    // Allow control keys: backspace, delete, arrows, tab
    if (
      ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(char)
    ) {
      return;
    }

    // Allow digits
    if(char >= '0' && char <= '9') {
      return;
    }

    // Allow only one decimal point
    if (char === '.' && !currentValue.includes('.')) {
      return;
    }

    // Block anything else
    event.preventDefault();
  }

}

function parseFormulaWithPercentage(expression: string): string {
  return expression.replace(/%(\d+(\.\d+)?)/g, '*$1/100');
}

// Recursively resolve formulas by replacing code references like (00010)
function resolveFormula(formula: string, basicSalary: number, formulaMap: Map<string, string>): string {
  // Replace 'CTC' with actual salary
  formula = formula.replace(/CTC/g, basicSalary.toString());

  // Replace any nested codes like (00010) with their formulas recursively
  const codeRegex = /\((\d{5})\)/g;
  let match;

  while ((match = codeRegex.exec(formula)) !== null) {
    const code = match[1];
    const nestedFormula = formulaMap.get(code);
    if(nestedFormula) {
      const resolvedNestedFormula = resolveFormula(nestedFormula, basicSalary, formulaMap);
      formula = formula.replace(`(${code})`, `(${resolvedNestedFormula})`);
    } else {
      formula = formula.replace(`(${code})`, '0');
    }
  }

  // Convert percentage notation: %10 => *10/100
  formula = formula.replace(/%(\d+(\.\d+)?)/g, '*$1/100');

  return formula;
}