import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, ResourceTranslationService, CommonMethod, FormValidationService } from 'pck-general-components';
import { EmployeeBiometrics, ImageItem } from '../../models/doctor-info.model';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'cpoe-doctor-info',
  templateUrl: './doctor-info.component.html',
  styleUrls: ['./doctor-info.component.scss']
})
export class DoctorInfoComponent implements OnInit, OnChanges {

  @Input() item: any;
  employeePhotographDetail: EmployeeBiometrics = new EmployeeBiometrics();
  photograph_imageList: Array<ImageItem>; // image list for the photograph
  photograph_imageItem: ImageItem = new ImageItem();// item image list for the photograph
  itemPhoto: EmployeeBiometrics;//item image model binding
  designationData: CommonDropdownModel[] = [];
  specialityData: CommonDropdownModel[] = [];
  panelOpenState = false;
  @Input() expand = false;
  itemBio: EmployeeBiometrics[] = []
  empPic: ImageItem = new ImageItem();
  step = 0;
  employeeId: string;
  DegreeData: CommonDropdownModel[] = [];
  doctordataDisplay: any;
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  constructor(
    public sanitizer: DomSanitizer,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    private formValidationService: FormValidationService,
    private sharedservice: SharedService
  ) { }

  ngOnInit() {
    this.sharedservice.fetchOdataDesignation("", "").then((response: any) => {
      this.designationData = response.value
    });
    this.sharedservice.fetctOdataspecialityData("", "").then((response: any) => {
      this.specialityData = response.value;
    });
    this.sharedservice.getEducationDetailList("degree", "").then((response) => {
      this.DegreeData = response;
    });
    this.panelOpenState = this.expand;
    this.employeeId = this.commonmethod.getTokenValue("employeeId");
    if(this.employeeId === "00000000-0000-0000-0000-000000000000") {
      this.clear();
    }
    else {
      this.bindDoctorData(this.employeeId);
    }
  }

  bindDoctorData(id) {
    if(id) {
      this.sharedservice.getEmployee(id).then(
        (response) => {
          this.item = response;
          if(this.item.employeeProfessionalDetail.designation === "00000000-0000-0000-0000-000000000000" || undefined) {
            this.item.designationName = "";
          }
          else {
            this.item.designationName = this.designationData.find((x) => x.id === this.item.employeeProfessionalDetail.designation) ? this.designationData.find((x) => x.id === this.item.employeeProfessionalDetail.designation).displayName : "";
          }

          if(this.item.employeeProfessionalDetail.specialityId === "00000000-0000-0000-0000-000000000000" || undefined) {
            this.item.specialityName = "";
          }
          else {
            if(this.specialityData) {
              this.item.specialityName = this.specialityData.find((x) => x.id === this.item.employeeProfessionalDetail.specialityId) ? this.specialityData.find((x) => x.id === this.item.employeeProfessionalDetail.specialityId).displayName : "";
            }
          }

          if ((this.item.specialityName || this.item.designationName) && (this.item.designationName != "" || this.item.specialityName != "") && (this.item.specialityName != undefined || this.item.designationName != undefined)) {
            this.doctordataDisplay = '(' + this.item.designationName + " - " + this.item.specialityName + ')';
          } else {
            this.doctordataDisplay = "";
          }
          console.log(this.doctordataDisplay);
          this.item.degree = response.employeeEducationDetail[0]?.degree;

          this.item.experiencInYears = response.employeeProfessionalDetail.experiencInYears;

          if(response.employeeBiometrics != []) {
            response.employeeBiometrics.forEach(element => {
              if (element.biometricsType.toLowerCase() == "picture") {
                this.empPic = JSON.parse(element.filePath);
              }
            });
          }
          else {
            this.empPic = new ImageItem();
          }
          console.log(this.item);
          if(this.empPic && this.empPic.ImagePath) {
            this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.empPic.ImagePath);
          }
          else {
            if(this.item.gender === "MALE" || this.item.gender === "Male") {
              this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");
            }
            else {
              this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/female-shape.png");
            }
          }
        });
    }
  }
  openFile() {
    if(this.employeeId != "00000000-0000-0000-0000-000000000000" || this.employeeId != undefined) {
      let element: HTMLElement = document.getElementById(
        "btnOpenFile"
      ) as HTMLElement;
      element.click();
    }
    else {
      this.formValidationService.showFailerToast(this.translationService.translate("PatientOrder.DoctorReq"));
      return;
    }
  }

  // Photograph picked method
  public photographPicked(event) {
    this.photograph_imageList = new Array<ImageItem>();
    let fileList: FileList = event.target.files;
    if(fileList.length > 0) {
      for(let index = 0; index < fileList.length; index++) {
        const file: File = fileList[index];
        this.photograph_handleInputChange(file); //turn into base64
        this.photograph_imageList.push(this.photograph_imageItem);
      }
    }
  }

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
      this.photograph_imageItem.ImagePath = reader.result;
      this.photograph_imageItem.ImageName = files.name;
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
      this.photograph_imageItem.ImagePath = reader.result;
      this.photograph_imageItem.ImageName = files.name;
    };
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.photograph_imageItem.Imgbase64 = base64result;
    this.photograph_imageItem.ImageName = this.photograph_imageList[0].ImageName;
    this.photograph_imageItem.ImagePath = this.photograph_imageList[0].ImagePath;
    this.photograph_imageItem.Imgbase64 = this.photograph_imageList[0].Imgbase64;
    this.item.imagePath = this.photograph_imageList[0].ImagePath;
    if(this.item.employeeBiometrics.length > 0) {
      this.item.employeeBiometrics.forEach(element => {
        if (element.biometricsType === "PICTURE") {
          let profile = new ImageItem();
          profile.ImageName = this.photograph_imageItem.ImageName;
          profile.ImagePath = this.photograph_imageItem.ImagePath;
          profile.Imgbase64 = this.photograph_imageItem.Imgbase64;
          element.filePath = JSON.stringify(profile);
          element.flagForAddedOrRemove = true;
        }
      });
    }
    this.sharedservice.updateEmpImage(this.item, this.item.id).then(() => {
      this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
      this.item.id = undefined;
    },
      (rejected: RejectedResponse) => {
        // this.formValidationService.BindServerErrors(this.formGroup, rejected);
      });
  }

  deletephotoimage(param, variable) {
    this.photograph_imageItem.ImagePath = "";
    this.photograph_imageItem.Imgbase64 = "";
    variable.value = "";
    // after photograph image deletion remove its name
    this.photograph_imageItem.ImageName = ""
  }
  ngOnChanges(changes: SimpleChanges) {
    if(this.item != null) {
      this.employeeId = this.item.id;
      this.bindDoctorData(this.item.id);
    }
    else {
      this.clear();
    }
  }
  clear() {
    if(this.item) {
      this.item.designationName = "";
      this.item.specialityName = "";
      this.item.firstName = "";
      this.item.middleName = "";
      this.item.lastName = "";
      this.item.degree = "";
      this.item.experiencInYears = "";
      this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");
    }
  }
}
