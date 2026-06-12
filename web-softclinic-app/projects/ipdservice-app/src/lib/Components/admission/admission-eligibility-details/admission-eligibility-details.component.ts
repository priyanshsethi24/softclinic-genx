import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent } from 'pck-general-components';
import { AdmissionEligibilityModel, DirectAdmission } from '../../../models/directadmission-model';
import { SharedService } from '../../../services/SharedService';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'ipd-admission-eligibility-details',
  templateUrl: './admission-eligibility-details.component.html',
  styleUrls: ['./admission-eligibility-details.component.scss']
})
export class AdmissionEligibilityDetailsComponent implements OnInit {
  @ViewChild('listTable', { static: true }) private tableComponent: InlineEditableTableComponent;
  @Input() patientid: string;
  @Input() item: DirectAdmission;

  OrganisationData: any;
  patInsuraceData: any;
  selfOrgnisationData: any;
  isTariff: boolean = false;
  tpiData: any = [];

  itemlist: AdmissionEligibilityModel = new AdmissionEligibilityModel();


  constructor(private router: Router,
    public common: CommonMethod,
    public sharedService: SharedService,
    private datepipe: DatePipe
  ) {
  }

  async ngOnInit(): Promise<void> {
    var tenantId = this.common.getTokenValue("TenantId");
    const data = await this.sharedService.getBussinessAcctountDetailsByTenantId(tenantId);
    if (data.tariffType.toLowerCase() === 'tariff') {
      this.isTariff = true;
    }
    const orgData = await this.sharedService.getorganizations("", "*");
    // this.OrganisationData = orgData.value;
    this.OrganisationData = orgData.value.filter(org => !org.baseRateOrganization);
    this.selfOrgnisationData = orgData.value.find(org => org.baseRateOrganization);
    this.getAdmEligibilityData();
    this.bindEligibilityTable();
    this.getTpiData();
  }

  onTpaChange(event) {
    this.itemlist.tpiId = event.value;
  }

  onEligibilityTypeChange(item) {
    this.itemlist.eligibilityType = parseInt(item.value);
    if(this.itemlist.eligibilityType === 1) {
      if(this.isTariff) {
        this.itemlist.organisationId = this.selfOrgnisationData.id;
        this.itemlist.organisationName = this.selfOrgnisationData.displayName;
      } else {
        this.itemlist.organisationId = '00000000-0000-0000-0000-000000000000';
        this.itemlist.organisationName = 'Self'
        this.itemlist.active = 'InActive'
      }
    }
  }

  async getTpiData() {
    const data = await this.sharedService.getTpiodata("", "");
    this.tpiData = data.value;
  }

  getTPIName(id) {
    return this.tpiData.find(x => x.id == id)?.displayName;
  }

  onRowEdit(event: any) {
    // event.defaultRate = event.ratePlanRate;

  }
  // radioSelfpaying(event) {
  //   // if(event.source._checked) {
  //   //   this.itemlist.eligibilityType = true;
  //   // } {
  //   //   this.itemlist.eligibilityType = false;
  //   // }
  //   if(event === 'selfpaying') {
  //     this.itemlist.eligibilityType = false;
  //     this.itemlist.organisationId = '00000000-0000-0000-0000-000000000000';
  //     this.itemlist.active = 'InActive'
  //   }
  //   if(event === 'insured') {
  //     this.itemlist.eligibilityType = true;
  //   }
  // }

  getAdmEligibilityData() {
    this.item.admissionEligibility.forEach((x) => {
      this.itemlist.eligibilityType = x.eligibilityType
      this.itemlist.organisationId = x.organisationId
      this.itemlist.organisationName = x.organisationName
      this.itemlist.active = x.active
      this.itemlist.patientOrganizationName = x.patientOrganizationName;
      this.itemlist.employeeNo = x.employeeNo;
      this.itemlist.policyNo = x.policyNo;
      this.itemlist.policyStartDate = x.policyStartDate;
      this.itemlist.policyEndDate = x.policyEndDate;
      this.itemlist.policyHolderName = x.policyHolderName;
      this.itemlist.policyHolderRelation = x.policyHolderRelation;
      this.itemlist.certificateNumber = x.certificateNumber;
      this.itemlist.tpiId = x.tpiId;
    })
  }

  onRadioChange(row, value) {
    row.active = value;
    this.itemlist.active = row.active;
    this.itemlist.organisationId = row.organizationName;
    this.itemlist.organisationName = row.orgName;
    this.itemlist.patientOrganizationName = row.patientOrganizationName;
    this.itemlist.employeeNo = row.employeeNo;
    this.itemlist.policyNo = row.policyNo;
    this.itemlist.policyStartDate = row.startDate;
    this.itemlist.policyEndDate = row.endDate;
    this.itemlist.policyHolderName = row.policyHolderName;
    this.itemlist.policyHolderRelation = row.policyHolderRelation;
    this.itemlist.certificateNumber = row.certificateNumber;
    this.itemlist.tpiId = row.tpiId;

  }
  // radioInsuredPatient(event) {
  //   this.itemlist.eligibilityType = event
  // }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    this.tableComponent.refresh();
  }

  bindEligibilityTable() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        this.item.admissionEligibility = [];
        // Tab loads on Add (no patient yet); skip API to avoid /PatientRegistration/undefined.
        const id = this.patientid;
        if (id == null || String(id).trim() === '' || String(id) === 'undefined' || String(id) === 'null') {
          resolve([]);
          return;
        }
        this.sharedService.getPatientregistration(id).then((response: any) => {
          const pardata = response.patientInsuranceDetail.filter((x) => x.status == 'Active');
          if(pardata) {
            this.patInsuraceData = pardata;
          }
          if(this.patInsuraceData) {
            this.patInsuraceData.forEach((element) => {
              const OrganisationName = this.OrganisationData.find((x) => x.id === element.organizationName);
              if(OrganisationName) {
                element.orgName = OrganisationName.displayName;
              }
              if(element.organizationName == this.itemlist.organisationId) {
                element.tpiId = this.itemlist.tpiId;
              }
              element.policyStartDateDisplay = this.datepipe.transform(element.startDate, this.common.datepipeFormat);
              element.policyEndDateDisplay = this.datepipe.transform(element.endDate, this.common.datepipeFormat);
            });

            // const OrganisationName = this.OrganisationData.find(
            //   (x) => x.id == response?.patientInsuranceDetail?.organizationName
            // );
            // if(OrganisationName) {
            //   var organisation = OrganisationName.name;
            // }
            // this.itemlist = new AdmissionEligibilityModel();
            // this.itemlist.organisationName = OrganisationName;
            // this.itemlist.organisationId = response?.patientInsuranceDetail?.organizationName;
            this.item.admissionEligibility.push(this.itemlist)
            resolve(this.patInsuraceData);
          }
        });
      }));
    this.tableComponent.refresh();
  }
}
