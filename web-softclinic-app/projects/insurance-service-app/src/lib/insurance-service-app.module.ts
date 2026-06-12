import { ModuleWithProviders, NgModule, Optional, SkipSelf } from '@angular/core';
import { ContractClassComponent } from './components/contract-class/contract-class.component';
import { ContractClassDetailsComponent } from './components/contract-class/contract-class-details/contract-class-details.component';
import { EntryComponent } from './components/entry-component';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { InsuranceServiceAppRoutingModule } from './insurance-service-app-routing.module';
import { CommonServiceAppModule } from 'common-service-app';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { MatIconModule } from '@angular/material/icon';
import { GroupCompanyComponent } from './components/groupCompany/group-company/group-company.component';
import { GroupCompanyDetailsComponent } from './components/groupCompany/group-company-details/group-company-details.component';
import { GroupCompanyService } from './services/group-company.service';
import { ContractClassService } from './services/contract-class.service';
import { RateplanListComponent } from './components/Rate-Plans/rateplan-list/rateplan-list.component';
import { RateplanDefinitionComponent } from './components/Rate-Plans/rateplan-definition/rateplan-definition.component';
import { RateplanAuditComponent } from './components/Rate-Plans/rateplan-definition/rateplan-audit/rateplan-audit.component';
import { MappingContractServiceComponent } from './components/mapping-contract-service/mapping-contract-service.component';
import { ContractEligibilitiesComponent } from './components/contract-eligibilities/contract-eligibilities.component';
import { ContractServicesComponent } from './components/contract-services/contract-services.component';
import { ServiceCoPayOverrideComponent } from './components/contract-services/service-groups/service-copay-override/service-copay-override.component';
import { ServiceDiscountOverrideComponent } from './components/contract-services/service-groups/service-discount-override/service-discount-override.component';
import { ServicePreAuthDefComponent } from './components/contract-services/service-groups/service-preauth-def/service-preauth-def.component';
import { ServiceAmountAuthorizationComponent } from './components/contract-services/service-groups/service-amount-authorization/service-amount-authorization.component';
import { ServiceGroupsComponent } from './components/contract-services/service-groups/service-groups.component';
import { ServiceComponent } from './components/contract-services/service/service.component';
import { ItemTypeComponent } from './components/contract-services/item-type/item-type.component';
import { ItemComponent } from './components/contract-services/item/item.component';
import { ContractAuditComponent } from './components/contract-services/contract-audit/contract-audit.component';
import { GeneralInformationComponent } from './components/contract-eligibilities/general-information/general-information.component';
import { LimitAmountsComponent } from './components/contract-eligibilities/general-information/limit-amounts/limit-amounts.component';
import { ContractAuditInformationComponent } from './components/contract-eligibilities/general-information/contract-audit-information/contract-audit-information.component';
import { ExclusionContractsComponent } from './components/contract-eligibilities/general-information/exclusion-contracts/exclusion-contracts.component';
import { GeneralDetailsComponent } from './components/contract-eligibilities/general-information/general-details/general-details.component';
import { QualifiersPopupComponent } from './components/contract-eligibilities/general-information/limit-amounts/qualifiers-popup/qualifiers-popup.component';
import { RatePlanService } from './services/rateplan.service';
import { SharedService } from './services/shared.service';
import { BillingServicedetailsComponent } from './components/Rate-Plans/rateplan-definition/billing-servicedetails/billing-servicedetails.component';
import { StandardServicedetailsComponent } from './components/Rate-Plans/rateplan-definition/standard-servicedetails/standard-servicedetails.component';
import { SearchcriteriaComponent } from './components/Rate-Plans/rateplan-definition/searchcriteria/searchcriteria.component';
import { PreAuthRequestCostEstimationComponent } from './components/pre-authorization/pre-auth-request-cost-estimation/pre-auth-request-cost-estimation.component';
import { DiagnosisDetailsComponent } from './components/pre-authorization/diagnosis-details/diagnosis-details.component';
import { CostEstimationDetailsComponent } from './components/pre-authorization/cost-estimation-details/cost-estimation-details.component';
import { PreviousAuthorizationDetailsComponent } from './components/pre-authorization/previous-authorization-details/previous-authorization-details.component';
import { PatientServiceAppModule } from 'patient-service-app';
import { ApplicationListComponent } from './components/application-list/application-list.component';
import { InsuranceRegistrationService } from './services/insurance-registration.service';
import { ApplicationDetailsComponent } from './components/application-list/application-details/application-details.component';
import { InsuranceApplicationService } from './services/insurance-application.service';
import { InsuranceApplicationHistoryComponent } from './components/application-list/insurance-application-history/insurance-application-history.component';
import { ApprovalListComponent } from './components/approval-list/approval-list.component';
import { InsuranceApprovalService } from './services/insurance-approval.service';
import { ApprovalDetailsComponent } from './components/approval-list/approval-details/approval-details.component';
import { ApprovalHistoryComponent } from './components/approval-list/approval-history/approval-history.component';
import { ClaimListComponent } from './components/claim-list/claim-list.component';
import { ClaimDetailsComponent } from './components/claim-list/claim-details/claim-details.component';
import { ClaimService } from './services/claim.service';
import { ClaimLogsComponent } from './components/claim-list/claim-logs/claim-logs.component';
import { ClaimLogsService } from './services/claim-logs.service';
import { ClaimSettlementComponent } from './components/claim-settlement/claim-settlement.component';
import { TpiMasterComponent } from './components/tpi-master/tpi-master.component';
import { TpiMasterDetailsComponent } from './components/tpi-master/tpi-master-details/tpi-master-details.component';
import { TpiMasterService } from './services/tpi-master.service';
import { InsuranceRegisterComponent } from './components/insurance-register/insurance-register.component';


@NgModule({
  declarations: [
    EntryComponent,
    ContractClassComponent,
    ContractClassDetailsComponent,
    GroupCompanyComponent,
    GroupCompanyDetailsComponent,
    RateplanListComponent,
    RateplanDefinitionComponent,
    SearchcriteriaComponent,
    StandardServicedetailsComponent,
    BillingServicedetailsComponent,
    RateplanAuditComponent,
    MappingContractServiceComponent,
    ContractEligibilitiesComponent,
    ContractServicesComponent,
    ServiceCoPayOverrideComponent,
    ServiceDiscountOverrideComponent,
    ServicePreAuthDefComponent,
    ServiceAmountAuthorizationComponent,
    ServiceGroupsComponent,
    ServiceComponent,
    ItemTypeComponent,
    ItemComponent,
    ContractAuditComponent,
    GeneralInformationComponent,
    LimitAmountsComponent,
    ContractAuditInformationComponent,
    ExclusionContractsComponent,
    GeneralDetailsComponent,
    QualifiersPopupComponent,
    PreAuthRequestCostEstimationComponent,
    DiagnosisDetailsComponent,
    CostEstimationDetailsComponent,
    PreviousAuthorizationDetailsComponent,
    ApplicationListComponent,
    ApplicationDetailsComponent,
    InsuranceApplicationHistoryComponent,
    ApprovalListComponent,
    ApprovalDetailsComponent,
    ApprovalHistoryComponent,
    TpiMasterComponent,
    TpiMasterDetailsComponent,
    ClaimListComponent,
    ClaimDetailsComponent,
    ClaimLogsComponent,
    ClaimSettlementComponent,
    InsuranceRegisterComponent
  ],
  imports: [
    CommonModule,
    InsuranceServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    PatientServiceAppModule.forChild(),
    CommonServiceAppModule.forChild(),
    NgSelectModule,
    NgMultiSelectDropDownModule.forRoot(),
    NgbModule,
    FontAwesomeModule,
    MatIconModule
  ],
  exports: [],
  providers: [
    GroupCompanyService,
    ContractClassService,
    RatePlanService,
    SharedService,
    InsuranceRegistrationService,
    InsuranceApplicationService,
    InsuranceApprovalService,
    ClaimService,
    ClaimLogsService,
    TpiMasterService
  ]
})
export class InsuranceServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: InsuranceServiceAppModule) {
    if (parentModule) console.log("InsuranceServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<InsuranceServiceAppModule> {
    return {
      ngModule: InsuranceServiceAppModule,
      providers: [
        GroupCompanyService,
        ContractClassService,
        RatePlanService,
        SharedService,
        InsuranceRegistrationService,
        InsuranceApplicationService,
        InsuranceApprovalService,
        ClaimService,
        ClaimLogsService,
        TpiMasterService
      ],
    };
  }

  static forChild(): ModuleWithProviders<InsuranceServiceAppModule> {
    return {
      ngModule: InsuranceServiceAppModule,
    };
  }
}
