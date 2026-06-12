import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService, Filter } from 'pck-general-components';
import { PayScaleMasterSalaryCalculation } from '../../../models/PayScaleMasterSalaryCalculation';
import { ErrorResponse } from 'pck-api';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { PayScaleMasterService } from '../../../services/pay-scale-master-service';
import { PayScaletypeMasterService } from '../../../services/pay-scaletype-master.service';

@Component({
  selector: 'hr-pay-scale-master-salary-calculation',
  templateUrl: './pay-scale-master-salary-calculation.component.html',
  styleUrls: ['./pay-scale-master-salary-calculation.component.css']
})
export class PayScaleMasterSalaryCalculationComponent implements OnInit {

  @ViewChild('stateTable', { static: true })
  public tableComponent: InlineEditableTableComponent;

  @Input() item: PayScaleMasterSalaryCalculation = new PayScaleMasterSalaryCalculation();
  @Input() data: PayScaleMasterSalaryCalculation[] = [];
  @Input() basicSalary: number;

  PayScaleTypeCodeData: CommonDropdownModel[] = [];
  PayScaleTypeData: CommonDropdownModel[] = [];
  Filter: Filter = new Filter();
  BasicConstant: string = "Basic";

  checkData: any = [];
  dataObj: any;
  public errors: ErrorResponse[] = [];

  salaryCalculationform = new FormGroup({
    PayScaletypeCode: new FormControl("", Validators.required),
    PayScaletype: new FormControl("", Validators.required),
    Amount: new FormControl("", [Validators.required, Validators.maxLength(25)]),
    formula: new FormControl(""),
  });

  @Output() salaryChanged = new EventEmitter<void>();

  constructor(public translationService: ResourceTranslationService,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    public payScaleMasterService: PayScaleMasterService,
    public payScaletypeMasterService: PayScaletypeMasterService,
  ) { }

  addCustomUser = (term) => ({ name: term });
  payScaleTypeMap: { code: string; name: string; displayName: string; formula: string; }[] = [];

  ngOnChanges() {
    console.log("Received CTC Salary: ", this.basicSalary); // Check if the value is passed correctly
  }

  ngOnInit() {
    this.salaryCalculationform.controls['formula'].disable();
    this.payScaletypeMasterService.getPayScaletypemaster(this.Filter, "").then((response: any) => {
      const result = response?.body ?? [];

      // this.PayScaleTypeCodeData = result.flatMap(x => x.code ?? []);
      // console.log(this.PayScaleTypeCodeData);
      // this.PayScaleTypeData = result.flatMap(x => x.payScaletype ?? []);
      // console.log(this.PayScaleTypeData);

      // ---------------------
      // this.PayScaleTypeCodeData = result.map(x => ({
      //   id: x.id,
      //   name: x.code,
      //   displayName: x.code
      // }));

      // this.PayScaleTypeData = result.map(x => ({
      //   id: x.id,
      //   name: x.payScaletype,
      //   displayName: x.payScaletype
      // }));
      // ---------------

      this.payScaleTypeMap = result.map(x => ({
        code: x.code,
        name: x.payScaletype,
        displayName: x.code + ' - ' + x.payScaletype,
        formula: x.formula
      }));

      this.PayScaleTypeCodeData = this.payScaleTypeMap.map(x => ({
        id: x.code,
        name: x.code,
        displayName: x.code
      }));

      this.PayScaleTypeData = this.payScaleTypeMap.map(x => ({
        id: x.name,
        name: x.name,
        displayName: x.name
      }));


    });
    this.bindcompo();
  }

