import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { EntryComponent } from "./Components/entry-component";
import { WardmasterComponent } from "./Components/wardmaster/wardmaster.component";
import { WardmasterListComponent } from "./Components/wardmaster/wardmasterlist.component";
import { RoommasterComponent } from "./Components/roommaster/roommaster.component";
import { RoommasterListComponent } from "./Components/roommaster/roommasterlist.component";
import { BedmasterComponent } from "./Components/bedmaster/bedmaster.component";
import { ReasonsAddmissionRequestComponent } from "./Components/reasons-addmission-request/reasons-addmission-request.component";
import { ReasonsAddmissionRequestDetailComponent } from "./Components/reasons-addmission-request/reasons-addmission-request-detail.component";
import { Authguard } from "pck-general-components";
import { RejectioncommentsComponent } from "./Components/rejectioncomments-detail/rejectioncomments.component";
import { RejectioncommentsDetailComponent } from "./Components/rejectioncomments-detail/rejectioncomments-detail.component";
import { AdmissiontypemasterdetailComponent } from "./Components/admissiontypemaster/admissiontypemasterdetail.component";
import { AdmissiontypemasterComponent } from "./Components/admissiontypemaster/admissiontypemaster.component";
import { BedclassComponent } from "./Components/bedclass/bedclass.component";
import { BedspecificationComponent } from "./Components/bedspecification/bedspecification.component";
import { AdmissionListComponent } from "./Components/admission/admission-list.component";
import { AdmissionDetailComponent } from "./Components/admission/admission-detail.component";
import { DischargeListComponent } from "./Components/discharge/discharge-list.component";
import { DischargeDetailComponent } from "./Components/discharge/discharge-detail.component";
import { OperationDashboardComponent } from "./Components/operation-theatre/operation-dashboard.component";
import { BedBrowserContainerComponent } from "./Components/bed-browser/bed-browser-container.component";
import { ListBedtransferComponent } from "./Components/bed-transfer/list-bedtransfer.component";
import { BedTransferDetailComponent } from "./Components/bed-transfer/bed-transfer-detail.component";
import { BedtypemasterComponent } from "./Components/bedtypemaster/bedtypemaster.component";
import { BedtypemasterdetailComponent } from "./Components/bedtypemaster/bedtypemasterdetail/bedtypemasterdetail.component";
import { DoctorWiseAdmissionListComponent } from "./Components/doctor-wise-admission-list/doctor-wise-admission-list.component";
import { WardwiseAdmissionListComponent } from "./Components/wardwise-admission-list/wardwise-admission-list.component";
import { DischargelistReportComponent } from "./Components/dischargelist-report/dischargelist-report.component";
import { AdmissionlistReportComponent } from "./Components/admissionlist-report/admissionlist-report.component";
import { ExpiredPatientListComponent } from "./Components/expired-patient-list/expired-patient-list.component";
import { TransferListReportComponent } from "./Components/transfer-list-report/transfer-list-report.component";
import { WardWiseDischargeListComponent } from "./Components/ward-wise-discharge-list/ward-wise-discharge-list.component";
import { DoctorWiseDischargeListComponent } from "./Components/doctor-wise-discharge-list/doctor-wise-discharge-list.component";
import { WardWiseBedInformationListComponent } from "./Components/ward-wise-bed-information-list/ward-wise-bed-information-list.component";
import { CreditCompanyWiseAdmissionListComponent } from "./Components/credit-company-wise-admission-list/credit-company-wise-admission-list.component";
import { IpdReceiptListComponent } from "./Components/ipd-receipt-list/ipd-receipt-list.component";
import { IpdBillingListComponent } from "./Components/ipd-billing-list/ipd-billing-list.component";

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "wardmasterlist",
        component: WardmasterListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.WardMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "wardmaster/create",
        component: WardmasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.WardMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "wardmaster/edit/:id",
        component: WardmasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.WardMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "roommasterlist",
        component: RoommasterListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RoomMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "roommaster/create",
        component: RoommasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RoomMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "roommaster/edit/:id",
        component: RoommasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.RoomMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "rejectioncommentslist",
        component: RejectioncommentsComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Rejectioncomments",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["ADT Masters", "Rejection Comments Profile", "BL"],
        },
      },
      {
        path: "rejectioncomments/create",
        component: RejectioncommentsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Rejectioncomments",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["ADT Masters", "Rejection Comments Profile"],
        },
      },
      {
        path: "rejectioncomments/edit/:id",
        component: RejectioncommentsDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Rejectioncomments",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["ADT Masters", "Rejection Comments Profile"],
        },
      },
      {
        path: "bedspecification",
        component: BedspecificationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BedSpecifications",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Bed Master", "Bed Specifications", "BM"],
        },
      },
      {
        path: "bedmaster",
        component: BedmasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BedMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Bed Masters", "BO"],
        },
      },
      /*{
        path: "bedmaster/create",
        component: BedmasterdetailComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.BedMaster", icon: "vsm-icon pe-7s-notebook", aclModule: ["System Setup", "Bed Masters"] },
      },
      {
        path: "bedmaster/edit/:id",
        component: BedmasterdetailComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.BedMaster", icon: "vsm-icon pe-7s-notebook", aclModule: ["System Setup", "Bed Masters"] },
      },*/
      {
        path: "bedtypemaster",
        component: BedtypemasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BedTypeMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Bed Masters", "GB"],
        },
      },
      {
        path: "bedtypemaster/create",
        component: BedtypemasterdetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BedTypeMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Bed Masters", "GB"],
        },
      },
      {
        path: "bedtypemaster/edit/:id",
        component: BedtypemasterdetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BedTypeMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Bed Masters", "GB"],
        },
      },
      {
        path: "reasonsaddmissionrequest",
        component: ReasonsAddmissionRequestComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.reasonsaddmissionrequest",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["ADT Masters", "Reasons for Admission Request", "BK"],
        },
      },
      {
        path: "reasonsaddmissionrequest/create",
        component: ReasonsAddmissionRequestDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.reasonsaddmissionrequest",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["ADT Masters", "Reasons for Admission Request", "BK"],
        },
      },
      {
        path: "reasonsaddmissionrequest/edit/:id",
        component: ReasonsAddmissionRequestDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.reasonsaddmissionrequest",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["ADT Masters", "Reasons for Admission Request", "BK"],
        },
      },
      {
        path: "admissiontypemasterdetail",
        component: AdmissiontypemasterdetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AdmissionTypeMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["ADT Masters", "Admission Type Profile", "BJ"],
        },
      },
      {
        path: "admissiontypemaster/create",
        component: AdmissiontypemasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AdmissionTypeMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["ADT Masters", "Admission Type Profile"],
        },
      },
      {
        path: "admissiontypemaster/edit/:id",
        component: AdmissiontypemasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AdmissionTypeMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["ADT Masters", "Admission Type Profile"],
        },
      },
      {
        path: "bedclass",
        component: BedclassComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BedClass",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Bed Master", "Bed Class", "BN"],
        },
      },
      {
        path: "directadmission",
        component: AdmissionListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Admission",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Admission", "Admission List", "BE"],
        },
      },
      {
        path: "directadmission/create",
        component: AdmissionDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Admission",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Admission", "Admission List", "BE"],
        },
      },
      {
        path: "directadmission/edit/:id",
        component: AdmissionDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Admission",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Admission", "Admission List", "BE"],
        },
      },
      {
        path: "discharge",
        component: DischargeListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Discharge",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Discharge", "Patient Discharge", "BH"],
        },
      },
      {
        path: "discharge/create",
        component: DischargeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Discharge",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Discharge", "Patient Discharge", "BH"],
        },
      },
      {
        path: "discharge/create/:id",
        component: DischargeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Discharge",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Discharge", "Patient Discharge", "BH"],
        },
      },
      {
        path: "discharge/edit/:id",
        component: DischargeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Discharge",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Discharge", "Patient Discharge", "BH"],
        },
      },
      {
        path: "operation-theatre",
        component: OperationDashboardComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.OperationTheatre",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Discharge", "Operation Theater Schedule", "BG"],
        },
      },
      {
        path: "bed-browser",
        component: BedBrowserContainerComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.BedChart",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Bed Chart", "BF"],
        },
      },
      {
        path: "bed-transfer",
        component: ListBedtransferComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientTransferList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Patient Transfer", "BI"],
        },
      },
      {
        path: "bed-transfer-detail/:id",
        component: BedTransferDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PatientTransferList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Patient Transfer", "BI"],
        },
      },
      {
        path: "DoctorWiseAdmissionList",
        component: DoctorWiseAdmissionListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorWiseAdmissionList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Doctor Wise Admission List", "GD"],
        },
      },
      {
        path: "WardWiseAdmissionList",
        component: WardwiseAdmissionListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.WardWiseAdmissionList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Ward Wise Admission List", "GE"],
        },
      },
      {
        path: "DischargeList",
        component: DischargelistReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DischargeList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Discharge List", "GF"],
        },
      },
      {
        path: "AdmissionList",
        component: AdmissionlistReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.AdmissionList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Admission List", "GG"],
        },
      },
      {
        path: "ExpiredPatientList",
        component: ExpiredPatientListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ExpiredPatientList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Expired Patient List", "GJ"],
        },
      },
      {
        path: "TransferListReport",
        component: TransferListReportComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.TransferListReport",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Transfer List Report", "GK"],
        },
      },
      {
        path: "WardWiseDischargeList",
        component: WardWiseDischargeListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.WardWiseDischargeList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Ward Wise Discharge List", "GN"],
        },
      },
      {
        path: "DoctorWiseDischargeList",
        component: DoctorWiseDischargeListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.DoctorWiseDischargeList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Doctor Wise Discharge List", "GO"],
        },
      },
      {
        path: "WardWiseBedInformationList",
        component: WardWiseBedInformationListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.WardWiseBedInformationList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Ward Wise Bed Information List", "GP"],
        },
      },
      {
        path: "CreditCompanyWiseAdmissionList",
        component: CreditCompanyWiseAdmissionListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.CreditCompanyWiseAdmissionList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: [
            "System Setup",
            "Credit Company Wise Admission List",
            "GQ",
          ],
        },
      },
      {
        path: "IPDReceiptList",
        component: IpdReceiptListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.IPDReceiptList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Admission", "HY"],
        },
      },
      {
        path: "IPDBillingList",
        component: IpdBillingListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.IPDBillingList",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["Admission", "IPD Billing List", "HX"],
        },
      },
      // {
      //   path: "bedmaster",
      //   component: BedmasterComponent,
      //   canActivate: [Authguard],
      //   data: { title: "SubMenu.BedMaster", icon: "vsm-icon pe-7s-notebook", aclModule: ["System Setup"] },
      // },
      // {
      //   path: "bedmaster/create",
      //   component: BedmasterdetailComponent,
      //   canActivate: [Authguard],
      //   data: { title: "SubMenu.BedMaster", icon: "vsm-icon pe-7s-notebook", aclModule: ["System Setup"] },
      // },
      // {
      //   path: "bedmaster/edit/:id",
      //   component: BedmasterdetailComponent,
      //   canActivate: [Authguard],
      //   data: { title: "SubMenu.BedMaster", icon: "vsm-icon pe-7s-notebook", aclModule: ["System Setup"] },
      // },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class IpdserviceAppRoutingRoutingModule { }
