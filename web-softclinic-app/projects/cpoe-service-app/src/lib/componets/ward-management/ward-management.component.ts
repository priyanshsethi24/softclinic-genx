import { Component, HostListener, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { BedmasterModel, BedSearchModel, DirectAdmissionService, BedmasterService, BedtransferModel, BedtransferService, BedTransferDetailComponent } from 'ipdservice-app';

import { Observable, Subject, of } from 'rxjs';
import { SharedService } from '../../services/shared.service';
import { catchError, debounceTime, distinctUntilChanged, map, merge } from 'rxjs/operators';
import { CommonDropdownModel, CommonMethod, Filter, FormValidationService, MatSelectComponent, OrdermasterModel, ResourceTranslationService } from 'pck-general-components';
import { DomSanitizer } from '@angular/platform-browser';
import { DatePipe } from '@angular/common';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { Router } from '@angular/router';
// import { OrderItemDetailComponent } from '../patientorder/order-item-detail/order-item-detail.component';
import { PatientinfoSearchComponent } from 'patient-service-app';
import { AppointmentDetailService } from '../../services/appointment-detail-service';
import { PharmacyPosModel } from 'pharmacy-service-app';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { UserPreferenceValidationService } from 'common-service-app';

@Component({
  selector: 'cpoe-ward-management',
  templateUrl: './ward-management.component.html',
  styleUrls: ['./ward-management.component.scss']
})
export class WardManagementComponent implements OnInit {
  @ViewChild('hospital') public hospitalComponent: MatSelectComponent;
  @ViewChild("ward", { static: true }) public wardSelect: MatSelectComponent;
  @ViewChild("room", { static: true }) public roomSelect: MatSelectComponent;
  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("patientInfoComponent", { static: false })
  public patientInfoComponent: PatientinfoSearchComponent;

  formGroup = new FormGroup({
    Name: new FormControl(""),
    facilityId: new FormControl(null),
    wardId: new FormControl(null),
    roomId: new FormControl(null)
  });
  patientformGroup = new FormGroup({
    MotherCrNo: new FormControl(null),
    VisitNumber: new FormControl(null),
    VisitTypeId: new FormControl(null),
    Name: new FormControl(null)
  });
  BedTransferDetail: BedTransferDetailComponent;
  disabledpatientinfo: boolean;
  isRemoveInvioce: boolean = false;
  text: string = "CPOE";
  bedformGroup: FormGroup;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  addCustomUser = (term) => ({ id: term, name: term });
  isEnableName: boolean = false;
  submitted = false;
  item: BedmasterModel;
  LocationHierarcyids: any = [];
  searchFailed = false;
  facilityḌata: any;
  wardDataAll: any;
  roomdataall: any;
  itemSearch: BedSearchModel = new BedSearchModel();
  bedDataList: any;
  wardData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  chkDataRes: number = 0;
  AllbedData: any = [];
  vacantcount: number = 0;
  allcount: number = 0;
  occupiedcount: number = 0;
  transfercount: number = 0;
  allPatientIds: any;
  addmissionData: any[] = [];
  patientData: any;
  employeeData: any;
  patientTransData: any;
  genderData: CommonDropdownModel[] = [];
  bedStatusList: CommonDropdownModel[] = [];
  ApplicableGenderData: CommonDropdownModel[] = [];
  isChecked: boolean = true;
  doctorData: any;
  isPatientTransfer: boolean = false;
  selectedtabIndex: any = 0;
  notOccupied: number = 0;
  bedtransferitem: BedtransferModel;
  modalReference: NgbModalRef;
  ptnData: any;
  PharmacyPos: PharmacyPosModel;
  @Input() Ordermaster: OrdermasterModel;
  @Input() employeeId: string;
  isSummury: boolean = false;
  visitentriesDataList: any;
  requestBtn: boolean;
  searchBedData: any;
  bedId: any;
  checkSattlementsPermission: boolean = false;
  isBed: boolean = false;
  show: boolean = false;
  responseData: any;
  roomId: any;
  isRoom: boolean;
  specialityData: any;
  userData: any;
  isApiInProgress: boolean = false;
  buttonConfigs = [];

  constructor(public sharedService: SharedService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    private sanitizer: DomSanitizer,
    private directAdmissionService: DirectAdmissionService,
    private bedmasterService: BedmasterService,
    public datepipe: DatePipe,
    private router: Router,
    public bedtransferService: BedtransferService,
    private formValidationService: FormValidationService,
    public modalService: NgbModal,
    public appointmentDetailService: AppointmentDetailService,
    private userPrefValidation: UserPreferenceValidationService) { }

  medicationFormGroup = new FormGroup({
    VisitNumber: new FormControl(null),
    VisitTypeId: new FormControl(null),
    DoctorId: new FormControl(null),
    OrderAmount: new FormControl(null),
    OrderDate: new FormControl(null),
    OrderTime: new FormControl(null),
    MotherCrNo: new FormControl(null),
    SearchFilter: new FormControl(null)
  });

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === 'S' || event.key === 's')) {
      event.preventDefault();
      if (this.itemSearch.wardId) {
        this.prepareDataSource(this.itemSearch.wardId, 'OCCUPIED');
      }
    }
  }

  ngOnInit(): void {
    let tenantId = this.commonmethod.getTokenValue("TenantId");
    this.sharedService.gettemplatetypelist("nursingApplicable eq true", "*").then((response: any) => {
      let templateMasterData = response.value.sort((a, b) => a.code - b.code);
      templateMasterData.forEach(element => {
        this.buttonConfigs.push({
          name: element.displayName,
          action: (admissionId: number) => this.roundNotes(admissionId, element.displayName, element.id),
          visible: element.nursingApplicable,
          id: element.id
        });
      })
    })

    this.itemSearch.userid = this.commonmethod.getTokenValue("UserId");

    this.sharedService.getBedDetailsList("", "id,name,locationId", true, "bedMasterStatusModel").then((response: any) => {
      this.bedDataList = response.value;
    });

    var wardDetails = localStorage.getItem(this.translationService.translate("LocalStorageConstant.WardMaster"));
    if (wardDetails != null || wardDetails != undefined) {
      this.wardDataAll = JSON.parse(wardDetails);
    } else {
      this.sharedService.getLocationListExpan("locationtypeId  eq 'WARD' and status eq 'ACTIVE'", "id,name,displayName", false, 'locationHierarchy').then((ward) => {
        this.wardDataAll = ward;
      });
    }

    var roomDetails = localStorage.getItem("LocationByRoom");
    if (roomDetails != null || roomDetails != undefined) {
      this.roomdataall = JSON.parse(roomDetails);
    } else {
      this.sharedService.getLocationListExpan("locationtypeId  eq 'ROOM' and status eq 'ACTIVE'", "id,name,displayName", false, 'locationHierarchy').then((room) => {
        this.roomdataall = room;
      });
    }

    var bedDetails = localStorage.getItem("LocationByBed");
    if (bedDetails != null || bedDetails != undefined) {
      this.searchBedData = JSON.parse(bedDetails);
    } else {
      this.sharedService.getLocationListExpan("locationtypeId  eq 'BED' and status eq 'ACTIVE'", "id,name,displayName", false, 'locationHierarchy').then((bed) => {
        this.searchBedData = bed;
      });
    }
    this.BindMaster();
  }

  get f() {
    return this.formGroup.controls;
  }

  public async onBedNumberchange(event) {
    const bed = this.searchBedData.value.find(x => x.id === event.item.locationId);
    const roomId = this.roomdataall.value.find((x) => x.locationHierarchy.locationParentId === bed.locationHierarchy.locationChildId);
    if (roomId) {
      this.isBed = true;
      this.itemSearch.wardId = roomId.locationHierarchy.locationChildId;
      this.formGroup.controls["wardId"].setValue(this.itemSearch.wardId, { emitEvent: false });
      this.bedId = event.item.id;
    }
    this.prepareDataSource(this.itemSearch.wardId, event.item.bedMasterStatusModel.bedStatus);
    this.BindMaster();
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }

  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map(term => term === '' ? []
        : this.bedDataList.filter(v => v.name.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  }

  onFacilitySelection(event) {
    this.itemSearch.facilityId = event;
    this.formGroup.controls["facilityId"].setValue(event, { emitEvent: false });
    var facility = this.facilityḌata.find(x => x.id == event);
    if (facility) {
      this.getWard(facility.locationId)
    }
  }

  getWard(id: any) {
    this.wardData = this.wardDataAll.value ? this.wardDataAll.value.filter(x => x.locationHierarchy.locationChildId == id) : [];
    if (this.wardData.length == 1) {
      this.itemSearch.wardId = this.wardData[0].id;
      this.formGroup.controls["wardId"].setValue(this.itemSearch.wardId, { emitEvent: false });
      // this.prepareDataSource(this.itemSearch.wardId, 'OCCUPIED');
      this.getRoom(this.itemSearch.wardId);
    }
  }


  getRoom(id: any) {
    this.roomData = this.roomdataall.value ? this.roomdataall.value.filter(x => x.locationHierarchy.locationChildId == id) : [];
    if (this.roomData.length == 1) {
      this.itemSearch.roomId = this.roomData[0].id;
      this.formGroup.controls["roomId"].setValue(this.itemSearch.roomId, { emitEvent: false });
      // this.prepareDataSource(this.itemSearch.wardId, 'OCCUPIED');
    }
  }

  onWardSelection(event) {
    this.itemSearch.wardId = event;
    this.formGroup.controls["wardId"].setValue(event, { emitEvent: false });
    if (event) {
      this.getRoom(event);
    }
    else {
      this.itemSearch.roomId = "";
      this.formGroup.controls["roomId"].setValue(null, { emitEvent: false });
    }
  }

  getBedData(type) {
    this.isPatientTransfer = false;
    this.prepareDataSource(this.itemSearch.wardId, type);
    // this.BindMaster(type);
  }

  searchRoom(event) {
    if (this.itemSearch.wardId && this.chkDataRes == 0) {
      this.prepareDataSource(this.itemSearch.wardId, 'OCCUPIED');
      // this.BindMaster(event);
    }
  }

  onRoomSelection(event) {
    this.itemSearch.roomId = event;
    this.formGroup.controls["roomId"].setValue(event, { emitEvent: false });
    if (event) {
      this.isRoom = true;
      this.roomId = this.itemSearch.roomId;
    }

  }

  private BindMaster(): Promise<void> {
    return new Promise((resolve, reject) => {
      let filter = new Filter();
      let current = this;
      Promise.all<any>([
        this.sharedService.getfacilitylist("", "id,name,displayName,locationId"),
        this.sharedService.getuserpreferences(this.itemSearch.userid),
        // this.sharedService.getLocationListExpan("locationtypeId  eq 'ROOM' and status eq 'ACTIVE'", "id,name,displayName", false, 'locationHierarchy'),
        // this.sharedService.getLocationListExpan("locationtypeId  eq 'WARD' and status eq 'ACTIVE'", "id,name,displayName", false, 'locationHierarchy'),
        this.bedmasterService.fetch_Enum("BedStatus"),
        this.sharedService.fetch_Enum_From_CPOEService("AppointmentGender"),
        this.sharedService.fetch_Enum_From_PatientService("Gender"),
        this.sharedService.getBedTransfers(filter, ''),
        // this.sharedService.getLocationListExpan("locationtypeId  eq 'BED' and status eq 'ACTIVE'", "id,name,displayName", false, 'locationHierarchy'),
      ]).then(function (response) {
        current.facilityḌata = response[0].value;
        current.hospitalComponent.setDataSource(response[0].value);
        if (response[1] && current.itemSearch.facilityId == null) {
          current.itemSearch.facilityId = response[1].facilityId;
        }
        // current.roomdataall = response[2].value;
        // current.wardDataAll = response[3].value;
        current.onFacilitySelection(current.itemSearch.facilityId);
        if (response[1] && current.itemSearch.wardId == null) {
          // userprefs.departmentId is fed into a Ward dropdown here; validate
          // membership and surface a one-time warning toast when stale.
          const savedWardId = response[1].departmentId;
          if (current.userPrefValidation.isValid("ward", savedWardId, current.wardData)) {
            current.itemSearch.wardId = savedWardId;
          }
        }
        current.onWardSelection(current.itemSearch.wardId);
        current.bedStatusList = response[2];
        current.ApplicableGenderData = response[3];
        current.genderData = response[4];
        current.patientTransData = response[5];
        // current.searchBedData = response[6].value;
        resolve();
      });
    });
  }

  private prepareDataSource(wardId, bedstatus) {
    this.chkDataRes = 1;
    new Promise((resolve, reject) => {
      if (this.isApiInProgress) {
        reject('API already in progress');
        return;
      }
      this.isApiInProgress = true;
      SwalLoaderUtility.showLoader();

      const selectedId = '';
      var filter = new Filter();
      this.AllbedData = [];
      var roomids: any;

      const roomId = this.roomdataall.value.filter((x) => x.locationHierarchy.locationChildId === wardId);
      roomids = roomId.map((x) => x.locationHierarchy.locationParentId);

      if (this.isRoom) {
        roomids = this.roomId;
      }
      this.sharedService.getBedByRoomIds(roomids).then((res: any) => {
        this.responseData = res;
      }).then(() => {
        const bedIds = this.responseData.body.map((x) => x.locationParentId);
        this.sharedService.getBedDetailsList("locationId in (" + bedIds + ")", "*", true, "bedMasterStatusModel").then((response: any) => {
          this.allcount = response.value.length;
          const values = response.value.filter((x) => x.bedMasterStatusModel.bedStatus == 'VACANT');
          this.vacantcount = values.length;
          const occupied = response.value.filter((x) => x.bedMasterStatusModel.bedStatus == 'OCCUPIED');
          this.occupiedcount = occupied.length;
          const res = response.value.filter(x => x.id);

          if (response.value.length > 0) {
            const allbedids = response.value.map(k => k.id);
            this.getAdmissionData(allbedids).then(() => {
              this.getPatientData(this.allPatientIds).then(() => {
                if (this.bedId) {
                  response.value = response.value.filter((x) => x.id === this.bedId);
                }
                response.value.forEach((element: any) => {
                  var appointname;
                  if (this.isPatientTransfer) {
                    const countData = this.patientTransData.body.find(x => x.toBedId == element.id);
                    if (countData) {
                      const trnas = res.filter((x) => x.id === countData.toBedId);
                      this.transfercount = trnas.length;

                      const transbed = response.value.find(x => x.id == countData.toBedId);
                      const req = this.patientTransData.body.find((k) => k.toBedId == transbed.id);
                      appointname = this.addmissionData.find((x) => x.bedId === element.id && x.bedId === req.toBedId);
                      if (appointname) {
                        const transfer = this.patientTransData.body.find((k) => k.patientId == appointname.patientId);
                        if (transfer) {
                          if (transfer.transferStatus === 'RREQUESTINPROGRESS') {
                            element.requestBtn = true;
                          }
                          if (transfer.transferStatus === 'CONFIRMED' || transfer.transferStatus === 'DECLINE') {
                            element.requestBtn = false;
                          }
                        }
                      }
                    }
                  }
                  else {
                    appointname = this.addmissionData.find((x) => x.bedId === element.id);
                    element.requestBtn = false;
                  }

                  if (appointname) {
                    const patanme = this.patientData.find((x) => x.id === appointname.patientId);
                    element.patientName = patanme.displayName;
                    element.patientId = appointname.patientId;
                    element.gender = patanme.gender;
                    element.crnumber = patanme.code;
                    element.dob = patanme.dob;
                    element.admissionId = appointname.id;
                    element.admissionNo = appointname.code;
                    element.consultantId = appointname.admittingConsultantId;
                    element.doctorTreatingId = appointname.doctorId;
                    const phnno = patanme.patientContactDetails.find((x) => x.patientId === appointname.patientId);
                    if (phnno) {
                      element.patContactNo = phnno.mobileNo;
                    }
                    this.sharedService.getAddmissionMasters(filter, appointname.admissionType, '').then((res: any) => {
                      const admissionType = res.body.find((x) => x.admissionVisitType);
                      element.admissionVisitType = admissionType.admissionVisitType
                    });

                    const room = this.roomdataall.value.find((x) => x.id === appointname.roomId)
                    element.roomName = room.displayName;
                    const admissiondate = new Date(appointname.createdAt);
                    element.admissionDate = this.datepipe.transform(admissiondate, this.commonmethod.dateTimepipeFormat);
                    const currentdate = new Date();
                    const different = currentdate.getTime() - admissiondate.getTime();
                    const days = Math.floor(different / (1000 * 60 * 60 * 24));
                    element.admissionTerm = days;

                    this.fetchSpecialityData(element.consultantId).then((speciality) => {
                      if (speciality) {
                        element.speciality = speciality;
                      }
                    });

                    this.fetchSpecialityData(element.doctorTreatingId).then((speciality) => {
                      if (speciality) {
                        element.Treatingspeciality = speciality;
                      }
                    });

                    this.sharedService.getOrganisationData(appointname.organisationId).then((organisation) => {
                      if (organisation) {
                        element.organisation = organisation.displayName;
                      }
                      else {
                        element.organisation = 'Self';
                      }
                    })

                    this.getdoctorData().then(() => {
                      const doctorName = this.doctorData.find(
                        (x) => x.id === element.consultantId
                      );
                      if (doctorName) {
                        element.consultantName = doctorName.name;
                      }

                      const doctorTreatingName = this.doctorData.find(
                        (x) => x.id === element.doctorTreatingId
                      );
                      if (doctorTreatingName) {
                        element.treatingName = doctorTreatingName.name;
                      }

                    });
                    this.sharedService.getBedclassById(appointname.bedClassId).then((x) => {
                      element.bedClass = x.displayName;
                    });

                    this.sharedService.getEmployee(element.consultantId).then((res) => {
                      this.employeeData = res;
                      if (res) {
                        element.cunsultantMobileNumber = res.mobileNumber;
                      }
                    });

                    this.sharedService.getEmployee(element.doctorTreatingId).then((res) => {
                      this.employeeData = res;
                      if (res) {
                        element.doctorMobileNumber = res.mobileNumber;
                      }
                    });

                    const patgenderinfo = this.genderData.find(
                      (x) => x.id === element.gender
                    );
                    var dob = this.commonmethod.CalculateAgeGender(element.dob, patgenderinfo.displayName);
                    element.patientage = dob;

                    if (patanme.patientPhotographDetail.imagePath != undefined && patanme.patientPhotographDetail.imagePath != "") {
                      element.imgPath = this.sanitizer.bypassSecurityTrustUrl(patanme.patientPhotographDetail.imagePath);
                    } else {
                      element.imgPath = ''
                    }
                  }

                  const bestatusinfo = this.bedStatusList.find(
                    (x) => x.id === element.bedMasterStatusModel.bedStatus
                  );
                  element.bedStatus = bestatusinfo.displayName;

                  const genderinfo = this.ApplicableGenderData.find(
                    (x) => x.id === element.bedGender
                  );
                  if (genderinfo) {
                    element.bedGender = genderinfo.displayName;
                  }

                  if (element.bedStatus == 'Occupied') {
                    if ((element.gender == "MALE" || element.gender == "Both") && (element.imgPath == "")) {
                      element.imgPath = 'assets/images/avatars/male.png';
                    } else if (element.gender == 'FEMALE' && element.imgPath == "") {
                      element.imgPath = 'assets/images/avatars/female.png';
                    }
                  }


                  if (bedstatus === 'All') {
                    if (element.bedStatus == 'Vacant') {
                      if (element.bedGender == 'MALE') {
                        element.imgPath = 'assets/images/avatars/vacant-bed-male.png';
                      }
                      else if (element.bedGender == 'FEMALE') {
                        element.imgPath = 'assets/images/avatars/vacant-bed-female.png';
                      }
                      else {
                        element.imgPath = 'assets/images/avatars/vacant-bed-both.png';
                      }
                      this.AllbedData.push(element);
                    }
                  }
                  else if (bedstatus == 'VACANT') {
                    if (element.bedStatus == 'Vacant') {
                      if (element.bedGender == 'MALE') {
                        element.imgPath = 'assets/images/avatars/vacant-bed-male.png';
                      }
                      else if (element.bedGender == 'FEMALE') {
                        element.imgPath = 'assets/images/avatars/vacant-bed-female.png';
                      }
                      else {
                        element.imgPath = 'assets/images/avatars/vacant-bed-both.png';
                      }
                      this.AllbedData.push(element)
                    }
                  }

                  if (appointname) {
                    if (bedstatus == 'All' || bedstatus == "OCCUPIED") {
                      this.AllbedData.push(element);
                    }
                  }
                });
                this.chkDataRes = 0;
                setTimeout(() => {
                  this.isApiInProgress = false;
                  SwalLoaderUtility.hideLoader();
                  resolve(response.value);
                }, 1000);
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
        });
      });

    })
  }

  private async fetchSpecialityData(employeeId: string): Promise<string | undefined> {
    const res = await this.sharedService.getEmployee(employeeId);
    if (res) {
      const specialityId = res.employeeProfessionalDetail.specialityId;


      if (specialityId) {
        const response = await this.sharedService.fetctOdataspecialityData("", "");
        const data = response.value;
        const speciality = data.find((x) => x.id === specialityId);

        return speciality ? speciality.displayName : null;
      }
    }
    return null;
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
        this.sharedService.getAllPatientListDistinct(allpatientids),
      ]).then(function (response: any) {
        current.patientData = response[0];
        resolve();
      });
    });
  }

  private getdoctorData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      var doctorData = localStorage.getItem(this.translationService.translate("LocalStorageConstant.AllDoctors"));
      if (doctorData != null || doctorData != undefined) {
        var data = JSON.parse(doctorData);
        this.doctorData = data;
      } else {
        Promise.all<CommonDropdownModel[]>([
          this.sharedService.geConsultingDoctorList(),
        ]).then(function (response: any) {
          current.doctorData = response[0];
          resolve();
        });
      }
      resolve();
    });
    // }
  }

  getPatientTransData(type) {
    var filter = new Filter();
    this.sharedService.getBedTransfers(filter, '').then((res) => {
      this.patientTransData = res;
      if (res.body) {
        this.isPatientTransfer = true
      }
      this.prepareDataSource(this.itemSearch.wardId, type);
      // this.BindMaster(type);
    });
  }


  step = 0;
  setStep(index: number) {
    this.step = index;
  }

  dischargeClick(admissionid) {

    this.checkPermission();

    if (
      this.checkSattlementsPermission == true
    ) {
      this.router.navigate(["ipdservice/discharge/edit/" + admissionid]);
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
  }

  transferRequest(admissionid, val) {
    this.bedtransferitem = new BedtransferModel();
    const patientTrans = this.patientTransData.body.find(x => x.admissionId === admissionid);
    if (patientTrans) {
      var filter = new Filter();
      this.bedtransferService.getBedTransfers(filter, patientTrans.id).then((res) => {
        this.ptnData = res.body;
        const data = this.ptnData.find(x => x.id);
        if (val === 'DECLINE') {
          data.transferStatus = val;
        }
        if (val === 'CONFIRMED') {
          data.transferStatus = val;
        }

        if (data.transferStatus) {
          this.bedtransferService.update(data);
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
        }
      });
    }
  }

  bedTransfer(admissionid) {
    this.bedtransferitem = new BedtransferModel();
    const admission = this.addmissionData.find(x => x.id === admissionid)
    if (admission) {
      const patient = this.patientData.find(x => x.id === admission.patientId);
      const patientId = admission.patientId;
      if (patientId) {
        this.bedtransferitem.admissionId = admissionid;
        this.bedtransferitem.fromBedId = admission.bedId;
        this.bedtransferitem.patientId = patient.id;
        this.bedtransferitem.fromWardId = admission.wardId;
        this.bedtransferitem.patientName = patient.displayName;
        this.bedtransferitem.facilityId = this.itemSearch.facilityId;
      }
    }
    this.Modalpopup();
  }

  drugIssue(admissionid) {

    this.checkPermission();

    if (
      this.checkSattlementsPermission == true
    ) {
      this.PharmacyPos = new PharmacyPosModel();
      const admission = this.addmissionData.find(x => x.id === admissionid)
      if (admission) {
        const patient = this.patientData.find(x => x.id === admission.patientId);
        const patientId = admission.patientId;
        if (patientId) {
          this.PharmacyPos.patientId = patient.id;
        }
        this.router.navigate(["pharmacy/pharmacypos/", this.PharmacyPos.patientId, admissionid, "00000000-0000-0000-0000-000000000000", "Signed", "SOFTCLINICGENX", "IPD"]);
      }
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  medicationOrder(admissionid, value) {

    this.checkPermission();

    if (
      this.checkSattlementsPermission == true
    ) {

      if (value === 'medications') {
        value = 'medications'
        const admission = this.addmissionData.find(x => x.id === admissionid);
        const patient = this.patientData.find(x => x.id === admission.patientId);
        this.sharedService.getVisitData("refId eq " + admission.id, "*").then((response: any) => {
          this.visitentriesDataList = response.value[0];
          if (this.visitentriesDataList.id) {
            this.sharedService.updatevisitentries(this.visitentriesDataList).then(() => {
              if (this.visitentriesDataList) {
                this.isSummury = false;
                // this.router.navigate(["/cpoe/patient-soap-notes", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value], { queryParams: { medicationOrders: 'medicationOrders' } });
                // this.router.navigate(["/cpoe/medicationOrder"]);
                this.router.navigate(["/cpoe/medicationOrder", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value], { queryParams: { medicationOrders: 'medicationOrders' } });

              }
            })
          }
        });
      }
      if (value === 'otherOrders') {
        value = 'otherOrders'
        const admission = this.addmissionData.find(x => x.id === admissionid);
        const patient = this.patientData.find(x => x.id === admission.patientId);
        this.sharedService.getVisitData("refId eq " + admission.id, "*").then((response: any) => {
          this.visitentriesDataList = response.value[0];
          if (this.visitentriesDataList.id) {
            this.sharedService.updatevisitentries(this.visitentriesDataList).then(() => {
              if (this.visitentriesDataList) {
                this.isSummury = false;
                // this.router.navigate(["/cpoe/patient-soap-notes", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value], { queryParams: { medicationOrders: 'medicationOrders' } });
                // this.router.navigate(["/cpoe/medicationOrder"]);
                this.router.navigate(["/cpoe/medicationOrder", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value], { queryParams: { medicationOrders: 'medicationOrders' } });

              }
            })
          }
        });
      }

    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  openVitalSign(admissionid, value) {

    this.checkPermission();

    if (
      this.checkSattlementsPermission == true
    ) {
      const admission = this.addmissionData.find(x => x.id === admissionid);
      const patient = this.patientData.find(x => x.id === admission.patientId);
      this.sharedService.getVisitData("refId eq " + admission.id, "*").then((response: any) => {
        this.visitentriesDataList = response.value[0];
        if (this.visitentriesDataList.id) {
          this.sharedService.updatevisitentries(this.visitentriesDataList).then(() => {
            if (this.visitentriesDataList) {
              this.isSummury = false;
              this.router.navigate(["/cpoe/patient-soap-notes", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value]);
            }
          })
        }
      });
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  public openVitalDetailData(bedinfo: any) {
    const bedWard = bedinfo.roomName
      ? `${bedinfo.name} / ${bedinfo.roomName}`
      : bedinfo.name;
    // Pass only date part (no time) for vital sheet
    const admissionDateOnly = bedinfo.admissionDate
      ? String(bedinfo.admissionDate).trim().split(/\s+/)[0]
      : '';

    this.router.navigate(["/cpoe/vital-detail-data"], {
      queryParams: {
        patientName: bedinfo.patientName,
        ageGender: bedinfo.patientage,
        bedWard: bedWard,
        ipdNo: bedinfo.admissionNo,
        patientId: bedinfo.patientId,
        admissionId: bedinfo.admissionId,
        admissionDate: admissionDateOnly,
        doctorName: bedinfo.consultantName,
        referalName: bedinfo.treatingName,
      }
    });
  }

  openRoundNotes(admissionid, value) {

    this.checkPermission();

    if (
      this.checkSattlementsPermission == true
    ) {
      if (value === 'RoundNotes') {
        value = 'RoundNotes'
      }
      //  Hardcoded RoundNote ID
      const dischargeSummaryId = "ffbcc50c-cfbe-40fe-a851-7e73675b64e7";
      const admission = this.addmissionData.find(x => x.id === admissionid);
      const patient = this.patientData.find(x => x.id === admission.patientId);
      this.sharedService.getVisitData("refId eq " + admission.id, "*").then((response: any) => {
        this.visitentriesDataList = response.value[0];
        if (this.visitentriesDataList.id) {
          this.sharedService.updatevisitentries(this.visitentriesDataList).then(() => {
            if (this.visitentriesDataList) {
              this.isSummury = false;
              this.router.navigate(["/cpoe/patient-soap-notes", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value, dischargeSummaryId]);
            }
          })
        }
      });
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  openOtNotes(admissionid, value) {

    this.checkPermission();

    if (
      this.checkSattlementsPermission == true
    ) {

      if (value === 'OTNotes') {
        value = 'OTNotes'
      }
      //  Hardcoded RoundNote ID
      const dischargeSummaryId = "f060d36d-eae8-4a72-a7a0-bef2666d7359";
      const admission = this.addmissionData.find(x => x.id === admissionid);
      const patient = this.patientData.find(x => x.id === admission.patientId);
      this.sharedService.getVisitData("refId eq " + admission.id, "*").then((response: any) => {
        this.visitentriesDataList = response.value[0];
        if (this.visitentriesDataList.id) {
          this.sharedService.updatevisitentries(this.visitentriesDataList).then(() => {
            if (this.visitentriesDataList) {
              this.isSummury = false;
              this.router.navigate(["/cpoe/patient-soap-notes", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value, dischargeSummaryId]);
            }
          })
        }
      });
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  openGeneral(admissionid, value) {

    this.checkPermission();
    if (
      this.checkSattlementsPermission == true
    ) {

      if (value === 'General') {
        value = 'General'
      }
      //  Hardcoded RoundNote ID
      const dischargeSummaryId = "365c1d99-9547-48d9-90ba-a6e21efd1b8b";
      const admission = this.addmissionData.find(x => x.id === admissionid);
      const patient = this.patientData.find(x => x.id === admission.patientId);
      this.sharedService.getVisitData("refId eq " + admission.id, "*").then((response: any) => {
        this.visitentriesDataList = response.value[0];
        if (this.visitentriesDataList.id) {
          this.sharedService.updatevisitentries(this.visitentriesDataList).then(() => {
            if (this.visitentriesDataList) {
              this.isSummury = false;
              this.router.navigate(["/cpoe/patient-soap-notes", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value, dischargeSummaryId]);
            }
          })
        }
      });
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  dischargeSummary(admissionid, value) {

    this.checkPermission();

    if (
      this.checkSattlementsPermission == true
    ) {
      if (value === 'dischargeSummary') {
        value = 'dischargeSummary'
      }
      //  Hardcoded dischargeId given by Sunil Sir via Anand Bhavsar Sir
      //const dischargeId = "c6b70be9-a024-46e5-b9f9-094ccb805041";
      const dischargeId = "b54e3400-e78c-4d86-9e3d-a6b5025751c6";
      const admission = this.addmissionData.find(x => x.id === admissionid);
      const patient = this.patientData.find(x => x.id === admission.patientId);
      this.sharedService.getVisitData("refId eq " + admission.id, "*").then((response: any) => {
        this.visitentriesDataList = response.value[0];
        if (this.visitentriesDataList.id) {
          this.sharedService.updatevisitentries(this.visitentriesDataList).then(() => {
            if (this.visitentriesDataList) {
              this.isSummury = false;
              this.router.navigate(["/cpoe/patient-soap-notes", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value, dischargeId]);
              // this.router.navigate(["/cpoe/patient-soap-notes", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value]);
            }
          })
        }
      });
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  checkPermission() {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "CPOE" ||
          x.Name == "Discharge" ||
          x.Name == "Patient Discharge" ||
          x.Name == "Inventory Setup" ||
          x.Name == "BH" ||
          x.Name == "AP" ||
          x.Name == "AN"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
  }

  roundNotes(admissionid, value, Id) {
    // if(value === 'roundNotes') {
    //   value = 'roundNotes'
    // }
    //  Hardcoded dischargeId given by Sunil Sir via Anand Bhavsar Sir
    const roundNotesId = "b9409dcd-8c96-446f-b133-62a72ba1e6e9";
    const admission = this.addmissionData.find(x => x.id === admissionid);
    const patient = this.patientData.find(x => x.id === admission.patientId);
    this.sharedService.getVisitData("refId eq " + admission.id, "*").then((response: any) => {
      this.visitentriesDataList = response.value[0];
      if (this.visitentriesDataList.id) {
        this.sharedService.updatevisitentries(this.visitentriesDataList).then(() => {
          if (this.visitentriesDataList) {
            this.isSummury = false;
            this.router.navigate(["/cpoe/patient-soap-notes", admission.id, admission.patientId, patient.code, this.visitentriesDataList.code, this.isSummury, admission.doctorId, 'INPATIENT', value, Id]);
          }
        })
      }
    });
  }





  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(this.modalContent, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }

  onCancelClick() {
    this.router.navigate(["cpoe/wardmanagement"]);
  }

  OnModalContentClose() {
    this.modalReference.close();
  }

  CpoeOrder(row, value) {
    this.router.navigate(["/cpoe/patient-cpoe", row.patientId, row.admissionId]);
  }
}

