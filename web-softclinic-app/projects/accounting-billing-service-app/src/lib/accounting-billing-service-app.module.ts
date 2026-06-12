import { CommonModule, CurrencyPipe } from "@angular/common";
import {
  ModuleWithProviders,
  NgModule,
  Optional,
  SkipSelf,
} from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { PckApiModule } from "pck-api";
import { PckGeneralComponentsModule } from "pck-general-components";
import { AccountingBillingServiceAppRoutingModule } from "./accounting-billing-service-app-routing.module";
import { BankDetailComponent } from "./components/bank-detail/bank-detail.component";
import { BankComponent } from "./components/bank-detail/bank.component";
import { EntryComponent } from "./components/entry-component";
import { BankService } from "./services/bank-service";
import { BranchDetailTableComponent } from "./components/bank-detail/branch-detail-table/branch-detail-table.component";
import { BranchDetailComponent } from "./components/bank-detail/branch-detail/branch-detail.component";
import { TaxComponent } from "./components/tax/tax.component";
import { TaxDetailComponent } from "./components/tax/tax-detail.component";
import { TaxService } from "./services/tax-service";
import { CurrencyConverationRateComponent } from "./components/currency-converation-rate/currency-converation-rate.component";
import { CurrencyConverationRateService } from "./services/currency-conversation-rate-service";
import { ExchangeDetailComponent } from "./components/currency-converation-rate/exchange-detail/exchange-detail.component";
import { ExchangeTableComponent } from "./components/currency-converation-rate/exchange-table/exchange-table.component";
import { AuditTableComponent } from "./components/currency-converation-rate/audit-table/audit-table.component";
import { BillingMainComponent } from "./components/billing-main/billing-main.component";
import { BillingService } from "./services/billing-service";
import { TaxConfigurationDetailComponent } from "./components/tax-configuration-detail/tax-configuration-detail.component";
import { TaxConfigurationsComponent } from "./components/tax-configuration-detail/tax-configurations.component";
import { TaxConfigurationService } from "./services/tax-configuration-service";
import { ExceptionTaxConfigurationComponent } from "./components/tax-configuration-detail/exception-tax-configuration/exception-tax-configuration.component";
import { TaxConfigurationTableComponent } from "./components/tax-configuration-detail/tax-configuration-table/tax-configuration-table.component";
import { SettlementComponent } from "./components/settlement/settlement.component";
import { BillingDetailComponent } from "./components/billing-detail/billing-detail.component";
import { SettlementService } from "./services/settlement-service";
import { CancellationComponent } from "./components/cancellation/cancellation.component";
import { SharedService } from "./services/shared.service";
import { BillingItemComponent } from "./components/billing-item/billing-item.component";
import {
  PatientregistrationService,
  PatientServiceAppModule,
} from "patient-service-app";
import { SettlementItemComponent } from "./components/settlement/settlement-item/settlement-item.component";
import { CancellationItemComponent } from "./components/cancellation/cancellation-item/cancellation-item.component";
import { CancellationService } from "./services/cancellation-service";
import { InvoiceDetailItemComponent } from "./components/cancellation/invoice-detail-item/invoice-detail-item.component";
import { InvoicePrintComponent } from "./components/billing-detail/invoice-print/invoice-print.component";
//import { MainBilling } from './components/billing-detail/main-billing.component/main-billing.component.component';
import { BillingComponent } from "./components/billing-detail/billing.component";
import { PaymentService } from "./services/payment-service";
import { NgSelectModule } from "@ng-select/ng-select";
import { ReceiptListComponent } from "./components/receipt-list/receipt-list.component";
import { WebcamModule } from "ngx-webcam";
import { PrintcheckComponent } from "./components/printcheck/printcheck.component";
import { FontAwesomeModule } from "@fortawesome/angular-fontawesome";
import { TabSettlementComponent } from "./components/settlement/tab-settlement/tab-settlement.component";
import { BarcodeComponent } from "./components/barcode/barcode.component";
import { CmnBillingFieldComponent } from "./components/cmn-billing-field/cmn-billing-field.component";
import { DepositComponent } from "./components/deposit/deposit.component";
import { DepositService } from "./services/deposit-service";
import { DepositPrintComponent } from "./components/deposit/deposit-print/deposit-print.component";
import { RefundComponent } from "./components/refund/refund.component";
import { RefundService } from "./services/refund-service";
import { RefundPrintComponent } from "./components/refund/refund-print/refund-print.component";
import { ListOrganisationComponent } from "./components/organisation-module/list-organisation.component";
import { OrganisationDetailComponent } from "./components/organisation-module/organisation-detail.component";
import { OrganisationService } from "./services/organisation-service";
import { BillAdjustmentComponent } from "./components/bill-adjustment/bill-adjustment.component";
import { BillAdjustmentService } from "./services/bill-adjustment-service";
import { BillAdjustmentDiscountComponent } from "./components/bill-adjustment/bill-adjustment-discount/bill-adjustment-discount.component";
import { BillAdjustmentDepositComponent } from "./components/bill-adjustment/bill-adjustment-deposit/bill-adjustment-deposit.component";
import { NewReceiptListComponent } from "./components/new-receipt-list/new-receipt-list.component";
import { PreInvoiceService } from "./services/pre-invoice-service";
import { IpdBillingDetailsComponent } from "./components/ipd-billing-details/ipd-billing-details.component";
import { DepositReportComponent } from "./components/deposit-report/deposit-report.component";
import { PatientOsComponent } from "./components/patient-os/patient-os.component";
import { AgreementDetailsComponent } from "./components/organisation-module/agreement-details/agreement-details.component";
import { ContractOrganisationComponent } from "./components/organisation-module/contract-organisation/contract-organisation.component";
import { ContractOrganisationAuditComponent } from "./components/organisation-module/contract-organisation-audit/contract-organisation-audit.component";
import { StandardTariffsComponent } from "./components/organisation-module/standard-tariffs/standard-tariffs.component";
import { ServiceCodeMappingComponent } from "./components/organisation-module/service-code-mapping/service-code-mapping.component";
import { FiltersComponent } from "./components/organisation-module/standard-tariffs/filters/filters.component";
import { RatePlanStandardCriteriaComponent } from "./components/organisation-module/rate-paln-standard-tariffs/rate-plan-standard-criteria/rate-plan-standard-criteria.component";
import { RateplanStandardAuditInformationComponent } from "./components/organisation-module/rate-paln-standard-tariffs/rateplan-standard-audit-information/rateplan-standard-audit-information.component";
import { RateplanStandradServiceDetailsComponent } from "./components/organisation-module/rate-paln-standard-tariffs/rateplan-standrad-service-details/rateplan-standrad-service-details.component";
import { AgreementTariffsComponent } from "./components/organisation-module/agreement-tariffs/agreement-tariffs.component";
import { RateplanStandardDefinitionComponent } from "./components/organisation-module/rate-paln-standard-tariffs/rateplan-standard-definition.component";
import { NgxDropzoneModule } from "ngx-dropzone";
import { BaseRateplanService } from "./services/baserateplan-service";
import { BaseRatePlanListComponent } from "./components/base-rate-plan-list/base-rate-plan-list.component";
import { BaseRateTariffsComponent } from "./components/base-rate-plan-list/base-rate-tariffs-detail/base-rate-tariffs-detail.component";
import { RateServiceDetailsComponent } from "./components/base-rate-plan-list/base-rate-tariffs-detail/rate-service-details/rate-service-details.component";
import { RateSearchCriteriaComponent } from "./components/base-rate-plan-list/base-rate-tariffs-detail/rate-search-criteria/rate-search-criteria.component";
import { RatePlanAuditComponent } from "./components/base-rate-plan-list/base-rate-tariffs-detail/rate-plan-audit/rate-plan-audit.component";
import { BillingServiceDetailsComponent } from "./components/base-rate-plan-list/base-rate-tariffs-detail/billing-service-details/billing-service-details.component";
import { NgMultiSelectDropDownModule } from "ng-multiselect-dropdown";
import { PatienteligibilityComponent } from "./components/patienteligibility/patienteligibility.component";
import { AccountMasterTenentService } from "./services/accountmastertenent-service";
import { BillingLoadRequisitionComponent } from "./components/billing-detail/billing-load-requisition/billing-load-requisition.component";
import { BillAdjustmentAddServicesComponent } from "./components/bill-adjustment/bill-adjustment-add-services/bill-adjustment-add-services.component";
import { CommonServiceAppModule } from "common-service-app";
import { DoctorShareRewardComponent } from "./components/doctor-share-reward/doctor-share-reward.component";
import { DoctorShareRewardDetailsComponent } from "./components/doctor-share-reward/doctor-share-reward-details/doctor-share-reward-details.component";
import { DoctorShareRewardService } from "./services/doctor-share-reward-service";
import { OrganisationRateplanDefinationComponent } from "./components/Organisation-RatePlans/organisation-rateplan-defination/organisation-rateplan-defination.component";
import { BillingServicedetailsComponent } from "./components/Organisation-RatePlans/organisation-rateplan-defination/billing-servicedetails/billing-servicedetails.component";
import { OrganisationRateplanAuditComponent } from "./components/Organisation-RatePlans/organisation-rateplan-defination/organisation-rateplan-audit/organisation-rateplan-audit.component";
import { OrganisationRateplanSearchcriteriaComponent } from "./components/Organisation-RatePlans/organisation-rateplan-defination/organisation-rateplan-searchcriteria/organisation-rateplan-searchcriteria.component";
import { OrganisationStandardServiceDetailsComponent } from "./components/Organisation-RatePlans/organisation-rateplan-defination/organisation-standard-service-details/organisation-standard-service-details.component";
import { OrganisationRateplanListComponent } from "./components/Organisation-RatePlans/organisation-rateplan-list/organisation-rateplan-list.component";
import { OrganisationRatePlanService } from "./services/organisation-rateplan-service";
import { ClassMasterComponent } from "./components/class-master/class-master.component";
import { ClassMasterDetailComponent } from "./components/class-master/class-master-detail/class-master-detail.component";
import { DoctorSharePostingComponent } from "./components/doctor-share-posting/doctor-share-posting.component";
import { NgxSpinnerModule } from "ngx-spinner";
import { OpdtransactionlistComponent } from "./components/opdtransactionlist/opdtransactionlist.component";
import { IpdtransactionlistComponent } from "./components/ipdtransactionlist/ipdtransactionlist.component";
import { OPDBillingComponent } from "./components/opdtransactionlist/opdbilling/opdbilling.component";
import { IpdbillingComponent } from "./components/ipdtransactionlist/ipdbilling/ipdbilling.component";
import { CashManagementComponent } from "./components/cash-management/cash-management.component";
import { CashManagementService } from "./services/cash-management-service";
import { CashManagementUserWiseComponent } from "./components/cash-management-user-wise/cash-management-user-wise.component";
import { PatientledgerComponent } from "./components/patientledger/patientledger.component";
import { RefundsModalComponent } from "./components/patientledger/refunds-modal/refunds-modal.component";
import { DepositModalComponent } from "./components/patientledger/deposit-modal/deposit-modal.component";
import { InvoicesettlementModalComponent } from "./components/patientledger/invoicesettlement-modal/invoicesettlement-modal.component";
import { SettlementdetailsComponent } from "./components/patientledger/settlementdetails/settlementdetails.component";
import { DiscountMasterComponent } from "./components/discount-master/discount-master.component";
import { DiscountMasterDetailsComponent } from "./components/discount-master/discount-master-details/discount-master-details.component";
import { DiscountMasterService } from "./services/discount-master-service";

