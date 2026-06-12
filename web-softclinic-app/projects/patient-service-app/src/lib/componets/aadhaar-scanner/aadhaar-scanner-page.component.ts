import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AadhaarData } from '../../services/aadhaar-qr-scanner.service';

@Component({
  selector: 'psa-aadhaar-scanner-page',
  template: `
    <div class="main-card mb-3 card">
      <div class="card-header">
        <i class="header-icon pe-7s-camera icon-gradient bg-warm-flame"></i>
        Aadhaar QR Scanner
        <div class="btn-actions-pane-right">
          <button class="btn btn-sm btn-secondary" (click)="goBack()">
            <i class="fa fa-arrow-left"></i> Back
          </button>
        </div>
      </div>
      <div class="card-body">
        <psa-aadhaar-scanner
          (onDataScanned)="onAadhaarScanned($event)"
          (onClose)="goBack()">
        </psa-aadhaar-scanner>
      </div>
    </div>
  `,
  styles: [`
    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
  `]
})
export class AadhaarScannerPageComponent {
  constructor(private router: Router) {}

  onAadhaarScanned(data: AadhaarData): void {
    // Navigate to patient registration with data
    this.router.navigate(['/patient/patientregistration/create'], {
      state: { aadhaarData: data }
    });
  }

  goBack(): void {
    this.router.navigate(['/patient/patientregistration']);
  }
}
