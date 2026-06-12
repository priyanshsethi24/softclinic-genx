import { Component } from '@angular/core';

@Component({
    selector: 'qm-queue-display-powered-by',
    templateUrl: './queue-display-powered-by.component.html',
    styleUrls: ['./queue-display-powered-by.component.css'],
})
export class QueueDisplayPoweredByComponent {
    /** Same asset as light sidebar theme (`logo-live.webp`). */
    readonly logoSrc = 'assets/images/logo-live.webp';
}