  public bindcompo() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data.sort((n1, n2) => {
          if(n1.srNo > n2.srNo) {
            return 1;
          }
          if(n1.srNo < n2.srNo) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })
    );

    // this.tableComponent.validateRow = ((row: PayScaleMasterSalaryCalculation) => {
    //   if(!row.code || !row.payScaleName || !row.amount) {
    //     return 'All fields are required';
    //   }
    //   const codeExists = this.tableComponent.dataSource.data.filter(x => x.code === row.code);
    //   const nameExists = this.tableComponent.dataSource.data.filter(x => x.payScaleName === row.payScaleName);

    //   if (codeExists.length > 1) return 'Duplicate Pay Scale Code';
    //   if (nameExists.length > 1) return 'Duplicate Pay Scale Name';
    //   return;
    // });

    this.tableComponent.validateRow = ((row: PayScaleMasterSalaryCalculation) => {
      if(!row.code || !row.payScaleName || !row.amount) {
        return 'All fields are required';
      }

      const matched = this.payScaleTypeMap.find(x => x.code === row.code && x.name === row.payScaleName);
      if(!matched) {
        return 'Select the current code and name';
      }

      const codeExists = this.tableComponent.dataSource.data.filter(x => x.code === row.code);
      const nameExists = this.tableComponent.dataSource.data.filter(x => x.payScaleName === row.payScaleName);

      if (codeExists.length > 1) return 'Duplicate Pay Scale Code';
      if (nameExists.length > 1) return 'Duplicate Pay Scale Name';

      this.salaryChanged.emit(); // 🔁 Notify parent
      return;
    });


    this.tableComponent.refresh();
  }

  getPayScaletypeName(name: string) {
    const item = this.PayScaleTypeData.find(c => c.name === name);
    return item ? item.displayName : '';
  }

  getPayScaletypeCodeName(code: string) {
    const item = this.PayScaleTypeCodeData.find(x => x.name === code);
    return item ? item.displayName : '';
  }

  public getData() {
    return this.tableComponent.dataSource.data;
  }

  public additem() {
    let item = new PayScaleMasterSalaryCalculation();
    item.id = undefined;
    // item.srNo = this.getSRNumber();
    this.tableComponent.addItem(item);

    // Notify parent (detail component) to recalculate
    // this.salaryChanged.emit(); // 🔁 Notify parent
  }

  triggerSalaryRecalculation() {
    const event = new CustomEvent('salaryCalcUpdated');
    window.dispatchEvent(event);
  }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  clearItem() {
    this.item = new PayScaleMasterSalaryCalculation();
    this.tableComponent.dataSource.data = [];
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  // getSRNumber() {
  //   let TableRecord = this.tableComponent.dataSource.data;
  //   let srno = 0;
  //   if(TableRecord.length > 0) {
  //     srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
  //   }
  //   return srno + 1;
  // }


  onCodeChange(row: PayScaleMasterSalaryCalculation, selectedCode: string) {
    row.code = selectedCode;
    const matched = this.payScaleTypeMap.find(x => x.code === selectedCode);
    if(matched) {
      row.payScaleName = matched.name;
      if(matched.code) {
        row.formula = this.payScaleTypeMap.find(x => x.code == matched.code).formula;
        matched.formula = row.formula;
      }
      row.formula = matched.formula;

      // Also update the form control explicitly
      this.salaryCalculationform.controls['PayScaletype'].setValue(matched.name);
      this.salaryCalculationform.controls['formula'].setValue(matched.formula);

      if(row.formula != undefined && matched.formula != undefined) {
        const components = row.formula.split(/([+\-*%/^])/).map(s => s.trim());
        console.log(components);

        if (components.some(x => x.includes("(") && x.includes(")"))) {
          console.log("This is not a normal formula , i has code with operator and number");
          this.calculateFormulaWithCodes(components, row);
        }
        else {
          this.BasicSalary_With_NoCode(components, row);
        }
      }

    }
  }


  onNameChange(row: PayScaleMasterSalaryCalculation, selectedName: string) {
    row.payScaleName = selectedName;
    const matched = this.payScaleTypeMap.find(x => x.name === selectedName);

    if(matched) {
      row.code = matched.code;
      if(row.code) {
        row.formula = this.payScaleTypeMap.find(x => x.code == row.code).formula;
        matched.formula = row.formula;
      }

      this.salaryCalculationform.controls['PayScaletypeCode'].setValue(matched.code);
      this.salaryCalculationform.controls['formula'].setValue(matched.formula);

      if(row.formula != undefined && matched.formula != undefined) {
        const components = row.formula.split(/([+\-*%/^])/).map(s => s.trim());
        console.log(components);

        if (components.some(x => x.includes("(") && x.includes(")"))) {
          console.log("This is not a normal formula , i has code with operator and number");
          this.calculateFormulaWithCodes(components, row);
        }
        else {
          this.BasicSalary_With_NoCode(components, row);
        }
      }
    }
  }

  calculateFormulaWithCodes(components: string[], row: PayScaleMasterSalaryCalculation) {
    let temp = this.basicSalary; // Initialize temp with CTC Salary
    let operator = '+'; // Start with an initial operator
    let formulaWithValues = ''; // This will hold the final formula with replaced values

    components.forEach((component, index) => {
      // Check if the component is 'CTC'
      if(component === 'Basic') {
        formulaWithValues += `${this.basicSalary}`; // Replace with CTC Salary
      }
      // Check if the component is a code wrapped in parentheses, e.g., (PSTM00008)
      else if (component.startsWith("(") && component.endsWith(")")) {
        const code = component.substring(1, component.length - 1); // Extract code from parentheses
        const rowData = this.tableComponent.dataSource.data.find(item => item.code === code); // Match the code with data

        if(rowData) {
          // If code is found in dataSource, use its amount
          formulaWithValues += `${rowData.amount}`;
        } else {
          this.formValidationService.showFailerToast(`Invalid formula: Code ${code} not found in data of grid table.`);
          row.amount = 0; // Set amount to 0 in case of invalid code
          return; // Exit early
        }
      }
      // If the component is an operator, store it for later use
      else if (['+', '-', '*', '/', '%'].includes(component)) {
        operator = component; // Store the operator for the next operation
        formulaWithValues += ` ${operator} `;
      }
      // Otherwise, just add the number or non-matching component as-is
      else {
        formulaWithValues += `${component}`;
      }
    });

    console.log('Formula with values:', formulaWithValues);

    try {
      // Evaluate the formula with the final string
      let result = eval(formulaWithValues);
      if(result < 0) {
        console.log("Invalid formula: Result is negative");
        row.amount = result; // Store the result even if it's negative
        this.formValidationService.showFailerToast("Amount is not valid it means formula geting negitive value of amount");
      }

      if (result % 1 !== 0) { // Check if the result has a decimal point
        result = Math.round(result); // Round to nearest integer
        row.amount = result;
        console.log('Rounded Result:', result);
      }

      row.amount = result; // Set the calculated amount if it's valid

    } catch(error) {
      console.error('Error evaluating formula:', error);
      row.amount = 0; // Default to 0 in case of error
    }
  }


  BasicSalary_With_NoCode(components: string[], row: PayScaleMasterSalaryCalculation) {
    let formulaWithValues = components.map(item => {
      if (item === 'Basic') {
        return this.basicSalary;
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
        this.formValidationService.showFailerToast("Amount is not valid it means formula geting negitive value of amount");
      }
      if (result % 1 !== 0) { // Check if the result has a decimal point
        result = Math.round(result); // Round to nearest integer
        row.amount = result;
        console.log('Rounded Result:', result);
      }
      row.amount = result; // Set the calculated amount if it's valid

    } catch(error) {
      console.error('Error evaluating formula:', error);
      row.amount = 0;
    }
  }

  allowOnlyNumber(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;

    // Allow only digits (0-9)
    if(charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }


  invalidPasteRows: Set<number> = new Set();
  blockNonNumericPaste(event: ClipboardEvent, rowNumber: number) {
    const pastedInput: string = event.clipboardData?.getData('text') || '';
    if (!/^\d+$/.test(pastedInput)) {
      event.preventDefault();
      // Add this row to the set of invalid paste rows
      this.invalidPasteRows.add(rowNumber);

      // Optionally clear the invalid input or reset formControl
      this.salaryCalculationform.controls['Amount'].setValue('');

      // Optionally trigger validation if needed
      this.salaryCalculationform.controls['Amount'].markAsTouched();
      this.formValidationService.showFailerToast("Please enter numbers only !");
    } else {
      this.invalidPasteRows.delete(rowNumber);
    }
  }

  onRowDelete(row) {
    // console.log(row)
    this.salaryChanged.emit(); // 🔁 Notify parent
  }

}
