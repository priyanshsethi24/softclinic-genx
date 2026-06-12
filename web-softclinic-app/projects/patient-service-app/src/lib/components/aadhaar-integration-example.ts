// Add these methods to your patient registration component

import { AadhaarQrScannerService, AadhaarData } from '../services/aadhaar-qr-scanner.service';

// Component properties
showAadhaarScanner = false;

constructor(private aadhaarService: AadhaarQrScannerService) {}

// Method to open Aadhaar scanner
openAadhaarScanner() {
  this.showAadhaarScanner = true;
}

// Method to handle scanned data
onAadhaarDataScanned(data: AadhaarData) {
  if (data) {
    // Map scanned data to patient registration model
    this.patientRegistration.patientPersonalInfo.firstName = data.name;
    this.patientRegistration.patientPersonalInfo.dateOfBirth = data.dob;
    this.patientRegistration.patientPersonalInfo.gender = data.gender;
    this.patientRegistration.patientContactDetail.address = data.address;
    
    this.showAadhaarScanner = false;
    console.log('Aadhaar data applied to patient registration');
  }
}

// Method to close scanner
onScannerClose() {
  this.showAadhaarScanner = false;
}

// Template usage:
/*
<button class="btn btn-primary" (click)="openAadhaarScanner()">
  <i class="fa fa-qrcode"></i> Scan Aadhaar QR
</button>

<psa-aadhaar-scanner 
  *ngIf="showAadhaarScanner"
  (onDataScanned)="onAadhaarDataScanned($event)"
  (onClose)="onScannerClose()">
</psa-aadhaar-scanner>
*/