import { BillingEstimateDetailComponent } from "./components/billing-estimate/billing-estimate-detail/billing-estimate-detail.component";
import { BillingEstimateListComponent } from "./components/billing-estimate/billing-estimate-list/billing-estimate-list.component";
import { BillingEstimentItemComponent } from "./components/billing-estimate/billing-estiment-item/billing-estiment-item.component";
import { BillingEstimatePatientwiseHistoryComponent } from "./components/billing-estimate/billing-estimate-patientwise-history/billing-estimate-patientwise-history.component";
import { ApplyDiscountComponent } from "./components/apply-discount/apply-discount.component";
import { PackageTypeMasterComponent } from "./components/package-module/package-type-master/package-type-master.component";
import { PackageTypeMasterDetailComponent } from "./components/package-module/package-type-master-detail/package-type-master-detail.component";
import { BillAdjustmentPackageReconciliationComponent } from "./components/bill-adjustment/bill-adjustment-package-reconciliation/bill-adjustment-package-reconciliation.component";
import { IpdPackageServiceDetailsComponent } from "./components/ipd-billing-details/ipd-package-service-details/ipd-package-service-details.component";
import { BillAmendmentComponent } from "./components/bill-amendment/bill-amendment.component";
import { InvoiceCancellationComponent } from "./components/invoice-cancellation/invoice-cancellation.component";
import { PatientInvoiceListComponent } from "./components/invoice-cancellation/patient-invoice-list/patient-invoice-list.component";
import { InvoiceCancellationItemComponent } from "./components/invoice-cancellation/invoice-cancellation-item/invoice-cancellation-item.component";
import { ReportPreviewComponent } from "./components/billing-detail/report-preview/report-preview.component";
import { GroupwiseBillingReportComponent } from "./components/groupwise-billing-report/groupwise-billing-report.component";
import {
  PERFECT_SCROLLBAR_CONFIG,
  PerfectScrollbarConfigInterface,
} from "ngx-perfect-scrollbar";
import { BillingdiscountComponent } from "./components/billingdiscount/billingdiscount.component";
import { SettlementgeneralComponent } from "./components/settlementgeneral/settlementgeneral/settlementgeneral.component";
import { RefundListComponent } from './components/refund-list/refund-list.component';
import { DepositeReportListComponent } from './components/deposite-report-list/deposite-report-list.component';
import { DoctorShareReportComponent } from './components/doctor-share-report/doctor-share-report.component';

