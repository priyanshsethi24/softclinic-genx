import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { PatienteligibilitydetailModel } from '../../../models/patienteligibilitydetail-model';
import { SharedService } from '../../../services/shared.service';
import { AppointmentDetailService } from '../../../services/appointment-detail-service';

@Component({
  selector: 'psa-patienteligibilitydetail',
  templateUrl: './patienteligibilitydetail.component.html',
  styleUrls: ['./patienteligibilitydetail.component.scss']
})

export class PatienteligibilitydetailComponent implements OnInit {
  @ViewChild("listTable") tableComponent: InlineEditableTableComponent;
  @Input() PatientEligibilityDetailformGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() item: PatienteligibilitydetailModel;
  patInsuraceData: any = [];
  OrganisationData: any;
  IseligibilityType: boolean = false;
  Isactive: boolean = false;
  selfOrgnisationData: any;
  isTariff: boolean = false;

  constructor(
    public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    private appointmentDetailService: AppointmentDetailService,
    public common: CommonMethod
  ) { }

  async ngOnInit() {
    this.appointmentDetailService.PatEligibilityData.subscribe((value) => {
      this.showEligibilityData(value);
    })
    await this.getbusinessAccountData();
    await this.getOrganizations();
    this.onEligibilityTypeChange(this.item.eligibilityType.toString());
    // this.conditionalValidation();
    // this.bindEligibilityTable();

  }

  async getbusinessAccountData() {
    var tenantId = this.common.getTokenValue("TenantId");
    const data = await this.sharedService.getBussinessAcctountDetailsByTenantId(tenantId);
    if (data.tariffType.toLowerCase() === 'tariff') {
      this.isTariff = true;
    }
  }

  get f() {
    return this.PatientEligibilityDetailformGroup.controls;
  }

  onAppointmentEligibility(item) {
    this.item.isAppointmentEligibility = !item.isAppointmentEligibility;
  }

  onEligibilityTypeChange(item) {
    this.item.eligibilityType = parseInt(item);
    if(this.item.eligibilityType === 1) {
      if(this.isTariff) {
        this.item.organisationId = this.selfOrgnisationData.id;
        this.item.active = 'InActive';
        this.item.eligibilityName = this.selfOrgnisationData.displayName;
      } else {
        this.item.organisationId = '00000000-0000-0000-0000-000000000000';
        this.item.active = 'InActive';
        this.item.eligibilityName = 'Self';
      }
    }
    // this.conditionalValidation();
  }

  // conditionalValidation() {
  //   this.PatientEligibilityDetailformGroup.get("EligibilityCode").setValidators(null);
  //   this.PatientEligibilityDetailformGroup.get("EligibilityName").setValidators(null);
  //   this.PatientEligibilityDetailformGroup.get("SponsorType").setValidators(null);


  //   if(this.item.eligibilityType === 2) {
  //     this.IseligibilityType = true;
  //     this.PatientEligibilityDetailformGroup.get("EligibilityCode").setValidators([Validators.required]);
  //     this.PatientEligibilityDetailformGroup.get("EligibilityName").setValidators([Validators.required]);
  //     this.PatientEligibilityDetailformGroup.get("SponsorType").setValidators([Validators.required]);
  //   }
  //   else {
  //     this.IseligibilityType = false;
  //   }

  //   this.PatientEligibilityDetailformGroup.get("EligibilityCode").updateValueAndValidity();
  //   this.PatientEligibilityDetailformGroup.get("EligibilityName").updateValueAndValidity();
  //   this.PatientEligibilityDetailformGroup.get("SponsorType").updateValueAndValidity();

  //   this.PatientEligibilityDetailformGroup.updateValueAndValidity();
  // }

  onRadioChange(row, value) {
    row.active = value;
    this.item.active = row.active;
    this.item.organisationId = row.organizationName;
    this.item.eligibilityName = row.orgName;
    this.item.sponsorType = row.sponsorType;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  showEligibilityData(data) {
    this.patInsuraceData = data;
    this.bindEligibilityTable();
  }

  async getOrganizations() {
    const organisationData = await this.sharedService.getorganizations("", "*");
    this.OrganisationData = organisationData.value.filter(org => !org.baseRateOrganization);
    this.selfOrgnisationData = organisationData.value.find(org => org.baseRateOrganization);
    console.log("Organization Data:", this.OrganisationData);
  }
  // getOrganizations() {
  //   this.sharedService.getorganizations("", "*").subscribe(
  //     (response: any) => {
  //       this.OrganisationData = response; 
  //       console.log("Organization Data:", this.OrganisationData);
  //     },
  //     (error) => {
  //       console.error("Error fetching organizations:", error);
  //     }
  //   );
  // }

  public bindEligibilityTable() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        // if(this.item.organisationId) {
        //   const orgId = this.patInsuraceData.find(x => x.organizationName == this.item.organisationId)
        //   if(orgId) {
        //     orgId.active = 'Active';
        //   }
        // }
        resolve(this.patInsuraceData);
      })
    )
    this.tableComponent.refresh();
  }
}
