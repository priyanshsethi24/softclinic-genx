import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { Authguard } from "pck-general-components";
import { EntryComponent } from "./components/entry-component";
import { MainreportviewerComponent } from "./components/mainreportviewer/mainreportviewer.component";
import { SummaryReportsComponent } from "./components/misreports/summary-reports.component";
import { ThalassemiaPatientSummaryComponent } from "./components/thalassemia-patient-summary/thalassemia-patient-summary.component";

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "mainreport",
        component: MainreportviewerComponent,
      },
      {
        path: "mainreport/:reportId/:moduleId/:tenantId",
        component: MainreportviewerComponent,
      },
      {
        path: "summary-reports",
        component: SummaryReportsComponent,
        canActivate: [Authguard],
        data: {
          title: "MISReports.Title",
          icon: "vsm-icon pe-7s-config",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "thalassemia-patient-summary",
        component: ThalassemiaPatientSummaryComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ThalassemiaPatientSummary",
          icon: "vsm-icon pe-7s-graph2",
          aclModule: ["MIS Report", "ID"],
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ReportviewerAppRoutingModule {}
