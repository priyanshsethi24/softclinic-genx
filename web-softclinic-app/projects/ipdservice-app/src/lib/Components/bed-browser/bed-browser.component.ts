import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonDropdownModel, CommonMethod, Filter, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../services/SharedService';
import { BedmasterModel, BedSearchModel } from '../../models/bedmaster-model';
import { BedmasterService } from '../../services/bedmaster-service';
import { DirectAdmissionService } from '../../services/directadmission-service';
import { DomSanitizer } from '@angular/platform-browser';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { UserPreferenceValidationService } from 'common-service-app';

@Component({
  selector: 'ipd-bed-browser',
  templateUrl: './bed-browser.component.html',
  styleUrls: ['./bed-browser.component.css']
})
export class BedBrowserComponent implements OnInit {

  @ViewChild('hospital') public hospitalComponent: MatSelectComponent;
  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;
  formGroup: FormGroup;
  facilityḌata: any;
  wardDataAll: any;
  roomdataall: any;
  bedchart: string;
  wardData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  itemSearch: BedSearchModel = new BedSearchModel();
  isApiInProgress: boolean = false;
  bedclassList: CommonDropdownModel[] = [];
  bedTypeList: CommonDropdownModel[] = [];
  bedStatusList: CommonDropdownModel[] = [];
  ApplicableGenderData: CommonDropdownModel[] = [];

  AllbedData: any = [];
  addmissionData: any;
  allPatientIds: any;
  patientData: any;
  allcount: number = 0;
  vacantcount: number = 0;
  occupiedcount: number = 0;
  chkDataRes: number = 0;

  modalReference: NgbModalRef;
  bedInfo: any;
  ageyear: number;
  agemonth: number;
  ageday: number;

  genderData: CommonDropdownModel[] = [];

  constructor(private router: Router,
    public sharedservice: SharedService,
    private bedmasterService: BedmasterService,
    private sanitizer: DomSanitizer,
    private directAdmissionService: DirectAdmissionService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    private userPrefValidation: UserPreferenceValidationService) { }

  ngOnInit(): void {
    this.bedchart = this.translationService.translate("SubMenu.BedChart");
    this.itemSearch.userid = this.commonmethod.getTokenValue("UserId");
    this.BindFormGroup();
    this.BindMaster(this.itemSearch.userid);
  }

  BindFormGroup() {
    this.formGroup = new FormGroup({
      patientId: new FormControl(null),
      facilityId: new FormControl(null),
      wardId: new FormControl(null),
      roomId: new FormControl(null)
    });
  }

