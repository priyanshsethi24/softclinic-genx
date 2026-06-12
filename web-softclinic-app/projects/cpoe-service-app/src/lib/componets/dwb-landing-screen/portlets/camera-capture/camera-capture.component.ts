import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Images } from '../../../../models/capture-model';
import { WebcamImage, WebcamInitError, WebcamUtil } from 'ngx-webcam';
import { Observable, Subject } from 'rxjs';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'cpoe-camera-capture',
  templateUrl: './camera-capture.component.html',
  styleUrls: ['./camera-capture.component.css']
})
export class CameraCaptureComponent implements OnInit {
  @ViewChild("cameraview", { static: true }) cameraview: ElementRef;
  @Output() pictureTaken = new EventEmitter<any>();
  @Input() displayImageForSoapNote: Images;
  @Output() selectedImagesByDoctor = new EventEmitter<any>();
  public showWebcam = true;
  public allowCameraSwitch = true;
  public multipleWebcamsAvailable = false;
  public deviceId: string;
  public imageType = 'image/png';
  modal: NgbModalRef;
  errormessage: boolean = false;
  permissionmsg: boolean = false;
  devicenotfondmsg: boolean = false;
  cuastomecameramsg: boolean = false;
  viewImage: boolean = false;
  isVisible: boolean;
  imageStore: any;
  selectedImages: any = [];
  isAnyPic: boolean = false;

  constructor(public modalService: NgbModal,
    private sanitizer: DomSanitizer
  ) {
  }
  public videoOptions: MediaTrackConstraints = {
  };
  public errors = [];

  private trigger: Subject<void> = new Subject<void>();
  private nextWebcam: Subject<boolean | string> = new Subject<boolean | string>();

  public ngOnInit(): void {
    this.errormessage = false;
    WebcamUtil.getAvailableVideoInputs()
      .then((mediaDevices: MediaDeviceInfo[]) => {
        this.multipleWebcamsAvailable = mediaDevices && mediaDevices.length > 1;
      });
  }

  public triggerSnapshot(event): void {
    if(event == true) {
      this.isVisible = true;
      this.selectedImagesByDoctor.emit(this.selectedImages)
    } else {
      this.isVisible = false;
      this.isAnyPic = true;
    }
    this.viewImage = true;
    this.trigger.next(undefined);
  }

  public toggleWebcam(): void {
    this.showWebcam = !this.showWebcam;
  }

  public handleInitError(error: WebcamInitError): void {
    if(error.message) {
      this.errormessage = true;
      if(error.message == "Permission denied") {
        this.permissionmsg = true;
        this.devicenotfondmsg = false;
        this.cuastomecameramsg = false;
      } else if(error.message == "Requested device not found") {
        this.devicenotfondmsg = true;
        this.permissionmsg = false;
        this.cuastomecameramsg = false;
      } else {
        this.cuastomecameramsg = true;
        this.devicenotfondmsg = false;
        this.permissionmsg = false;
      }
    } else {
      this.errormessage = false;
    };
  }

  public showNextWebcam(directionOrDeviceId: boolean | string): void {
    this.nextWebcam.next(directionOrDeviceId);
  }

  public handleImage(webcamImage: WebcamImage): void {
    if(webcamImage.imageAsDataUrl.length < 2900) {
      this.ViewCamera(true);
    }
    this.pictureTaken.emit({ WebcamImage: webcamImage, isVisible: this.isVisible });

  }

  public cameraWasSwitched(deviceId: string): void {
    console.log('active device: ' + deviceId);
    this.deviceId = deviceId;
  }

  public get triggerObservable(): Observable<void> {
    return this.trigger.asObservable();
  }

  public get nextWebcamObservable(): Observable<boolean | string> {
    return this.nextWebcam.asObservable();
  }
  closeCamera() {
    this.modal.close();
  }
  refreshcamera() {
    this.closeCamera();
    setTimeout(() => {
      this.ViewCamera();
    }, 100);
  }
  ViewCamera(cuastomecameramsg?) {
    this.viewImage = false;
    this.cuastomecameramsg = false;
    this.errormessage = false;
    if(cuastomecameramsg && cuastomecameramsg == true) {
      this.cuastomecameramsg = true;
      this.errormessage = true;
    }
    this.devicenotfondmsg = false;
    this.permissionmsg = false;
    this.modal = this.modalService.open(this.cameraview, {
      size: "lg",
      backdrop: 'static',
      windowClass: 'centre-popup-custom', centered: true,
    });

  }

  toggleSelection(checked: boolean, index: number, val) {
    if(checked) {
      this.selectedImages.push(val);
    } else {
      const selectedIndex = this.selectedImages.indexOf(index);
      if(selectedIndex !== -1) {
        this.selectedImages.splice(selectedIndex, 1);
      }
    }
  }

}
