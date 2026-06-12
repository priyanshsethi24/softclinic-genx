import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonDropdownModel } from 'pck-general-components';
import { labresultcertification } from '../../../models/lab-result-certification';

@Component({
  selector: 'lab-result-certification',
  templateUrl: './result-certification.component.html',
  styleUrls: ['./result-certification.component.scss']
})
export class ResultCertificationComponent implements OnInit {
  item: labresultcertification = new labresultcertification();
  facilityList: CommonDropdownModel[];
  departmentList: CommonDropdownModel[];
  laboratorySectionList: CommonDropdownModel[];
  customLargeWidth = '650px';
  showAllDayArea: boolean = false;
  text = '';

  formGroup = new FormGroup({
    facilityId: new FormControl(null),
    departmentId: new FormControl(null),
    laboratorySectionId: new FormControl(null),
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
    EntryRemarks: new FormControl(null),
    PatientName: new FormControl(null),
    InvestigationId: new FormControl(null),
    SampleNumber: new FormControl(null)
  });
  submitted = false;

  constructor() { }

  ngOnInit(): void {
  }
  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
  }
  onBackClick() {
  }
  onTextValueChange(field) {
    // this.item[field.text] = field.value;
  }
  facilityChange(event) {
    this.item.facilityId = event;
  }
  departmentChange(event) {
    this.item.DepartmentId = event;
  }
  laboratorySectionChange(event) {
    this.item.labLocationId = event;
  }
  onDateChange(datevalue, fieldName) {
    if (fieldName === 'fromDate')
      this.item.fromDate = datevalue;
    else if(fieldName === 'toDate') {
      this.item.toDate = datevalue;
    }
  }
  OnShowAllDay() {
  }
  OnShowWorkTime() {
  }
  CallBackPatientInfo(event) {
    this.item = event;
  }

  CallBackGetCrNo(event: any) {
  }

  public onVisitNumberchange(event) {
  }
  public InvestigationChange(event) {
  }
}
