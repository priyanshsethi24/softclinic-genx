import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { MaskDateInputComponent, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'acc-rateplan-standard-definition',
  templateUrl: './rateplan-standard-definition.component.html',
  styleUrls: ['./rateplan-standard-definition.component.scss']
})
export class RateplanStandardDefinitionComponent implements OnInit {
  @ViewChild('dateControlstartDate', { static: false }) dateControlstartDate: MaskDateInputComponent;
  @ViewChild('dateControlendDate', { static: false }) dateControlendDate: MaskDateInputComponent;
  @ViewChild('dateControlcreatedDate', { static: false }) dateControlcreatedDate: MaskDateInputComponent;
  @ViewChild("facility", { static: true }) public facilitySelect: MatSelectComponent;
  selectedtabIndex: any = 0;
  searchCriteria: string;
  serviceDetails: string;
  AuditInformation: string;
  serchcriteriaformGroup: FormGroup;
  serviceDetailsformGroup: FormGroup;
  rateplandefinitionformGroup = new FormGroup({
    Code: new FormControl(null),
    ratePlanName: new FormControl(null),
    startDate: new FormControl(null),
    endDate: new FormControl(null),
    facility: new FormControl(null),
    createdDate: new FormControl(null),
  });

  constructor(public translationService: ResourceTranslationService,
    private router: Router) { }

  ngOnInit(): void {
    this.searchCriteria = this.translationService.translate("Insurance.SearchCriteriaPriceModificationPattern");
    this.serviceDetails = this.translationService.translate("Insurance.ServiceDetails");
    this.AuditInformation = this.translationService.translate("Insurance.RatePlanAuditInformation");
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

}
