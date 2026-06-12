import {
  NgModule,
  Optional,
  SkipSelf,
  ModuleWithProviders,
} from "@angular/core";

import { PckApiModule } from "pck-api";
import { PckGeneralComponentsModule } from "pck-general-components";


// ANGULAR MATERIAL COMPONENTS
import { NgSelectModule } from "@ng-select/ng-select";
import { CommonModule, DecimalPipe } from "@angular/common";
import { ReactiveFormsModule, FormsModule } from "@angular/forms";
import { RouteofAdministrationService } from './services/routeofadministration-service';
import { EntryComponent } from './components/entry-component';
import { RouteofadministrationComponent } from './components/routeofadministration/routeofadministration.component';
import { PharmacyServiceAppRoutingModule } from './pharmacy-service-app-routing.module';
import { CommonServiceAppModule } from "common-service-app";
import { RouteofadministrationDetailComponent } from './components/routeofadministration/routeofadministration-detail.component';
import { DrugclasssComponent } from './components/drugclasss/drugclasss.component';
import { DrugClassService } from './services/drugclass-service';
import { DrugclassDetailComponent } from './components/drugclasss/drugclass-detail.component';
import { DrugformComponent } from './components/drugform/drugform.component';
import { DrugFormService } from './services/drugform-service';
import { DrugfomDetailComponent } from './components/drugform/drugfom-detail.component';
import { DrugGenericService } from './services/druggeneric-service';
import { DruggenericComponent } from './components/druggeneric/druggeneric.component';
import { DrugClassificationService } from './services/drugclassification-service';
import { DruggenericClassClassificationComponent } from './components/druggeneric/druggeneric-class-classification/druggeneric-class-classification.component';
import { DruggenericDetailComponent } from './components/druggeneric/druggeneric-detail.component';
import { DruggenericFormsAndStrengthsComponent } from './components/druggeneric/druggeneric-forms-and-strengths/druggeneric-forms-and-strengths.component';
import { DruggenericRouteOfAdministrationComponent } from './components/druggeneric/druggeneric-route-of-administration/druggeneric-route-of-administration.component';
import { DrugComponent } from './components/drug/drug.component';
import { DrugDetailComponent } from './components/drug/drug-detail.component';
import { DrugFormComponent } from './components/drug/drug-form/drug-form.component';
import { DrugGenericDetailComponent } from './components/drug/drug-generic/drug-generic.component';
import { DrugRouteofadministraionDetailComponent } from './components/drug/drug-routeofadministraion-detail/drug-routeofadministraion-detail.component';
import { DrugMixtureDetailComponent } from './components/drug/drug-mixture-detail/drug-mixture-detail.component';
import { DrugService } from './services/drug-service';
import { DrugClassficationDetailComponent } from './components/drug-classfication/drug-classfication-detail.component';
import { DrugClassficationComponent } from './components/drug-classfication/drug-classfication.component';
import { SharedService } from './services/shared.service';
import { PharmacyPosListComponent } from './components/pharmacy-pos/pharmacy-pos-list.component';
import { PharmacyPosDetailComponent } from './components/pharmacy-pos/pharmacy-pos-detail.component';
import { PatientServiceAppModule } from 'patient-service-app';
import { AccountingBillingServiceAppModule } from 'accounting-billing-service-app';
import { SearchItemComponent } from './components/pharmacy-pos/search-item/search-item.component';
import { PharmacyPosService } from './services/pharmacypos-service';
import { SearchInvoiceComponent } from './components/pharmacy-return/search-invoice/search-invoice.component';
import { PharmacyReturnDetailsComponent } from './components/pharmacy-return/pharmacy-return-details.component';
import { PharmacyReturnListComponent } from './components/pharmacy-return-list/pharmacy-return-list.component';
import { PharmacyReturnSearchInvoiceComponent } from './components/pharmacy-return/pharmacy-return-search-invoice/pharmacy-return-search-invoice.component';
import { SelectItemInvoiceComponent } from './components/pharmacy-return/select-item-invoice/select-item-invoice.component';
import { PharmacyReceiptListComponent } from './components/pharmacy-receipt-list/pharmacy-receipt-list.component';
import { PharmacyBillingListComponent } from './components/pharmacy-billing-list/pharmacy-billing-list.component';
import { PharmacyRequisitionListComponent } from './components/pharmacy-requisition-list/pharmacy-requisition-list.component';
/* import { SettlementgeneralComponents } from './components/Payment-option/settlementgeneral/settlementgeneral.component';
import { PaymentwithOptionComponents } from './components/Payment-option/paymentwith-option/paymentwith-option.component';
import { PaymentModeComponents } from './components/Payment-option/payment-mode/payment-mode.component';
import { DepositDetailsComponents } from './components/Payment-option/deposit-details/deposit-details.component';
import { BillingdiscountComponents } from './components/Payment-option/billingdiscount/billingdiscount.component';
 */

@NgModule({
  declarations: [
    EntryComponent,
    RouteofadministrationComponent,
    RouteofadministrationDetailComponent,
    DrugclasssComponent,
    DrugclassDetailComponent,
    DrugformComponent,
    DrugfomDetailComponent,
    DruggenericComponent,
    DruggenericClassClassificationComponent,
    DruggenericDetailComponent,
    DruggenericFormsAndStrengthsComponent,
    DruggenericRouteOfAdministrationComponent,
    DrugComponent,
    DrugDetailComponent,
    DrugFormComponent,
    DrugGenericDetailComponent,
    DrugRouteofadministraionDetailComponent,
    DrugMixtureDetailComponent,
    DrugClassficationDetailComponent,
    DrugClassficationComponent,
    PharmacyPosListComponent,
    PharmacyPosDetailComponent,
    SearchItemComponent,
    PharmacyReturnDetailsComponent,
    SearchInvoiceComponent,
    PharmacyReturnListComponent,
    PharmacyReturnSearchInvoiceComponent,
    SelectItemInvoiceComponent,
    PharmacyReceiptListComponent,
    PharmacyBillingListComponent,
    PharmacyRequisitionListComponent,
    /*  SettlementgeneralComponents,
     PaymentwithOptionComponents,
     PaymentModeComponents,
     DepositDetailsComponents,
     BillingdiscountComponents */
  ],
  imports: [
    CommonModule,
    PharmacyServiceAppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    PckApiModule.forChild(),
    PckGeneralComponentsModule.forChild(),
    PatientServiceAppModule.forChild(),
    AccountingBillingServiceAppModule.forChild(),
    CommonServiceAppModule.forChild(),
    NgSelectModule,

  ],
  exports: [],
  providers: [
    RouteofAdministrationService,
    DrugClassService,
    DrugFormService,
    DrugGenericService,
    DrugClassificationService,
    DrugService,
    SharedService,
    PharmacyPosService,
    DecimalPipe
  ],
})
export class PharmacyServiceAppModule {
  constructor(@Optional() @SkipSelf() parentModule: PharmacyServiceAppModule) {
    if (parentModule) console.log("PharmacyServiceAppModule loaded");
  }
  static forRoot(): ModuleWithProviders<PharmacyServiceAppModule> {
    return {
      ngModule: PharmacyServiceAppModule,
      providers: [
        RouteofAdministrationService,
        DrugClassService,
        DrugFormService,
        DrugGenericService,
        DrugClassificationService,
        DrugService,
        SharedService,
        PharmacyPosService,
        DecimalPipe
      ],
    };
  }

  static forChild(): ModuleWithProviders<PharmacyServiceAppModule> {
    return {
      ngModule: PharmacyServiceAppModule,
    };
  }
}
