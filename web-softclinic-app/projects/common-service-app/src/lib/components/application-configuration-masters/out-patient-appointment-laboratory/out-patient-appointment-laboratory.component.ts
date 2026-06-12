import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ApplicationConfigurationMasterModel } from '../../../models/application-configuration-master-model';
import { ApplicationConfigurationMasterService } from '../../../services/application-configuration-master-service';
import { FormGroup } from '@angular/forms';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cmn-out-patient-appointment-laboratory',
  templateUrl: './out-patient-appointment-laboratory.component.html',
  styleUrls: ['./out-patient-appointment-laboratory.component.css']
})
export class OutPatientAppointmentLaboratoryComponent implements OnInit {

  IsVisiblestyledepartmentWise: boolean = true;
  IsVisiblestyledoctorWise: boolean = false;
  @Input() item: ApplicationConfigurationMasterModel = new ApplicationConfigurationMasterModel();
  ApplicationAppointment: boolean = true;
  constructor(
    private applicationservice: ApplicationConfigurationMasterService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit(): void {
    this.item.ispatientappointment = "DoctorWise";
    this.radioChange("DoctorWise");
  }

  radioChange(val) {
    if(val === "DepartmentWise") {
      this.IsVisiblestyledepartmentWise = true;
      this.IsVisiblestyledoctorWise = false;
    } else if(val === "DoctorWise") {
      this.IsVisiblestyledoctorWise = true;
      this.IsVisiblestyledepartmentWise = false;
    }
    this.item.ispatientappointment = val;

  }
}
