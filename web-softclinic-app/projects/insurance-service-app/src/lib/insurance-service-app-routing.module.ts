import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EntryComponent } from './components/entry-component';
import { ContractClassComponent } from './components/contract-class/contract-class.component';
import { Authguard } from 'pck-general-components';
import { GroupCompanyComponent } from './components/groupCompany/group-company/group-company.component';
import { GroupCompanyDetailsComponent } from './components/groupCompany/group-company-details/group-company-details.component';
import { ContractClassDetailsComponent } from './components/contract-class/contract-class-details/contract-class-details.component';
import { RateplanListComponent } from './components/Rate-Plans/rateplan-list/rateplan-list.component';
import { RateplanDefinitionComponent } from './components/Rate-Plans/rateplan-definition/rateplan-definition.component';
import { MappingContractServiceComponent } from './components/mapping-contract-service/mapping-contract-service.component';
import { ContractEligibilitiesComponent } from './components/contract-eligibilities/contract-eligibilities.component';
import { ContractServicesComponent } from './components/contract-services/contract-services.component';
import { GeneralInformationComponent } from './components/contract-eligibilities/general-information/general-information.component';
import { PreAuthRequestCostEstimationComponent } from './components/pre-authorization/pre-auth-request-cost-estimation/pre-auth-request-cost-estimation.component';
import { ApplicationListComponent } from './components/application-list/application-list.component';
import { ApplicationDetailsComponent } from './components/application-list/application-details/application-details.component';
import { ApprovalListComponent } from './components/approval-list/approval-list.component';
import { ApprovalDetailsComponent } from './components/approval-list/approval-details/approval-details.component';
import { ClaimListComponent } from './components/claim-list/claim-list.component';
import { ClaimDetailsComponent } from './components/claim-list/claim-details/claim-details.component';
import { ClaimSettlementComponent } from './components/claim-settlement/claim-settlement.component';
import { TpiMasterComponent } from './components/tpi-master/tpi-master.component';
import { TpiMasterDetailsComponent } from './components/tpi-master/tpi-master-details/tpi-master-details.component';
import { InsuranceRegisterComponent } from './components/insurance-register/insurance-register.component';

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "contract-class",
        component: ContractClassComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ContractClass", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EU"] },
      },
      {
        path: "contract-class/create",
        component: ContractClassDetailsComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.GroupCompany", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EU"] },
      },
      {
        path: "contract-class/edit/:id",
        component: ContractClassDetailsComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.GroupCompany", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EU"] },
      },
      {
        path: "group-company",
        component: GroupCompanyComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.GroupCompany", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EV"] },
      },
      {
        path: "group-company/create",
        component: GroupCompanyDetailsComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.GroupCompany", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EV"] },
      },
      {
        path: "group-company/edit/:id",
        component: GroupCompanyDetailsComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.GroupCompany", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EV"] },
      },
      {
        path: "rate-plans",
        component: RateplanListComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ContractRatePlans", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EQ"] },
      },
      {
        path: "rate-plans/create",
        component: RateplanDefinitionComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ContractRatePlans", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EQ"] },
      },
      {
        path: "rate-plans/edit/:id",
        component: RateplanDefinitionComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ContractRatePlans", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EQ"] },
      },
      {
        path: "mapping-contract",
        component: MappingContractServiceComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ContractOrganizationCode", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "ER"] },
      },
      {
        path: "contract-eligibilities",
        component: ContractEligibilitiesComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ContractProfile", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "ES"] },
      },
      {
        path: "contract-services",
        component: ContractServicesComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ContractServices", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "ET"] },
      },
      {
        path: "general-information",
        component: GeneralInformationComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.GeneralInformation", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master"] },
      },
      {
        path: "pre-auth-request-cost-estimation",
        component: PreAuthRequestCostEstimationComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.GeneralInformation", icon: "vsm-icon pe-7s-notebook", aclModule: ["Pre-Authorizations"] },
      },
      {
        path: "application",
        component: ApplicationListComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.Application", icon: "vsm-icon pe-7s-notebook", aclModule: ["Pre-Authorizations", "EG"] },
      },
      {
        path: "application-details/:insuranceRegistrationId/:patientId/:crNo/:admissionId/:admissionStatus/:organizationId",
        component: ApplicationDetailsComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.Application", icon: "vsm-icon pe-7s-notebook", aclModule: ["Pre-Authorizations", "EG"] },
      },
      {
        path: "approval",
        component: ApprovalListComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.Approval", icon: "vsm-icon pe-7s-notebook", aclModule: ["Pre-Authorizations", "EH"] },
      },
      {
        path: "approval-details/:insuranceRegistrationId/:patientId/:admissionId",
        component: ApprovalDetailsComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.Approval", icon: "vsm-icon pe-7s-notebook", aclModule: ["Pre-Authorizations", "EH"] },
      },
      {
        path: "claim",
        component: ClaimListComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ClaimSubmission", icon: "vsm-icon pe-7s-notebook", aclModule: ["Pre-Authorizations", "EL"] },
      },
      {
        path: "claim-details/:insuranceRegistrationId/:patientId/:admissionId/:organizationId/:facilityId",
        component: ClaimDetailsComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ClaimSubmission", icon: "vsm-icon pe-7s-notebook", aclModule: ["Pre-Authorizations", "EL"] },
      },
      {
        path: "claim-settlement",
        component: ClaimSettlementComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.ClaimSettlement", icon: "vsm-icon pe-7s-notebook", aclModule: ["Pre-Authorizations", "EM"] },
      },
      {
        path: "tpi-master",
        component: TpiMasterComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.TPIMaster", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EX"] },
      },
      {
        path: "tpi-master/create",
        component: TpiMasterDetailsComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.TPIMaster", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EX"] },
      },
      {
        path: "tpi-master/edit/:id",
        component: TpiMasterDetailsComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.GroupCompany", icon: "vsm-icon pe-7s-notebook", aclModule: ["Insurance Master", "EX"] },
      },
      {
        path: "insurance-register",
        component: InsuranceRegisterComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.InsuranceRegister", icon: "vsm-icon pe-7s-notebook", aclModule: ["Pre-Authorizations", "EW"] },
      },
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InsuranceServiceAppRoutingModule { }
