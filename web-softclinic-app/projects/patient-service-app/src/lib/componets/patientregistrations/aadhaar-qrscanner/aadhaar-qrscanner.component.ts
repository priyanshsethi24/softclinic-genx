import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
declare var require: any;
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonMethod, FormValidationService } from 'pck-general-components';
import { PatientregistrationModel } from "../../../models/patientregistration-model";
import { DomSanitizer } from '@angular/platform-browser';
import { OcrExtractionService } from '../../../services/ocr-extraction.service';
import { AadhaarQrScannerService, AadhaarData } from '../../../services/aadhaar-qr-scanner.service';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import momentImported from 'moment';
import { SharedService } from '../../../services/shared.service';
import { PatientcontactdetailsModel } from '../../../models/patientcontactdetails-model';
import { PatientdeathdetailModel } from '../../../models/patientdeathdetail-model';
import { PatientemergencycontactdetailsModel } from '../../../models/patientemergencycontactdetails-model';
import { PatientfingerprintdetailModel } from '../../../models/patientfingerprintdetail-model';
import { PatientguardiandetailsModel } from '../../../models/patientguardiandetails-model';
import { PatientinsurancecardimageModel } from '../../../models/patientinsurancecardimage-model';
import { PatientpersonalidentificationdetailsModel } from '../../../models/patientpersonalidentificationdetails-model';
import { PatientpersonalinfoModel } from '../../../models/patientpersonalinfo-model';
import { PatientphotographdetailModel } from '../../../models/patientphotographdetail-model';
import { PatientrefferealdetailModel } from '../../../models/patientrefferealdetail-model';
import { PatientsignaturedetailModel } from '../../../models/patientsignaturedetail-model';
import { PatregiModel } from '../../../models/patregi-model';
import { PatientinsurancedetailModel } from '../../../models/patientinsurancedetail-model';
import { PatientfertilityinformationdetailsModel } from '../../../models/patientfertilityinformationdetails-model';

const moment = momentImported;

@Component({
  selector: 'psa-aadhaar-qrscanner',
  templateUrl: './aadhaar-qrscanner.component.html',
  styleUrls: ['./aadhaar-qrscanner.component.css']
})
export class AadhaarQRScannerComponent implements OnInit {

  @ViewChild("video", { static: false }) video: ElementRef<HTMLVideoElement>;
  @ViewChild("canvas", { static: false }) canvas: ElementRef<HTMLCanvasElement>;
  @ViewChild("frontInput", { static: false })
  frontInput: ElementRef<HTMLInputElement>;
  uploadedImages: string[] = [];
  uploadedFiles: File[] = [];
  @Input() item: PatientregistrationModel;
  cameraStarted = false;
  stream: MediaStream;
  countryData: string;
  isDragOverFront = false;

  // Temporary storage for extracted data - only applied when user clicks "Use This Data"
  extractedData: {
    firstName?: string;
    middleName?: string;
    lastName?: string;
    dob?: any;
    gender?: string;
    mobileNo?: string;
    emailId?: string;
    houseNumber?: string;
    street?: string;
    location?: string;
    pincode?: string;
    telephoneCode?: string;
    imagePath?: any;
    aadhaarNumber?: string;
  } = {};

  private normalizeGender(value?: string): string {
    if (!value) return "";
    const normalized = value.toString().trim().toUpperCase();
    const genderMap: Record<string, string> = {
      MALE: "MALE",
      M: "MALE",
      FEMALE: "FEMALE",
      F: "FEMALE",
      OTHER: "OTHER",
      O: "OTHER",
      TRANSGENDER: "OTHER",
      T: "OTHER",
    };
    return genderMap[normalized] || "";
  }

  constructor(
    public activeModal: NgbActiveModal,
    public commonmethod: CommonMethod,
    private cdr: ChangeDetectorRef,
    private sanitizer: DomSanitizer,
    private ocrService: OcrExtractionService,
    private aadhaarService: AadhaarQrScannerService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService
  ) { }

  ngOnInit(): void {
    // Initialize item if not provided
    if (!this.item) {
      this.initializeBlankModel();
    }
  }

