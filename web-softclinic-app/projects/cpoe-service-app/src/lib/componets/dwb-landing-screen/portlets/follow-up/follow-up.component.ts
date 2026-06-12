import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import momentImported from "moment";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { FollowUpModel } from "../../../../../lib/models/follow-up-model";
import { FollowUpService } from "../../../../../lib/services/follow-up-service";
import { PatientConsultationSoapNotesService } from "../../../../../lib/services/patient-consultation-soap-notes-service";
import { SharedService } from "../../../../services/shared.service";
import { AppointmentCalendarComponent } from "../../../appointment/appointment-calendar/appointment-calendar.component";
import { SwalLoaderUtility } from "../../../../utilities/swal-loader-utility";

const moment = momentImported;
@Component({
  selector: "cpoe-follow-up",
  templateUrl: "./follow-up.component.html",
  styleUrls: ["./follow-up.component.scss"],
})
export class FollowUpComponent implements OnInit {
  @ViewChild("appointmentCalendar", { static: false })
  appointmentCalendar: AppointmentCalendarComponent;
  @ViewChild("content", { static: true }) content: ElementRef;
  @Output() sendTemplateData = new EventEmitter();
  sections: any;
  isViewEnable: boolean = false;
  followUpDetail: string = "";
  @Input() item: FollowUpModel = new FollowUpModel();
  submitted = false;
  formGroup = new FormGroup({
    FollowUpAfter: new FormControl(null),
    Duration: new FormControl(null),
    Details: new FormControl(null),
  });
  modalReference: NgbModalRef;
  closeResult: string;
  hideTxt: boolean = true;
  @Input() cancelBtn: boolean = false;
  isFollowup: boolean;
  @Output() onCancelClick = new EventEmitter();
  @Output() sendData = new EventEmitter();
  @Output() OnSelectClick = new EventEmitter();
  @Output() onCloseClick = new EventEmitter<any>();
  durationData: CommonDropdownModel[] = [];
  constructor(
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public followUpService: FollowUpService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    public sharedService: SharedService
  ) { }

  ngOnInit() {
    this.patientConsultationSoapNotesService.isViewEnableForVisit.subscribe(
      (value) => {
        this.isViewEnable = value;
        if (value === null) {
          this.isViewEnable = false;
        } else {
          this.isViewEnable = value;
        }
      }
    );
    if (this.item) this.followUpDetail = this.item.followUpDetail;
    this.sharedService
      .getUOMList("uomTypeId eq 'DURATIONPERIOD'", "")
      .then((response: any) => {
        response.value.forEach((element) => {
          element.displayName = element.name;
        });
        this.durationData = response.value;
      });

    this.patientConsultationSoapNotesService.sectionDataSubject.subscribe(
      (value) => {
        this.sections = value;
      }
    );
  }
  public onDurationSelection(id) {
    this.item.duration = id;
  }
  onTextValueChange(field) {
    if (field.text == "followUpAfter" && field.value == "") {
      field.value = 0;
    }
    this.item[field.text] = field.value;
  }
  onCreate(event) { }

  public hideTextArea() {
    if (this.hideTxt) {
      this.hideTxt = false;
    } else this.hideTxt = true;
  }

  onCancel(isCancel, isSaveNext?: boolean) {
    if (isCancel) {
      if (this.followUpDetail != this.item.followUpDetail) {
        this.item.followUpDetail = this.followUpDetail;
      }
    }
    if (!isSaveNext) {
      this.onCancelClick.emit("followup");
    } else {
      this.onCancelClick.emit({ portletName: "followup", saveAndNext: true });
    }
  }

  save(event, isSaveNext?: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    this.item.status = "ACTIVE";
    this.item.patientId = this.patientConsultationSoapNotesService.patientId;
    this.item.visitNumberId =
      this.patientConsultationSoapNotesService.visitNumberId;
    this.item.appointmentId =
      this.patientConsultationSoapNotesService.appointmentId;
    this.item.visitTypeId =
      this.patientConsultationSoapNotesService.visitTypeId;
    this.item.doctorId = this.patientConsultationSoapNotesService.doctorId;
    this.item.facilityId = this.patientConsultationSoapNotesService.facilityId;
    if (this.item.id) {
      this.followUpService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.onCancel(false, isSaveNext);
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.followUpService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.onCancel(false, isSaveNext);
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }
  onScheduleAppointmentClick(event) {
    var scheduledDate;
    let button =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    if (this.durationData) {
      var duration = this.durationData.find((x) => x.id === this.item.duration);
      this.item.durationName = duration ? duration.name : "";
    }
    if (this.item.durationName.toLowerCase() === "day") {
      scheduledDate = moment(new Date())
        .add(this.item.followUpAfter, "days")
        .toDate();
    } else if (this.item.durationName.toLowerCase() === "month") {
      scheduledDate = moment(new Date())
        .add(this.item.followUpAfter, "months")
        .toDate();
    } else if (this.item.durationName.toLowerCase() === "year") {
      scheduledDate = moment(new Date())
        .add(this.item.followUpAfter, "year")
        .toDate();
    } else if (this.item.durationName.toLowerCase() === "week") {
      scheduledDate = moment(new Date())
        .add(this.item.followUpAfter, "week")
        .toDate();
    } else {
      scheduledDate = moment(new Date());
    }
    this.item.followUpDate = scheduledDate;
    this.isFollowup = true;
    SwalLoaderUtility.showLoader();
    this.appointmentCalendar.setAppointmentDate(
      scheduledDate,
      "consultationdashboard",
      this.patientConsultationSoapNotesService.patientId,
      this.patientConsultationSoapNotesService.doctorId,
      this.appointmentCalendar.item.facilityId,
      false
    );
  }

  childComponentRefresh(event) {
    // this.dashboardAppointmentChanges = !this.dashboardAppointmentChanges;
  }

  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }
}
