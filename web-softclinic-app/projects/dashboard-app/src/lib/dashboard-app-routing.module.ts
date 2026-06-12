import { NgModule } from '@angular/core';
import { EntryComponent } from './components/entry-component';
import { Routes, RouterModule } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { Dashboard2Component } from './components/dashboard2/dashboard2.component';
import { Dashboard3Component } from './components/dashboard3/dashboard3.component';
import { HomePageComponent } from './components/home-page/home-page.component';
import { Authguard } from 'pck-general-components';
import { AppointmentOutPatientDetailComponent } from 'cpoe-service-app';

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "",
        component: Dashboard2Component,
        data: { title: "Menu.Dashboard", icon: "vsm-icon pe-7s-portfolio" },
      },
      {
        path: "home",
        component: HomePageComponent,
        data: { title: "Menu.Home", icon: "vsm-icon pe-7s-home" },
      },
      {
        path: "Dashboard3",
        component: Dashboard3Component,
        canActivate: [Authguard],
        data: { title: "Menu.InfoPanel", icon: "vsm-icon lnr-chart-bars", aclModule: ["Dashboard", "GX"] },
      },
      {
        path: "appointment/appointment-outpatient/create/:facilityId/:departmentId/:clinicId/:primaryConsultant",
        component: AppointmentOutPatientDetailComponent,
        canActivate: [Authguard],
        data: { title: "SubMenu.OutPatientScheduling", icon: "vsm-icon pe-7s-ticket", aclModule: ["Appointment Scheduling", "Outpatient Scheduling"] },
      },
    ],
  },
  // {
  //   path: "dashboard2",
  //   component: DashboardComponent,
  //   data: { title: "Menu.Dashboard2", icon: "vsm-icon pe-7s-portfolio" },
  // }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DashboardAppRoutingModule { }
