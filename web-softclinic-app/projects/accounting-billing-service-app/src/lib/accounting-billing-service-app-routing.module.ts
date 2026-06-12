import { BillingComponent } from "./components/billing-detail/billing.component";
import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { EntryComponent } from "./components/entry-component";
import { BankDetailComponent } from "./components/bank-detail/bank-detail.component";
import { BankComponent } from "./components/bank-detail/bank.component";
import { TaxComponent } from "./components/tax/tax.component";
import { TaxDetailComponent } from "./components/tax/tax-detail.component";
import { CurrencyConverationRateComponent } from "./components/currency-converation-rate/currency-converation-rate.component";
import { BillingMainComponent } from "./components/billing-main/billing-main.component";
import { TaxConfigurationsComponent } from "./components/tax-configuration-detail/tax-configurations.component";
import { TaxConfigurationDetailComponent } from "./components/tax-configuration-detail/tax-configuration-detail.component";
import { ExceptionTaxConfigurationComponent } from "./components/tax-configuration-detail/exception-tax-configuration/exception-tax-configuration.component";
import { SettlementComponent } from "./components/settlement/settlement.component";
import { BillingDetailComponent } from "./components/billing-detail/billing-detail.component";
import { CancellationComponent } from "./components/cancellation/cancellation.component";
import { InvoicePrintComponent } from "./components/billing-detail/invoice-print/invoice-print.component";
import { Authguard } from "pck-general-components";
import { PrintcheckComponent } from "./components/printcheck/printcheck.component";
import { BarcodeComponent } from "./components/barcode/barcode.component";
import { DepositComponent } from "./components/deposit/deposit.component";
import { RefundComponent } from "./components/refund/refund.component";
import { ListOrganisationComponent } from "./components/organisation-module/list-organisation.component";
import { BillAdjustmentComponent } from "./components/bill-adjustment/bill-adjustment.component";
import { NewReceiptListComponent } from "./components/new-receipt-list/new-receipt-list.component";
import { IpdBillingDetailsComponent } from "./components/ipd-billing-details/ipd-billing-details.component";
import { PatientOsComponent } from "./components/patient-os/patient-os.component";
import { DepositReportComponent } from "./components/deposit-report/deposit-report.component";
import { OrganisationDetailComponent } from "./components/organisation-module/organisation-detail.component";
import { StandardTariffsComponent } from "./components/organisation-module/standard-tariffs/standard-tariffs.component";
import { ServiceCodeMappingComponent } from "./components/organisation-module/service-code-mapping/service-code-mapping.component";
import { RateplanStandardDefinitionComponent } from "./components/organisation-module/rate-paln-standard-tariffs/rateplan-standard-definition.component";
import { BaseRateTariffsComponent } from "./components/base-rate-plan-list/base-rate-tariffs-detail/base-rate-tariffs-detail.component";
import { BaseRatePlanListComponent } from "./components/base-rate-plan-list/base-rate-plan-list.component";
import { DoctorShareRewardComponent } from "./components/doctor-share-reward/doctor-share-reward.component";
import { DoctorShareRewardDetailsComponent } from "./components/doctor-share-reward/doctor-share-reward-details/doctor-share-reward-details.component";
import { OrganisationRateplanListComponent } from "./components/Organisation-RatePlans/organisation-rateplan-list/organisation-rateplan-list.component";
import { OrganisationRateplanDefinationComponent } from "./components/Organisation-RatePlans/organisation-rateplan-defination/organisation-rateplan-defination.component";
import { ClassMasterComponent } from "./components/class-master/class-master.component";
import { DoctorSharePostingComponent } from "./components/doctor-share-posting/doctor-share-posting.component";
import { OpdtransactionlistComponent } from "./components/opdtransactionlist/opdtransactionlist.component";
import { IpdtransactionlistComponent } from "./components/ipdtransactionlist/ipdtransactionlist.component";
import { PatientledgerComponent } from "./components/patientledger/patientledger.component";

