import { Component, ViewChild, OnInit, Input } from "@angular/core";
import { InlineEditableTableComponent, CommonDropdownModel, FormValidationService, ResourceTranslationService, CommonMethod } from 'pck-general-components';
import { PatientqueuedetailsModel } from '../../../models/patientqueuedetails-model';
import { RegistrationtypeService } from '../../../services/registrationtype-service';
import { FormGroup, Validators } from '@angular/forms';
import { PatientqueuemasterModel } from '../../../models/patientqueuemaster-model';
import { PatienttypeService } from '../../../services/patienttype-service';

@Component({
  selector: 'psa-patienttype',
  templateUrl: './patienttype.component.html',
  styleUrls: ['./patienttype.component.scss']
})
export class PatienttypeComponent implements OnInit {
  @Input() data: PatientqueuedetailsModel[] = [];
  @Input() masterdata: PatientqueuemasterModel = new PatientqueuemasterModel();
  @Input() submitted: boolean;
  @Input() formGroup: FormGroup;

  @ViewChild('patientTypeList', { static: true })
  public patientTypeList: InlineEditableTableComponent;

  public patientQueueMaster: PatientqueuedetailsModel;
  item: PatientqueuemasterModel = new PatientqueuemasterModel();
  isEnableIsDefault: boolean = false;
  isdefultdispaly: string;
  PatientTypeData: CommonDropdownModel[] = [];
  queueQuotaTypeData: CommonDropdownModel[] = [];

  checkData: any = [];
  dataObj: any;

  constructor(
    private RegistrationtypeService: RegistrationtypeService,
    private patienttypeService: PatienttypeService,
    private formValidationService: FormValidationService,
    public resourceTranslationService: ResourceTranslationService,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    this.bindPatientTypeList();
    this.fetchData();

    this.RegistrationtypeService.fetch_Enum("QueueQuotaType").then((response) => {
      this.queueQuotaTypeData = response;
    });
    this.setConditionalValidation();
  }

  get f() {
    return this.formGroup.controls;
  }

  onqueueQuotaTypeSelection(event) {
    this.item.queueQuotaType = event;
    this.setConditionalValidation();
  }

  setConditionalValidation() {
    if(this.item.queueQuotaType == "PERCENTAGE") {
      this.formGroup.get("QuotaQueueQuotaValue").setValidators([Validators.max(100)]);
    } else {
      this.formGroup.get("QuotaQueueQuotaValue").setValidators(null);
    }
    this.formGroup.get("QuotaQueueQuotaValue").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  public fetchData() {
    this.patientTypeList.bind(() =>
      new Promise((resolve, reject) => {
        this.data.forEach(element => {
          if (element.isdefault == true) {
            element.isdefultdispaly = "True";
          }
          else {
            element.isdefultdispaly = "False";
          }
        });
        resolve(this.data);
      })
    );

    this.patientTypeList.validateRow = ((row: any) => {
      var existingType = this.patientTypeList.dataSource.data.filter((x) => x.patientType === row.patientType);
      if(existingType.length > 1) {
        return 'Selected patient type already added.';
      }
      else {
        return;
      }
    });

    this.item = this.masterdata;
  }
  public getData() {
    const data = this.patientTypeList.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }
  private bindPatientTypeList() {
    this.patienttypeService.fetchOdata("", "").then((response: any) => {
      this.PatientTypeData = response.value;
    });
  }
  binddefult(row, param) {
    if(param == 'isdefault') {
      if(row.isdefault == true) {
        row.isdefultdispaly = "True";
      }
      else {
        row.isdefultdispaly = "False";
      }
    }
  }
  getPatientTypeName(id: string) {
    if (this.PatientTypeData.length > 0)
      return this.PatientTypeData.find(x => x.id === id).displayName;
  }
  patientTypeChange(event) {
    this.isEnableIsDefault = true;
  }
  onRowEditBindData(event) {
    this.isEnableIsDefault = true;
  }
  public additem() {
    let item1 = new PatientqueuedetailsModel();
    item1.id = undefined;
    item1.patientType = undefined;
    item1.isdefultdispaly = undefined;
    item1.isdefault = false;
    this.isEnableIsDefault = false;
    this.patientTypeList.addItem(item1);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
