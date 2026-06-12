import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { IBed } from './components/bed-card/bed-card.component';

@Component({
  selector: 'ipd-bed-browser-dialog',
  template: `
    <div class="modal-header">
      <h5 class="modal-title">Select Bed</h5>
      <button type="button" class="close" aria-label="Close" (click)="activeModal.dismiss()">
        <span aria-hidden="true">&times;</span>
      </button>
    </div>
    <div class="modal-body bed-browser-dialog-body">
      <ipd-bed-browser-container
        [mode]="'dialog'"
        [preSelectedHospitalId]="preSelectedHospitalId"
        (bedSelected)="onBedSelected($event)">
      </ipd-bed-browser-container>
    </div>
  `,
  styles: [`
    .bed-browser-dialog-body {
      height: 80vh;
      max-height: 80vh;
      overflow: auto;
      padding: 0;
    }
  `]
})
export class BedBrowserDialogComponent {
  preSelectedHospitalId: string | null = null;

  constructor(public activeModal: NgbActiveModal) {}

  onBedSelected(bed: IBed): void {
    this.activeModal.close(bed);
  }
}
