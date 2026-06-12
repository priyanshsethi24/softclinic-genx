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
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { AnalysisPlanService } from "../../../../../lib/services/analysis-plan-service";
import { AnalysisPlanModel } from "../../../../../lib/models/analysis-plan-model";
import { PatientConsultationSoapNotesService } from "../../../../../lib/services/patient-consultation-soap-notes-service";
import momentImported from "moment";
const moment = momentImported;
@Component({
  selector: "cpoe-assesment-plan",
  templateUrl: "./assesment-plan.component.html",
  styleUrls: ["./assesment-plan.component.scss"],
})
export class AssesmentPlanComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @Input() item: AnalysisPlanModel = new AnalysisPlanModel();
  formGroup = new FormGroup({
    Details: new FormControl(null),
  });
  modalReference: NgbModalRef;
  closeResult: string;
  hideTxt: boolean = true;
  @Input() cancelBtn: boolean = false;
  @Input() analysisPlanDetail: string = "";
  @Output() onCancelClick = new EventEmitter();
  @Output() sendData = new EventEmitter();
  @Output() OnSelectClick = new EventEmitter();
  @Output() onCloseClick = new EventEmitter<any>();
  @Output() sendTemplateData = new EventEmitter();
  sections: any;
  assesmentList = [];
  id: string;
  pid: string;
  vid: string;
  isViewEnable: boolean = false;
  constructor(
    public modalService: NgbModal,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public analysisPlanService: AnalysisPlanService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) {}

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
    this.item.soapNotesDate = moment();
    var _time = new Date();
    this.item.soapNotesTime =
      (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
      ":" +
      (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());

    this.patientConsultationSoapNotesService.sectionDataSubject.subscribe(
      (value) => {
        this.sections = value;
      }
    );
  }

  onCreate(event) {}

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  public openContent(content, event) {
    if (!event) {
      this.modalReference.close();
    } else {
      this.modalReference = this.modalService.open(content, {
        size: "xl",
        windowClass: "modal-holder",
        centered: true,
      });
      this.modalReference.result.then(
        () => {
          event = false;
        },
        () => {}
      );
    }
  }
  public hideTextArea() {
    if (this.hideTxt) {
      this.hideTxt = false;
    } else this.hideTxt = true;
  }

  onCancel(isCancel, isSaveNext?: boolean) {
    if (isCancel) {
      if (this.analysisPlanDetail != this.item.analysisPlanDetail) {
        this.item.analysisPlanDetail = this.analysisPlanDetail;
      }
    }
    if (!isSaveNext) {
      this.onCloseClick.emit("assessmentandplan");
    } else {
      this.onCloseClick.emit({
        portletName: "assessmentandplan",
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

    if (this.item.id) {
      this.analysisPlanService.update(this.item).then(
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
      this.analysisPlanService.create(this.item).then(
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

  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }
}
