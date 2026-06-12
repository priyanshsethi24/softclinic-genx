import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { PatientConsultationSoapNotesService } from "../../../../../../lib/services/patient-consultation-soap-notes-service";
import { ReviewSystemModel } from "../../../../../../lib/models/review-system-model";
import { ReviewSystemService } from "../../../../../../lib/services/review-system-service";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";

@Component({
  selector: "cpoe-review-of-system-search",
  templateUrl: "./review-of-system-search.component.html",
  styleUrls: ["./review-of-system-search.component.scss"],
})
export class ReviewOfSystemSearchComponent implements OnInit {
  @Input() item: ReviewSystemModel = new ReviewSystemModel();
  hideTxt: boolean = true;
  reviewSystemDetail: string = "";
  formGroup = new FormGroup({
    Details: new FormControl(null),
  });
  @Input() cancelBtn: boolean = false;
  @Input() reviewOfSystem: string = "";
  @Output() onCancelClick = new EventEmitter();
  @Output() sendData = new EventEmitter();
  @Output() OnSelectClick = new EventEmitter();
  @Output() onCloseClick = new EventEmitter<any>();
  reviewOfSystemList = [];
  constructor(
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public reviewSystemService: ReviewSystemService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) {}

  ngOnInit() {
    if (this.item) this.reviewSystemDetail = this.item.reviewSystemDetail;
  }

  onCreate(event) {}

  public hideTextArea() {
    if (this.hideTxt) {
      this.hideTxt = false;
    } else this.hideTxt = true;
  }
  getData() {
    return this.reviewOfSystem;
  }

  reviewOfSystemChange(event) {
    this.sendData.emit(this.reviewOfSystem);
  }

  onCancel(isCancel, isSaveNext?: boolean) {
    if (isCancel) {
      if (this.reviewSystemDetail != this.item.reviewSystemDetail) {
        this.item.reviewSystemDetail = this.reviewSystemDetail;
      }
    }
    if (!isSaveNext) {
      this.onCancelClick.emit("reviewofsystems");
    } else {
      this.onCancelClick.emit({
        portletName: "reviewofsystems",
        saveAndNext: true,
      });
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

    if (isSaveNext === false) {
      this.item.id = event.id;
      this.item = event;
    }
    if (this.item.id) {
      this.reviewSystemService.update(this.item).then(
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
      this.reviewSystemService.create(this.item).then(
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
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  addCustomUser = (term) => ({ id: term, name: term });
}
