import { Component, OnInit, Input, ViewChild } from "@angular/core";
import { PatientfingerprintdetailModel, ImageItem } from "../../../models/patientfingerprintdetail-model";
import { PatientphotographdetailModel } from '../../../models/patientphotographdetail-model';
import { PatientsignaturedetailModel } from '../../../models/patientsignaturedetail-model';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { PatregiModel } from '../../../models/patregi-model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CameraComponent } from 'pck-general-components';

@Component({
  selector: "psa-biometricdetails",
  templateUrl: "./biometricdetails.component.html",
  styleUrls: ["./biometricdetails.component.scss"],
})
export class BiometricdetailsComponent implements OnInit {
  @Input() itemPhoto: PatientphotographdetailModel;
  @Input() itemSign: PatientsignaturedetailModel;
  @Input() itemFingerPrint: PatientfingerprintdetailModel;
  @Input() model: PatregiModel;
  @ViewChild('cameracomponent', { static: false }) cameracomponent: CameraComponent;
  item: any;
  photograph_imageList: Array<ImageItem>; // image list for the photograph
  signature_imageList: Array<ImageItem>; // image list for the signature  
  imageList: Array<ImageItem>;
  photograph_imageItem: ImageItem = new ImageItem();// item image list for the photograph
  signature_imageItem: ImageItem = new ImageItem();// item image list for the signature
  imageItem: ImageItem = new ImageItem();
  imgtype: string;
  validSign: boolean = false;
  picturedata: any;

  constructor(private sanitizer: DomSanitizer,
    public modalService: NgbModal) { }

  ngOnInit() {
    if(this.itemFingerPrint.imageList == undefined || this.itemFingerPrint.imageList == null) {
      this.itemFingerPrint.imageList = new Array<ImageItem>();
    }
    else if(this.itemFingerPrint.imageList.length > 0) {
      this.itemFingerPrint.imageList.forEach(element => {
        element.imagePath = this.sanitizer.bypassSecurityTrustUrl(element.imagePath);
      });
    }

    if(this.itemPhoto.imagePath != undefined && this.itemPhoto.imagePath != "") {
      this.itemPhoto.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.itemPhoto.imagePath);
    }
    else {
      this.setAvtarImage();
    }

