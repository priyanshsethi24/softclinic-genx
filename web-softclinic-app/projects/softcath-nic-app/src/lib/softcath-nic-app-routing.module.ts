import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Authguard } from 'pck-general-components';
import { BallonDetailsComponent } from './components/ballons/ballon-details.component';
import { BallonsComponent } from './components/ballons/ballons.component';
import { CenterDetailsComponent } from './components/centers/center-details.component';
import { CentersComponent } from './components/centers/centers.component';
import { EntryComponent } from './components/entry-component';
import { ProcedureDetailsComponent } from './components/procedures/procedure-details.component';
import { ProceduresComponent } from './components/procedures/procedures.component';
import { StandDetailsComponent } from './components/stand/stand-details.component';
import { StandComponent } from './components/stand/stand.component';

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "stand",
        component: StandComponent,
        canActivate: [Authguard],
        data: { title: "Stand.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "stand/create",
        component: StandDetailsComponent,
        canActivate: [Authguard],
        data: { title: "Stand.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "stand/edit/:id",
        component: StandDetailsComponent,
        canActivate: [Authguard],
        data: { title: "Stand.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "ballon",
        component: BallonsComponent,
        canActivate: [Authguard],
        data: { title: "Ballon.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "ballon/create",
        component: BallonDetailsComponent,
        canActivate: [Authguard],
        data: { title: "Ballon.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "ballon/edit/:id",
        component: BallonDetailsComponent,
        canActivate: [Authguard],
        data: { title: "Ballon.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "procedure",
        component: ProceduresComponent,
        canActivate: [Authguard],
        data: { title: "Procedure.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "procedure/create",
        component: ProcedureDetailsComponent,
        canActivate: [Authguard],
        data: { title: "Procedure.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "procedure/edit/:id",
        component: ProcedureDetailsComponent,
        canActivate: [Authguard],
        data: { title: "Procedure.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "center",
        component: CentersComponent,
        canActivate: [Authguard],
        data: { title: "Center.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "center/create",
        component: CenterDetailsComponent,
        canActivate: [Authguard],
        data: { title: "Center.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
      {
        path: "center/edit/:id",
        component: CenterDetailsComponent,
        canActivate: [Authguard],
        data: { title: "Center.Title", icon: "vsm-icon pe-7s-notebook", aclModule: ["Softcath"] },

      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SoftcathNicAppRoutingModule { }
