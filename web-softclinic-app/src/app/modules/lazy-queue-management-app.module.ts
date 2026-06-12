import { NgModule } from '@angular/core';
import { QueueManagementAppModule } from '../../../projects/queue-management-app/src/lib/queue-management-app.module';

@NgModule({
    imports: [
        QueueManagementAppModule
    ]
})
export class LazyQueueManagementAppModule { }
