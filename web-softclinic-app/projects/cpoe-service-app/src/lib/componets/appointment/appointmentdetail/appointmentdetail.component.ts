import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { PreviousAppointmentsComponent } from "../../appointment/previous-appointments/previous-appointments.component";
import { PackageDetailsComponent } from "../../package-details/package-details.component";
import { AppointmentdetailModel } from "../../../models/appointmentdetail-model";
import { AppointmentCategoryMasterService } from "../../../services/appointment-category-master-service";
import { AppointmentDetailService } from "../../../services/appointment-detail-service";
import { SharedService } from "../../../services/shared.service";
import momentImported from "moment";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
const moment = momentImported;

@Component({
  selector: "psa-appointmentdetail",
  templateUrl: "./appointmentdetail.component.html",
  styleUrls: ["./appointmentdetail.component.scss"],
})
export class AppointmentdetailComponent implements OnInit, OnChanges {
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("slotDetailModalContent", { static: true })
  slotDetailModalContent: TemplateRef<any>;
  @ViewChild("appointmentStatus", { static: false })
  public appointmentStatusComponent: MatSelectComponent;
  @ViewChild("hospitallist") public hospitallistComponent: MatSelectComponent;
  @ViewChild("clinclist") public clinclistComponent: MatSelectComponent;
  @ViewChild("departmentlist")
  public departmentlistComponent: MatSelectComponent;
  @ViewChild("packageDetail", { static: true })
  packageDetailsComponent: PackageDetailsComponent;
  @ViewChild("previousAppointments", { static: true })
  previousAppointments: PreviousAppointmentsComponent;

  @Input() item: AppointmentdetailModel;
  @Input() appointmentDetailformGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() serviceData: CommonDropdownModel[] = [];
  @Input() isCancel: boolean;
  @Input() diffTime: number = 15;
  @Input() isAppointmentDateDisabled: boolean = false;
  @Output() AppoinmentStatusEvent = new EventEmitter<any>();
  @Output() AppoinmentDateEvent = new EventEmitter<any>();
  @Input() referralDetailformGroup: FormGroup;

  appointmentCategoryData: CommonDropdownModel[] = [];
  appointmentStatusData: CommonDropdownModel[] = [];
  serviceTypeMaster: CommonDropdownModel[] = [];
  patientConditionData: CommonDropdownModel[] = [];
  patientTrackingData: CommonDropdownModel[] = [];
  selectionTypeData: CommonDropdownModel[] = [];
  primaryConsultantData: CommonDropdownModel[] = [];

  CountryData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  CityData: CommonDropdownModel[] = [];
  ReferredByDoctorNameData: CommonDropdownModel[] = [];
  ReferredByHospitalNameData: CommonDropdownModel[] = [];
  ReferredByOtherNameData: CommonDropdownModel[] = [];
  ReferredBData: CommonDropdownModel[] = [];

  doctordata: any;
  hourCount: string;
  IsDisabled = false;
  isDefualt: any;
  employeeId: string;
  ReferredByName: string;
  ReferredBy: string;
  modalReference: NgbModalRef;
  mandatoryapplicable: boolean = true;

  disable: boolean = false;
  closeResult: string;

  cliniDisplayData: any[];
  referredByData: CommonDropdownModel[] = [];
  accountData: any;

  constructor(private AppointmentDetailService: AppointmentDetailService,
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService,
    private appointmentCategoryMasterService: AppointmentCategoryMasterService,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    private modalService: NgbModal) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["item"] && this.item?.appointmentStatus && this.appointmentDetailformGroup) {
      setTimeout(() => this.syncAppointmentStatusFromItem(), 0);
    }
  }

  /** Align reactive control + gc-mat-select with `item.appointmentStatus` (edit / async enum load). */
  private syncAppointmentStatusFromItem(): void {
    if (!this.item?.appointmentStatus || !this.appointmentDetailformGroup) {
      return;
    }
    const st = this.item.appointmentStatus;
    this.appointmentDetailformGroup
      .get("appointmentStatus")
      ?.patchValue(st, { emitEvent: false });
    if (this.appointmentStatusComponent) {
      this.appointmentStatusComponent.selected = st;
    }
  }

  ngOnInit() {
    var tenantId = this.common.getTokenValue("TenantId");

    if (!this.item.appointmentDate) {
      this.item.appointmentDate = "";
    }

    if (this.item.appointmentDate) {
      console.log('AppointmentDetail ngOnInit - item.appointmentDate:', this.item.appointmentDate);
    } else {
      console.log('AppointmentDetail ngOnInit - appointmentDate is empty, initializing...');
      this.item.appointmentDate = "";
    }

    this.sharedservice
      .getBussinessAcctountDetailsByTenantId(tenantId)
      .then((res: any) => {
        this.accountData = res;
        this.item.appointmentConcept = this.accountData.appointmentConcept;
        if (
          this.item.appointmentConcept &&
          this.item.appointmentConcept.toLowerCase() == "slot"
        ) {
          this.appointmentDetailformGroup.controls["appointmentTime"].disable();
          this.appointmentDetailformGroup.updateValueAndValidity();
        }
        if (this.accountData) {
          if (this.accountData.referralMandatory == true) {
            this.item.isReferralPatient = true;
            this.appointmentDetailformGroup.controls[
              "IsReferralPatient"
            ].disable();
            this.appointmentDetailformGroup.controls["ReferredByName"].enable();
            this.appointmentDetailformGroup.controls[
              "ReferredByName"
            ].setValidators([Validators.required]);
          } else {
            this.appointmentDetailformGroup.controls[
              "ReferredByName"
            ].setValidators(null);
          }

          this.appointmentDetailformGroup.controls[
            "ReferredByName"
          ].updateValueAndValidity();
        }
      });
    this.sharedservice
      .getClinicList("locationTypeId eq 'CLINIC' ", "")
      .then((response: any) => {
        this.cliniDisplayData = response.value;
      });

    this.sharedservice
      .getClinicRC(
        "departmentId eq " + this.item.departmentId,
        "id,name,displayName,departmentId,clinicId",
        false
      )
      .then((response: any) => {
        this.item.originalClinicId = response.value.find(
          (x) => x.clinicId == this.item.clinicId
        )?.clinicId;
      });

    //  alert(this.item.clinicId);
    this.appointmentCategoryMasterService
      .fetchOdata("", "name,id,displayName,isDefault")
      .then((response: any) => {
        this.appointmentCategoryData = response.value;
        this.isDefualt = response.value.filter(
          (x) => x.isDefault.toString() === "true"
        );
        if (this.isDefualt?.length <= 1) {
          this.item.appointmentCategoryId = this.isDefualt[0].id;
        }
      });

    this.AppointmentDetailService.fetch_Enum("AppointmentStatus").then(
      (response) => {
        this.appointmentStatusData = response;
        if (!this.item.id &&
          this.appointmentStatusData &&
          this.appointmentStatusData?.length > 0
        ) {
          this.appointmentStatusData = response.filter(
            (f) => f.id === "BOOKED" || f.id === "CONFIRMED"
          );
        }
        setTimeout(() => this.syncAppointmentStatusFromItem(), 0);
      }
    );

    this.AppointmentDetailService.fetch_Enum("PatientCondition").then(
      (response) => {
        this.patientConditionData = response;
      }
    );

    this.AppointmentDetailService.fetchOdataPatientTracking("", "").then(
      (response) => {
        this.patientTrackingData = response.value;
      }
    );

    this.sharedservice.getFacilityList("", "").then((response: any) => {
      this.hospitallistComponent.setDataSource(response.value);
    });

    this.sharedservice.getClinicList("", "").then((response: any) => {
      this.clinclistComponent.setDataSource(response.value);
    });

    this.sharedservice.getDepartmentList("", "").then((response: any) => {
      this.departmentlistComponent.setDataSource(response.value);
    });

    this.sharedservice.geConsultingDoctorList().then((response) => {
      this.primaryConsultantData = response;
      this.doctordata = response;
      if (this.doctordata && this.doctordata?.length > 0)
        this.employeeId = this.common.getTokenValue("employeeId");
      // // if(this.employeeId && this.employeeId != "00000000-0000-0000-0000-000000000000") {
      // //   var doctorId = this.doctordata.filter(x => x.id === this.employeeId);
      // //   if(doctorId) {
      // //     this.item.doctorId = doctorId[0].id;
      // //   }
      // // }
    });

    if (this.item.id) {
      this.getClinic(this.item.departmentId);
      this.IsDisabled = true;
    } else {
      this.IsDisabled = false;
      // this.item.serviceId = "0ade0c5b-9851-4418-8e53-75c580fb44f4";
    }

    this.item.userid = this.common.getTokenValue("UserId");
    if (this.item.facilityId == "" || this.item.facilityId == undefined) {
      if (this.item.userid) {
        this.sharedservice
          .getSystemSetting(this.item.userid)
          .then((response) => {
            if (response) {
              this.item.facilityId = response.facilityId;
              this.item.departmentId = response.departmentId;
              this.item.clinicId = response?.clinicId;
              if (this.item.facilityId) {
                this.getDepartment(this.item.facilityId);
              }
              if (this.item.departmentId) {
                this.getClinic(this.item.departmentId);
              }
            }
          });
      }
    }
    //referral data

    this.sharedservice
      .getReferralss("", "name,displayName,id,referredBy,location")
      .then((response: any) => {
        response.value.forEach((item) => {
          if (item.location) {
            item.displayName = (item.displayName || item.name) + " -  (" + item.location + ")";
          }
        });
        this.ReferredByDoctorNameData = response.value.filter(
          (item) => item.referredBy === "ReferredbyDoctor"
        );
        this.ReferredByHospitalNameData = response.value.filter(
          (item) => item.referredBy === "ReferredbyHospital"
        );
        this.ReferredByOtherNameData = response.value.filter(
          (item) => item.referredBy === "ReferredbyOther"
        );

        // Initialize ReferredBData based on default selection (Hospital, Doctor, or Other)
        this.setReferredBData(this.item.referralDetailsModel.referredFrom);
        // this.setReferredBData(this.item.referralDetailsModel.referredFrom = 3);
      });

    this.sharedservice.getCountryList("", "").then((response: any) => {
      this.CountryData = response.value;
    });

    if (this.referralDetailformGroup?.status.toLowerCase() === "disabled") {
      this.sharedservice.getStateList("", "").then((response: any) => {
        this.StateData = response.value;
      });
      this.sharedservice.getStatetViseCityList("", "").then((response: any) => {
        this.CityData = response.value;
      });
      this.disable = true;
    }
  }

  getDepartment(facilityId) {
    this.sharedservice
      .getDepartmentList(
        "facilityId eq " + facilityId,
        "id,name,displayName,facilityId"
      )
      .then((response: any) => {
        this.departmentlistComponent.setDataSource(response.value);
        if (response.value?.length == 1) {
          this.item.departmentId = response.value[0].id;
          this.getClinic(this.item.departmentId);
        }
      });
  }

  getClinic(departmentId) {
    this.sharedservice
      .getClinicRC(
        "departmentId eq " + departmentId,
        "id,name,displayName,departmentId,clinicId"
      )
      .then((response: any) => {
        response.value = response.value.filter(
          (thing, i, arr) =>
            arr.findIndex(
              (t) =>
                t.clinicId === thing.clinicId &&
                t.departmentId == thing.departmentId &&
                t.name
            ) === i
        );
        response.value.forEach((element) => {
          if (element.clinicId != "00000000-0000-0000-0000-000000000000") {
            var data = this.cliniDisplayData.find(
              (x) => x.clinicId == element.clinicId
            ).displayName;
            if (data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });
        this.clinclistComponent.setDataSource(response.value);
        if (response.value?.length == 1) {
          this.item.clinicId = response.value[0].id;
        }
      });
  }

  //referral

  public onCountrySelectedChange(event) {
    this.item.referralDetailsModel.countryId = event;
    this.sharedservice
      .getStateList("CountryID eq " + event, "")
      .then((response: any) => {
        this.StateData = response.value;
      });
  }
  public onStateViseCitySelectedChange(event) {
    this.item.referralDetailsModel.stateId = event;
    this.sharedservice
      .getStatetViseCityList("stateId eq " + event, "")
      .then((response: any) => {
        this.CityData = response.value;
      });
  }
  get g() {
    return this.referralDetailformGroup.controls;
  }

  onCancel() {
    this.modalReference.close();
  }
  CallBackOnSubmit(event) {
    this.modalReference.close();
  }
  CallBackOnCancel(event) {
    this.formValidationService.showSuccessToast(
      this.translationService.translate("Common.SaveMsg")
    );
    this.modalReference.close();
  }

  onSave(referredName) {
    this.sharedservice.getReferralss("", "").then((response: any) => {
      this.CallBackOnCancel(referredName);
      // this.ReferredBData = response.value;
      this.item.referralDetailsModel.referredByData = response.value;
      this.item.referralDetailsModel.referredByName = referredName.id;
    });
  }
  public addCustomUser(name: string) {
    this.ReferredByName = name;
    let element: HTMLElement = document.getElementById(
      "btnopen"
    ) as HTMLElement;
    element.click();
  }
  openfunction(modalContent) {
    this.modalReference = this.modalService.open(modalContent, {
      size: "lg",
      windowClass: "centre-popup-custom",
      centered: true,
    });
  }

  selectReferredBData(event) {
    this.item.referralDetailsModel.referredByName = event;
  }

  onExternalPatient(item) {
    this.item.externalPatient = !item.externalPatient;
  }

  onReferralPatient(item) {
    this.item.isReferralPatient = item.isReferralPatient;
    if (this.item.isReferralPatient === true) {
      this.appointmentDetailformGroup.controls["ReferredByName"].enable();
      this.appointmentDetailformGroup.controls["ReferredByName"].setValidators([
        Validators.required,
      ]);
      this.appointmentDetailformGroup.updateValueAndValidity();
    } else {
      this.appointmentDetailformGroup.controls["ReferredByName"].disable();
      this.appointmentDetailformGroup.controls["ReferredByName"].setValidators(
        null
      );
    }
    // this.appointmentDetailformGroup.controls[
    //   "ReferredByName"
    // ].updateValueAndValidity();
    this.appointmentDetailformGroup.updateValueAndValidity();
    this.item.isPatientServiceCheck = item.isPatientServiceCheck;
  }

  onisRecurrence(item) {
    this.item.isRecurrence = !item.isRecurrence;
  }

  // onRecurrence(item) {
  // }

  selecthospitalData(event) {
    this.item.facilityId = event;
  }

  selectChangeserviceId(event) {
    this.item.serviceId = event.id;
  }

  selectdepartment(event) {
    this.item.departmentId = event;
  }

  selectclinicId(event) {
    this.item.clinicId = event;
  }

  selectsappointmentCategory(event) {
    this.item.appointmentCategoryId = event.id;
  }

  selectappointmentStatus(event) {
    this.item.appointmentStatus = event;
    this.appointmentDetailformGroup
      .get("appointmentStatus")
      ?.patchValue(event ?? "", { emitEvent: false });
    if (this.appointmentStatusComponent) {
      this.appointmentStatusComponent.selected = event;
    }
    this.AppoinmentStatusEvent.emit(this.item.appointmentStatus);
  }

  selectpatientCondition(event) {
    this.item.patientCondition = event;
  }

  selectpatientTracking(event) {
    this.item.patientTrackingId = event;
  }

  selectdoctorIds(event) {
    this.item.doctorId = event;
  }

  get f() {
    return this.appointmentDetailformGroup.controls;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      /*-- invalid character, prevent input --*/
      event.preventDefault();
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "appointmentDate") {
      this.item.appointmentDate = datevalue;
      this.AppoinmentDateEvent.emit();
    }
  }

  ChangeStartTime() {
    var time = moment(this.item.startTime, this.common.timeFormat);
    var minit = time.minute() + Number(this.diffTime);
    if (minit < 60) this.item.endTime = time.hour() + ":" + minit;
    else {
      var hour = time.hour() + 1;
      var minit = minit - 60;
      if (time.hour() === 12) hour = 13;
      if (hour < 10) {
        this.hourCount = "0" + hour;
      } else this.hourCount = hour.toString();
      var min = minit === 0 ? "00" : minit;
      this.item.endTime = this.hourCount + ":" + min.toString();
    }
    // this.item.endTime.setMinutes(this.item.startTime.getMinutes() + this.diffTime);
    //this.item.endTime = this.item.endTime.getHours() + ":" + (this.item.endTime.getMinutes() == 0 ? "00" : this.item.endTime.getMinutes());
  }
  //referral
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onAppointmentTypeChange(item) {
    this.item.referralDetailsModel.appointmentType = parseInt(item);
  }
  onReferredFromChange(item) {
    const value = Number(item.value);
    this.setReferredBData(value);
    this.item.referralDetailsModel.referredFrom = item.value;
  }
  selectreferredByName(event) {
    this.item.referralDetailsModel.referredByName = event;
  }
  selectcountryId(event) {
    this.item.referralDetailsModel.countryId = event;
  }

  selectstateId(event) {
    this.item.referralDetailsModel.stateId = event;
  }

  selectCityId(event) {
    this.item.referralDetailsModel.cityId = event;
  }

  // private getDismissReason(reason: any): string {
  //   if(reason === ModalDismissReasons.ESC) {
  //     return "by pressing ESC";
  //   } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
  //     return "by clicking on a backdrop";
  //   } else {
  //     return `with: ${reason}`;
  //   }
  // }
  public setReferredBData(referredFrom: number) {
    switch (referredFrom) {
      case 1:
        this.item.referralDetailsModel.referredByData = [...this.ReferredByHospitalNameData];
        this.ReferredBy = "ReferredbyHospital";
        break;
      case 2:
        this.item.referralDetailsModel.referredByData = [...this.ReferredByDoctorNameData];
        this.ReferredBy = "ReferredbyDoctor";
        break;
      case 3:
        this.item.referralDetailsModel.referredByData = [...this.ReferredByOtherNameData];
        this.ReferredBy = "ReferredbyOther";
        break;
      default:
        this.item.referralDetailsModel.referredByData = [];
        break;
    }
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
    this.ChangeStartTime();
  }

  openSlots(modalContent) {
    let tenantId = this.common.getTokenValue("TenantId");
    this.sharedservice
      .getSlotDetail(
        moment(this.item.appointmentDate).format("YYYY-MM-DD"),
        this.item.doctorId,
        this.item.facilityId,
        this.item.originalClinicId,
        this.item.departmentId,
        tenantId,
        this.item.patientId
      )
      .then((res) => {
        if (
          moment(this.item.appointmentDate).format("YYYY-MM-DD") ==
          moment().format("YYYY-MM-DD")
        ) {
          let data = res.timeSlotDto.filter(
            (x) => x.slotimes > moment().format("HH:mm")
          );
          if ((data && data?.length == 0) || !data) {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "Appointmentdetail.SlotValidation"
              )
            );
            return;
          } else {
            this.modalReference = this.modalService.open(modalContent, {
              size: "lg",
              windowClass: "centre-popup-custom",
              centered: true,
            });
          }
        } else {
          this.modalReference = this.modalService.open(modalContent, {
            size: "lg",
            windowClass: "centre-popup-custom",
            centered: true,
          });
        }
      })
      .catch(() => {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Appointmentdetail.SlotValidation")
        );
        return;
      });
  }

  onModalClose(event) {
    this.item.startTime = event;
    this.ChangeStartTime();
    this.modalReference.close();
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      const modal = document.querySelector('.modal.show');
      if (modal) {
        const closeButton = modal.querySelector('button.close') as HTMLElement;
        if (closeButton) {
          closeButton.click();
        }
      }
    }
  }
}