const DEFAULT_PERFECT_SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
  suppressScrollX: true,
};
@NgModule({
  declarations: [
    EntryComponent,
    BankDetailComponent,
    BankComponent,
    BranchDetailTableComponent,
    BranchDetailComponent,
    TaxComponent,
    TaxDetailComponent,
    CurrencyConverationRateComponent,
    ExchangeDetailComponent,
    ExchangeTableComponent,
    AuditTableComponent,
    BillingMainComponent,
    TaxConfigurationDetailComponent,
    TaxConfigurationsComponent,
    ExceptionTaxConfigurationComponent,
    TaxConfigurationTableComponent,
    SettlementComponent,
    BillingDetailComponent,
    CancellationComponent,
    BillingItemComponent,
    SettlementItemComponent,
    CancellationItemComponent,
    InvoiceDetailItemComponent,
    InvoicePrintComponent,
    // MainBilling.ComponentComponent,
    BillingComponent,
    ReceiptListComponent,
    PrintcheckComponent,
    TabSettlementComponent,
    BarcodeComponent,
    CmnBillingFieldComponent,
    DepositComponent,
    DepositPrintComponent,
    RefundComponent,
    RefundPrintComponent,
    ListOrganisationComponent,
    OrganisationDetailComponent,
    BillAdjustmentComponent,
    BillAdjustmentDiscountComponent,
    BillAdjustmentDepositComponent,
    NewReceiptListComponent,
    IpdBillingDetailsComponent,
    DepositReportComponent,
    PatientOsComponent,
    AgreementDetailsComponent,
    ContractOrganisationAuditComponent,
    ContractOrganisationComponent,
    RateplanStandardDefinitionComponent,
    StandardTariffsComponent,
    ServiceCodeMappingComponent,
    FiltersComponent,
    RatePlanStandardCriteriaComponent,
    RateplanStandardAuditInformationComponent,
    RateplanStandradServiceDetailsComponent,
    AgreementTariffsComponent,
    BaseRateTariffsComponent,
    RateSearchCriteriaComponent,
    RateServiceDetailsComponent,
    RatePlanAuditComponent,
    BaseRatePlanListComponent,
    BillingServiceDetailsComponent,
    PatientledgerComponent,
    RefundsModalComponent,
    PatienteligibilityComponent,
    BillingLoadRequisitionComponent,
    BillAdjustmentAddServicesComponent,
    DoctorShareRewardComponent,
    DoctorShareRewardDetailsComponent,
    ClassMasterComponent,
    ClassMasterDetailComponent,
    OrganisationRateplanListComponent,
    OrganisationRateplanDefinationComponent,
    BillingServicedetailsComponent,
    OrganisationRateplanAuditComponent,
    OrganisationRateplanSearchcriteriaComponent,
    OrganisationStandardServiceDetailsComponent,
    DoctorSharePostingComponent,
    OpdtransactionlistComponent,
    IpdtransactionlistComponent,
    OPDBillingComponent,
    IpdbillingComponent,
    CashManagementComponent,
    CashManagementUserWiseComponent,
    DepositModalComponent,
    InvoicesettlementModalComponent,
    SettlementdetailsComponent,
    DiscountMasterComponent,
    DiscountMasterDetailsComponent,
    BillingEstimateDetailComponent,
    BillingEstimateListComponent,
    BillingEstimentItemComponent,
    BillingEstimatePatientwiseHistoryComponent,
    ApplyDiscountComponent,
    PackageTypeMasterComponent,
    PackageTypeMasterDetailComponent,
    BillAdjustmentPackageReconciliationComponent,
    IpdPackageServiceDetailsComponent,
    BillAmendmentComponent,
    InvoiceCancellationComponent,
    PatientInvoiceListComponent,
    InvoiceCancellationItemComponent,
    ReportPreviewComponent,
    GroupwiseBillingReportComponent,
    BillingdiscountComponent,
    SettlementgeneralComponent,
    RefundListComponent,
    DepositeReportListComponent,
    DoctorShareReportComponent,
  ],
  imports: [
    CommonModule,
    AccountingBillingServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forRoot(),
    PatientServiceAppModule.forChild(),
    NgSelectModule,
    WebcamModule,
    FontAwesomeModule,
    NgxDropzoneModule,
    NgMultiSelectDropDownModule.forRoot(),
    CommonServiceAppModule.forChild(),
    NgxSpinnerModule,
  ],
  providers: [
    BankService,
    TaxService,
    CurrencyConverationRateService,
    BillingService,
    TaxConfigurationService,
    SettlementService,
    SharedService,
    PatientregistrationService,
    CancellationService,
    PaymentService,
    DepositService,
    CurrencyPipe,
    RefundService,
    OrganisationService,
    BillAdjustmentService,
    PreInvoiceService,
    BaseRateplanService,
    AccountMasterTenentService,
    DoctorShareRewardService,
    OrganisationRatePlanService,
    CashManagementService,
    DiscountMasterService,
    {
      provide: PERFECT_SCROLLBAR_CONFIG,
      useValue: DEFAULT_PERFECT_SCROLLBAR_CONFIG,
    },
  ],
  exports: [
    BankDetailComponent,
    InvoicePrintComponent,
    CmnBillingFieldComponent,
    BillingDetailComponent,
    BillingComponent,
    ReceiptListComponent,
    NewReceiptListComponent,
    ReportPreviewComponent,
  ],
})
export class AccountingBillingServiceAppModule {
  constructor(
    @Optional() @SkipSelf() parentModule: AccountingBillingServiceAppModule,
  ) {
    if (parentModule) console.log("AccountingBillingServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<AccountingBillingServiceAppModule> {
    return {
      ngModule: AccountingBillingServiceAppModule,
      providers: [
        BankService,
        TaxService,
        CurrencyConverationRateService,
        BillingService,
        TaxConfigurationService,
        SettlementService,
        SharedService,
        PatientregistrationService,
        CancellationService,
        PaymentService,
        DepositService,
        RefundService,
        OrganisationService,
        BillAdjustmentService,
        BaseRateplanService,
        DoctorShareRewardService,
        OrganisationRatePlanService,
        CashManagementService,
        DiscountMasterService,
      ],
    };
  }

  static forChild(): ModuleWithProviders<AccountingBillingServiceAppModule> {
    return {
      ngModule: AccountingBillingServiceAppModule,
      providers: [],
    };
  }
}
