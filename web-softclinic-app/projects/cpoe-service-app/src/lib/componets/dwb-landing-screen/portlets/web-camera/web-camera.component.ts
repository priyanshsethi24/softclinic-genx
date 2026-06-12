import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { CaptureImages, Images } from '../../../../models/capture-model';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { PatientImagesService } from '../../../../services/patientImages-service';
import { RejectedResponse } from 'pck-api';
import { CameraCaptureComponent } from '../camera-capture/camera-capture.component';

@Component({
  selector: 'cpoe-web-camera',
  templateUrl: './web-camera.component.html',
  styleUrls: ['./web-camera.component.scss']
})
export class WebCameraComponent implements OnInit {

  @ViewChild('cameracomponent', { static: false }) cameracomponent: CameraCaptureComponent;
  photograph_imageList: Array<Images>;
  takenPicture: any = [];
  @Input() item: CaptureImages;
  @Output() onCancelClick = new EventEmitter();
  isClick: boolean = false;
  formGroup: FormGroup;
  photograph_imageItem: Images = new Images();
  capturedImages: any = [];
  imgtype: string;
  selectedImages: any = [];
  @Input() getImages: any;
  TakenImages: any = [];
  showFullScreen = false;
  fullImage: any;

  @Input() appointmentId: string = "";
  @Input() patientId: string = "";


  constructor(private sanitizer: DomSanitizer,
    private patientimagesService: PatientImagesService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    if(this.getImages) {
      if(this.getImages != undefined && this.getImages != "") {
        this.getImages.forEach((element) => {
          element.imageUrl.forEach((ele) => {
            const paths = this.sanitizer.bypassSecurityTrustUrl(ele.imagePath);
            this.TakenImages.push(paths)
          })
        })
      }
    }

    if(this.selectedImages.imagePath != undefined && this.selectedImages.imagePath != "") {
      this.selectedImages.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.selectedImages.imagePath);
    }
  }

  openFullScreen(event) {
    this.fullImage = event;
    this.showFullScreen = true;
  }

  closeFullScreen() {
    this.showFullScreen = false;
  }


  save(event, isSveAndNext?: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.item.imageurl = new Array<Images>();
    let i = 0;
    this.selectedImages.forEach(ele => {
      i++;
      this.photograph_imageItem = new Images();
      ele.imageName = "WebCam" + i + ".jpg";
      this.photograph_imageItem.imageName = ele.imageName;
      this.photograph_imageItem.imagePath = ele.imagePath.changingThisBreaksApplicationSecurity;
      this.photograph_imageItem.imgbase64 = ele.imageAsBase64;
      this.item.imageurl.push(this.photograph_imageItem);
    });

    if(this.item.id) {
      this.patientimagesService.update(this.item).then((res: any) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        if(isSveAndNext) {
          this.onCancel(event, isSveAndNext);
        }
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    }
    else {
      this.patientimagesService.create(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        if(isSveAndNext) {
          this.onCancel(event, isSveAndNext);
        }
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    }
  }

  public useImages(images) {
    this.selectedImages = images;
  }


  public getImage(base64data: string, item: any): SafeUrl {
    return this.sanitizer.bypassSecurityTrustUrl(base64data);
  }

  handleInputChange(files: File) {
    var file = files;
    var reader = new FileReader();

    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.photograph_imageItem.imagePath = reader.result;
      this.photograph_imageItem.imageName = files.name;
    };
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    if(this.imgtype == "photo") {
      this.capturedImages.displayImageForSoapNote.imgbase64 = base64result;

      this.capturedImages.imageName = this.photograph_imageList[0].imageName;
      this.capturedImages.imagePath = this.photograph_imageList[0].imagePath;
      this.capturedImages.imgbase64 = this.photograph_imageList[0].imgbase64;

    }
  }

  parentpictureTaken(event) {
    if(event.isVisible == true) {
      this.takenPicture.imageName = "Webcam1.png";
      this.takenPicture.imagePath = this.takenPicture.imageAsDataUrl;
      this.takenPicture.imgbase64 = this.takenPicture.imageAsBase64;

      this.photograph_imageItem.imageName = this.takenPicture.imageName;
      this.photograph_imageItem.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.takenPicture.imageAsDataUrl);
      this.photograph_imageItem.imgbase64 = this.takenPicture.imgbase64;
      const dataurl = this.photograph_imageItem.imagePath;
      this.capturedImages.push(dataurl);
      this.cameracomponent.closeCamera();
    }
    else {
      this.photograph_imageItem = event.WebcamImage;
      this.photograph_imageItem.imagePath = this.sanitizer.bypassSecurityTrustUrl(event.WebcamImage._imageAsDataUrl);
      this.capturedImages.push(this.photograph_imageItem);
    }
  }

  CaptureImage() {
    this.isClick = true
  }

  onCancel(val, isSaveNext?: boolean) {
    if(!isSaveNext) {
      this.onCancelClick.emit("Capture");
    } else {
      this.onCancelClick.emit({ portletName: "Capture", saveAndNext: true });
    }
  }

}
