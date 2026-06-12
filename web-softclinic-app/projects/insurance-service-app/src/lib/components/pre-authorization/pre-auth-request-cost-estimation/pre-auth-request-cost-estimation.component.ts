import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import {  ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'ins-pre-auth-request-cost-estimation',
  templateUrl: './pre-auth-request-cost-estimation.component.html',
  styleUrls: ['./pre-auth-request-cost-estimation.component.css']
})
export class PreAuthRequestCostEstimationComponent implements OnInit {

  showCard:boolean = true;

  diagnosisDetailsTab: string;
  costEstimationDetailsTab: string;
  previousAuthorizationDetailsTab: string;

  formGroup: FormGroup = new FormGroup({
    preparedBy : new FormControl(null),
    baseEstimationData : new FormControl(null),
    prepareDate : new FormControl(null),
    submittedDate : new FormControl(null),
    requestTo : new FormControl(null),
    Code : new FormControl(null),
    Status : new FormControl(null),
    ApprovalDate : new FormControl(null),
    ApprovalCode : new FormControl(null),
    FacilityOrHospital : new FormControl(null),
    ContractOrg : new FormControl(null),
    RequestFrom : new FormControl(null),
    SubmittedBy : new FormControl(null)
  });

  submitted = false;
  module: string = "GROUP";

  constructor(public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.diagnosisDetailsTab = this.translationService.translate("Insurance.DiagnosisDetails");
    this.costEstimationDetailsTab = this.translationService.translate("Insurance.CostEstimationDetails");
    this.previousAuthorizationDetailsTab = this.translationService.translate("Insurance.PreviousAuthorizationDetails");
  }

}
