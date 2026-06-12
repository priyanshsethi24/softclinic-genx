import { NgModule, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ComplaintServiceAppRoutingModule } from './complaint-service-app-routing.module';
import { ComplaintManagementComponent } from './components/complaint-management/complaint-management.component';
import { ComplaintDetailsComponent } from './components/complaint-management/complaint-details/complaint-details/complaint-details.component';
import { PckGeneralComponentsModule, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { ComplaintService } from './services/complaint.service';
import { SharedService } from './services/shared.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AssetManagementAppModule } from 'asset-management-app';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { ConfirmationDialogComponent } from './components/shared/confirmation-dialog/confirmation-dialog.component';
import { VisitManagementComponent } from './components/visit-management/visit-management.component';
import { VisitDetailsComponent } from './components/visit-management/visit-details/visit-details.component';
import { AssignManagementComponent } from './components/assign-management/assign-management.component';
import { AssignDetailComponent } from './components/assign-management/assign-detail/assign-detail.component';
import { JobCardComponent } from './components/visit-management/job-card/job-card.component';
import { ComplaintDashboardComponent } from './components/complaint-dashboard/complaint-dashboard.component';
import { ComplaintStatusModalComponent } from './components/complaint-dashboard/complaint-status-modal/complaint-status-modal.component';

@NgModule({
  declarations: [
    ComplaintManagementComponent,
    ComplaintDetailsComponent,
    ConfirmationDialogComponent,
    VisitManagementComponent,
    VisitDetailsComponent,
    AssignManagementComponent,
    AssignDetailComponent,
    JobCardComponent,
    ComplaintDashboardComponent,
    ComplaintStatusModalComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    ComplaintServiceAppRoutingModule,
    PckGeneralComponentsModule,
    NgbModule,
    AssetManagementAppModule.forChild(),
    MatIconModule,
    MatDialogModule,
    MatButtonModule
  ],
  providers: [
    ComplaintService,
    SharedService,
    FormValidationService,
    ResourceTranslationService,
    DatePipe
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
})
export class ComplaintServiceAppModule { }
