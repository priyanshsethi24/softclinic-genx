import { ChangeDetectorRef, AfterViewInit, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import moment from 'moment';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonDropdownModel, CommonMethod, Filter, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { DirectAdmission } from '../../../models/directadmission-model';
import { admissiontypemasterService } from '../../../services/admissiontypemasterService';
import { BedclassService } from '../../../services/bedclass-service';
import { BedmasterService } from '../../../services/bedmaster-service';
import { DirectAdmissionService } from '../../../services/directadmission-service';
import { SharedService } from '../../../services/SharedService';
import { AdmissionDraftStorageService } from '../../../services/admission-draft-storage.service';
import { BedBrowserDialogComponent } from '../../bed-browser/bed-browser-dialog.component';
import { UserPreferenceValidationService } from 'common-service-app';
@Component({
  selector: 'ipd-admission-information',
  templateUrl: './admission-information.component.html',
  styleUrls: ['./admission-information.component.scss']
})
export class AdmissionInformationComponent implements OnInit, AfterViewInit {

  @Input() item: DirectAdmission;
  @Input() formGroup: FormGroup;
  @Input() isAdmissionPage: boolean = true;
  @Output() patientConditionMandatoryChange = new EventEmitter<boolean>();

  doctorListData: any = [];
  patientConditionData: CommonDropdownModel[] = [];
  facilityḌata: any;
  wardDataAll: any;
  roomdataall: any;
  bedDataall: any;
  bedClassDataAll: any;
  roomall: any;
  facilityId: any;
  isPatientConditionMandatory: boolean = true;
  wardData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  bedclassList: CommonDropdownModel[] = [];
  bedlist: CommonDropdownModel[] = [];
  bedSelect: boolean = false;
  @Input() submitted: boolean = false;
  /** When true, form state is saved before navigating to Bed Browser so browser-back restores fields. */
  @Input() persistDraftOnBedNavigation = false;
  isEditMode: boolean = false;
  fieldsDisabled: boolean = false;

  @ViewChild('hospital') public hospitalComponent: MatSelectComponent;
  @ViewChild('doctorData') public doctorDataComponent: MatSelectComponent;
  @ViewChild('admittingConsultantData') public admittingConsultantDataComponent: MatSelectComponent;
  @ViewChild('admissionTypeData') public admissionTypeDataComponent: MatSelectComponent;
  temproom: string;
  tempbed: string;
  genderSelect: string;
  // @ViewChild('bedlist') public bedlistComponent: MatSelectComponent;
  @ViewChild('bedclassList') public bedclassListComponent: MatSelectComponent;
  @ViewChild('wardData') public wardDataComponent: MatSelectComponent;
  @ViewChild('roomData') public roomDataComponent: MatSelectComponent;

  constructor(public sharedservice: SharedService,
    private admissionDraftStorage: AdmissionDraftStorageService,
    private directAdmission: DirectAdmissionService,
    private router: Router,
    private admissiontypemasterService: admissiontypemasterService,
    private bedclassService: BedclassService,
    private bedmasterService: BedmasterService,
    private modalService: NgbModal,
    public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    private cdRef: ChangeDetectorRef,
    private userPrefValidation: UserPreferenceValidationService) { }

  ngOnInit(): void {
    this.item.userid = this.commonmethod.getTokenValue("UserId");
    this.isEditMode = !!this.item.id;
    if (this.isEditMode) {
      this.fieldsDisabled = true;
    }
    this.BindMaster(this.item.userid).then(() => {
      this.syncAdmissionTimeControl();
    });
    // .then(() => {
    //   this.bedclassService.fetchOdata("facilityId eq " + this.item.facilityId, "").then((response: any) => {
    //     this.bedclassList = response.value;
    //     this.item.bedId = this.tempbed;
    //     this.item.roomId = this.temproom;
    //   });
    // });
    if (this.item.userid) {
      this.sharedservice.getSystemSetting(this.item.userid).then(response => {
        if (response) {
          this.facilityId = response?.facilityId;
          this.getApplicationConfigurationList();
        }
      });
    }
  }

  getApplicationConfigurationList() {
    this.sharedservice.getApplicationConfigurationList("facilityId eq " + this.facilityId, "*").then(res => {
      if (res[0]?.IsPatientConditionMandatory != null) {
        this.isPatientConditionMandatory = res[0]?.IsPatientConditionMandatory;
        this.patientConditionMandatoryChange.emit(this.isPatientConditionMandatory);
      }
    });
  }

  ngAfterViewInit(): void {
    queueMicrotask(() => this.syncAdmissionTimeControl());
  }

  /** Keep reactive `admissionTime` aligned with `item` after edit load / master data (gc-mat-time uses FormControl). */
  private syncAdmissionTimeControl(): void {
    if (!this.formGroup) {
      return;
    }
    const raw = this.item as any;
    const dateSrc = this.item.admissionDate ?? raw?.AdmissionDate;
    let timeStr = this.item.admissionTime;
    if (!timeStr && dateSrc) {
      const d = new Date(dateSrc);
      if (!isNaN(d.getTime())) {
        timeStr =
          ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
        this.item.admissionTime = timeStr;
      }
    }
    if (!timeStr) {
      return;
    }
    const ctrl = this.formGroup.get('admissionTime');
    if (!ctrl || ctrl.value === timeStr) {
      return;
    }
    ctrl.setValue(timeStr, { emitEvent: false });
  }



  private BindMaster(userid): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getfacilitylist("", "id,name,displayName,locationId"),
        this.sharedservice.getuserpreferences(userid),
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.fetch_Enum_patientCondition("PatientCondition"),
        this.admissiontypemasterService.fetchOdata("", ""),
        this.sharedservice.getLocationListExpan("locationtypeId  eq 'ROOM'", "id,name,displayName", false, 'locationHierarchy'),
        this.sharedservice.getLocationListExpan("locationtypeId  eq 'WARD'", "id,name,displayName", false, 'locationHierarchy')
      ]).then(function (response) {
        console.log(response);
        current.facilityḌata = response[0].value;
        current.doctorListData = response[2];
        // console.log("current.doctorListData", current.doctorListData, response[2]);
        // Patch facilityId into the form control BEFORE setDataSource so the dropdown
        // sees the correct value when it evaluates which option to select.
        if (current.item.facilityId) {
          current.formGroup.patchValue({ facilityId: current.item.facilityId }, { emitEvent: false });
        } else if (response[1]?.facilityId) {
          current.item.facilityId = response[1].facilityId;
          current.formGroup.patchValue({ facilityId: current.item.facilityId }, { emitEvent: false });
        }
        current.hospitalComponent.setDataSource(response[0].value);
        if (response[1] && current.item.facilityId == null) {
          current.item.facilityId = response[1].facilityId;
        }
        current.wardDataAll = response[6].value;
        current.roomdataall = response[5].value;
        current.onFacilitySelection(current.item.facilityId);
        current.patientConditionData = response[3];
        if (response[1] && current.item.wardId == null) {
          // userprefs.departmentId is fed into a Ward dropdown here; validate
          // membership and surface a one-time warning toast when stale.
          const savedWardId = response[1].departmentId;
          if (current.userPrefValidation.isValid("ward", savedWardId, current.wardData)) {
            current.item.wardId = savedWardId;
          }
        }
        current.onWardSelection(current.item.wardId);
        current.item.roomId = current.temproom;
        current.onRoomSelection(current.item.roomId);
        if (current.tempbed) {
          current.item.bedId = current.tempbed;
          // In edit mode, trigger bed selection to auto-fill related fields
          if (current.isEditMode && current.item.bedId) {
            setTimeout(() => {
              current.bedSelect = true;
              current.onBedSelect(current.item.bedId);
            }, 1000);
          }
        }


        if (current.isAdmissionPage && current.admissionTypeDataComponent != undefined)
          current.admissionTypeDataComponent.setDataSource(response[4].value);
        current.admittingConsultantDataComponent.setDataSource(response[2]);
        if (current.doctorDataComponent != undefined) {
          current.doctorDataComponent.setDataSource(response[2]);
        }
        current.patchAdmissionFormFromItem();
        resolve();
      });
    });
  }

  /**
   * gc-mat-select shows the FormControl value, not [selected]. ng-select should not mix ngModel with formControlName.
   * Keep reactive controls in sync with item after defaults and edit loads (and nested discharge admissionInformation group).
   */
  private patchAdmissionFormFromItem(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const emptyGuid = '00000000-0000-0000-0000-000000000000';
    const orEmpty = (v: string | null | undefined) =>
      v != null && String(v) !== '' && String(v) !== emptyGuid ? v : '';

    const patch: Record<string, unknown> = {};
    const setIf = (key: string, value: unknown) => {
      if (this.formGroup.get(key) != null) {
        patch[key] = value;
      }
    };

    setIf('admissionType', orEmpty(this.item.admissionType));
    setIf('doctorId', orEmpty(this.item.doctorId));
    setIf('admittingConsultantId', orEmpty(this.item.admittingConsultantId));
    // setIf('admissionDate', this.item.admissionDate ?? '');
    setIf('admissionTime', this.item.admissionTime ?? '');
    const eld = this.item.expectedLengthOfDays;
    setIf(
      'expectedLengthOfDays',
      eld === null || eld === undefined || eld === ''
        ? null
        : String(eld),
    );
    setIf('facilityId', orEmpty(this.item.facilityId));
    setIf('wardId', orEmpty(this.item.wardId));
    setIf('roomId', orEmpty(this.item.roomId));
    setIf('bedClassId', orEmpty(this.item.bedClassId));
    setIf('bedId', orEmpty(this.item.bedId));
    setIf('patientCondition', orEmpty(this.item.patientCondition));

    this.formGroup.patchValue(patch, { emitEvent: false });
    this.cdRef.detectChanges();
  }

  get f() {
    return this.formGroup.controls;
  }

  selecDoctor(id: { id?: string } | string | null) {
    if (id == null) {
      this.item.doctorId = '';
      return;
    }
    this.item.doctorId =
      typeof id === 'object' && 'id' in id && id.id != null ? id.id : String(id);
  }

  selecAdmittingDoctor(id: { id?: string } | string | null) {
    if (id == null) {
      this.item.admittingConsultantId = '';
      return;
    }
    this.item.admittingConsultantId =
      typeof id === 'object' && 'id' in id && id.id != null ? id.id : String(id);
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'admissionDate') {
      this.item.admissionDate = datevalue;
    }
  }

  onTimeValueChange(field) {
    this.item.admissionTime = field.value;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onFacilitySelection(event) {
    var allBeds = [];
    this.item.facilityId = event;
    var facility = this.facilityḌata.find(x => x.id == event);
    if (facility) {
      this.wardDataAll.forEach((ele) => {
        if (ele.locationHierarchy.locationChildId === facility.locationId) {
          const wardlist = ele.locationHierarchy.locationParentId;
          allBeds.push(wardlist);
        }
      });
      if (allBeds) {
        this.sharedservice.getBedByRoomIds(allBeds).then((roomList) => {
          this.roomall = roomList.body;
        }).then(() => {
          if (this.roomall) {
            var rooms = this.roomall.map((x) => x.locationParentId);
            this.sharedservice.getBedByRoomIds(rooms).then((beds) => {
              this.bedDataall = beds.body;
              const bedIds = beds.body.map((x) => x.locationParentId);
              var bedData = this.bedDataall.find(x => x.id);
              if (bedData) {
                this.sharedservice.fetchOdataExpand("locationId in (" + bedIds + ")", "bedClassId,id,name,displayName,locationId", true, "bedMasterStatusModel").then((response: any) => {
                  this.bedDataall = response.value;
                  this.bedlist = [];
                  response.value.forEach((ele) => {
                    if (ele.bedMasterStatusModel.bedStatus == 'VACANT' || ele.bedMasterStatusModel.bedMasterId == this.item.bedId) {
                      var temp: CommonDropdownModel = new CommonDropdownModel();
                      temp.id = ele.id;
                      temp.displayName = ele.displayName;
                      this.bedlist.push(temp);
                    }
                  })
                })
              }
            });
          }
        })
      } else {
        this.item.bedId = "";
        this.bedlist = [];
        this.bedclassListComponent.setDataSource([]);
        this.wardDataComponent.setDataSource([]);
        this.roomDataComponent.setDataSource([]);
      }
    }
    if (this.item.id) {
      this.getWord(facility.locationId);
      this.bedclassService.fetchOdata("Id eq " + this.item.bedClassId, "").then((response: any) => {
        this.bedclassList = response.value;
        if (this.bedclassList.length == 1) {
          this.item.bedClassId = this.bedclassList[0].id;
          this.onBedClassSelect(this.item.bedClassId)
        }
        this.patchAdmissionFormFromItem();
      });
      this.temproom = this.item.roomId;
      this.item.roomId = '';

      this.tempbed = this.item.bedId;
      this.bedSelect = true;
      this.item.bedId = '';
    }
  }

  getWord(id: any) {
    this.wardData = this.wardDataAll ? this.wardDataAll.filter(x => x.locationHierarchy.locationChildId == id) : [];
    if (this.wardData.length == 1) {
      this.item.wardId = this.wardData[0].id;
      this.getRoom(this.item.wardId)
    }
  }

  onWardSelection(event) {
    this.item.wardId = event;
    // Add flow calls this with undefined; skip to avoid `?$Filter=Id eq undefined` 400.
    if (!this.isValidId(this.item.wardId)) {
      this.patchAdmissionFormFromItem();
      return;
    }
    this.sharedservice.getLocationListExpan("Id eq " + this.item.wardId, "", true, "").then((y) => {
      var wardLocation = y.value;
      this.wardDataComponent.setDataSource(wardLocation);
      this.patchAdmissionFormFromItem();
    });
  }

  /** Reject empty / null / literal "undefined"/"null" strings before building OData `Id eq …` filters. */
  private isValidId(id: any): boolean {
    if (id == null) {
      return false;
    }
    const s = String(id).trim();
    return s.length > 0 && s !== 'undefined' && s !== 'null';
  }

  onBedSelect(event) {
    console.log('Bed selected:', event);
    var bedId = event.id || event;
    console.log('Extracted bedId:', bedId);

    var bedData: any;
    if (this.bedSelect === true) {
      bedData = this.bedDataall.find((x) => x.id === bedId);
    }
    else {
      this.item.bedId = bedId;
      bedData = this.bedDataall.find((x) => x.id === bedId);
    }

    console.log('Found bedData:', bedData);

    if (bedData) {
      this.item.bedId = bedId;
      console.log('Setting bedClassId to:', bedData.bedClassId);
      this.item.bedClassId = bedData.bedClassId;
      this.onBedClassSelect(bedData.bedClassId);

      this.sharedservice.getLocationListExpan("Id  eq " + bedData.locationId, "id,name,displayName", false, 'locationHierarchy').then((roomlist) => {
        console.log('Room list:', roomlist.value);
        this.roomall = roomlist.value;
        const roomloc = this.roomall.find(x => x.id)
        if (this.roomall) {
          console.log('Setting roomId to:', roomloc.locationHierarchy.locationChildId);
          this.item.roomId = roomloc.locationHierarchy.locationChildId;
          this.onRoomSelection(this.item.roomId);

          // Disable fields after auto-selection
          setTimeout(() => {
            this.disableRelatedFields();
          }, 300);
          this.patchAdmissionFormFromItem();
        }
      });
    } else {
      console.log('No bed data found');
    }
  }

  async onBedClassSelect(event) {
    this.item.bedClassId = event;
    this.sharedservice.geBedClassListOData("id eq " + this.item.bedClassId, "").then((response) => {
      this.bedClassDataAll = response.value;
      this.bedclassListComponent.setDataSource(this.bedClassDataAll);
      this.patchAdmissionFormFromItem();
    });
  }

  getRoom(id: any) {
    this.roomData = this.roomdataall ? this.roomdataall.filter(x => x.locationHierarchy.locationChildId == id) : [];
    if (this.roomData.length == 1) {
      this.item.roomId = this.roomData[0].id;
    }
  }

  onRoomSelection(event) {
    this.item.roomId = event;
    // Add flow calls this with undefined; skip to avoid `?$Filter=Id eq undefined` 400.
    if (!this.isValidId(this.item.roomId)) {
      this.patchAdmissionFormFromItem();
      return;
    }
    this.sharedservice.getLocationListExpan("Id eq " + this.item.roomId, "", true, "locationHierarchy").then((x) => {
      var roomLocation = x.value;
      this.roomDataComponent.setDataSource(roomLocation);
      if (roomLocation) {
        const wardLoc = roomLocation.find(x => x.id);
        if (wardLoc?.locationHierarchy?.locationChildId) {
          this.onWardSelection(wardLoc.locationHierarchy.locationChildId);
        }
      }
      this.patchAdmissionFormFromItem();
    });

  }
  onPatientCondition(event) {
    this.item.patientCondition = event;
  }
  onAdmissionType(event) {
    this.item.admissionType = event;
  }
  selectCondition(event) {
    this.item[event.text] = event.value;
  }

  bedDetail(event: Event) {
    if (event) {
      event.preventDefault();
    }
    if (this.persistDraftOnBedNavigation && this.formGroup) {
      this.admissionDraftStorage.save(this.item, this.formGroup);
    }
    this.router.navigate(["ipdservice/bed-browser"]);
  }

  openBedBrowser(): void {
    const modalRef = this.modalService.open(BedBrowserDialogComponent, {
      size: 'xl', windowClass: 'bed-browser-dialog', backdrop: 'static', centered: true
    });
    modalRef.componentInstance.preSelectedHospitalId = this.item.facilityId;
    modalRef.result.then((bed: any) => {
      if (bed) {
        this.item.bedId = bed.id;
        this.bedSelect = true;
        this.onBedSelect(bed);
      }
    }, () => { });
  }

  private disableRelatedFields() {
    this.fieldsDisabled = true;
    // Disable bed class, room, and ward form controls
    if (this.formGroup.controls['bedClassId']) {
      this.formGroup.controls['bedClassId'].disable();
    }
    if (this.formGroup.controls['roomId']) {
      this.formGroup.controls['roomId'].disable();
    }
    if (this.formGroup.controls['wardId']) {
      this.formGroup.controls['wardId'].disable();
    }
  }

  private enableRelatedFields() {
    this.fieldsDisabled = false;
    // Enable bed class, room, and ward form controls
    if (this.formGroup.controls['bedClassId']) {
      this.formGroup.controls['bedClassId'].enable();
    }
    if (this.formGroup.controls['roomId']) {
      this.formGroup.controls['roomId'].enable();
    }
    if (this.formGroup.controls['wardId']) {
      this.formGroup.controls['wardId'].enable();
    }
  }

  private triggerBedAutoFill(bedId: string) {
    if (!this.bedDataall || !bedId) return;

    const bedData = this.bedDataall.find(x => x.id === bedId);
    if (!bedData) return;

    // Auto-fill bed class
    this.item.bedClassId = bedData.bedClassId;
    this.onBedClassSelect(bedData.bedClassId);

    // Auto-fill room and ward
    this.sharedservice.getLocationListExpan("Id  eq " + bedData.locationId, "id,name,displayName", false, 'locationHierarchy').then((roomlist) => {
      if (!roomlist.value || roomlist.value.length === 0) return;

      this.roomall = roomlist.value;
      const roomloc = this.roomall.find(x => x.id);
      if (!roomloc) return;

      // Auto-fill room
      this.item.roomId = roomloc.locationHierarchy.locationChildId;
      this.onRoomSelection(this.item.roomId);

      // Auto-fill ward
      const wardData = this.wardDataAll.find(ward =>
        ward.locationHierarchy.locationParentId === roomloc.locationHierarchy.locationChildId
      );
      if (wardData) {
        this.item.wardId = wardData.id;
        this.onWardSelection(this.item.wardId);
      }

      // Disable fields after auto-fill in edit mode
      if (this.isEditMode) {
        setTimeout(() => {
          this.disableRelatedFields();
        }, 300);
      }
    }).catch(error => {
      console.error('Error in triggerBedAutoFill:', error);
    });
  }
}