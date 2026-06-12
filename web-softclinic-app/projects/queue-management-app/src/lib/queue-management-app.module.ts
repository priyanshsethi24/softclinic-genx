import { NgModule, Optional, SkipSelf, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { QueueManagementAppRoutingModule } from './queue-management-app-routing.module';
import { PckApiModule } from 'pck-api';
import { PckGeneralComponentsModule } from 'pck-general-components';
import { EntryComponent } from './components/entry-component';
import { QueueDashboardComponent } from './components/queue-dashboard/queue-dashboard.component';
import { QueueTokenListComponent } from './components/queue-token-list/queue-token-list.component';
import { QueueDisplayBoardComponent } from './components/queue-display-board/queue-display-board.component';
import { QueuePrefixComponent } from './components/queue-prefix/queue-prefix.component';
import { QueuePrefixDetailComponent } from './components/queue-prefix-detail/queue-prefix-detail.component';
import { ServiceCounterComponent } from './components/service-counter/service-counter.component';
import { ServiceCounterDetailComponent } from './components/service-counter-detail/service-counter-detail.component';
import { QueueAnalyticsComponent } from './components/queue-analytics/queue-analytics.component';
import { QueueSessionComponent } from './components/queue-session/queue-session.component';
import { DoctorScreenComponent } from './components/doctor-screen/doctor-screen.component';
import { DoctorRoomDisplayComponent } from './components/doctor-room-display/doctor-room-display.component';
import { LedDisplayComponent } from './components/led-display/led-display.component';
import { QueueReportsComponent } from './components/queue-reports/queue-reports.component';
import { TvWaitingDisplayComponent } from './components/tv-waiting-display/tv-waiting-display.component';
import { DepartmentQueueComponent } from './components/department-queue/department-queue.component';
import { DepartmentQueueLandingComponent } from './components/department-queue-landing/department-queue-landing.component';
import { QueueDisplayPoweredByComponent } from './components/queue-display-powered-by/queue-display-powered-by.component';
import { QueueTokenService } from './services/queue-token-service';
import { QueueSignalrDisplayService } from './services/queue-signalr-display.service';
import { QueueSessionService } from './services/queue-session-service';
import { ServiceCounterService } from './services/service-counter-service';
import { QueuePrefixService } from './services/queue-prefix-service';
import { QueueAnalyticsService } from './services/queue-analytics-service';
import { QueuePaginatorSettingsService } from './services/queue-paginator-settings.service';

@NgModule({
    declarations: [
        EntryComponent,
        QueueDashboardComponent,
        QueueTokenListComponent,
        QueueDisplayBoardComponent,
        QueuePrefixComponent,
        QueuePrefixDetailComponent,
        ServiceCounterComponent,
        ServiceCounterDetailComponent,
        QueueAnalyticsComponent,
        QueueSessionComponent,
        DoctorScreenComponent,
        DoctorRoomDisplayComponent,
        LedDisplayComponent,
        QueueReportsComponent,
        TvWaitingDisplayComponent,
        DepartmentQueueComponent,
        DepartmentQueueLandingComponent,
        QueueDisplayPoweredByComponent
    ],
    imports: [
        CommonModule,
        RouterModule,
        QueueManagementAppRoutingModule,
        FormsModule,
        ReactiveFormsModule,
        MatCardModule,
        MatTableModule,
        MatPaginatorModule,
        MatSortModule,
        MatIconModule,
        MatButtonModule,
        MatMenuModule,
        MatFormFieldModule,
        MatInputModule,
        MatTooltipModule,
        MatSelectModule,
        PckApiModule.forChild(),
        PckGeneralComponentsModule.forChild()
    ],
    exports: [TvWaitingDisplayComponent, LedDisplayComponent, DoctorRoomDisplayComponent],
    providers: [
        QueueTokenService,
        QueueSessionService,
        ServiceCounterService,
        QueuePrefixService,
        QueueAnalyticsService,
        QueueSignalrDisplayService,
        QueuePaginatorSettingsService
    ],
})

export class QueueManagementAppModule {
    constructor(@Optional() @SkipSelf() parentModule: QueueManagementAppModule) {
        if (parentModule) console.log("QueueManagementAppModule loaded");
    }
    static forRoot(): ModuleWithProviders<QueueManagementAppModule> {
        return {
            ngModule: QueueManagementAppModule,
            providers: [
                QueueTokenService,
                QueueSessionService,
                ServiceCounterService,
                QueuePrefixService,
                QueueAnalyticsService,
                QueueSignalrDisplayService,
                QueuePaginatorSettingsService
            ],
        };
    }

    static forChild(): ModuleWithProviders<QueueManagementAppModule> {
        return {
            ngModule: QueueManagementAppModule,
        };
    }
}