    if(this.itemSign.imagePath != undefined && this.itemSign.imagePath != "") {
      this.validSign = true;
      this.itemSign.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.itemSign.imagePath);
    } else {
      this.validSign = false;
      this.itemSign.imagePath = "";
    }
  }

  public getImage(base64data: string, item: any): SafeUrl {
    return this.sanitizer.bypassSecurityTrustUrl(base64data);
  }

  public deleteimage(item: ImageItem, index: number, fingerprintvariable) {
    if ((typeof (item.imagePath)) != "string") {
      item.imagePath = item.imagePath.changingThisBreaksApplicationSecurity;
    }
    if(this.itemFingerPrint.deletedImageList == null || this.itemFingerPrint.deletedImageList == undefined) {
      this.itemFingerPrint.deletedImageList = [];
    }
    this.itemFingerPrint.flagForAddedOrRemove = true;
    this.itemFingerPrint.deletedImageList.push(item);
    this.itemFingerPrint.imageList.splice(index, 1);
    fingerprintvariable.value = "";
    //item.imagePath = this.sanitizer.bypassSecurityTrustUrl(item.imagePath);
  }

  // Photograph picked method
  public photographPicked(event, imgtype) {
    this.photograph_imageList = new Array<ImageItem>();
    this.imgtype = imgtype;
    let fileList: FileList = event.target.files;
    if(fileList.length > 0) {
      for(let index = 0; index < fileList.length; index++) {
        //this.imageItem = new ImageItem();
        const file: File = fileList[index];
        this.photograph_handleInputChange(file); //turn into base64
        this.photograph_imageList.push(this.photograph_imageItem);
      }
      if (imgtype == "sign")
        this.validSign = true;
    }
  }

  // signature picked method
  public signaturePicked(event, imgtype) {
    this.signature_imageList = new Array<ImageItem>();
    this.imgtype = imgtype;
    let fileList: FileList = event.target.files;
    if(fileList.length > 0) {
      for(let index = 0; index < fileList.length; index++) {
        //this.imageItem = new ImageItem();
        const file: File = fileList[index];
        this.signature_handleInputChange(file); //turn into base64
        this.signature_imageList.push(this.signature_imageItem);
      }
      if (imgtype == "sign")
        this.validSign = true;
    }
  }

  public picked(event, imgtype) {
    this.imageList = new Array<ImageItem>();
    this.imgtype = imgtype;
    let fileList: FileList = event.target.files;
    if(fileList.length > 0) {
      for(let index = 0; index < fileList.length; index++) {
        //this.imageItem = new ImageItem();
        const file: File = fileList[index];
        this.handleInputChange(file); //turn into base64
        this.imageList.push(this.imageItem);
      }
      if (imgtype == "sign")
        this.validSign = true;
    }
  }

  // Signature picked method
  // Fingerprint picked method

  // handleInputChange for photograph
  photograph_handleInputChange(files: File) {
    var file = files;

    var pattern = /image-*/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      //this.imageItem.isPicked = true;
      this.photograph_imageItem.imagePath = reader.result;
      this.photograph_imageItem.imageName = files.name;
    };
    reader.readAsDataURL(file);
  }

  // handleInputChange for signature
  signature_handleInputChange(files: File) {
    var file = files;

    var pattern = /image-*/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      //this.imageItem.isPicked = true;
      this.signature_imageItem.imagePath = reader.result;
      this.signature_imageItem.imageName = files.name;
    };
    reader.readAsDataURL(file);
  }


  handleInputChange(files: File) {
    var file = files;

    var pattern = /image-*/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      //this.imageItem.isPicked = true;
      this.imageItem.imagePath = reader.result;
      this.imageItem.imageName = files.name;
    };
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    if(this.imgtype == "photo") {
      this.photograph_imageItem.imgbase64 = base64result;

      //this.itemPhoto.isPicked = this.imageList[0].isPicked;
      this.itemPhoto.imageName = this.photograph_imageList[0].imageName;
      this.itemPhoto.imagePath = this.photograph_imageList[0].imagePath;
      this.itemPhoto.imgbase64 = this.photograph_imageList[0].imgbase64;
    } else if(this.imgtype == "sign") {
      this.signature_imageItem.imgbase64 = base64result;

      //this.itemSign.isPicked = this.imageList[0].isPicked;
      this.itemSign.imageName = this.signature_imageList[0].imageName;
      this.itemSign.imagePath = this.signature_imageList[0].imagePath;
      this.itemSign.imgbase64 = this.signature_imageList[0].imgbase64;
    } else if(this.imgtype == "fingerprint") {
      this.imageItem.imgbase64 = base64result;

      let imageItem = new ImageItem();
      imageItem.imageName = this.imageItem.imageName;
      imageItem.imagePath = this.imageItem.imagePath;
      imageItem.imgbase64 = base64result;
      //imageItem.isPicked = true;
      this.itemFingerPrint.flagForAddedOrRemove = true;
      this.itemFingerPrint.imageList.push(imageItem);
    }
  }

  deletephotoimage(param, variable) {
    if(param == 'photo') {
      this.itemPhoto.imagePath = "";
      this.itemPhoto.imgbase64 = "";
      variable.value = "";
      this.setAvtarImage();
      this.itemPhoto = new PatientphotographdetailModel();
      // after photograph image deletion remove its name
      this.photograph_imageItem.imageName = ""
    }
    else if(param == 'sign') {
      this.itemSign.imagePath = "";
      this.itemSign.imgbase64 = "";
      variable.value = "";
      this.validSign = false;
      // after signature image deletion remove its name
      this.signature_imageItem.imageName = ""
    }
    // after user clicks on delete name of photo is removed
    this.imageItem.imageName = "";
  }

  setAvtarImage() {
    this.itemPhoto.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/default_img.jpg");
    /*if(this.model.gender == "FEMALE") {
      this.itemPhoto.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/female-shape.png");
    }
    else {
      this.itemPhoto.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");
    }*/


  }


  parentpictureTaken(event) {
    console.log(event)
    this.photograph_imageList = new Array<ImageItem>();
    if(event.isVisible == true) {
      this.picturedata.imageName = "Webcam1.png";
      this.picturedata.imagePath = this.picturedata.imageAsDataUrl;
      this.picturedata.imgbase64 = this.picturedata.imageAsBase64;

      this.itemPhoto.imageName = this.picturedata.imageName;
      this.itemPhoto.imgbase64 = this.picturedata.imgbase64;
      this.itemPhoto.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.picturedata.imageAsDataUrl);
      this.cameracomponent.closeCamera();
      //this.modalService.dismissAll();
    }
    else {
      this.picturedata = event.WebcamImage;
      this.setAvtarImage();
      this.photograph_imageItem.imageName = "";
    }
    // this.photograph_imageList.push(this.picturedata);
  }
}
