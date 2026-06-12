import { NgModule } from "@angular/core";
import { EntryComponent } from "./components/entry-component";
import { RouterModule, Routes } from "@angular/router";
import { Authguard } from "pck-general-components";
import { AdditiveFixativeComponent } from "./components/additive-fixative/additive-fixative.component";
import { AdditiveFixativeDetailComponent } from "./components/additive-fixative/additive-fixative-detail.component";
import { ContainerTypesComponent } from "./components/container-type/container-types.component";
import { ContainerTypeDetailComponent } from "./components/container-type/container-type-detail.component";
import { MacroDataDetailComponent } from "./components/macro-data/macro-data-detail.component";
import { MacroDataComponent } from "./components/macro-data/macro-data.component";
import { SpecimenComponent } from "./components/specimen/specimen.component";
import { SpecimenDetailComponent } from "./components/specimen/specimen-detail.component";
import { StainingMethodComponent } from "./components/staining-method/staining-method.component";
import { StainingMethodDetailComponent } from "./components/staining-method/staining-method-detail.component";
import { SpecimenRemarksComponent } from "./components/specimen-remarks/specimen-remarks.component";
import { SpecimenRemarksDetailComponent } from "./components/specimen-remarks/specimen-remarks-detail.component";
import { InvestigationResultTypeDetailComponent } from "./components/investigation-result-type/investigation-result-type-detail.component";
import { InvestigationResultTypeComponent } from "./components/investigation-result-type/investigation-result-type.component";
import { InvestigationComponent } from "./components/investigation/investigation.component";
import { InvestigationDetailComponent } from "./components/investigation/investigation-detail.component";
import { RequisitionsDetailComponent } from "./components/requisitions/requisitions-detail.component";
import { RequisitionsComponent } from "./components/requisitions/requisitions.component";
import { LabResultEntryComponent } from "./components/requisitions/lab-result-entry/lab-result-entry.component";
import { ResultCertificationComponent } from "./components/requisitions/result-certification/result-certification.component";
import { SampleReceiveAcceptanceComponent } from "./components/requisitions/sample-receive-acceptance/sample-receive-acceptance.component";
import { RadiologyRequistionsComponent } from "./components/requisitions/radiology-requistions/radiology-requisitions.component";
import { RadiologyRequisitionReportComponent } from "./components/requisitions/radiology-requistions/radiology-requisition-report/radiology-requisition-report.component";
import { RadiologyTemplateMasterComponent } from "./components/radiology-template-master/radiology-template-master.component";
import { RadiologyTemplateCreateComponent } from "./components/radiology-template-master/radiology-template-create/radiology-template-create.component";
import { RadiologyTemplateServiceLinkComponent } from "./components/radiology-template-service-link/radiology-template-service-link.component";
import { RadiologyTemplateServiceDetailComponent } from "./components/radiology-template-service-link/radiology-template-service-detail/radiology-template-service-detail.component";
import { RadiologyDoctorLinkComponent } from "./components/radiology-doctor-link/radiology-doctor-link.component";
import { RadiologyTemplateDoctorLinkDetailComponent } from "./components/radiology-doctor-link/radiology-template-doctor-link-detail/radiology-template-doctor-link-detail.component";
import { LabBillingListComponent } from "./components/lab-billing-list/lab-billing-list.component";
import { LabReceiptListComponent } from "./components/lab-receipt-list/lab-receipt-list.component";
import { RadiologyBillingListComponent } from "./components/radiology-billing-list/radiology-billing-list.component";
import { RadiologyReceiptListComponent } from "./components/radiology-receipt-list/radiology-receipt-list.component";
import { OutsourceReportComponent } from "./components/requisitions/outsource-report/outsource-report.component";
import { PendingMachineResultsComponent } from "./components/requisitions/pending-machine-results/pending-machine-results.component";

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "additive-fixative",
        component: AdditiveFixativeComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AdditiveFixative",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BR"],
        },
      },
      {
        path: "additive-fixative/create",
        component: AdditiveFixativeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AdditiveFixative",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BR"],
        },
      },
      {
        path: "additive-fixative/edit/:id",
        component: AdditiveFixativeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AdditiveFixative",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BR"],
        },
      },
      {
        path: "container-type",
        component: ContainerTypesComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ContainerType",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BS"],
        },
      },
      {
        path: "container-type/create",
        component: ContainerTypeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ContainerType",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BS"],
        },
      },
      {
        path: "container-type/edit/:id",
        component: ContainerTypeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ContainerType",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BS"],
        },
      },
      {
        path: "specimen",
        component: SpecimenComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Specimen",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BW"],
        },
      },
      {
        path: "specimen/create",
        component: SpecimenDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Specimen",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BW"],
        },
      },
      {
        path: "specimen/edit/:id",
        component: SpecimenDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Specimen",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BW"],
        },
      },
      {
        path: "staining-method",
        component: StainingMethodComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StainingMethod",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BY"],
        },
      },
      {
        path: "staining-method/create",
        component: StainingMethodDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StainingMethod",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BY"],
        },
      },
      {
        path: "staining-method/edit/:id",
        component: StainingMethodDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.StainingMethod",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BY"],
        },
      },
      {
        path: "macro-data",
        component: MacroDataComponent,
        data: {
          title: "SubMenu.Macro",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BZ"],
        },
      },
      {
        path: "macro-data/create",
        component: MacroDataDetailComponent,
        data: {
          title: "SubMenu.Macro",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BZ"],
        },
      },
      {
        path: "macro-data/edit/:id",
        component: MacroDataDetailComponent,
        data: {
          title: "SubMenu.Macro",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BZ"],
        },
      },
      {
        path: "specimen-remarks",
        component: SpecimenRemarksComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SpecimenRemarks",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BX"],
        },
      },
      {
        path: "specimen-remarks/create",
        component: SpecimenRemarksDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SpecimenRemarks",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BX"],
        },
      },
      {
        path: "specimen-remarks/edit/:id",
        component: SpecimenRemarksDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.SpecimenRemarks",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BX"],
        },
      },
      {
        path: "investigation-result-type",
        component: InvestigationResultTypeComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.InvestigationResultTypeValues",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BU"],
        },
      },
      {
        path: "investigation-result-type/create",
        component: InvestigationResultTypeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.InvestigationResultTypeValues",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BU"],
        },
      },
      {
        path: "investigation-result-type/edit/:id",
        component: InvestigationResultTypeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.InvestigationResultTypeValues",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BU"],
        },
      },
      {
        path: "investigation",
        component: InvestigationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Investigation",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BT"],
        },
      },
      {
        path: "investigation/create",
        component: InvestigationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Investigation",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BT"],
        },
      },
      {
        path: "investigation/edit/:id",
        component: InvestigationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Investigation",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Master", "BT"],
        },
      },
      {
        path: "dashboard",
        component: RequisitionsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.LabDashboard",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "FD"],
        },
      },
      {
        path: "labrequisitions",
        component: RequisitionsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.LabRequisitions",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "BP"],
        },
      },
      {
        path: "pending-machine-results",
        component: PendingMachineResultsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PendingMachineResults",
          icon: "vsm-icon pe-7s-shuffle",
          aclModule: ["Laboratory POS", "BP"],
        },
      },
      {
        path: "radiologyrequisitions",
        component: RadiologyRequistionsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Radiology",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "BQ"],
        },
      },
      {
        path: "radiologyrequisitions/report/:id/:value",
        component: RadiologyRequisitionReportComponent,
        canActivate: [Authguard],
        data: {
          title: "Serviceslist.Report",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "BQ"],
        },
      },
      {
        path: "radiologytemplatemaster",
        component: RadiologyTemplateMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTemplateMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HB"],
        },
      },
      {
        path: "radiologytemplatemaster/create",
        component: RadiologyTemplateCreateComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTemplateMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HB"],
        },
      },
      {
        path: "radiologytemplatemaster/edit/:id",
        component: RadiologyTemplateCreateComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTemplateMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HB"],
        },
      },
      {
        path: "radiologytemplatemaster/preview/:id",
        component: RadiologyTemplateCreateComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTemplateMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HB"],
        },
      },
      {
        path: "radiologytemplateservicelink",
        component: RadiologyTemplateServiceLinkComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTemplateServiceLink",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HC"],
        },
      },
      {
        path: "radiologytemplateservicelink/create",
        component: RadiologyTemplateServiceDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTemplateServiceLink",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HC"],
        },
      },
      {
        path: "radiologytemplateservicelink/edit/:id",
        component: RadiologyTemplateServiceDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTemplateServiceLink",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Setup", "HC"],
        },
      },
      {
        path: "radiologytemplateservicelink/preview/:id",
        component: RadiologyTemplateServiceDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTemplateServiceLink",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HC"],
        },
      },
      {
        path: "radiologytemplatedoctorlink",
        component: RadiologyDoctorLinkComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTEmplateDoctor",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HD"],
        },
      },
      {
        path: "radiologytemplatedoctorlink/create",
        component: RadiologyTemplateDoctorLinkDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTEmplateDoctor",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HD"],
        },
      },
      {
        path: "radiologytemplatedoctorlink/edit/:id",
        component: RadiologyTemplateDoctorLinkDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyTEmplateDoctor",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Setup", "HD"],
        },
      },
      {
        path: "labrequisitions/create",
        component: RequisitionsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.LabBill",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Setup", "BP"],
        },
      },
      {
        path: "labrequisitions/edit/:id/:entryFrom",
        component: RequisitionsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.LabBill",
          icon: "vsm-icon pe-7s-users",
          aclModule: ["Laboratory Setup", "BP"],
        },
      },
      {
        path: "labrequisitions/result-entry/edit/:id",
        component: LabResultEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "PointOfSale.ResultEntry",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Result", "FD", "BP"],
        },
      },
      {
        path: "labrequisitions/outsource-report/:id/:SampleNumber",
        component: OutsourceReportComponent,
        canActivate: [Authguard],
        data: {
          title: "PointOfSale.OutsourceReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Result", "FD", "BP"],
        },
      },
      {
        path: "labrequisitions/result-entry/edit/:id/:SampleNumber",
        component: LabResultEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "PointOfSale.ResultEntry",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Result", "FD", "BP"],
        },
      },
      {
        path: "labrequisitions/result-rectification/edit/:id",
        component: LabResultEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "PointOfSale.ResultRectification",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Result", "FD", "BP"],
        },
      },
      {
        path: "labrequisitions/result-rectification/edit/:id/:SampleNumber",
        component: LabResultEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "PointOfSale.ResultRectification",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Result", "FD", "BP"],
        },
      },
      {
        path: "labrequisitions/certification/edit/:id",
        component: LabResultEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "PointOfSale.Certification",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Certification", "FD", "BP"],
        },
      },
      {
        path: "labrequisitions/certification/edit/:id/:SampleNumber",
        component: LabResultEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "PointOfSale.Certification",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Certification", "FD", "BP"],
        },
      },
      {
        path: "labrequisitions/receive-acceptance/edit/:id",
        component: SampleReceiveAcceptanceComponent,
        canActivate: [Authguard],
        data: {
          title: "PointOfSale.SampleReceiveAcceptance",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Setup", "FD", "BP"],
        },
      },
      {
        path: "labrequisitions/receive-acceptance/edit/:id/:SampleNumber",
        component: SampleReceiveAcceptanceComponent,
        canActivate: [Authguard],
        data: {
          title: "PointOfSale.SampleReceiveAcceptance",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Setup", "FD", "BP"],
        },
      },
      {
        path: "labResultEntryComponent/create",
        component: LabResultEntryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientInvoicing",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Result"],
        },
      },
      {
        path: "labResultCertifciation",
        component: ResultCertificationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OutPatientInvoicing",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory Setup"],
        },
      },
      {
        path: "labbilllist",
        component: LabBillingListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.LabBillList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HZ"],
        },
      },
      {
        path: "labreceiptlist",
        component: LabReceiptListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.LabReceiptList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "IA"],
        },
      },
      {
        path: "radiologybilllist",
        component: RadiologyBillingListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyBillList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "HZ"],
        },
      },
      {
        path: "radiologyreceiptlist",
        component: RadiologyReceiptListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RadiologyReceiptList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Laboratory POS", "IA"],
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class LabServiceAppRoutingModule {}
