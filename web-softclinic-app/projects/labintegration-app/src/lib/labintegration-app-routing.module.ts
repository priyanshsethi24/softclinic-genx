import { MachineResultLogListComponent } from './components/machine-result-log-list/machine-result-log-list.component';
import { MachineTypeMappingDetailComponent } from './components/machine-type-mapping/machine-type-mapping-detail.component';
import { MachineSettingDetailComponent } from './components/machine-setting/machine-setting-detail.component';
import { MachineSettingComponent } from './components/machine-setting/machine-setting.component';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EntryComponent } from './components/entry-component';
import { MachineTypeDetailComponent } from './components/machine-type/machine-type-detail.component';
import { MachineTypeComponent } from './components/machine-type/machine-type.component';
import { MachineTypeMappingComponent } from './components/machine-type-mapping/machine-type-mapping.component';
import { HlsevensplitComponent } from './components/hlsevensplit/hlsevensplit.component';
import { HlsevensplitDetailComponent } from './components/hlsevensplit/hlsevensplit-detail.component';
import { MachineResultRowdataComponent } from './components/machine-result-rowdata/machine-result-rowdata.component';

const routes: Routes = [{
  path: "",
  component: EntryComponent,
  children: [
    {
      path: "machine-type",
      component: MachineTypeComponent,
      //canActivate: [Authguard],
      data: { title: "SubMenu.machinetype", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "machine-type/create",
      component: MachineTypeDetailComponent,
      // canActivate: [Authguard],
      data: { title: "SubMenu.machinetype", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "machine-type/edit/:id",
      component: MachineTypeDetailComponent,
      //canActivate: [Authguard],
      data: { title: "SubMenu.machinetype", icon: "vsm-icon pe-7s-notebook" },
    },

    {
      path: "machine-setting",
      component: MachineSettingComponent,
      //canActivate: [Authguard],
      data: { title: "SubMenu.machinesetting", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "machine-setting/create",
      component: MachineSettingDetailComponent,
      // canActivate: [Authguard],
      data: { title: "SubMenu.machinesetting", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "machine-setting/edit/:id",
      component: MachineSettingDetailComponent,
      //canActivate: [Authguard],
      data: { title: "SubMenu.machinesetting", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "machine-type-mapping",
      component: MachineTypeMappingComponent,
      //canActivate: [Authguard],
      data: { title: "SubMenu.machinetypemapping", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "machine-type-mapping/create",
      component: MachineTypeMappingDetailComponent,
      // canActivate: [Authguard],
      data: { title: "SubMenu.machinetypemapping", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "machine-type-mapping/edit/:id",
      component: MachineTypeMappingDetailComponent,
      //canActivate: [Authguard],
      data: { title: "SubMenu.machinetypemapping", icon: "vsm-icon pe-7s-notebook" },
    },

    {
      path: "hlsevensplit",
      component: HlsevensplitComponent,
      //canActivate: [Authguard],
      data: { title: "SubMenu.hlsevensplit", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "hlsevensplit/create",
      component: HlsevensplitDetailComponent,
      // canActivate: [Authguard],
      data: { title: "SubMenu.hlsevensplit", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "hlsevensplit/edit/:id",
      component: HlsevensplitDetailComponent,
      //canActivate: [Authguard],
      data: { title: "SubMenu.hlsevensplit", icon: "vsm-icon pe-7s-notebook" },
    },
    {
      path: "machineresultloglist",
      component: MachineResultLogListComponent,
      //// canActivate: [Authguard],
      data: { title: "SubMenu.MachineResultLogList", icon: "vsm-icon pe-7s-monitor" },
    },
    {
      path: "machineresultrowdata",
      component: MachineResultRowdataComponent,
      //// canActivate: [Authguard],
      data: { title: "SubMenu.MachineResultRowdata", icon: "vsm-icon pe-7s-monitor" },
    },
  ],
}

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LabintegrationAppRouting { }
