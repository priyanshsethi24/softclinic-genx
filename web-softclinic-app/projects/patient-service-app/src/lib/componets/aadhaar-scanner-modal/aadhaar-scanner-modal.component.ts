import { Component, OnInit, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { AadhaarQrScannerService, AadhaarData } from '../../services/aadhaar-qr-scanner.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'psa-aadhaar-scanner-modal',
  templateUrl: './aadhaar-scanner-modal.component.html',
  styleUrls: ['./aadhaar-scanner-modal.component.scss']
})
export class AadhaarScannerModalComponent implements OnInit {
  @ViewChild('video', { static: false }) video: ElementRef<HTMLVideoElement>;
  @ViewChild('canvas', { static: false }) canvas: ElementRef<HTMLCanvasElement>;
  @Output() onAadhaarScanned = new EventEmitter<AadhaarData>();

  scanning = false;
  scannedData: AadhaarData | null = null;
  errorMessage = '';
  stream: MediaStream | null = null;
  scanInterval: any;

  constructor(
    private aadhaarService: AadhaarQrScannerService,
    public activeModal: NgbActiveModal
  ) {}

  ngOnInit() {
    this.startScanning();
  }

  async startScanning() {
    try {
      this.scanning = true;
      this.errorMessage = '';
      
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      
      if (this.video) {
        this.video.nativeElement.srcObject = this.stream;
        this.video.nativeElement.play();
        this.scanQRCode();
      }
    } catch (error) {
      this.errorMessage = 'Camera access denied or not available';
      this.scanning = false;
    }
  }

  scanQRCode() {
    this.scanInterval = setInterval(() => {
      if (this.video && this.canvas) {
        const video = this.video.nativeElement;
        const canvas = this.canvas.nativeElement;
        const context = canvas.getContext('2d');

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          context?.drawImage(video, 0, 0, canvas.width, canvas.height);

          const imageData = context?.getImageData(0, 0, canvas.width, canvas.height);
          if (imageData) {
            const code = this.detectQRCode(imageData);
            if (code) {
              this.processQRCode(code);
            }
          }
        }
      }
    }, 500);
  }

  detectQRCode(imageData: ImageData): string | null {
    try {
      const jsQR = (window as any).jsQR;
      if (jsQR) {
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        return code ? code.data : null;
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  processQRCode(qrData: string) {
    const aadhaarData = this.aadhaarService.decodeAadhaarQR(qrData);
    
    if (aadhaarData) {
      this.scannedData = aadhaarData;
      this.stopScanning();
      this.onAadhaarScanned.emit(aadhaarData);
    }
  }

  stopScanning() {
    this.scanning = false;
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
  }

  useThisData() {
    if (this.scannedData) {
      this.activeModal.close(this.scannedData);
    }
  }

  scanAgain() {
    this.scannedData = null;
    this.startScanning();
  }

  close() {
    this.stopScanning();
    this.activeModal.dismiss();
  }

  ngOnDestroy() {
    this.stopScanning();
  }
}
