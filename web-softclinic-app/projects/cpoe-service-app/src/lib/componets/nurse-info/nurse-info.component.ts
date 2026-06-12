import { Component, Input, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { EmployeeBiometrics, ImageItem } from '../../models/doctor-info.model';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'cpoe-nurse-info',
  templateUrl: './nurse-info.component.html',
  styleUrls: ['./nurse-info.component.scss']
})
export class NurseInfoComponent implements OnInit {


  @Input() item: any;
  @Input() expand = false;

  panelOpenState = false;

  designationData: any;
  specialityData: any;
  DegreeData: any;

  employeeId: string;
  step = 0;
  employeeprofessiondata: any;
  doctordataDisplay: string;

  itemBio: EmployeeBiometrics[] = []
  empPic: ImageItem;
  gender: any;


  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  constructor(public sanitizer: DomSanitizer,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    private formValidationService: FormValidationService,
    private sharedservice: SharedService) { }

  ngOnInit(): void {

    this.employeeId = this.commonmethod.getTokenValue("employeeId");

    this.fetchOdata()

    if(this.employeeId === "00000000-0000-0000-0000-000000000000") {
      this.clear();
    }
    else {
      this.sharedservice.getEmployeeMaster(this.employeeId).then((response: any) => {
        var id = response.employeeProfessionalDetail.employeeCategoryId == 'NURSE' && response.id
        this.bindDoctorData(id);
      });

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
            this.item.specialityName = this.specialityData.find((x) => x.id === this.item.employeeProfessionalDetail.specialityId) ? this.specialityData.find((x) => x.id === this.item.employeeProfessionalDetail.specialityId).displayName : "";
          }

          if(this.item.designationName != "" || this.item.specialityName != "") {
            this.doctordataDisplay = '(' + this.item.designationName + " - " + this.item.specialityName + ')';
          } else {
            this.doctordataDisplay = "";
          }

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
          if(this.empPic && this.empPic.ImagePath) {
            this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.empPic.ImagePath);
          }
          else {
            if(this.item.gender === "Male") {
              this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");
            }
            else {
              this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/female-shape.png");
            }
          }
        });
    } else {
      this.item = null;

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

  fetchOdata() {
    this.sharedservice.fetchOdataDesignation("", "").then((response: any) => {
      this.designationData = response.value
    });
    this.sharedservice.fetctOdataspecialityData("", "").then((response: any) => {
      this.specialityData = response.value;
    });
    this.sharedservice.getEducationDetailList("degree", "").then((response) => {
      this.DegreeData = response;
    });
  }

}
