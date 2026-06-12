import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { SubjectiveObjectiveService } from "../../../../../../lib/services/subjective-objective-service";
import { SubjectiveObjectiveModel } from "../../../../../../lib/models/subjective-objective-model";
import momentImported from "moment";
const moment = momentImported;
import {
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { PatientConsultationSoapNotesService } from "../../../../../../lib/services/patient-consultation-soap-notes-service";
import { RejectedResponse } from "pck-api";
import { Moment } from "moment";
@Component({
  selector: "cpoe-objective-search",
  templateUrl: "./objective-search.component.html",
  styleUrls: ["./objective-search.component.scss"],
})
export class ObjectiveSearchComponent implements OnInit {
  @Input() item: SubjectiveObjectiveModel = new SubjectiveObjectiveModel();
  hideTxt: boolean = true;
  formGroup = new FormGroup({
    subjectiveDetails: new FormControl(null),
    objectiveDetails: new FormControl(null),
  });
  subjectiveDetail: string = "";
  objectiveDetail: string = "";
  @Input() cancelBtn: boolean = false;
  @Output() onCancelClick = new EventEmitter<any>();
  @Output() sendData = new EventEmitter();
  @Output() OnSelectClick = new EventEmitter();
  @Output() onCloseClick = new EventEmitter<any>();

  constructor(
    private subjectiveObjectiveService: SubjectiveObjectiveService,
    public common: CommonMethod,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService
  ) {}

  ngOnInit() {
    this.item.soapNotesDate = moment();
    var _time = new Date();
    this.item.soapNotesTime =
      (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
      ":" +
      (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
  }

  onCreate(event) {}

  public hideTextArea() {
    if (this.hideTxt) {
      this.hideTxt = false;
    } else this.hideTxt = true;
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
    this.item.visitTypeId =
      this.patientConsultationSoapNotesService.visitTypeId;
    this.item.appointmentId =
      this.patientConsultationSoapNotesService.appointmentId;
    this.item.doctorId = this.patientConsultationSoapNotesService.doctorId;
    this.item.facilityId = this.patientConsultationSoapNotesService.facilityId;
    if (isSaveNext === false) {
      this.item.id = event.id;
      this.item = event;
    }
    if (this.item.id) {
      this.subjectiveObjectiveService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          if (isSaveNext === false) {
            this.onCancel(true, isSaveNext);
          } else {
            this.onCancel(false, isSaveNext);
          }
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.subjectiveObjectiveService.create(this.item).then(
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
  addCustomUser = (term) => ({ id: term, name: term });

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onBackClick() {
    this.onCancelClick.emit();
  }
  onCancel(isCancel, isSaveNext?: boolean) {
    if (isCancel) {
      if (this.subjectiveDetail != this.item.subjectiveDetail) {
        this.item.subjectiveDetail = this.subjectiveDetail;
      }
      if (this.objectiveDetail != this.item.objectiveDetail) {
        this.item.objectiveDetail = this.objectiveDetail;
      }
    }
    if (!isSaveNext) this.onCancelClick.emit("objective/physicalexamination");
    else
      this.onCancelClick.emit({
        portletName: "objective/physicalexamination",
        saveAndNext: true,
      });
    // this.onCancelClick.emit("subjectiveObjective");
  }
}