import { CashManagementComponent } from "./components/cash-management/cash-management.component";
import { CashManagementUserWiseComponent } from "./components/cash-management-user-wise/cash-management-user-wise.component";
import { DiscountMasterComponent } from "./components/discount-master/discount-master.component";
import { DiscountMasterDetailsComponent } from "./components/discount-master/discount-master-details/discount-master-details.component";
import { BillingEstimateDetailComponent } from "./components/billing-estimate/billing-estimate-detail/billing-estimate-detail.component";
import { ApplyDiscountComponent } from "./components/apply-discount/apply-discount.component";
import { PackageTypeMasterComponent } from "./components/package-module/package-type-master/package-type-master.component";
import { BillAmendmentComponent } from "./components/bill-amendment/bill-amendment.component";
import { InvoiceCancellationComponent } from "./components/invoice-cancellation/invoice-cancellation.component";
import { ReportPreviewComponent } from "./components/billing-detail/report-preview/report-preview.component";
import { GroupwiseBillingReportComponent } from "./components/groupwise-billing-report/groupwise-billing-report.component";
import { RefundListComponent } from './components/refund-list/refund-list.component';
import { DepositeReportListComponent } from './components/deposite-report-list/deposite-report-list.component';
import { DoctorShareReportComponent } from "./components/doctor-share-report/doctor-share-report.component";

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "bank",
        component: BankComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Bank",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Bank", "CE"],
        },
      },
      {
        path: "bank/create",
        component: BankDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Bank",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Bank", "CE"],
        },
      },
      {
        path: "bank/edit/:id",
        component: BankDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Bank",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Bank", "CE"],
        },
      },
      {
        path: "tax",
        component: TaxComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Tax",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Tax", "CG"],
        },
      },
      {
        path: "tax/create",
        component: TaxDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Tax",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Tax", "CG"],
        },
      },
      {
        path: "tax/edit/:id",
        component: TaxDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Tax",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Tax", "CG"],
        },
      },
      {
        path: "curremcy-conversation-rate",
        component: CurrencyConverationRateComponent,
        data: {
          title: "SubMenu.CurrencyConversionRate",
          icon: "vsm-icon pe-7s-id",
        },
      },
      {
        path: "billing-main",
        component: BillingMainComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BillingMain",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "Billing Dashboard", "CB"],
        },
      },
      {
        path: "invoice-cancellation",
        component: InvoiceCancellationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.invoiceCancellation",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "GY"],
        },
      },
      {
        path: "billing-estimate-main",
        // component: BillingEstimateListComponent,
        component: BillingEstimateDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BillingEstimateMain",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "FG"],
        },
      },
      {
        path: "invoice-ipd/create/:appId/:patientId/:crNo/:visitNumberId/:visitTypeId/:bedClassId/:organisationId",
        component: BillingDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientInvoicing",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "invoice/create/:appId/:patientId/:crNo/:visitNumberId/:visitTypeId",
        component: BillingDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientInvoicing",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
        children: [
          {
            path: ":entryFrom",
            component: BillingDetailComponent,
            canActivate: [Authguard],
            data: {
              title: "SubMenu.OutPatientInvoicing",
              icon: "vsm-icon pe-7s-id",
              aclModule: ["Billing & Sattlements", "CB"],
            },
          },
        ],
      },
      {
        path: "invoice/create/:isCreate",
        component: BillingDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientInvoicing",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "invoice/create/:type/:isCreate",
        component: BillingDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientInvoicing",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "billingestimate/create",
        component: BillingEstimateDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BillingEstimateMain",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "FG"],
        },
      },
      {
        path: "invoice/create/:invoiceId/:appId/:patientId/:crNo/:visitNumberId/:visitTypeId",
        component: BillingDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientInvoicing",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "invoice/edit/:invoiceId/:appId/:patientId/:crNo/:visitNumberId/:isViewMode/:visitTypeId/:entryFrom",
        component: BillingDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientInvoicing",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "tax-configuration",
        component: TaxConfigurationsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.TaxConfiguration",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Tax Configuration", "CH"],
        },
      },
      {
        path: "tax-configuration/create",
        component: TaxConfigurationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.TaxConfiguration",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Tax Configuration", "CH"],
        },
      },
      {
        path: "tax-configuration/edit/:id",
        component: TaxConfigurationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.TaxConfiguration",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Tax Configuration", "CH"],
        },
      },
      {
        path: "tax-exception-configuration",
        component: ExceptionTaxConfigurationComponent,
      },
      {
        path: "printcheck",
        component: PrintcheckComponent,
      },
      {
        path: "settlement/create/:appId/:patientId/:crNo/:visitNumberId/:visitTypeId",
        component: SettlementComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Settlement",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "settlement/create",
        component: SettlementComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Settlement",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      /*  {
        path: "paymentwithoption",
        component: PaymentwithOptionComponent,
      }, */
      // {
      //   path: "settlement/create/:appId/:patientId/:crNo/:visitNumberId",
      //   component: SettlementComponent,
      // },
      // {
      //   path: "settlement/create",
      //   component: SettlementComponent,
      // },
      {
        path: "settlement/edit/:settlementId/:crNo/:visitNumberId/:visitTypeId",
        component: SettlementComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Settlement",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "apply-discount/:patientId/:invoiceId/:settlementId",
        component: ApplyDiscountComponent,
        canActivate: [Authguard],
        data: {
          title: "Common.ApplyDiscount",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "cancellation",
        component: CancellationComponent,
        data: {
          title: "SubMenu.Cancellations",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "cancellation/:appId/:patientId/:crNo/:visitNumberId/:visitTypeId/:facilityId",
        component: CancellationComponent,
        data: {
          title: "SubMenu.Cancellations",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CB"],
        },
      },
      {
        path: "report-preview/:invoiceId",
        component: ReportPreviewComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReportPreview",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "CC"],
        },
      },
      {
        path: "mainbilling",
        component: BillingComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.InvoiceList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "Bill List", "CC"],
        },
      },
      {
        path: "depositList",
        component: DepositeReportListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DepositeList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "Deposit List", "IV"],
        },
      },
      // {
      //   path: "receiptlist",
      //   component: ReceiptListComponent,
      //   canActivate: [Authguard],
      //   data: { title: "SubMenu.ReceiptList", icon: "vsm-icon pe-7s-id", aclModule: ["Billing & Sattlements"] },
      // },
      {
        path: "receiptlist",
        component: NewReceiptListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ReceiptList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "Receipt List", "CD"],
        },
      },
      {
        path: "refundList",
        component: RefundListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RefundList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing Setup", "Refund List", "IQ"],
        },
      },
      {
        path: "opdtransactionlist",
        component: OpdtransactionlistComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OPDTransaction",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "OPD Transaction", "EY"],
        },
      },
      {
        path: "ipdtransactionlist",
        component: IpdtransactionlistComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.IPDTransaction",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "IPD Transaction", "EZ"],
        },
      },
      {
        path: "cash-management",
        component: CashManagementComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.CashManagement",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "FB"],
        },
      },
      {
        path: "cash-management-user-wise",
        component: CashManagementUserWiseComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OperatorPaymentsReport",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "FC"],
        },
      },
      {
        path: "print/:invoiceId",
        component: InvoicePrintComponent,
      },
      {
        path: "barcodecheck",
        component: BarcodeComponent,
      },
      {
        path: "settlement",
        component: SettlementComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Settlement",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements"],
        },
      },
      {
        path: "deposit/:appId/:patientId/:crNo/:visitNumberId/:visitTypeId",
        component: DepositComponent,
        data: {
          title: "SubMenu.Deposit",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements"],
        },
      },
      {
        path: "refund/:appId/:patientId/:crNo/:visitNumberId/:visitTypeId",
        component: RefundComponent,
        data: {
          title: "SubMenu.Refunds",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements"],
        },
      },
      {
        path: "organisationlist",
        component: ListOrganisationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OrganizationList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing Setup", "Organisation Master", "CJ"],
        },
      },
      {
        path: "organisationlist/create",
        component: OrganisationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OrganizationList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing Setup", "Organisation Master", "CJ"],
        },
      },
      {
        path: "organisationlist/edit/:id",
        component: OrganisationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OrganizationList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing Setup", "Organisation Master", "CJ"],
        },
      },
      {
        path: "organisationlist/standard-tariffs",
        component: StandardTariffsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OrganizationList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing Setup", "Organisation Master", "CJ"],
        },
      },
      {
        path: "organisationlist/rate-plan",
        component: RateplanStandardDefinitionComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OrganizationList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing Setup", "Organisation Master", "CJ"],
        },
      },
      {
        path: "organisationlist/contract-mapping",
        component: ServiceCodeMappingComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OrganizationList",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing Setup", "Organisation Master", "CJ"],
        },
      },
      {
        path: "rate-tariffs",
        component: BaseRatePlanListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RateTariffs",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Base-Rate-Tariffs", "CK"],
        },
      },
      {
        path: "rate-tariffs/create",
        component: BaseRateTariffsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RateTariffs",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Base-Rate-Tariffs", "CK"],
        },
      },
      {
        path: "rate-tariffs/edit/:id",
        component: BaseRateTariffsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RateTariffs",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Base-Rate-Tariffs", "CK"],
        },
      },

      {
        path: "organisation-rateplan-list",
        component: OrganisationRateplanListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ContractRatePlans",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "ED"],
        },
      },
      {
        path: "organisation-rateplan-list/create",
        component: OrganisationRateplanDefinationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ContractRatePlans",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "ED"],
        },
      },
      {
        path: "organisation-rateplan-list/edit/:id",
        component: OrganisationRateplanDefinationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ContractRatePlans",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "ED"],
        },
      },

      {
        path: "billAdjustment/:appId/:patientId/:crNo/:visitNumberId/:visitTypeId/:facilityId",
        component: BillAdjustmentComponent,
        data: {
          title: "SubMenu.BillAdjustment",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements"],
        },
      },
      {
        path: "billAdjustment",
        component: BillAdjustmentComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BillAdjustment",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements"],
        },
      },

      {
        path: "ipd-billing/:appId/:patientId/:crNo/:visitNumberId/:visitTypeId/:doctorId/:facilityId",
        component: IpdBillingDetailsComponent,
        data: {
          title: "SubMenu.IpdBilling",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements"],
        },
      },
      {
        path: "doctor-share-reward",
        component: DoctorShareRewardComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorShareReward",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Doctor Share or Rewards", "CL"],
        },
      },
      {
        path: "doctor-share-reward/create",
        component: DoctorShareRewardDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorShareReward",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "Doctor Share or Rewards", "CL"],
        },
      },
      {
        path: "doctor-share-reward/edit/:id",
        component: DoctorShareRewardDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorShareReward",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Doctor Share or Rewards", "CL"],
        },
      },
      {
        path: "classmaster",
        component: ClassMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ClassMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Billing Setup", "EF"],
        },
      },
      {
        path: "doctor-share-posting",
        component: DoctorSharePostingComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorSharePosting",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "EE"],
        },
      },
      {
        path: "doctor-share-report",
        component: DoctorShareReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorShareReport",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "JA"],
        },
      },
      {
        path: "patient-os",
        component: PatientOsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientOs",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "GW"],
        },
      },

      {
        path: "deposit-report",
        component: DepositReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DepositReport",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "Deposit Report", "GU"],
        },
      },

      {
        path: "patientledger",
        component: PatientledgerComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.patientledger",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "GV"],
        },
      },

      {
        path: "discount-master",
        component: DiscountMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DiscountMaster",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "FF"],
        },
      },
      {
        path: "discount-master/create",
        component: DiscountMasterDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DiscountMaster",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "FF"],
        },
      },
      {
        path: "discount-master/edit/:id",
        component: DiscountMasterDetailsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DiscountMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Billing Setup", "FF"],
        },
      },
      {
        path: "package-type-master",
        component: PackageTypeMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PackageTypeMaster",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "FJ"],
        },
      },
      {
        path: "package-type-master/create",
        component: PackageTypeMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PackageTypeMaster",
          icon: "vsm-icon pe-7s-id",
          parent: "SubMenu.Masters",
          aclModule: ["Billing Setup", "FJ"],
        },
      },
      {
        path: "package-type-master/edit/:id",
        component: PackageTypeMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PackageTypeMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Billing Setup", "FJ"],
        },
      },
      {
        path: "billing-amendment/:patientId/:invoiceId/:doctorId",
        component: BillAmendmentComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BillAmendment",
          icon: "vsm-icon pe-7s-id",
          aclModule: ["Billing & Sattlements", "ZZ"],
        },
      },
      {
        path: "groupwise-billing-report",
        component: GroupwiseBillingReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.GroupwiseBillingReport",
          icon: "vsm-icon pe-7s-id",
          aclModule: [
            "Billing & Sattlements",
            "Groupwise Billing Report",
            "IO",
          ],
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AccountingBillingServiceAppRoutingModule { }
