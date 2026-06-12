import { NgModule } from "@angular/core";
import { RouterModule } from "@angular/router";
import { PatientRelationshipManagementAppModule } from "../../../projects/patient-relationship-management-app/src/public-api";

@NgModule({
  imports: [PatientRelationshipManagementAppModule, RouterModule],
})
export class LazyPatientRelationshipManagementAppModule {}
