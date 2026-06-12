import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonDropdownModel, CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { MISReportModel } from '../../../models/report-model';
import { MISReportService } from '../../../services/misreport.service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'rpv-mis-new-search',
  templateUrl: './mis-new-search.component.html',
  styleUrls: ['./mis-new-search.component.css']
})
export class MisNewSearchComponent implements OnInit {

  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;

  item: MISReportModel = new MISReportModel();
  edititem: MISReportModel;
  formGroup: FormGroup;
  modalReference: NgbModalRef;

  isChartResult: boolean = false;
  isChartField: boolean = false;
  submitted: boolean = false;

  moduleFields: any = [];
  allModuleFields: any = [];
  selectedModuleFields: any = [];
  allSelectedModuleFields: any = [];
  moduleData: CommonDropdownModel[] = [];

  //public moduleFields: object[] = [{ "reportModuleName": "PATIENT", "fieldName": "RegistrationDate", "fieldSequence": 2, "fieldDatatype": "Date", "statusString": "Active", "id": "68191094-fbf8-4f71-ae4a-620baac7239a", "name": "Registration Date", "status": "Active", "displayName": "Registration Date", "code": "00002", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "Code", "fieldSequence": 1, "fieldDatatype": "string", "statusString": "Active", "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6", "name": "Patient Code", "status": "Active", "displayName": "Patient Code", "code": "00001", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "PatientName", "fieldSequence": 3, "fieldDatatype": "string", "statusString": "Active", "id": "4c9493ba-6ed8-4cd6-b853-428d90c6dd19", "name": "Patient Name", "status": "Active", "displayName": "Patient Name", "code": "00003", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "Gender", "fieldSequence": 4, "fieldDatatype": "string", "statusString": "Active", "id": "d6d5edce-635c-4fcc-86ec-20d1d6bd6f0b", "name": "Gender", "status": "Active", "displayName": "Gender", "code": "00004", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "DOB", "fieldSequence": 5, "fieldDatatype": "Date", "statusString": "Active", "id": "e86ba950-fdce-4828-9eb5-e7af253f9841", "name": "Birth Date", "status": "Active", "displayName": "Birth Date", "code": "00005", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "Age", "fieldSequence": 6, "fieldDatatype": "Integer", "statusString": "Active", "id": "6c96b203-3abd-44b4-873d-b68cec4eb7bf", "name": "Age / Year", "status": "Active", "displayName": "Age / Year", "code": "00006", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "City", "fieldSequence": 7, "fieldDatatype": "string", "statusString": "Active", "id": "7222637d-ee17-45cd-a2c4-a0f153bc078b", "name": "City", "status": "Active", "displayName": "City", "code": "00007", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "State", "fieldSequence": 8, "fieldDatatype": "string", "statusString": "Active", "id": "c7dbf8de-19d0-4d76-be6e-db2436ecb808", "name": "State", "status": "Active", "displayName": "State", "code": "00008", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "Country", "fieldSequence": 9, "fieldDatatype": "string", "statusString": "Active", "id": "eb482c39-9220-4fae-82ad-d41a78f4b8e6", "name": "Country", "status": "Active", "displayName": "Country", "code": "00009", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "MobileNo", "fieldSequence": 10, "fieldDatatype": "Integer", "statusString": "Active", "id": "4cbd706c-961f-4716-b584-7017492a8c16", "name": "Mobile No", "status": "Active", "displayName": "Mobile No", "code": "00010", "tenantId": "00000000-0000-0000-0000-000000000000" }, { "reportModuleName": "PATIENT", "fieldName": "EmailId", "fieldSequence": 11, "fieldDatatype": "string", "statusString": "Active", "id": "8b3b8754-8715-4097-ad97-74cb17abd847", "name": "Email Id", "status": "Active", "displayName": "Email Id", "code": "00011", "tenantId": "00000000-0000-0000-0000-000000000000" }];

  constructor(public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private _fb: FormBuilder,
    private _router: Router,
    public mISReportService: MISReportService,
    private sharedService: SharedService) {
    this.mISReportService.filterItems.subscribe((value) => {
      this.addFiltersSearch(value);
    })
  }

  ngOnInit(): void {
    //this.radioChange('List');
    if(this.item.id != '') {
      this.item.reportType = 'List';
      this.item.filters.page = 1;
      this.item.filters.perPage = 10;
      this.item.filters.filterChildData = [];
    }
    this.BindFormGroup();
    this.BindMasterSearchData();
  }

  create() {
    if(this.item.filters.filterChildData.length > 0) {
      //console.log(this.item)
      //this.item.filters.forEach(s => s.iseditmode = false);
      this.edititem = this.item;
      //console.log(this.edititem)
      //this.edititem.iseditmode = true;
    }

    //this.edititem = new MISReportModel();
    this.Modalpopup();
  }

  redirectToEdit(row: MISReportModel) {
    this.edititem.id = row.id;
    this.Modalpopup();
  }

  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(this.modalContent, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }

  OnModalContentClose(event: any) {
    this.item.filters.perPage = 10;
    this.item.filters.page = 1;
    if(event?.filters.period) {
      this.item.filters.period = event.filters.period;
    }
    this.modalReference.close();
  }

  public BindFormGroup() {
    this.formGroup = new FormGroup({
      moduleId: new FormControl("", Validators.required),
      reportType: new FormControl(""),
      chartRow: new FormControl(""),
      chartColumn: new FormControl("")
    });
  }

  radioChange(val) {
    this.item.reportType = val;
    if(val == 'Chart') {
      this.isChartResult = true;
      this.formGroup.controls['chartRow'].setErrors({ 'required': true });
      this.formGroup.controls['chartColumn'].setErrors({ 'required': true });
      this.formGroup.updateValueAndValidity();
      this.isChartField = true;
    } else {
      this.isChartResult = false;
      this.formGroup.get("chartRow").setErrors(null);
      this.formGroup.get("chartRow").setValidators(null);
      this.formGroup.get("chartColumn").setErrors(null);
      this.formGroup.get("chartColumn").setValidators(null);
      this.formGroup.updateValueAndValidity();
      this.isChartField = false;
    }
  }

  onModuleChange(event) {
    this.item.moduleId = event;
    this.selectedModuleFields = [];
    this.item.filters.filterChildData = [];
    this.mISReportService.getModuleFields(event).then((response: any) => {
      this.moduleFields = response.body;
      this.allModuleFields = Object.assign([], this.moduleFields);
    });
  }
  onRowChange(event) {
    this.item.chartRow = event;
  }
  onColumnChange(event) {
    this.item.chartColumn = event;
  }

  addSelectField(row: any) {
    //console.log(row);
    const index: number = this.moduleFields.indexOf(row);
    if(index !== -1) {
      this.moduleFields.splice(index, 1);
      this.selectedModuleFields.push(row);
    }
  }

  removeSelectField(row: any) {
    //console.log(row);
    const index: number = this.selectedModuleFields.indexOf(row);
    //console.log(index)
    if(index !== -1) {
      this.selectedModuleFields.splice(index, 1);
      this.moduleFields.push(row);
    }
  }

  addAllField(event) {
    this.selectedModuleFields = [];
    //le.log(this.selectedModuleFields)
    //console.log(this.allModuleFields)
    this.selectedModuleFields = Object.assign([], this.allModuleFields); //this.moduleFields;
    this.moduleFields = [];
  }

  removeAllField(event) {
    this.moduleFields = [];
    this.moduleFields = Object.assign([], this.allModuleFields); //this.selectedModuleFields;
    this.selectedModuleFields = [];
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    //console.log(this.item);
    this.item.fields = this.selectedModuleFields;
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);


    //console.log(this.formGroup)
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      buttonElement.removeAttribute('disabled');
      return;
    }

    this.mISReportService.allItem.next(this.item);
  }

  addFiltersSearch(data) {
    //console.log(data)
    var info = this.item.filters.filterChildData.find(x => x.directEdit == data.directEdit);
    if(info) {
      //this.itemStock.itemBatch[data.directEdit] = data
    } else {
      this.item.filters['filterChildData'].push(data);
    }
  }

  onBackClick() {
    this._router.routeReuseStrategy.shouldReuseRoute = () => false;
    this._router.onSameUrlNavigation = 'reload';
    this._router.navigate(['/reportviewer/summary-reports']);
  }

  private BindMasterSearchData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.mISReportService.fetch_Enum_Data('ReportModule')
      ]).then(function (response: any) {
        current.moduleData = response[0];
        resolve();
      });
    });
  }
}
