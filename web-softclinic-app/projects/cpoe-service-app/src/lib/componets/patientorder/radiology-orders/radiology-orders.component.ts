import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonDropdownModel, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { RadiologyModel } from '../../../models/radiology-model';
import { FrequencymasterService } from '../../../services/frequencymaster-service';
import { PatientorderService } from '../../../services/patientorder-service';
import { ReasonofexamdcpmasterService } from '../../../services/reasonofexamdcpmaster-service';

@Component({
  selector: 'cpoe-radiology-orders',
  templateUrl: './radiology-orders.component.html',
  styleUrls: ['./radiology-orders.component.scss']
})
export class RadiologyOrdersComponent implements OnInit {
  @ViewChild('frequencyData', { static: true })
  public frequencyDataComponent: MatSelectComponent;

  @ViewChild('reasonForExamDcpData', { static: true })
  public reasonForExamDcpDataComponent: MatSelectComponent;

  item: RadiologyModel = new RadiologyModel();

  priorityData: CommonDropdownModel[] = [];
  // frequencyData: CommonDropdownModel[] = [];
  contrastData: CommonDropdownModel[] = [];
  pregnantData: CommonDropdownModel[] = [];
  serviceCentreData: CommonDropdownModel[] = [];
  // reasonForExamDcpData: CommonDropdownModel[] = [];
  packageNameData: CommonDropdownModel[] = [];

  formGroup = new FormGroup({
    Priority: new FormControl(null),
    Frequency: new FormControl(null),
    DurationDays: new FormControl(null),
    Contrast: new FormControl(null),
    Pregnant: new FormControl(null),
    Quantity: new FormControl(null),
    TestPrice: new FormControl(null),
    TotalPrice: new FormControl(null),
    StartDateTime: new FormControl(null),
    ServiceCenter: new FormControl(null),
    SpecialInstruction: new FormControl(null),
    ResonForExamDCP: new FormControl(null),
    ResonForExam: new FormControl(null),
    PackageName: new FormControl(null),
    Qty: new FormControl(null)
  });
  submitted = false;

  constructor(
    public translationService: ResourceTranslationService,
    private patientorderService: PatientorderService,
    private reasonofexamdcpmasterService: ReasonofexamdcpmasterService,
    private frequenceservice: FrequencymasterService
  ) { }

  ngOnInit() {
    this.patientorderService.fetch_Enum("Priority").then((response) => {
      this.priorityData = response;
    });

    this.patientorderService.fetch_Enum("Contrast").then((response) => {
      this.contrastData = response;
    });
    this.patientorderService.fetch_Enum("ServiceVisitType").then((response) => {
      this.serviceCentreData = response;
    });

    this.frequenceservice.fetchOdata("", "")
      .then((response: any) => {
        // this.frequencyData = response.value;
        this.frequencyDataComponent.setDataSource(response.value);
      });

    this.reasonofexamdcpmasterService.fetchOdata("", "")
      .then((response: any) => {
        // this.reasonForExamDcpData = response.value;
        this.reasonForExamDcpDataComponent.setDataSource(response.value);
      });
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }




  get f() {
    return this.formGroup.controls;
  }

  oninsuranceCoverageChange(item) {
    this.item.insuranceCoverage = !item.insuranceCoverage;
  }
  onpreAuthorizationRequiredChange(item) {
    this.item.preAuthorizationRequired = !item.preAuthorizationRequired;
  }
  selectpriority(event) {
    this.item.priority = event;

  }
  selectfrequency(event) {
    this.item.frequency = event;
  }
  selectcontrast(event) {
    this.item.contrast = event;
  }
  selectpregnant(event) {
    this.item.pregnant = event;
  }
  selectsserviceCentreLaboratoryProcedureRoom(event) {
    this.item.serviceCentreLaboratoryProcedureRoom = event;
  }
  selectreasonForExamDcp(event) {
    this.item.reasonForExamDcp = event;
  }
  selectpackageName(event) {
    this.item.packageName = event;
  }
  ////01-02-21////
  focusOutFunction(event, fcName) {
    if(event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }

  IsValidDate(inputDate, fcName) {
    var date = Date.parse(inputDate);
    if (isNaN(date)) {
      this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
    } else {
      if (new Date(inputDate).getFullYear().toString().length != 4) {
        this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
      } else {
        this.formGroup.controls[fcName].setErrors(null);
      }
    }
  }
  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      // invalid character, prevent input
      event.preventDefault();
    }
  }

}