  private initializeBlankModel() {
    this.item = new PatientregistrationModel();
    this.item.patregi = new PatregiModel();
    this.item.patregi.registrationDate = moment();
    var _time = new Date();
    this.item.patregi.fromTime =
      (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
      ":" +
      (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
    this.item.patregi.status = "ACTIVE";
    this.item.patientFertilityInformationDetail =
      new PatientfertilityinformationdetailsModel();
    this.item.patientContactDetail = new PatientcontactdetailsModel();
    this.item.patientEmergencyContactDetails =
      new PatientemergencycontactdetailsModel();
    this.item.patientDeathDetail = new PatientdeathdetailModel();
    this.item.patientFingerPrintDetail = new PatientfingerprintdetailModel();
    this.item.patientGuardianDetails = new PatientguardiandetailsModel();
    this.item.patientInsuranceCardImage = new PatientinsurancecardimageModel();
    this.item.patientPersonalInfo = new PatientpersonalinfoModel();
    this.item.patientPersonalIdentificationDetails =
      new Array<PatientpersonalidentificationdetailsModel>();
    this.item.patientPhotographDetail = new PatientphotographdetailModel();
    this.item.patientReferralDetails = new PatientrefferealdetailModel();
    this.item.patientSignatureDetail = new PatientsignaturedetailModel();
    this.item.patientInsuranceDetail = new Array<PatientinsurancedetailModel>();
  }

  async uploadAadhaarImages(event: any) {
    const files = Array.from(event.target.files) as File[];
    if (!files || files.length === 0) return;

    // Limit to max 2 files total
    const remainingSlots = 2 - this.uploadedImages.length;
    const filesToProcess = files.slice(0, remainingSlots);

    if (files.length > remainingSlots) {
      this.formValidationService.showFailerToast(
        `Maximum 2 files allowed. Only first ${remainingSlots} file(s) will be uploaded.`
      );
    }

    for (const file of filesToProcess) {
      this.uploadedFiles.push(file);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.uploadedImages.push(e.target.result);
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }

    // Clear the input to allow re-selection
    if (this.frontInput) this.frontInput.nativeElement.value = "";
  }

  removeAadhaarImage(index: number) {
    this.uploadedImages.splice(index, 1);
    this.uploadedFiles.splice(index, 1);

    // Reset extracted data if all images are removed
    if (this.uploadedImages.length === 0) {
      this.extractedData = {};
    }

    this.cdr.detectChanges();
  }

  // async processAadhaarImagesOld() {
  //   if (this.uploadedImages.length === 0) return;
  //   if (!this.item) {
  //     this.initializeBlankModel();
  //   }
  //
  //   SwalLoaderUtility.showLoader();
  //
  //   let allExtractedData = {
  //     firstName: null, middleName: null, lastName: null,
  //     dob: null, gender: null, mobileNo: null, emailId: null,
  //     houseNumber: null, street: null, location: null, pincode: null,
  //   };
  //
  //   for (let i = 0; i < this.uploadedImages.length; i++) {
  //     const imageToProcess = this.uploadedImages[i];
  //     const img = new Image();
  //     await new Promise((resolve) => {
  //       img.onload = async () => {
  //         const canvas = document.createElement("canvas");
  //         canvas.width = img.width;
  //         canvas.height = img.height;
  //         const ctx = canvas.getContext("2d");
  //         ctx.drawImage(img, 0, 0);
  //         const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  //         const jsQR = (window as any).jsQR;
  //         if (jsQR) {
  //           const code = jsQR(imageData.data, imageData.width, imageData.height);
  //           if (code && code.data) {
  //             this.item.aadhaarQrData = code.data;
  //             if (this.item.patientPhotographDetail) {
  //               this.extractedData.imagePath = this.sanitizer.bypassSecurityTrustUrl(imageToProcess);
  //             }
  //             this.parseAadhaarData();
  //             SwalLoaderUtility.hideLoader();
  //             resolve(true);
  //             return;
  //           }
  //         }
  //         const Tesseract = (window as any).Tesseract;
  //         if (Tesseract) {
  //           try {
  //             const processedCanvas = this.preprocessImage(canvas);
  //             const result = await Tesseract.recognize(processedCanvas.toDataURL(), "eng", {
  //               logger: (m) => console.log(`Image ${i + 1} OCR:`, m),
  //               tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 /:@.-,()\nजन्मतिथि",
  //               tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK,
  //               tessedit_ocr_engine_mode: Tesseract.OEM.LSTM_ONLY,
  //               preserve_interword_spaces: '1'
  //             });
  //             const text = result.data.text;
  //             const isFrontImage = this.aadhaarService.isAadhaarFrontImage(text);
  //             const imageType = isFrontImage ? 'front' : 'back';
  //             const extractedData = this.aadhaarService.extractAadhaarData(text, imageType);
  //             this.mergeData(allExtractedData, extractedData);
  //           } catch (error) {
  //             console.error(`OCR error on image ${i + 1}:`, error);
  //           }
  //         }
  //         resolve(true);
  //       };
  //       img.src = imageToProcess;
  //     });
  //   }
  //   this.applyFinalData(allExtractedData);
  //   const hasData = this.checkIfDataExists(allExtractedData);
  //   SwalLoaderUtility.hideLoader();
  //   if (!hasData) {
  //     this.formValidationService.showFailerToast("OCR failed - Image quality too poor. Please enter data manually.");
  //   } else {
  //     this.formValidationService.showSuccessToast(`Patient data extracted successfully from ${this.uploadedImages.length} image(s)`);
  //   }
  // }

  async processAadhaarImages() {
    if (this.uploadedFiles.length === 0) return;
    if (!this.item) this.initializeBlankModel();

    SwalLoaderUtility.showLoader();

    let mergedData = { name: '', dob: '', gender: '', address: '', pincode: '', aadhaarNumber: '' };

    try {
      // Existing in-browser OCR logic kept commented as requested.
      // const { createWorker } = require('tesseract.js');
      // const worker = await createWorker('eng', undefined);
      // for (let i = 0; i < this.uploadedImages.length; i++) {
      //   const processedImage = await this.getPreprocessedBase64(this.uploadedImages[i]);
      //   const { data: { text } } = await (worker as any).recognize(processedImage);
      //   const ocrData = this.aadhaarService.extractAadhaarOcrData(text);
      //   Object.keys(mergedData).forEach(key => {
      //     if (!mergedData[key] && ocrData[key]) mergedData[key] = ocrData[key];
      //   });
      //   console.log('ocrData====>>', text, ocrData);
      // }
      // await (worker as any).terminate();
      const formData = new FormData();
      if (this.uploadedFiles[0]) {
        formData.append('front_image', this.uploadedFiles[0], this.uploadedFiles[0].name);
      }
      if (this.uploadedFiles[1]) {
        formData.append('back_image', this.uploadedFiles[1], this.uploadedFiles[1].name);
      }

      const response: any = await this.sharedService.extractAadhaar(formData);

      const apiData = response?.data ?? response ?? {};
      const addrObj = apiData.address || {};
      mergedData = {
        name: apiData.name || '',
        dob: apiData.dob || '',
        gender: apiData.gender || '',
        address: addrObj.full_address || addrObj.locality || '',
        pincode: addrObj.pincode || '',
        aadhaarNumber: apiData.aadhar_number || apiData.aadhaarNumber || apiData.aadhaarNo || ''
      };
    } catch (error) {
      console.error('Aadhaar extraction API error:', error);
    }

    // Apply to extractedData
    if (mergedData.name) {
      const nameParts = this.ocrService.splitName(mergedData.name);
      this.extractedData.firstName = nameParts.firstName;
      this.extractedData.middleName = nameParts.middleName;
      this.extractedData.lastName = nameParts.lastName;
    }
    if (mergedData.dob) {
      const dobMatch = mergedData.dob.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
      if (dobMatch) {
        let year = parseInt(dobMatch[3]);
        if (year < 100) year += year > 50 ? 1900 : 2000;
        const dobMoment = moment([year, parseInt(dobMatch[2]) - 1, parseInt(dobMatch[1])]);
        if (dobMoment.isValid()) this.extractedData.dob = dobMoment;
      }
    }
    if (mergedData.gender) this.extractedData.gender = this.normalizeGender(mergedData.gender);
    if (mergedData.address) this.extractedData.street = mergedData.address;
    if (mergedData.pincode) this.extractedData.pincode = mergedData.pincode;
    if (mergedData.aadhaarNumber) this.extractedData.aadhaarNumber = mergedData.aadhaarNumber;
    this.extractedData.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.uploadedImages[0]);
    this.cdr.detectChanges();

    SwalLoaderUtility.hideLoader();

    const hasData = !!(mergedData.name || mergedData.dob || mergedData.gender || mergedData.address);
    if (!hasData) {
      this.formValidationService.showFailerToast('Aadhaar extraction failed. Please enter data manually.');
    } else {
      this.formValidationService.showSuccessToast(`Patient data extracted successfully from ${this.uploadedImages.length} image(s)`);
    }
  }

  // Merge data simple way
  private mergeData(allData: any, newData: any): void {
    if (newData.name && !allData.firstName) allData.firstName = newData.name;
    if (newData.firstName && !allData.firstName) allData.firstName = newData.firstName;
    if (newData.dob && !allData.dob) allData.dob = newData.dob;
    if (newData.gender && !allData.gender) allData.gender = newData.gender;
    if (newData.address && !allData.street) allData.street = newData.address;
    if (newData.street && !allData.street) allData.street = newData.street;
    if (newData.pincode && !allData.pincode) allData.pincode = newData.pincode;
    if (newData.mobileNo && !allData.mobileNo) allData.mobileNo = newData.mobileNo;
    if (newData.aadhaarNumber && !allData.aadhaarNumber) allData.aadhaarNumber = newData.aadhaarNumber;
  }

  // Apply final data to component
  private applyFinalData(allExtractedData: any): void {
    // Apply name
    if (allExtractedData.firstName) {
      const nameParts = this.ocrService.splitName(allExtractedData.firstName);
      this.extractedData.firstName = nameParts.firstName;
      this.extractedData.middleName = nameParts.middleName;
      this.extractedData.lastName = nameParts.lastName;
    }

    // Apply DOB
    if (allExtractedData.dob) {
      const dobMatch = allExtractedData.dob.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})/);
      if (dobMatch) {
        let year = parseInt(dobMatch[3]);
        if (year < 100) year += year > 50 ? 1900 : 2000;
        const dobMoment = moment([year, parseInt(dobMatch[2]) - 1, parseInt(dobMatch[1])]);
        if (dobMoment.isValid()) {
          this.extractedData.dob = dobMoment;
        }
      }
    }

    // Apply gender
    if (allExtractedData.gender) {
      this.extractedData.gender = allExtractedData.gender;
    }

    // Apply address
    if (allExtractedData.street) {
      this.extractedData.street = allExtractedData.street;
    }

    // Apply pincode
    if (allExtractedData.pincode) {
      this.extractedData.pincode = allExtractedData.pincode;
    }

    // Apply mobile number
    if (allExtractedData.mobileNo) {
      this.extractedData.mobileNo = allExtractedData.mobileNo;
      this.extractedData.telephoneCode = "91";
      this.countryData = "91";
    }

    // Apply Aadhaar number
    if (allExtractedData.aadhaarNumber) {
      this.extractedData.aadhaarNumber = allExtractedData.aadhaarNumber;
    }

    // Store image
    this.extractedData.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.uploadedImages[0]);
    this.cdr.detectChanges();

    console.log('=== FINAL COMPONENT DATA ===', this.extractedData);
  }

  // Check if we got any data
  private checkIfDataExists(data: any): boolean {
    return !!(data.firstName || data.dob || data.gender || data.street || data.pincode || data.mobileNo);
  }

  async startCamera() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        this.formValidationService.showFailerToast(
          "Camera not supported. Please use file upload",
        );
        return;
      }

      this.cameraStarted = true;
      this.cdr.detectChanges();

      await new Promise((resolve) => setTimeout(resolve, 100));

      this.stream = await navigator.mediaDevices.getUserMedia({ video: true });

      if (this.video?.nativeElement) {
        this.video.nativeElement.srcObject = this.stream;
      } else {
        this.cameraStarted = false;
        if (this.stream) {
          this.stream.getTracks().forEach((track) => track.stop());
        }
        this.formValidationService.showFailerToast(
          "Camera initialization failed. Please use file upload",
        );
      }
    } catch (error) {
      console.error("Camera error:", error);
      this.cameraStarted = false;
      this.formValidationService.showFailerToast(
        "Camera access denied. Please use file upload above",
      );
    }
  }

  async captureOCR() {
    try {
      if (this.uploadedImages.length >= 2) {
        this.formValidationService.showFailerToast("Maximum 2 images allowed.");
        this.stopCamera();
        return;
      }

      const video = this.video.nativeElement;
      const canvas = this.canvas.nativeElement;
      const ctx = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0);

      const imageBase64 = canvas.toDataURL('image/jpeg');
      this.uploadedImages.push(imageBase64);

      await new Promise<void>((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `camera-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
            this.uploadedFiles.push(file);
          }
          resolve();
        }, 'image/jpeg');
      });

      this.stopCamera();
      this.cdr.detectChanges();
      this.formValidationService.showSuccessToast("Image captured. Click 'Process Documents' to extract data.");
    } catch (error) {
      console.error("Capture error:", error);
      this.formValidationService.showFailerToast("Capture failed: " + error.message);
      this.stopCamera();
    }
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.cameraStarted = false;
    }
  }

  hasExtractedData(): boolean {
    return !!(this.extractedData?.firstName ||
      this.extractedData?.lastName ||
      this.extractedData?.dob ||
      this.extractedData?.gender ||
      this.extractedData?.mobileNo ||
      this.extractedData?.emailId ||
      this.extractedData?.pincode);
  }

  clearExtractedData() {
    this.extractedData = {};
    this.cdr.detectChanges();
  }

  useExtractedData() {
    // Apply extracted data to item only when user clicks "Use This Data"
    if (this.extractedData.firstName && this.item.patregi) {
      this.item.patregi.firstName = this.extractedData.firstName;
      this.item.patregi.middleName = this.extractedData.middleName || '';
      this.item.patregi.lastName = this.extractedData.lastName || '';
    }

    if (this.extractedData.dob && this.item.patregi) {
      const dobMoment = moment(this.extractedData.dob);
      if (dobMoment.isValid()) {
        this.item.patregi.dob = dobMoment.toDate();
        const ageParts = this.commonmethod.CalculateAge(this.item.patregi.dob);

        if (ageParts && ageParts.length >= 3) {
          this.item.patregi.age = `${ageParts[0]}-${ageParts[1]}-${ageParts[2]}`;
          console.log('==============>>>', ageParts)
        }
      }
      this.item.patregi.ageType = "EXACT";
    }

    if (this.extractedData.gender && this.item.patregi) {
      this.item.patregi.gender = this.normalizeGender(this.extractedData.gender);
    }

    if (this.extractedData.mobileNo && this.item.patientContactDetail) {
      this.item.patientContactDetail.mobileNo = this.extractedData.mobileNo;
      this.item.patientContactDetail.telephoneCode = this.extractedData.telephoneCode || "91";
    }

    if (this.extractedData.emailId && this.item.patientContactDetail) {
      this.item.patientContactDetail.emailId = this.extractedData.emailId;
    }

    if (this.extractedData.houseNumber && this.item.patientContactDetail) {
      this.item.patientContactDetail.houseNumber = this.extractedData.houseNumber;
    }

    if (this.extractedData.street && this.item.patientContactDetail) {
      this.item.patientContactDetail.street = this.extractedData.street;
    }

    if (this.extractedData.location && this.item.patientContactDetail) {
      this.item.patientContactDetail.location = this.extractedData.location;
    }

    if (this.extractedData.pincode && this.item.patientContactDetail) {
      this.item.patientContactDetail.pincode = this.extractedData.pincode;
    }

    if (this.extractedData.imagePath && this.item.patientPhotographDetail) {
      this.item.patientPhotographDetail.imagePath = this.extractedData.imagePath;
    }
    this.activeModal.close(this.item);
  }

  parseAadhaarData() {
    if (!this.item) {
      this.initializeBlankModel();
    }

    if (!this.item.aadhaarQrData || this.item.aadhaarQrData.trim() === "") {
      this.formValidationService.showFailerToast(
        "Please paste Aadhaar QR XML data",
      );
      return;
    }

    const aadhaarData = this.aadhaarService.decodeAadhaarQR(
      this.item.aadhaarQrData,
    );

    if (aadhaarData) {
      this.populateAadhaarData(aadhaarData);
    } else {
      this.formValidationService.showFailerToast(
        "Invalid Aadhaar QR data. Please try uploading image or enter manually.",
      );
    }
  }

  populateAadhaarData(data: AadhaarData) {
    if (!data) return;
    if (!this.item) {
      this.initializeBlankModel();
    }

    SwalLoaderUtility.showLoader();

    if (data.name) {
      const nameParts = data.name
        .split(" ")
        .filter((part) => part.trim() !== "");

      if (nameParts.length > 0) {
        this.extractedData.firstName = nameParts[0];

        if (nameParts.length > 2) {
          this.extractedData.middleName = nameParts.slice(1, -1).join(" ");
          this.extractedData.lastName = nameParts[nameParts.length - 1];
        } else if (nameParts.length === 2) {
          this.extractedData.lastName = nameParts[1];
        }
      }
    }

    if (data.dob) {
      const dobParts = data.dob.split("-");
      if (dobParts.length === 3) {
        const day = parseInt(dobParts[0]);
        const month = parseInt(dobParts[1]) - 1;
        const year = parseInt(dobParts[2]);
        const dobMoment = moment([year, month, day]);
        // Only set if the date is valid
        if (dobMoment.isValid()) {
          this.extractedData.dob = dobMoment;
        }
      }
    }

    if (data.gender) {
      this.extractedData.gender = this.normalizeGender(data.gender);
    }

    if (data.address) {
      this.extractedData.street = data.address;
    }

    this.extractedData.telephoneCode = "91";
    this.countryData = "91";

    this.cdr.detectChanges();

    SwalLoaderUtility.hideLoader();
    this.formValidationService.showSuccessToast(
      "Aadhaar data populated successfully",
    );
  }

  private getPreprocessedBase64(base64Image: string): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext('2d').drawImage(img, 0, 0);
        const processed = this.preprocessImage(canvas);
        resolve(processed.toDataURL());
      };
      img.src = base64Image;
    });
  }

  preprocessImage(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const ctx = canvas.getContext("2d");

    // Scale up more for better OCR
    const scaledCanvas = document.createElement("canvas");
    scaledCanvas.width = canvas.width * 4; // Increased from 3 to 4
    scaledCanvas.height = canvas.height * 4;
    const scaledCtx = scaledCanvas.getContext("2d");

    // Use better image smoothing
    scaledCtx.imageSmoothingEnabled = true;
    scaledCtx.imageSmoothingQuality = 'high';
    scaledCtx.drawImage(canvas, 0, 0, scaledCanvas.width, scaledCanvas.height);

    // Apply filters for better OCR
    const imageData = scaledCtx.getImageData(
      0,
      0,
      scaledCanvas.width,
      scaledCanvas.height,
    );
    const data = imageData.data;

    // Enhanced preprocessing for Aadhaar cards
    for (let i = 0; i < data.length; i += 4) {
      // Convert to grayscale
      const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

      // Apply stronger contrast and brightness adjustment
      let contrast = (gray - 128) * 2.5 + 128; // Increased contrast
      contrast = Math.max(0, Math.min(255, contrast));

      // Apply threshold with better values for Aadhaar cards
      const threshold = contrast > 120 ? 255 : 0; // Adjusted threshold

      data[i] = data[i + 1] = data[i + 2] = threshold;
    }

    scaledCtx.putImageData(imageData, 0, 0);
    return scaledCanvas;
  }

  private isGarbageText(text: string): boolean {
    if (!text || text.length < 3) return true;
    const specialCharCount = (text.match(/[^a-zA-Z0-9\s,.-]/g) || []).length;
    return specialCharCount / text.length > 0.1;
  }

  onDragOver(event: DragEvent, side: 'front' | 'back'): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOverFront = true;
  }

  onDragLeave(event: DragEvent, side: 'front' | 'back'): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOverFront = false;
  }

  onDrop(event: DragEvent, side: 'front' | 'back'): void {
    event.preventDefault();
    event.stopPropagation();

    this.isDragOverFront = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files).filter(file =>
        file.type.startsWith('image/') || file.type === 'application/pdf'
      );

      if (fileArray.length > 0) {
        const mockEvent = { target: { files: fileArray } };
        this.uploadAadhaarImages(mockEvent);
      }
    }
  }

  onClose(): void {
    this.activeModal.close();
  }
}