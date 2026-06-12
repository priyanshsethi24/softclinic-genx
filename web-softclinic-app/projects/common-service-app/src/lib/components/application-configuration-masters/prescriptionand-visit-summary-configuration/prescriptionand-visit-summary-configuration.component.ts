import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ApplicationConfigurationMasterModel } from '../../../models/application-configuration-master-model';

@Component({
  selector: 'cmn-prescriptionand-visit-summary-configuration',
  templateUrl: './prescriptionand-visit-summary-configuration.component.html',
  styleUrls: ['./prescriptionand-visit-summary-configuration.component.scss']
})
export class PrescriptionandVisitSummaryConfigurationComponent implements OnInit {

  @Input() item: ApplicationConfigurationMasterModel = new ApplicationConfigurationMasterModel();
  @Input() submitted: boolean;
  @Input() formGroup: FormGroup;
  constructor() { }

  ngOnInit(): void {

  }

  onIsTotalPrescriptionChange(item) {
    this.item.showTotalPrescription = !item.showTotalPrescription;
  }

  onIsShowGenericNameChange(item) {
    this.item.showGenericName = !item.showGenericName;

  }

  prescriptionChange(item) {
    this.item.capitalPrescription = !item.capitalPrescription;
  }

  dwbprintcapitalChange(item) {
    this.item.dwbPrintCapital = !item.dwbPrintCapital;
  }

}
