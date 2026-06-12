import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class QrCaptureService {

  captureImage(): Promise<string> {
    return new Promise((resolve, reject) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'camera';
      
      input.onchange = (event: any) => {
        const file = event.target.files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        }
      };
      
      input.click();
    });
  }

  extractQrData(imageData: string): Promise<string> {
    throw new Error('QR detection from image requires additional processing. Please use manual input below.');
  }
}

// Component usage:
// async captureAadhaarQr() {
//   try {
//     const imageData = await this.qrCaptureService.captureImage();
//     this.patientRegistration.aadhaarQrImage = imageData;
//     const qrData = await this.qrCaptureService.extractQrData(imageData);
//     this.patientRegistration.aadhaarQrData = qrData;
//   } catch (error) {
//     // Show manual input field
//     this.showManualInput = true;
//   }
// }