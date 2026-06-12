import { Component, EventEmitter, OnDestroy, OnInit, Output, ViewChild, ElementRef } from '@angular/core';
import { AadhaarData, AadhaarQrScannerService } from '../../services/aadhaar-qr-scanner.service';

@Component({
  selector: 'psa-aadhaar-scanner',
  template: `
    <div class="aadhaar-scanner-container">
      <div class="scanner-header">
        <h4>Scan Aadhaar QR Code</h4>
        <button class="btn btn-sm btn-secondary" (click)="closeScanner()">
          <i class="fa fa-times"></i> Close
        </button>
      </div>

      <div class="scanner-body" *ngIf="!scannedData">
        <div class="file-upload-section">
          <div class="row">
            <div class="col-md-6">
              <label class="btn btn-success btn-block">
                <i class="fa fa-upload"></i> Upload Front Side
                <input type="file" accept="image/*" (change)="uploadImage($event, 'front')" style="display: none;">
              </label>
              <small class="text-muted d-block mt-2">Front side of Aadhaar card</small>
              <div *ngIf="frontImage" class="preview-container mt-2">
                <img [src]="frontImage" alt="Front" class="img-thumbnail">
                <button class="btn btn-sm btn-danger" (click)="removeFrontImage()">
                  <i class="fa fa-times"></i>
                </button>
              </div>
            </div>
            <div class="col-md-6">
              <label class="btn btn-info btn-block">
                <i class="fa fa-upload"></i> Upload Back Side
                <input type="file" accept="image/*" (change)="uploadImage($event, 'back')" style="display: none;">
              </label>
              <small class="text-muted d-block mt-2">Back side of Aadhaar card</small>
              <div *ngIf="backImage" class="preview-container mt-2">
                <img [src]="backImage" alt="Back" class="img-thumbnail">
                <button class="btn btn-sm btn-danger" (click)="removeBackImage()">
                  <i class="fa fa-times"></i>
                </button>
              </div>
            </div>
          </div>
          <button *ngIf="frontImage || backImage" class="btn btn-primary btn-block mt-3" (click)="processUploadedImages()">
            <i class="fa fa-check"></i> Process Uploaded Images
          </button>
        </div>
        <hr>
        <div class="camera-container">
          <video #videoElement autoplay playsinline></video>
          <canvas #canvasElement style="display: none;"></canvas>
        </div>

        <div class="camera-controls" *ngIf="availableDevices && availableDevices.length > 1">
          <label>Select Camera:</label>
          <select class="form-control" (change)="switchCamera($event.target.value)">
            <option *ngFor="let device of availableDevices" [value]="device.deviceId">
              {{device.label || 'Camera ' + (availableDevices.indexOf(device) + 1)}}
            </option>
          </select>
        </div>

        <div class="scan-controls">
          <button class="btn btn-primary" (click)="startScanning()" [disabled]="isScanning">
            <i class="fa fa-play"></i> Start Camera
          </button>
          <button class="btn btn-secondary" (click)="captureFrame()" [disabled]="!isScanning">
            <i class="fa fa-camera"></i> Capture QR
          </button>
          <button class="btn btn-danger" (click)="stopScanning()" [disabled]="!isScanning">
            <i class="fa fa-stop"></i> Stop Camera
          </button>
        </div>

        <div class="scan-instructions">
          <p><i class="fa fa-info-circle"></i> Position the QR code clearly in the camera view and click 'Capture QR'</p>
          <p>Supports both old and new Secure QR codes</p>
        </div>
      </div>

      <div class="scanner-result" *ngIf="scannedData">
        <div class="alert alert-success">
          <i class="fa fa-check-circle"></i> Aadhaar scanned successfully!
        </div>

        <div class="scanned-info">
          <div class="info-row">
            <label>Name:</label>
            <span>{{scannedData.name}}</span>
          </div>
          <div class="info-row">
            <label>Date of Birth:</label>
            <span>{{scannedData.dob}}</span>
          </div>
          <div class="info-row">
            <label>Age:</label>
            <span>{{scannedData.age}} years</span>
          </div>
          <div class="info-row">
            <label>Gender:</label>
            <span>{{scannedData.gender}}</span>
          </div>
          <div class="info-row">
            <label>Address:</label>
            <span>{{scannedData.address}}</span>
          </div>
          <div class="info-row" *ngIf="scannedData.aadhaarNumber">
            <label>Aadhaar:</label>
            <span>{{scannedData.aadhaarNumber}}</span>
          </div>
        </div>

        <div class="action-buttons">
          <button class="btn btn-primary" (click)="useScannedData()">
            <i class="fa fa-check"></i> Use This Data
          </button>
          <button class="btn btn-secondary" (click)="scanAgain()">
            <i class="fa fa-refresh"></i> Scan Again
          </button>
        </div>
      </div>

      <div class="error-message" *ngIf="errorMessage">
        <div class="alert alert-danger">
          <i class="fa fa-exclamation-triangle"></i> {{errorMessage}}
        </div>
      </div>

      <div class="manual-input" *ngIf="!scannedData">
        <hr>
        <h5>Manual QR Data Input</h5>
        <textarea class="form-control" rows="4" placeholder="Paste QR code data here..." 
                  [(ngModel)]="manualQrData"></textarea>
        <button class="btn btn-info mt-2" (click)="processManualInput()">
          <i class="fa fa-keyboard-o"></i> Process QR Data
        </button>
      </div>
    </div>
  `,
  styles: [`
    .file-upload-section { padding: 15px; background: #f8f9fa; border-radius: 8px; margin-bottom: 15px; }
    .file-upload-section label { margin: 0; cursor: pointer; }
    .preview-container { position: relative; }
    .preview-container img { width: 100%; max-height: 150px; object-fit: cover; }
    .preview-container button { position: absolute; top: 5px; right: 5px; }
    .aadhaar-scanner-container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .scanner-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #007bff; }
    .scanner-header h4 { margin: 0; color: #007bff; }
    .camera-container { position: relative; width: 100%; height: 400px; background: #000; border-radius: 8px; overflow: hidden; margin-bottom: 15px; }
    .camera-container video { width: 100%; height: 100%; object-fit: cover; }
    .camera-controls { margin-bottom: 15px; }
    .camera-controls label { font-weight: 600; margin-bottom: 5px; display: block; }
    .scan-controls { display: flex; gap: 10px; margin-bottom: 15px; justify-content: center; }
    .scan-instructions { text-align: center; color: #666; margin-top: 15px; }
    .scan-instructions p { margin: 5px 0; }
    .scan-instructions i { color: #007bff; margin-right: 5px; }
    .scanner-result { background: #f8f9fa; padding: 20px; border-radius: 8px; }
    .scanned-info { background: white; padding: 15px; border-radius: 5px; margin: 15px 0; }
    .info-row { display: flex; padding: 10px 0; border-bottom: 1px solid #eee; }
    .info-row:last-child { border-bottom: none; }
    .info-row label { font-weight: 600; min-width: 120px; color: #333; }
    .info-row span { flex: 1; color: #666; }
    .action-buttons { display: flex; gap: 10px; justify-content: center; margin-top: 15px; }
    .action-buttons button { min-width: 150px; }
    .error-message { margin-top: 15px; }
    .alert { padding: 12px; border-radius: 5px; margin-bottom: 15px; }
    .alert-success { background-color: #d4edda; border: 1px solid #c3e6cb; color: #155724; }
    .alert-danger { background-color: #f8d7da; border: 1px solid #f5c6cb; color: #721c24; }
    .manual-input { margin-top: 20px; }
    .manual-input h5 { color: #666; }
  `]
})
export class AadhaarScannerComponent implements OnInit, OnDestroy {
  @ViewChild('videoElement') videoElement: ElementRef<HTMLVideoElement>;
  @ViewChild('canvasElement') canvasElement: ElementRef<HTMLCanvasElement>;
  @Output() onDataScanned = new EventEmitter<AadhaarData>();
  @Output() onImageCaptured = new EventEmitter<string>();
  @Output() onClose = new EventEmitter<void>();

  availableDevices: MediaDeviceInfo[] = [];
  currentDevice: MediaDeviceInfo;
  scannedData: AadhaarData | null = null;
  capturedImage: string = '';
  frontImage: string = '';
  backImage: string = '';
  errorMessage: string = '';
  isScanning: boolean = false;
  stream: MediaStream;
  manualQrData: string = '';

  constructor(private aadhaarService: AadhaarQrScannerService) {}

  ngOnInit(): void {
    this.getCameras();
  }

  ngOnDestroy(): void {
    this.stopScanning();
  }

  async getCameras(): Promise<void> {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      this.availableDevices = devices.filter(device => device.kind === 'videoinput');
      if (this.availableDevices.length > 0) {
        const backCamera = this.availableDevices.find(d => d.label.toLowerCase().includes('back'));
        this.currentDevice = backCamera || this.availableDevices[0];
      }
    } catch (error) {
      this.errorMessage = 'Unable to access cameras.';
    }
  }

  async startScanning(): Promise<void> {
    try {
      const constraints = {
        video: {
          deviceId: this.currentDevice?.deviceId,
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      };

      this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      this.videoElement.nativeElement.srcObject = this.stream;
      this.isScanning = true;
      this.errorMessage = '';
    } catch (error) {
      this.errorMessage = 'Camera permission denied or camera not available.';
    }
  }

  stopScanning(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
    this.isScanning = false;
  }

  switchCamera(deviceId: string): void {
    this.currentDevice = this.availableDevices.find(d => d.deviceId === deviceId);
    if (this.isScanning) {
      this.stopScanning();
      setTimeout(() => this.startScanning(), 100);
    }
  }

  captureFrame(): void {
    if (!this.isScanning) return;

    const video = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;
    const context = canvas.getContext('2d');

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    // Convert to data URL and process
    const imageData = canvas.toDataURL('image/png');
    this.processQRFromImage(imageData);
  }

  processQRFromImage(imageData: string): void {
    // Try to process with jsQR library if available
    try {
      const canvas = this.canvasElement.nativeElement;
      const context = canvas.getContext('2d');
      const imageData2 = context.getImageData(0, 0, canvas.width, canvas.height);
      
      // If jsQR is available, use it
      if (typeof (window as any).jsQR !== 'undefined') {
        const code = (window as any).jsQR(imageData2.data, imageData2.width, imageData2.height);
        if (code) {
          this.processQRData(code.data);
          return;
        }
      }
    } catch (error) {
      console.log('QR detection failed:', error);
    }
    
    // Fallback to manual input
    this.errorMessage = 'QR detection from image requires additional processing. Please use manual input below.';
  }

  processQRData(qrData: string): void {
    try {
      const data = this.aadhaarService.decodeAadhaarQR(qrData);
      if (data) {
        this.scannedData = data;
        this.errorMessage = '';
        this.stopScanning();
      } else {
        this.errorMessage = 'Invalid Aadhaar QR code format.';
      }
    } catch (error) {
      this.errorMessage = 'Error processing QR code data.';
    }
  }

  processManualInput(): void {
    if (!this.manualQrData.trim()) {
      this.errorMessage = 'Please enter QR code data.';
      return;
    }

    this.processQRData(this.manualQrData.trim());
    if (this.scannedData) {
      this.manualQrData = '';
    }
  }

  useScannedData(): void {
    if (this.scannedData) {
      this.onDataScanned.emit(this.scannedData);
      
      const images = {
        front: this.frontImage,
        back: this.backImage,
        captured: this.capturedImage
      };
      
      if (this.frontImage || this.backImage || this.capturedImage) {
        this.onImageCaptured.emit(JSON.stringify(images));
      }
      this.closeScanner();
    }
  }

  scanAgain(): void {
    this.scannedData = null;
    this.capturedImage = '';
    this.frontImage = '';
    this.backImage = '';
    this.errorMessage = '';
    this.manualQrData = '';
  }

  closeScanner(): void {
    this.stopScanning();
    this.onClose.emit();
  }

  async uploadImage(event: any, side: 'front' | 'back'): Promise<void> {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e: any) => {
      const imageBase64 = e.target.result;
      
      if (side === 'front') {
        this.frontImage = imageBase64;
      } else {
        this.backImage = imageBase64;
      }
      
      event.target.value = '';
    };
    reader.readAsDataURL(file);
  }

  removeFrontImage(): void {
    this.frontImage = '';
  }

  removeBackImage(): void {
    this.backImage = '';
  }

  async processUploadedImages(): Promise<void> {
    const imageToProcess = this.frontImage || this.backImage;
    if (!imageToProcess) return;

    const reader = new FileReader();
    const imageBase64 = imageToProcess;
    this.capturedImage = imageBase64;
      
    const img = new Image();
    img.onload = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const jsQR = (window as any).jsQR;
        
        if (jsQR) {
          const code = jsQR(imageData.data, imageData.width, imageData.height);
          if (code && code.data) {
            this.processQRData(code.data);
            return;
          }
        }
        
        const Tesseract = (window as any).Tesseract;
        if (Tesseract) {
          try {
            const result = await Tesseract.recognize(canvas.toDataURL(), 'eng');
            const text = result.data.text;
            
            const name = this.extractField(text, ['Name', 'name']);
            const dob = this.extractField(text, ['DOB', 'Date of Birth', 'dob']);
            const gender = this.extractField(text, ['Gender', 'gender', 'Sex']);
            const address = this.extractField(text, ['Address', 'address']);
            
            if (name || dob || gender || address) {
              this.scannedData = {
                name: name || '',
                dob: dob || '',
                gender: gender || '',
                address: address || '',
                age: this.calculateAge(dob),
                aadhaarNumber: ''
              };
              this.errorMessage = '';
            } else {
              this.errorMessage = 'Could not extract data from image. Please use manual input.';
            }
          } catch (error) {
            this.errorMessage = 'OCR processing failed. Please use manual input.';
          }
        } else {
          this.errorMessage = 'No QR code found. OCR library not available.';
        }
    };
    img.src = imageBase64;
  }

  extractField(text: string, keywords: string[]): string {
    for (const keyword of keywords) {
      const regex = new RegExp(keyword + '\\s*:?\\s*([^\\n]+)', 'i');
      const match = text.match(regex);
      if (match) return match[1].trim();
    }
    return '';
  }

  calculateAge(dob: string): number {
    if (!dob) return 0;
    const dobParts = dob.match(/(\d{2})[-/](\d{2})[-/](\d{4})/);
    if (dobParts) {
      const birthDate = new Date(parseInt(dobParts[3]), parseInt(dobParts[2]) - 1, parseInt(dobParts[1]));
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    }
    return 0;
  }
}
