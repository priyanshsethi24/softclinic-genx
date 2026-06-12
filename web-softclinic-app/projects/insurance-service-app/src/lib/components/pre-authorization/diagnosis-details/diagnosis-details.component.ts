import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';

@Component({
  selector: 'ins-diagnosis-details',
  templateUrl: './diagnosis-details.component.html',
  styleUrls: ['./diagnosis-details.component.css']
})
export class DiagnosisDetailsComponent implements OnInit {

  diagnosisFormGroup : FormGroup = new FormGroup({
    diagnosisDetails : new FormControl(null),
    diagnosisType : new FormControl(null),
    natureOfIllness : new FormControl(null),
    relevantClinicalFindings : new FormControl(null),
    presentDuration : new FormControl(null),
    deliveryDate : new FormControl(null),
    otherTreatmentDetails : new FormControl(null),
    injuryOccur : new FormControl(null),
    firNo : new FormControl(null),
    dateOfInjury : new FormControl(null),
    diabetesMonth : new FormControl(null),
    diabetesYear : new FormControl(null),
    month : new FormControl(null),
    year : new FormControl(null),
    anyOtherAliments : new FormControl(null),
  });

  step = 0;

  constructor() { }

  ngOnInit(): void {
  }

  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

}
