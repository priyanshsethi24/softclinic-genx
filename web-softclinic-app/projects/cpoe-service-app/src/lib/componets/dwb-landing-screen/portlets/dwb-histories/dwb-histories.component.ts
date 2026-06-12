import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
} from "@angular/core";
import {
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  PreviewService,
  ResourceTranslationService,
} from "pck-general-components";
import { FormControl, FormGroup } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { ActivatedRoute, Router } from "@angular/router";
import { DomSanitizer } from "@angular/platform-browser";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import momentImported from "moment";
import { PatientConsultationSoapNotesService } from "../../../../../lib/services/patient-consultation-soap-notes-service";
import { SoapNotesHistroyModel } from "../../../../../lib/models/soap-notes-histroy-model";
import { SoapNotesHistroyService } from "../../../../../lib/services/soap-notes-histroy-service";
import { SharedService } from "../../../../services/shared.service";

const moment = momentImported;
@Component({
  selector: "cpoe-dwb-histories",
  templateUrl: "./dwb-histories.component.html",
  styleUrls: ["./dwb-histories.component.scss"],
})
export class DWBHistoriesComponent implements OnInit, OnChanges {
  @Input() item: SoapNotesHistroyModel = new SoapNotesHistroyModel();
  users = [];
  @Output() OnSelectClick = new EventEmitter();
  @Output() sendTemplateData = new EventEmitter();
  sections: any;
  public notesTemplatelistComponent: MatSelectComponent;
  text: string = "Patient-Soap-Notes";
  previewDisabled: boolean = false;
  picklistPastMedicalHistory: Array<any> = [];
  picklistProcedureHistory: Array<any> = [];
  picklistFamilyHistory: Array<any> = [];
  picklistSocialHistory: Array<any> = [];
  picklistPregnancyHistory: Array<any> = [];
  pastMedicalHistoryLabel: string;
  procedureHistoryLabel: string;
  familyHistoryLabel: string;
  socialHistoryLabel: string;
  pregnancyHistoryLabel: string;
  historySummaryLabel: string;
  selectedUserIds: number[];
  @Input() itemHistory: SoapNotesHistroyModel = new SoapNotesHistroyModel();

  selectedPastMedicalHistoryIds: string;
  selectedProcedureHistoryIds: string;
  selectedFamilyHistoryIds: string;
  selectedSocialHistoryIds: string;
  selectedPregnancyHistoryIds: string;
  OnChangeclicked: boolean = false;
  @Output() onCancelClick = new EventEmitter();
  historyHeight: string;
  // intervalId: any;
  medicalDetail: string = "";
  familyDetail: string = "";
  socialDetail: string = "";
  Medical: string = "";
  Family: string = "";
  Social: string = "";
  surgicalHistory: string = "";
  isViewEnable: boolean = false;
  formGroup = new FormGroup({
    PastMedicalHistory: new FormControl(null),
    FamilyHistory: new FormControl(null),
    SocialHistory: new FormControl(null),
    SurgicalHistory: new FormControl(null),
  });

  addCustomUser = (term) => ({ id: term, name: term });
  addPastMedicalHistoryTemp = (term) => ({ id: term, name: term });
  addProcedureHistoryTemp = (term) => ({ id: term, name: term });
  addFamilyHistoryTemp = (term) => ({ id: term, name: term });
  addSocialHistoryTemp = (term) => ({ id: term, name: term });
  addPregnancyHistoryTemp = (term) => ({ id: term, name: term });

  constructor(
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private soapNotesHistroyService: SoapNotesHistroyService,
    private route: ActivatedRoute,
    public sanitizer: DomSanitizer,
    public modalService: NgbModal,
    public previewService: PreviewService,
    public common: CommonMethod,
    public sharedService: SharedService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    this.OnChangeclicked = true;
  }
  ngAfterViewInit(): void {}

  get f() {
    return this.formGroup.controls;
  }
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

    this.historyHeight = "180px";
    this.pastMedicalHistoryLabel = this.translationService.translate(
      "DWB-Histories.picklistPastMedicalHistory"
    );
    this.procedureHistoryLabel = this.translationService.translate(
      "DWB-Histories.picklistProcedureHistory"
    );
    this.familyHistoryLabel = this.translationService.translate(
      "DWB-Histories.picklistFamilyHistory"
    );
    this.socialHistoryLabel = this.translationService.translate(
      "DWB-Histories.picklistSocialHistory"
    );
    this.pregnancyHistoryLabel = this.translationService.translate(
      "DWB-Histories.picklistPregnancyHistory"
    );
    this.historySummaryLabel = this.translationService.translate(
      "DWB-Histories.historySummaryLabel"
    );
    this.Medical = this.translationService.translate("DWB.Medical");
    this.Family = this.translationService.translate("DWB.Family");
    this.Social = this.translationService.translate("DWB.Social");

    this.patientConsultationSoapNotesService.sectionDataSubject.subscribe(
      (value) => {
        this.sections = value;
      }
    );
  }

  onSummaryClick() {
    this.previewDisabled = false;
  }
  getPastMedicalHistoryData() {
    return JSON.stringify(this.selectedPastMedicalHistoryIds);
  }
  getProcedureHistoryData() {
    return JSON.stringify(this.selectedProcedureHistoryIds);
  }
  getFamilyHistoryData() {
    return JSON.stringify(this.selectedFamilyHistoryIds);
  }
  getSocialHistoryData() {
    return JSON.stringify(this.selectedSocialHistoryIds);
  }
  getPastPregnancyHistoryData() {
    return JSON.stringify(this.selectedPregnancyHistoryIds);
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
    this.item.facilityId = this.itemHistory.facilityId;
    if (this.item.id) {
      this.sharedService.patienConsultationSoapNoteModel.subscribe(
        (modelData) => {
          this.item.patientConsultationSoapNotes = modelData;
        }
      );
      if (
        "INPATIENT" === this.item.patientConsultationSoapNotes.visitTypeId &&
        true === this.item.patientConsultationSoapNotes.isGenerateNewRoundNote
      ) {
        this.soapNotesHistroyService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            this.onBackClick(false, isSaveNext);
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      } else {
        this.soapNotesHistroyService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            this.onBackClick(false, isSaveNext);
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      }
    } else {
      this.sharedService.patienConsultationSoapNoteModel.subscribe(
        (modelData) => {
          this.item.patientConsultationSoapNotes = modelData;
        }
      );
      this.soapNotesHistroyService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.onBackClick(false, isSaveNext);
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onBackClick(isCancel, isSaveNext?: boolean) {
    if (isCancel) {
      if (this.medicalDetail != this.item.medicalDetail) {
        this.item.medicalDetail = this.medicalDetail;
      }
      if (this.familyDetail != this.item.familyDetail) {
        this.item.familyDetail = this.familyDetail;
      }
      if (this.socialDetail != this.item.socialDetail) {
        this.item.socialDetail = this.socialDetail;
      }
      if (this.surgicalHistory != this.item.surgicalHistory) {
        this.item.surgicalHistory = this.surgicalHistory;
      }
    }
    if (isSaveNext)
      this.onCancelClick.emit({ portletName: "Histories", saveAndNext: true });
    else this.onCancelClick.emit("Histories");
  }
  applyStyles() {
    const styles = { height: this.historyHeight };
    return styles;
  }
  onTabClick(event) {
    if (event.tab.textLabel == "History Summary") {
      this.historyHeight = "360px";
    } else {
      this.historyHeight = "180px";
    }
  }
  OnDivClick() {
    this.OnSelectClick.emit();
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }

  ngOnDestroy(): void {
    // clearInterval(this.intervalId);
  }
}
