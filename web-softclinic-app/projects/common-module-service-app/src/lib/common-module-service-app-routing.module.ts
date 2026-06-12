import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule, Routes } from "@angular/router";

import { Authguard } from 'pck-general-components';
import { EntryComponent } from './components/entry-component';

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    /*  children: [
       {
         path: "patient-types",
         component: PatienttypesComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.PatientType", icon: "vsm-icon pe-7s-note2", parent: "SubMenu.Masters", aclModule: ["Patient ServiceMaster", "Patient Type", "AC"] },
       },
       {
         path: "patient-types/create",
         component: PatienttypesDetailComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.PatientType", icon: "vsm-icon pe-7s-note2", parent: "SubMenu.Masters", aclModule: ["Patient ServiceMaster", "Patient Type", "AC"] },
       },
       {
         path: "patient-types/edit/:id",
         component: PatienttypesDetailComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.PatientType", icon: "vsm-icon pe-7s-note2", parent: "SubMenu.Masters", aclModule: ["Patient ServiceMaster", , "Patient Type", "AC"] },
       },
 
       {
         path: "registration-types",
         component: RegistrationtypesComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.RegistrationType", icon: "vsm-icon pe-7s-note2", parent: "SubMenu.Masters", aclModule: ["Patient ServiceMaster", "Registration Type", "AD"] },
       },
       {
         path: "registration-types/create",
         component: RegistrationtypesDetailComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.RegistrationType", icon: "vsm-icon pe-7s-note2", parent: "SubMenu.Masters", aclModule: ["Patient ServiceMaster", "Registration Type", "AD"] },
       },
       {
         path: "registration-types/edit/:id",
         component: RegistrationtypesDetailComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.RegistrationType", icon: "vsm-icon pe-7s-note2", parent: "SubMenu.Masters", aclModule: ["Patient ServiceMaster", "Registration Type", "AD"] },
       },
       {
         path: "patient-prefix",
         component: PatientprefixsComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.PatientPrefix", icon: "vsm-icon pe-7s-note2", parent: "SubMenu.Masters", aclModule: ["Patient ServiceMaster", "Patient Prefix", "AE"] },
       },
       {
         path: "patient-prefix/create",
         component: PatientprefixsDetailComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.PatientPrefix", icon: "vsm-icon pe-7s-note2", parent: "SubMenu.Masters", aclModule: ["Patient ServiceMaster", "Patient Prefix", "AE"] },
       },
       {
         path: "patient-prefix/edit/:id",
         component: PatientprefixsDetailComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.PatientPrefix", icon: "vsm-icon pe-7s-note2", parent: "SubMenu.Masters", aclModule: ["Patient ServiceMaster", "Patient Prefix", "AE"] },
       },
       {
         path: "patientregistration",
         component: PatientregistrationsComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.PatientsList", icon: "vsm-icon pe-7s-note2", aclModule: ["Patient Registration", "Patient List", "AB"] },
       },
       {
         path: "patientregistration/create",
         component: PatientregistrationsDetailComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.PatientRegistraion", icon: "vsm-icon pe-7s-note2", aclModule: ["Patient Registration", "Patient List", "AA"] },
       },
       {
         path: "patientregistration/edit/:id",
         component: PatientregistrationsDetailComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.PatientRegistraion", icon: "vsm-icon pe-7s-note2", aclModule: ["Patient Registration", "Patient List", "AA"] },
       },
       {
         path: "filemanager",
         component: FileManagerComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.DocumentEntry", icon: "vsm-icon pe-7s-safe", aclModule: ["File Manager", "DY"] },
       },
       {
         path: "filemanager/create",
         component: FileManagerComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.DocumentEntry", icon: "vsm-icon pe-7s-safe", aclModule: ["File Manager", "DY"] },
       },
       {
         path: "filemanager/edit/:id",
         component: FileManagerComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.DocumentEntry", icon: "vsm-icon pe-7s-safe", aclModule: ["File Manager", "DY"] },
       },
       {
         path: "document-list",
         component: DocumentListComponent,
         canActivate: [Authguard],
         data: { title: "SubMenu.DocumentList", icon: "vsm-icon pe-7s-safe", aclModule: ["File Manager", "DZ"] },
       }
     ], */
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CommonModuleServiceAppRoutingModule { }
