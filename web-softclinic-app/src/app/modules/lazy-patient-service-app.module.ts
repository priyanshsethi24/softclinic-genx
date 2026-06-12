import { NgModule } from '@angular/core';
import { PatientServiceAppModule } from 'patient-service-app';
import { RouterModule } from '@angular/router';

@NgModule({
    imports: [
        PatientServiceAppModule,
        RouterModule
    ]
})
export class LazyPatientServiceAppModule { }
