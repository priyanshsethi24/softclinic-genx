import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EntryComponent } from './components/entry-component';
import { OverallDashboardComponent } from './components/overall-dashboard/overall-dashboard.component';
import { MetabaseDashboardComponent } from './components/metabase-dashboard/metabase-dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: EntryComponent,
    children: [
      {
        path: 'dashboard',
        component: OverallDashboardComponent,
        data: { title: 'Menu.OverallDashboard', icon: 'vsm-icon pe-7s-display1' },
      },
      {
        path: 'dashboard/:dashboardId',
        component: MetabaseDashboardComponent,
        data: { title: 'Menu.MetabaseDashboard', icon: 'vsm-icon pe-7s-display1' },
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class OverallDashboardAppRoutingModule {}
