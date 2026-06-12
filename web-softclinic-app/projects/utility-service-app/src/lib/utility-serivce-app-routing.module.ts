import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { Authguard } from "pck-general-components";
import { EntryComponent } from "./components/entry-component";
import { UtilityListComponent } from "./components/utility-list/utility-list.component";

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "audit-list",
        component: UtilityListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Utility",
          icon: "vsm-icon pe-7s-lock",
          aclModule: ["System Setup", "Audit Log", "DS"],
        },
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UtilitySerivceAppRoutingModule {}
