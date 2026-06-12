import { Component, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, Filter, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { EmployeeLeaveMasterDetails } from '../../../models/employee-leave-master-details';
import { ErrorResponse } from 'pck-api';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { EmployeeLeaveMasterService } from '../../../services/employee-leave-master-service';
import { LeavetypeMasterService } from '../../../services/leavetype-master.service';

@Component({
  selector: 'hr-employee-leave-master-details',
  templateUrl: './employee-leave-master-details.component.html',
  styleUrls: ['./employee-leave-master-details.component.css']
})
export class EmployeeLeaveMasterDetailsComponent implements OnInit {

  @ViewChild('stateTable', { static: true })
  public tableComponent: InlineEditableTableComponent;

  @Input() item: EmployeeLeaveMasterDetails = new EmployeeLeaveMasterDetails();
  @Input() data: EmployeeLeaveMasterDetails[] = [];
  LeaveTypeData: CommonDropdownModel[] = [];
  Filter: Filter = new Filter();

  checkData: any = [];
  dataObj: any;
  public errors: ErrorResponse[] = [];

  leaveDetailsform = new FormGroup({
    leaveType: new FormControl("", Validators.required),
    noOfLeave: new FormControl("", [Validators.required, Validators.maxLength(25)])
  });

  constructor(public translationService: ResourceTranslationService,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    public employeeLeaveMasterService: EmployeeLeaveMasterService,
    public leavetypeMasterService: LeavetypeMasterService,
  ) { }

  addCustomUser = (term) => ({ name: term });
  // payScaleTypeMap: { code: string; name: string; displayName: string }[] = [];


  ngOnInit() {
    this.leavetypeMasterService.getLeavetypemaster(this.Filter, "").then((response: any) => {
      const result = response?.body ?? [];   

      this.LeaveTypeData = result.map(x => ({
        id: x.id,
        name: x.leavetype,
        displayName: x.leavetype
      }));

    });
    this.bindcompo();
  }

  public bindcompo() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );


    this.tableComponent.validateRow = ((row: EmployeeLeaveMasterDetails) => {
      if(!row.leaveType || !row.noOfLeave) {
        return 'All fields are required';
      }

      const nameExists = this.tableComponent.dataSource.data.filter(x => x.leaveType === row.leaveType);

      if (nameExists.length > 1) return 'Duplicate Leave Type';

      return;
    });


    this.tableComponent.refresh();
  }

  getLeavetypeName(id: string) {
    const item = this.LeaveTypeData.find(c => c.id === id);
    return item ? item.displayName : '';
  }

  public getData() {
    return this.tableComponent.dataSource.data;
  }

  public additem() {
    let item = new EmployeeLeaveMasterDetails();
    // item.id = undefined;
    this.tableComponent.addItem(item);
  }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  clearItem() {
    this.item = new EmployeeLeaveMasterDetails();
    this.tableComponent.dataSource.data = [];
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }


  onNameChange(row: EmployeeLeaveMasterDetails, selectedName: string) {
    row.leaveType = selectedName;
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
      this.leaveDetailsform.controls['noOfLeave'].setValue('');

      // Optionally trigger validation if needed
      this.leaveDetailsform.controls['noOfLeave'].markAsTouched();
      this.formValidationService.showFailerToast("Please enter numbers only !");
    } else {
      this.invalidPasteRows.delete(rowNumber);
    }
  }
}