  private BindMaster(userid): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getfacilitylist("", "id,name,displayName,locationId"),
        this.sharedservice.getuserpreferences(userid),
        this.sharedservice.getLocationListExpan("locationtypeId  eq 'ROOM' and status eq 'ACTIVE'", "id,name,displayName", false, 'locationHierarchy'),
        this.sharedservice.getLocationListExpan("locationtypeId  eq 'WARD' and status eq 'ACTIVE'", "id,name,displayName", false, 'locationHierarchy'),
        this.bedmasterService.fetch_Enum("BedStatus"),
        this.sharedservice.fetch_Enum_From_CPOEService("AppointmentGender"),
        this.sharedservice.fetch_Enum_From_PatientService("Gender")
      ]).then(function (response) {
        current.facilityḌata = response[0].value;
        current.hospitalComponent.setDataSource(response[0].value);
        //console.log(response[1])
        if(response[1] && current.itemSearch.facilityId == null) {
          current.itemSearch.facilityId = response[1].facilityId;
        }
        current.roomdataall = response[2].value;
        current.wardDataAll = response[3].value;
        current.onFacilitySelection(current.itemSearch.facilityId);

        if(response[1] && current.itemSearch.wardId == null) {
          // userprefs.departmentId is fed into a Ward dropdown here; validate
          // membership and surface a one-time warning toast when stale.
          const savedWardId = response[1].departmentId;
          if (current.userPrefValidation.isValid("ward", savedWardId, current.wardData)) {
            current.itemSearch.wardId = savedWardId;
          }
        }
        current.onWardSelection(current.itemSearch.wardId);
        //current.itemSearch.roomId = current.temproom;
        current.bedStatusList = response[4];
        current.ApplicableGenderData = response[5];
        current.genderData = response[6];

        resolve();
      });
    });
  }

  onFacilitySelection(event) {
    this.itemSearch.facilityId = event;
    var facility = this.facilityḌata.find(x => x.id == event);
    if(facility) {
      this.getWard(facility.locationId)
    }
  }

  getWard(id: any) {
    this.wardData = this.wardDataAll ? this.wardDataAll.filter(x => x.locationHierarchy.locationChildId == id) : [];
    if(this.wardData.length == 1) {
      this.itemSearch.wardId = this.wardData[0].id;
      this.getRoom(this.itemSearch.wardId)
    }
  }

  onWardSelection(event) {
    this.itemSearch.wardId = event;
    if(event) {
      this.getRoom(event);
    }
    else {
      this.itemSearch.roomId = "";
    }
  }

  getRoom(id: any) {
    this.roomData = this.roomdataall ? this.roomdataall.filter(x => x.locationHierarchy.locationChildId == id) : [];
    if(this.roomData.length == 1) {
      this.itemSearch.roomId = this.roomData[0].id;
      this.prepareDataSource(this.itemSearch.roomId, 'All');
    }
  }

  onRoomSelection(event) {
    this.itemSearch.roomId = event;
  }

  search(event) {
    if(this.itemSearch.roomId && this.chkDataRes == 0) {
      this.prepareDataSource(this.itemSearch.roomId, 'All');
    }
  }

  getBedData(type) {
    this.prepareDataSource(this.itemSearch.roomId, type);
  }

  private prepareDataSource(roomId, bedstatus) {
    this.chkDataRes = 1;
    new Promise((resolve, reject) => {
      if(this.isApiInProgress) {
        reject('API already in progress');
        return;
      }
      this.isApiInProgress = true;
      SwalLoaderUtility.showLoader();
      const selectedId = '';
      var filter = new Filter();
      this.AllbedData = [];
      //const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
      this.sharedservice.getBedFilterList(roomId, bedstatus).then((response: any) => {
        this.allcount = response.allBed;
        this.vacantcount = response.vacantBed;
        this.occupiedcount = response.occupiedBed;
        if(response.bedsList.length > 0) {
          const allbedids = response.bedsList.map(k => k.id);
          this.getAdmissionData(allbedids).then(() => {
            //console.log(this.addmissionData)
            this.getPatientData(this.allPatientIds).then(() => {

              response.bedsList.forEach((element: any) => {
                const appointname = this.addmissionData.find((x) => x.bedId === element.id);
                if(appointname) {
                  const patanme = this.patientData.find((x) => x.id === appointname.patientId);
                  element.patientName = patanme.displayName;
                  element.gender = patanme.gender;
                  element.crnumber = patanme.code;
                  element.dob = patanme.dob;
                  element.admissionId = appointname.id;
                  element.admissionNo = appointname.code;
                  element.consultantId = appointname.admittingConsultantId;
                  element.doctorTreatingId = appointname.doctorId;
                  element.admissionData = appointname.admissionDate;

                  const patgenderinfo = this.genderData.find(
                    (x) => x.id === element.gender
                  );
                  var dob = this.commonmethod.CalculateAgeGender(element.dob, patgenderinfo.displayName);
                  element.patientage = dob;

                  if(patanme.patientPhotographDetail.imagePath != undefined && patanme.patientPhotographDetail.imagePath != "") {
                    element.imgPath = this.sanitizer.bypassSecurityTrustUrl(patanme.patientPhotographDetail.imagePath);
                  } else {
                    element.imgPath = ''
                  }

                } else {
                  element.patientName = '';
                  element.admissionId = '';
                }

                const bedtypeinfo = this.bedTypeList.find(
                  (x) => x.id === element.bedType
                );
                if(bedtypeinfo) {
                  element.bedTypeName = bedtypeinfo.displayName;
                  console.log(element.bedTypeName)
                }

                const bestatusinfo = this.bedStatusList.find(
                  (x) => x.id === element.bedMasterStatusModel.bedStatus
                );
                //if(bedclassinfo) {
                //element.bedMasterStatusModel.bedStatus = bestatusinfo.displayName;
                element.bedStatus = bestatusinfo.displayName;
                //}



                const genderinfo = this.ApplicableGenderData.find(
                  (x) => x.id === element.bedGender
                );
                if(genderinfo) {
                  element.bedGender = genderinfo.displayName;
                }



                if(element.bedGender == 'Male' && element.imgPath == '') {
                  element.imgPath = 'assets/images/avatars/man-shape.png';
                } else if(element.bedGender = 'Female' && element.imgPath == '') {
                  element.imgPath = 'assets/images/avatars/female-shape.png';
                } else {
                  //element.imgPath = '';
                }

                if(element.bedStatus == 'Vacant') {
                  element.imgPath = 'assets/images/avatars/vacant-bed.png';
                }
                this.AllbedData.push(element);
              });
              console.log(this.AllbedData)
              this.chkDataRes = 0;
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              resolve(response);
            }).catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });

          })
            .catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        } else {
          this.chkDataRes = 0;
        }
      })
        .catch((reason) => {
          this.isApiInProgress = false;
          SwalLoaderUtility.hideLoader();
          reject(reason);
        });
    })

  }

  private getAdmissionData(allbedids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.directAdmissionService.fetchOdata("admissionStatus eq 'ADMITTED' and bedId in (" + allbedids + ")", '*')
      ]).then(function (response: any) {
        current.addmissionData = response[0].value;
        current.allPatientIds = response[0].value.map(k => k.patientId);
        resolve();
      });
    });
  }

  private getPatientData(allpatientids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getAllPatientListDistinct(allpatientids),
      ]).then(function (response: any) {
        current.patientData = response[0];
        resolve();
      });
    });
  }

  CallBackPatientInfo(event) {
  }

  dischargeClick(admissionid) {
    this.router.navigate(["ipdservice/discharge/edit/" + admissionid]);
  }

  Modalpopup(row) {
    this.bedInfo = row;
    this.modalReference = this.commonmethod.OpenNgbModal(this.modalContent, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }
  OnModalContentClose() {
    this.modalReference.close();
  }
}

