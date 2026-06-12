import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { SentenceBuilderService } from "../../../../../lib/services/sentence-builder-service";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import {
  CommonDropdownModel,
  CommonMethod,
  EntityModel,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { NotesQuestionnaireService } from "../../../../../lib/services/notes-questionnaire-service";
import { PatientConsultationSoapNotesService } from "../../../../../lib/services/patient-consultation-soap-notes-service";
import { RejectedResponse } from "pck-api";
import {
  DynemicModel,
  PortletDetails,
} from "../../../../../lib/models/patient-consultation-soap-notes-model";

import momentImported from "moment";
import { DatePipe } from "@angular/common";
import { DrawingPadComponent } from "../drawing-pad/drawing-pad.component";
import { PatientConsultationSoapNotesEntryComponent } from "../../patient-consultation-soap-notes-entry/patient-consultation-soap-notes-entry.component";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { TemplatesectionService } from "../../../../services/templatesection-service";
import { SharedService } from "../../../../services/shared.service";
import { faEraser } from "@fortawesome/free-solid-svg-icons";
import { NgxSpinnerService } from "ngx-spinner";
import { DynamicPortletViewModalComponent } from "./dynamic-portlet-view-modal/dynamic-portlet-view-modal.component";

const moment = momentImported;
@Component({
  selector: "cpoe-dynemic-portlet",
  templateUrl: "./dynemic-portlet.component.html",
  styleUrls: ["./dynemic-portlet.component.scss"],
})
export class DynemicPortletComponent implements OnInit {
  faEraser = faEraser;
  @ViewChild("listValues", { static: false })
  public listValuesComponent: MatSelectComponent;
  @ViewChild("notesTemplatelist")
  public notesTemplatelistComponent: MatSelectComponent;
  @ViewChild("employeelist") public employeelistComponent: MatSelectComponent;
  @ViewChild(PatientConsultationSoapNotesEntryComponent)
  pat: PatientConsultationSoapNotesEntryComponent;
  @ViewChild(DrawingPadComponent) drawing: DrawingPadComponent;
  @Output() sendTemplateData = new EventEmitter();
  @ViewChild("dynemicView", { static: true })
  dynemicViewModalContent: TemplateRef<any>;
  sections: any;
  templateDataValue: any;
  modalReference: NgbModalRef;
  //item: PatientConsultationSoapNotesModel = new PatientConsultationSoapNotesModel();
  dropdownSettings: IDropdownSettings = {};
  ShowFilter = true;
  showAll = false;
  freeText: string;
  showText: boolean = false;
  showMulti: boolean = false;
  showCalender: boolean = false;
  questionAnswer: string;
  answerType: any;
  speciality: any;
  dynemicTableData: any;
  @Input() questionAnswerData: any;
  @Input() multipleQuestionAnswerData: DynemicModel[] = [];
  @Input() showListValue: boolean = false;
  @Input() questionName: any;
  @Input() tempId: any;
  portletNameId: any;
  nextportletNameId: any;
  questionList: CommonDropdownModel[] = [];
  portletId: string;
  templateId: any;
  specialityId: any;
  primaryConsultantData: CommonDropdownModel[] = [];
  @Output() onCancelClick = new EventEmitter();
  itemDynemic: DynemicModel = new DynemicModel();
  portletDetails: PortletDetails = new PortletDetails();
  formGroup = new FormGroup({
    QuestionAnswer: new FormControl(null),
    FreeText: new FormControl(null),
    ListValues: new FormControl(null),
    Calender: new FormControl(null),
    SpecialityId: new FormControl(null),
    // Custom: new FormControl(null)
  });
  isDoctor: boolean = false;
  isEmplyee: boolean = false;
  isService: boolean = false;
  isItem: boolean = false;
  isCustom: boolean = false;
  dateValue: any;
  inputvalue: any;
  selectedtemplatejson: any;
  portletsIds: any;
  res: any;
  data: EntityModel[] = [];
  isViewEnable: boolean = false;
  @Input() datafacilityId: string;
  intervalId: any;
  @Input() item;
  @Input() dynemicDataValue: any;
  isView: boolean = false;
  soapNoteData: any[] = [];
  sectionDetails: any;
  hideAction: boolean = false;
  portlets: any;
  doctorvalue: [] = [];
  displayValues: any[] = [];
  selectedDate: Date | null = null;
  selectedTime: string | null = null;
  isDataEdited: boolean = false;
  isEditDataFound: boolean = false;
  isClearButtonClicked: boolean = false;
  itemdata: any;

  tableData: any;
  selectedData: any[] = [];

  constructor(
    public sentenceBuilderService: SentenceBuilderService,
    public notesQuestionnaireService: NotesQuestionnaireService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public templatesectionService: TemplatesectionService,
    public sharedService: SharedService,
    private spinner: NgxSpinnerService,
    private modalService: NgbModal
  ) {}

  ngOnInit() {
    this.itemdata = this.item;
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
    this.notesQuestionnaireService.fetchOdata("", "").then((response: any) => {
      this.questionList = response.value;
    });
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "answerOrResponse",
      textField: "answerOrResponse",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 10,
      allowSearchFilter: this.ShowFilter,
    };
    // this.patientConsultationSoapNotesService.isNewGenrateRounNote.subscribe((value: boolean) => {
    //   this.item.isGenerateNewRoundNote = value;
    // })
    this.patientConsultationSoapNotesService.sectionDataSubject.subscribe(
      (value) => {
        this.sections = value;
      }
    );

    this.patientConsultationSoapNotesService.portletId.subscribe((value) => {
      var datas = value;
      if (datas) {
        var details = datas.split("dy-");
        this.portletId = details[1];
      }
      // if(//   this.portletId &&
      //   this.portletId === "f60afa4f-6932-4f78-8049-671dab10a4b0"
      // ) {
      //   this.intervalId = setInterval(() => {
      //     this.item = new Object();
      //     this.item.soapNotesDate = moment();
      //     var _time = new Date();
      //     this.item.soapNotesTime =
      //       (_time.getHours() < 10
      //         ? "0" + _time.getHours()
      //         : _time.getHours()) +
      //       ":" +
      //       (_time.getMinutes() < 10
      //         ? "0" + _time.getMinutes()
      //         : _time.getMinutes());
      //     this.item.status = "ACTIVE";
      //     this.item.patientId =
      //       this.patientConsultationSoapNotesService.patientId;
      //     this.item.visitNumberId =
      //       this.patientConsultationSoapNotesService.visitNumberId;
      //     this.item.appointmentId =
      //       this.patientConsultationSoapNotesService.appointmentId;
      //     this.item.visitTypeId =
      //       this.patientConsultationSoapNotesService.visitTypeId;
      //     this.item.doctorId =
      //       this.patientConsultationSoapNotesService.doctorId;
      //     if(this.sections != null && this.sections != undefined) {
      //       const sectionValue = this.sections.find(
      //         (x) => x.id === "f60afa4f-6932-4f78-8049-671dab10a4b0"
      //       );

      //       if(sectionValue) {
      //         this.item.id = this.patientConsultationSoapNotesService.id;
      //         this.item.templateId = this.templateId;
      //         this.portletsIds = [];
      //         this.selectedtemplatejson.forEach((element) => {
      //           this.portletsIds.push(element.id);
      //         });
      //         this.item.portletsIds = JSON.stringify(this.portletsIds);
      //         this.portletDetails = new PortletDetails();
      //         this.portletDetails.dynemicPortletValue = [];
      //         this.item.portletDetails = [];
      //         this.portletDetails.portletId = this.portletId;
      //         this.questionAnswerData.forEach((element) => {
      //           this.itemDynemic = new DynemicModel();
      //           this.itemDynemic.question = element.question;
      //           this.itemDynemic.answer = element.answer;
      //           this.itemDynemic.sentenceToAppears = element.sentenceToAppears;
      //           this.portletDetails.dynemicPortletValue.push(this.itemDynemic);
      //         });

      //         const allAnswersEmpty =
      //           this.portletDetails.dynemicPortletValue.every(
      //             (item) =>
      //               !item.answer ||
      //               (item.answer.length === 0 && item.answer == "")
      //           );

      //         if(allAnswersEmpty) {
      //           return;
      //         }

      //         this.portletDetails.dynemicPortletValue = JSON.stringify(
      //           this.portletDetails.dynemicPortletValue
      //         );
      //         this.item.portletDetails.push(this.portletDetails);
      //         if(this.patientConsultationSoapNotesService.id) {
      //           this.patientConsultationSoapNotesService
      //             .update(this.item)
      //             .then((response) => {});
      //         } else {
      //           this.patientConsultationSoapNotesService
      //             .create(this.item)
      //             .then((response) => {
      //               this.patientConsultationSoapNotesService.id = response.id;
      //             });
      //         }
      //       }
      //     }
      //   }, 60000);
      // }
    });
    this.patientConsultationSoapNotesService.sendPortletData.subscribe(
      (value) => {
        this.templateDataValue = value;
        if (this.templateDataValue) {
          if (this.templateDataValue) {
            this.item.portletDetails = new PortletDetails();
            this.templateDataValue.forEach((ele) => {
              this.speciality = ele.subListValueType;
              var subList = JSON.parse(ele.subListValue);
              if (ele.subListValueType === "DOCTOR") {
                this.isDoctor = true;
                this.isEmplyee = false;
                this.isService = false;
                this.isItem = false;
                this.isCustom = false;
                var data = subList.map((x) => x.id);
                this.sharedService
                  .getEmployeeBySpeciality(data)
                  .then((doctor: any) => {
                    this.doctorvalue = doctor.map((x) => x.name);
                  });
              }
              if (ele.subListValueType === "EMPLOYEE") {
                this.isEmplyee = true;
                this.isDoctor = false;
                this.isService = false;
                this.isItem = false;
                this.isCustom = false;
                var data = subList.map((x) => x.id);
                this.sharedService
                  .getEmployeeByTypes(data)
                  .then((employee: any) => {});
              }
              if (ele.subListValueType === "SERVICE") {
                this.isService = true;
                this.isEmplyee = false;
                this.isDoctor = false;
                this.isItem = false;
                this.isCustom = false;
                var data = subList.map((x) => x.id);
                this.sharedService
                  .getServicesByTypes(data)
                  .then((service: any) => {});
              }
              if (ele.subListValueType === "ITEM") {
                this.isItem = true;
                this.isService = false;
                this.isEmplyee = false;
                this.isDoctor = false;
                this.isCustom = false;
                var data = subList.map((x) => x.id);
                this.sharedService
                  .getItemsByTypes(data)
                  .then((item: any) => {});
              }
              // if(ele.subListValueType === "CUSTOMIZED") {
              //   subList.forEach((element) => {
              //     this.portletDetails.specialityId = element.displayName;
              //     this.portletDetails.specialityType = ele.subListValueType;
              //     this.specialityId = element.displayName;
              //     this.speciality = ele.subListValueType;;
              //   });
              //   this.isDoctor = false;
              //   this.isEmplyee = false;
              //   this.isService = false;
              //   this.isItem = false;
              //   this.isCustom = true;
              // }
              if (
                ele.subListValueType === null ||
                ele.subListValueType === ""
              ) {
                this.isDoctor = false;
                this.isEmplyee = false;
                this.isService = false;
                this.isItem = false;
                this.isCustom = false;
              }
            });
          }
        }
      }
    );
  }

  onTextValueChange(field) {
    // this.portletDetails.specialityId = field.value;
  }

  getDateTime(): Date | null {
    if (this.selectedDate && this.selectedTime) {
      const [hours, minutes] = this.selectedTime.split(":").map(Number);
      const dateTime = new Date(this.selectedDate);
      dateTime.setHours(hours, minutes);
      return dateTime;
    }
    return null;
  }

  dateInput(value) {
    if (value) {
      this.dateValue = value;
    }
  }
  onChangeAnswer(event, isChecked) {
    var obj = new EntityModel();
    obj.name = event;
    obj.checked = isChecked.target.checked;
    if (this.data.length > 0) {
      if (this.data.find((x) => x.name === event)) {
        if (this.data.find((x) => x.name === event).name === event) {
          this.data.find((x) => x.name === event).checked =
            isChecked.target.checked;
        } else {
          this.data.push(obj);
        }
      } else {
        this.data.push(obj);
      }
    } else {
      this.data.push(obj);
    }
    return isChecked.target.checked;
  }
  onChangeSubAnswer(event) {
    return (event.target as HTMLInputElement).checked;
  }

  dynemicTableSave(event) {
    if (event && event == "Clear") {
      this.tableData = null;
    } else {
      this.tableData = event;
    }
  }

  save(event, isSaveNext?: boolean, hidePortlet?: boolean, isView?: boolean) {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');

    // let buttonElement =
    //   event.srcElement.disabled === undefined
    //     ? event.srcElement.parentElement
    //     : event.srcElement;
    // buttonElement.setAttribute("disabled", true);
    this.isDataEdited = false;
    this.item = new Object();
    if (this.drawing?.canvasWhiteboardComponent) {
      this.drawing.canvasWhiteboardComponent.shouldDownloadDrawing = false;
      this.drawing.canvasWhiteboardComponent.saveLocal();
    }
    this.item.soapNotesDate = moment();
    var _time = new Date();
    this.item.soapNotesTime =
      (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
      ":" +
      (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
    this.item.status = "ACTIVE";
    this.item.patientId = this.itemdata.patientId; //this.patientConsultationSoapNotesService.patientId;
    this.item.visitNumberId = this.itemdata.visitNumberId; //this.patientConsultationSoapNotesService.visitNumberId;
    this.item.appointmentId = this.itemdata.appointmentId; //this.patientConsultationSoapNotesService.appointmentId;
    this.item.visitTypeId = this.itemdata.visitTypeId; //this.patientConsultationSoapNotesService.visitTypeId;
    this.item.doctorId = this.itemdata.doctorId; //this.patientConsultationSoapNotesService.doctorId;
    this.item.soapNoteType = this.itemdata.soapNoteType;
    this.item.serialized = this.itemdata.serialized;
    this.item.roundNo = this.itemdata.roundNo;
    this.item.facilityId = this.itemdata.facilityId;
    this.item.isGenerateNewRoundNote = this.itemdata.isGenerateNewRoundNote;
    //this.patientConsultationSoapNotesService.isNewHid.next(false);
    this.patientConsultationSoapNotesService.isNewGenrateRounNote.next(false);

    if (this.datafacilityId) {
      this.item.facilityId = this.datafacilityId;
    }
    this.item.id = this.patientConsultationSoapNotesService.id;
    this.item.templateId = this.templateId;
    this.portletsIds = [];

    this.selectedtemplatejson.forEach((element) => {
      this.portletsIds.push(element.id);
    });
    this.item.portletsIds = JSON.stringify(this.portletsIds);
    this.portletDetails = new PortletDetails();
    this.portletDetails.dynemicPortletValue = [];
    this.item.portletDetails = [];
    this.portletDetails.portletId = this.portletId;
    this.portletDetails.specialityId = this.specialityId;
    this.portletDetails.specialityType = this.speciality;
    this.questionAnswerData.forEach((element) => {
      if (this.tableData === null || this.tableData === undefined) {
        this.itemDynemic = new DynemicModel();
        this.itemDynemic.question = element.question;
        this.itemDynemic.answer = element.answer;
        this.itemDynemic.sentenceToAppears = element.sentenceToAppears;
        this.portletDetails.dynemicPortletValue.push(this.itemDynemic);
      } else {
        if (
          element.notesQuestionnaire &&
          element.notesQuestionnaire.length > 0
        ) {
          element.notesQuestionnaire.forEach((table) => {
            if (table.responseType.toLowerCase() != "table") {
              this.itemDynemic = new DynemicModel();
              this.itemDynemic.question = element.question;
              this.itemDynemic.answer = element.answer;
              this.itemDynemic.sentenceToAppears = element.sentenceToAppears;
              this.portletDetails.dynemicPortletValue.push(this.itemDynemic);
            } else {
              const rowHeaders = table.rowHeader;
              const colHeaders = table.colHeader;
              const tableId = table.id;
              if (this.tableData && this.tableData.length > 0) {
                this.tableData.forEach((row, rowIndex) => {
                  const answersArray: string[] = [];
                  // answersArray.push(rowHeaders[rowIndex] || "");
                  row.forEach((answer, colIndex) => {
                    answersArray.push(answer ? answer : "");
                  });
                  this.itemDynemic = new DynemicModel();
                  this.itemDynemic.question = tableId;
                  this.itemDynemic.answer =
                    answersArray.length > 0 ? answersArray : [null];
                  this.itemDynemic.sentenceToAppears = colHeaders;
                  this.itemDynemic.rowHeader = rowHeaders;

                  this.portletDetails.dynemicPortletValue.push(
                    this.itemDynemic
                  );
                });
              }
            }
          });
        }
      }
    });

    // const allAnswersEmpty = this.portletDetails.dynemicPortletValue.every(item => {
    //   const questionAnsDatafound = this.questionAnswerData.find(x => x.question == item.question)
    //   let responeType = '';
    //   if(questionAnsDatafound) {
    //     const found = questionAnsDatafound.notesQuestionnaire.find(x => x.id == item.question)
    //     if(found) {
    //       responeType = found.responseType;
    //     }
    //   }
    //   if(responeType != null && responeType != 'MULTIPLEANSWERS') {
    //     if (!item.answer || (item.answer.length === 0 && item.answer == "")) {
    //       return true;
    //     }
    //     else {
    //       return false;
    //     }
    //   }
    //   else {
    //     if (this.isEditDataFound == false && item.sentenceToAppears.length > 0 && !item.sentenceToAppears.some(x => x.checked == true)) {
    //       return true
    //     }
    //     else {
    //       return false;
    //     }
    //   }
    // }
    // );

    const allAnswersEmpty = this.portletDetails.dynemicPortletValue.every(
      (item) => {
        const questionAnsDatafound = this.questionAnswerData.find(
          (x) => x.question === item.question
        );
        let responseType =
          questionAnsDatafound?.notesQuestionnaire.find(
            (x) => x.id === item.question
          )?.responseType || "";

        if (responseType !== "MULTIPLEANSWERS") {
          return !item.answer || item.answer.length === 0;
        } else {
          return (
            this.isEditDataFound === false &&
            (item.sentenceToAppears.length == 0 ||
              (item.sentenceToAppears.length > 0 &&
                !item.sentenceToAppears.some((x) => x.checked)))
          );
        }
      }
    );

    if (allAnswersEmpty && this.isClearButtonClicked == false) {
      if (isSaveNext) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("DWB.PortletValidation")
        );
      }
      // (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.portletDetails.dynemicPortletValue = JSON.stringify(
      this.portletDetails.dynemicPortletValue
    );
    this.item.portletDetails.push(this.portletDetails);
    this.item.isGenerateNewRoundNote = true;
    if (this.patientConsultationSoapNotesService.id) {
      this.patientConsultationSoapNotesService.update(this.item).then(
        (response) => {
          this.item.isGenerateNewRoundNote = false;
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          if (isView) {
            this.openViewModal();
          } else if (hidePortlet == false || hidePortlet == undefined) {
            this.onCancel(false, isSaveNext, hidePortlet);
          } else {
            this.onCancel(false, true, hidePortlet);
          }
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.patientConsultationSoapNotesService.create(this.item).then(
        (response) => {
          this.patientConsultationSoapNotesService.id = response.id;
          this.item.isGenerateNewRoundNote = false;
          this.patientConsultationSoapNotesService.isNewGenrateRounNote.next(
            false
          );
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          if (isView) {
            this.openViewModal();
          } else if (hidePortlet == false || hidePortlet == undefined) {
            this.onCancel(false, isSaveNext, hidePortlet);
          } else {
            this.onCancel(false, true, hidePortlet);
          }
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }
  onDateValueChange(event, fieldIndex) {}

  shouldShowViewButton(): boolean {
    return this.item.visitTypeId == "OUTPATIENT";
  }

  onViewClick(isView, event) {
    if (this.item.visitTypeId == "OUTPATIENT") {
      // Save data first, then open view modal
      this.save(event, false, false, true);
    }
  }

  private openViewModal() {
    const modalRef = this.modalService.open(DynamicPortletViewModalComponent, {
      size: "lg",
      backdrop: "static",
    });
    modalRef.componentInstance.patientId = this.item.patientId;
    modalRef.componentInstance.portletName =
      this.sectionDetails?.displayName || "Portlet";
    modalRef.componentInstance.templateId = this.templateId;
    modalRef.componentInstance.visitTypeId = this.item.visitTypeId;
    modalRef.componentInstance.portletId = this.portletId;
  }

  onCancel(isCancel, isSaveNext?: boolean, isHidePortlet?: boolean) {
    // clearInterval(this.intervalId);
    this.data = [];
    this.isDataEdited = false;
    // if(isCancel) {
    //   if(this.reviewSystemDetail != this.item.reviewSystemDetail) {
    //     this.item.reviewSystemDetail = this.reviewSystemDetail;
    //   }
    // }
    if (!isSaveNext) this.onCancelClick.emit("dynemicPortlet");
    else {
      this.onCancelClick.emit({
        portletName: this.portletNameId,
        saveAndNext: true,
        portletSwitch: isHidePortlet,
      });
      //this.patientConsultationSoapNotesService.isNewHid.next(false);

      //this.patientConsultationSoapNotesService.isNewGenrateRounNote.next(false);
    }

    // this.onCancelClick.emit("dynemicPortlet");
  }
  bindData(id, value, templateId, itemData: boolean = false) {
    if (typeof value === "string") {
      value = JSON.parse(value);
    } else {
      value = value;
    }
    this.spinner.show("dynemicPortletSpinner");
    this.questionAnswerData = [];
    if (id) {
      this.templatesectionService.getTemplateSection(id).then((res) => {
        this.sectionDetails = res;
        if (res && res.enableDataView === false) {
          this.hideAction = true;
        } else {
          this.hideAction = false;
        }
      });
    }
    if (value && value.length == 0) {
      this.isEditDataFound = false;
      this.isClearButtonClicked = false;
    } else {
      this.isEditDataFound = true;
    }
    if (value && value.length === 0 && this.dynemicDataValue.length >= 1) {
      value = this.dynemicDataValue;
      if (templateId == undefined) {
        // window.location.reload();
        this.spinner.hide("dynemicPortletSpinner");
      } else {
        this.templateId = templateId;
        this.portletId = id;
        this.sentenceBuilderService
          .getbysectionorblockid(id, templateId)
          .then((responseSentence) => {
            if (value.speciality != null && value.speciality != undefined) {
              this.portletDetails.specialityId = value.speciality;
              this.portletDetails.specialityType = value.specialityType;
            } else {
              this.portletDetails.specialityId = null;
            }
            this.questionAnswerData = [
              ...new Map(
                responseSentence.map((item) => [item["question"], item])
              ).values(),
            ];
            if (this.questionAnswerData.length > 0) {
              this.questionAnswerData.forEach((element) => {
                if (value && value.length === 0) {
                  element.sentenceToAppears.sort((a, b) => a.srno - b.srno);
                  element.sentenceToAppears.forEach((answerStatus) => {
                    answerStatus.checked = false;
                    answerStatus.sentenceToAppearChildren.sort(
                      (a, b) => a.srno - b.srno
                    );
                    answerStatus.sentenceToAppearChildren.forEach(
                      (subAnswerStatus) => {
                        subAnswerStatus.checked = false;
                      }
                    );
                  });
                }
                element.notesQuestionnaire.forEach((elementNotesQue) => {
                  elementNotesQue.answerResponseDetails.sort(
                    (a, b) => a.sno - b.sno
                  );
                  elementNotesQue.answerResponseDetails.forEach(
                    (elementChildResponseDetail) => {
                      elementChildResponseDetail.childResponseDetail.sort(
                        (a, b) => a.sno - b.sno
                      );
                    }
                  );
                  if (elementNotesQue.responseListValues != null) {
                    if (elementNotesQue.responseListValues === "YESNO") {
                      element.sentenceToAppears.push("Yes");
                      element.sentenceToAppears.push("No");
                    } else if (
                      elementNotesQue.responseListValues === "TRUEFALSE"
                    ) {
                      element.sentenceToAppears.push("True");
                      element.sentenceToAppears.push("False");
                    } else if (
                      elementNotesQue.responseListValues === "POSITIVENEGATIVE"
                    ) {
                      element.sentenceToAppears.push("Positive");
                      element.sentenceToAppears.push("Negative");
                    } else {
                      element.sentenceToAppears.push("Normal");
                      element.sentenceToAppears.push("Abnormal");
                    }
                  }

                  if (value && value.length > 0) {
                    value.forEach((val) => {
                      val.forEach((datas) => {
                        // Check if it's a UUID format (contains hyphens) or a name
                        const isUUID =
                          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
                            datas.question
                          );

                        if (!isUUID) {
                          // It's a name, find the matching question and assign its ID
                          const quest = this.questionList.find(
                            (x) => x.name === datas.question
                          );
                          if (quest) {
                            datas.question = quest.id;
                          }
                        }
                        // If it's already a UUID, keep it as is
                      });
                    });
                  }

                  if (value && value.length > 0) {
                    this.questionList.forEach((que) => {
                      value.forEach((val) => {
                        val.forEach((datas) => {
                          if (que.id === datas.question) {
                            datas.question = que.displayName;
                          }
                        });
                      });
                    });
                    //"MULTIPLEANSWERS"
                    // if (
                    //   value.find(
                    //     (x) =>
                    //       (x.find(
                    //         (y) => y.question === elementNotesQue.displayName
                    //       ) != undefined
                    //         ? x.find(
                    //             (y) =>
                    //               y.question === elementNotesQue.displayName
                    //           ).question === elementNotesQue.displayName
                    //         : false) &&
                    //       elementNotesQue.responseType === "MULTIPLEANSWERS"
                    //   )
                    // )
                    value.forEach((ansData) => {
                      ansData.forEach((dataValue) => {
                        // var data = dataValue.find(
                        //   (x) => x.question === elementNotesQue.displayName
                        // );
                        if (
                          dataValue != undefined &&
                          dataValue.question === elementNotesQue.displayName &&
                          elementNotesQue.responseType === "MULTIPLEANSWERS"
                        ) {
                          // var ans = dataValue.find((x) => x);
                          element.answer = ansData.find(
                            (x) => x.question === elementNotesQue.displayName
                          ).answer;
                          // value.forEach((ans) => {
                          //   ans.forEach((data) => {
                          //     if ((data.question === elementNotesQue.displayName) && elementNotesQue.responseType === "MULTIPLEANSWERS") {
                          //       element.answer = ans.find(x => x.question === elementNotesQue.displayName).answer;
                          //     }
                          //   });
                          // element.answer = value.find(x => x.find(y => y.question === elementNotesQue.displayName)).answer;
                          if (
                            Array.isArray(dataValue.sentenceToAppears) &&
                            element.sentenceToAppearList === undefined
                          ) {
                            element.sentenceToAppearList = ansData.find(
                              (x) => x.question === elementNotesQue.displayName
                            ).sentenceToAppears; //.split(',');
                            element.sentenceToAppearList.forEach((child) => {
                              child?.sentenceToAppearChildren?.forEach(
                                (childItem) => {
                                  childItem.name = child.answerOrResponse;
                                  this.data.push(childItem);
                                }
                              );
                            });
                            element.sentenceToAppears =
                              element.sentenceToAppearList;
                          } else if (
                            dataValue.sentenceToAppearList != undefined &&
                            Array.isArray(dataValue.sentenceToAppearList)
                          ) {
                            element.sentenceToAppearList = ansData.find(
                              (x) => x.question === elementNotesQue.displayName
                            ).sentenceToAppearList; //.split(',');
                            // value.forEach((sen) => {
                            //   if(sen.question === elementNotesQue.displayName) {
                            //     element.sentenceToAppearList = value.question;
                            //   }
                            // });
                            element.sentenceToAppearList.forEach((child) => {
                              child?.sentenceToAppearChildren?.forEach(
                                (childItem) => {
                                  childItem.name = child.answerOrResponse;
                                  this.data.push(childItem);
                                }
                              );
                            });
                            element.sentenceToAppears =
                              element.sentenceToAppearList;
                          }
                        }
                      });
                    });

                    //"TEXT"
                    value.forEach((ans) => {
                      ans.forEach((data) => {
                        if (
                          data.question === elementNotesQue.displayName &&
                          elementNotesQue.responseType === "TEXT"
                        ) {
                          element.answer = ans.find(
                            (x) => x.question === elementNotesQue.displayName
                          ).answer;
                        }
                      });
                    });
                    //"DATEANDTIME"
                    value.forEach((ans) => {
                      ans.forEach((data) => {
                        if (
                          data.question === elementNotesQue.displayName &&
                          elementNotesQue.responseType === "DATEANDTIME"
                        ) {
                          element.answer = ans.find(
                            (x) => x.question === elementNotesQue.displayName
                          ).answer;
                        }
                      });
                    });
                    //"CALENDAR"
                    value.forEach((ans) => {
                      ans.forEach((data) => {
                        if (
                          data.question === elementNotesQue.displayName &&
                          elementNotesQue.responseType === "CALENDAR"
                        ) {
                          element.answer = ans.find(
                            (x) => x.question === elementNotesQue.displayName
                          ).answer;
                        }
                      });
                    });

                    //"LISTOFVALUES"
                    value.forEach((ans) => {
                      ans.forEach((data) => {
                        if (
                          data.question === elementNotesQue.displayName &&
                          elementNotesQue.responseType === "LISTOFVALUES"
                        ) {
                          element.answer = ans.find(
                            (x) => x.question === elementNotesQue.displayName
                          ).answer;
                        }
                      });
                    });
                    //"DRAWINGPAD"
                    value.forEach((ans) => {
                      ans.forEach((data) => {
                        if (
                          data.question === elementNotesQue.displayName &&
                          elementNotesQue.responseType === "DRAWINGPADSMALL"
                        ) {
                          element.answer = ans.find(
                            (x) => x.question === elementNotesQue.displayName
                          ).answer;
                        }
                      });
                    });

                    //"DYNAMICTABLE"
                    value.forEach((ans) => {
                      ans.forEach((data) => {
                        if (
                          data.question === elementNotesQue.displayName &&
                          elementNotesQue.responseType === "TABLE"
                        ) {
                          element.answer = ans.find(
                            (x) => x.question === elementNotesQue.displayName
                          ).answer;
                          this.selectedData.push(ans);
                          const filteredData = this.selectedData.map(
                            (innerArray) =>
                              innerArray.filter(
                                (item) =>
                                  item.question === elementNotesQue.displayName
                              )
                          );
                          this.patientConsultationSoapNotesService.tableVales.next(
                            filteredData
                          );
                          this.selectedData = [];
                        }
                      });
                    });
                    // if (value.find(x => x.find(y => y.question === elementNotesQue.displayName)).question === elementNotesQue.displayName && elementNotesQue.responseType === "DRAWINGPADSMALL") {
                    //   // element.answer = value.find(x => x.find(y => y.question === elementNotesQue.displayName)).answer;
                    //   var ans = value.find(x => x);
                    //   element.answer = ans.find(x => x.question === elementNotesQue.displayName).answer;
                    // }
                    // if (value.find(x => x.find(y => y.question === elementNotesQue.displayName)).question === elementNotesQue.displayName && elementNotesQue.responseType === "DRAWINGPADMEDIUM") {
                    //   // element.answer = value.find(x => x.find(y => y.question === elementNotesQue.displayName)).answer;
                    //   var ans = value.find(x => x);
                    //   element.answer = ans.find(x => x.question === elementNotesQue.displayName).answer;
                    // }
                    value.forEach((ans) => {
                      ans.forEach((data) => {
                        if (
                          data.question === elementNotesQue.displayName &&
                          elementNotesQue.responseType === "DRAWINGPADMEDIUM"
                        ) {
                          element.answer = ans.find(
                            (x) => x.question === elementNotesQue.displayName
                          ).answer;
                        }
                      });
                    });
                    // if (value.find(x => x.find(y => y.question === elementNotesQue.displayName)).question === elementNotesQue.displayName && elementNotesQue.responseType === "DRAWINGPADLARGE") {
                    //   // element.answer = value.find(x => x.find(y => y.question === elementNotesQue.displayName)).answer;
                    //   var ans = value.find(x => x);
                    //   element.answer = ans.find(x => x.question === elementNotesQue.displayName).answer;
                    // }
                    value.forEach((ans) => {
                      ans.forEach((data) => {
                        if (
                          data.question === elementNotesQue.displayName &&
                          elementNotesQue.responseType === "DRAWINGPADLARGE"
                        ) {
                          element.answer = ans.find(
                            (x) => x.question === elementNotesQue.displayName
                          ).answer;
                        }
                      });
                    });
                  } else {
                    element.answer = [];
                    this.patientConsultationSoapNotesService.tableVales.next(
                      value
                    );
                  }
                });
              });
            }
          })
          .then(() => {
            this.spinner.hide("dynemicPortletSpinner");
          });
      }
    } else {
      if (templateId == undefined) {
        // window.location.reload();
        this.spinner.hide("dynemicPortletSpinner");
      } else {
        this.templateId = templateId;
        this.portletId = id;
        this.sentenceBuilderService
          .getbysectionorblockid(id, templateId)
          .then((responseSentence) => {
            if (
              value &&
              value.speciality != null &&
              value.speciality != undefined
            ) {
              this.portletDetails.specialityId = value.speciality;
              this.portletDetails.specialityType = value.specialityType;
            } else {
              this.portletDetails.specialityId = null;
            }
            this.questionAnswerData = [];
            this.questionAnswerData = [
              ...new Map(
                responseSentence.map((item) => [item["question"], item])
              ).values(),
            ];
            if (this.questionAnswerData.length > 0) {
              this.questionAnswerData.forEach((element) => {
                var subList = element.notesQuestionnaire.filter(
                  (x) =>
                    x.responseType === "LISTOFVALUES" &&
                    x.subListValueType != null
                );
                if (subList) {
                  this.displayValues.push(subList);
                }
                subList.forEach((type) => {
                  var data = JSON.parse(type.subListValue);
                  if (type.subListValueType === "DOCTOR") {
                    this.isDoctor = true;
                    this.isEmplyee = false;
                    this.isService = false;
                    this.isItem = false;
                    this.isCustom = false;
                    var ids = data.map((x) => x.id);
                    this.sharedService
                      .getEmployeeBySpeciality(ids)
                      .then((doctor: any) => {
                        var doctors = doctor.map((x) => x.name);
                        element.sentenceToAppears.push(...doctors);
                      });
                  }
                  if (type.subListValueType === "EMPLOYEE") {
                    this.isEmplyee = true;
                    this.isDoctor = false;
                    this.isService = false;
                    this.isItem = false;
                    this.isCustom = false;
                    var emp = data.map((x) => x.id);
                    this.sharedService
                      .getEmployeeByTypes(emp)
                      .then((employee: any) => {
                        var employees = employee.map((x) => x.name);
                        element.sentenceToAppears.push(...employees);
                      });
                  }
                  if (type.subListValueType === "SERVICE") {
                    this.isService = true;
                    this.isEmplyee = false;
                    this.isDoctor = false;
                    this.isItem = false;
                    this.isCustom = false;
                    var serv = data.map((x) => x.id);
                    this.sharedService
                      .getServicesByTypes(serv)
                      .then((service: any) => {
                        var services = service.map((x) => x.name);
                        element.sentenceToAppears.push(...services);
                      });
                  }
                  if (type.subListValueType === "ITEM") {
                    this.isItem = true;
                    this.isService = false;
                    this.isEmplyee = false;
                    this.isDoctor = false;
                    this.isCustom = false;
                    var item = data.map((x) => x.id);
                    this.sharedService
                      .getItemsByTypes(item)
                      .then((itemList: any) => {
                        var items = itemList.map((x) => x.name);
                        element.sentenceToAppears.push(...items);
                      });
                  }
                });
              });
              this.questionAnswerData.forEach((element) => {
                if (value && value.length === 0) {
                  element.sentenceToAppears.sort((a, b) => a.srno - b.srno);
                  element.sentenceToAppears.forEach((answerStatus) => {
                    answerStatus.checked = false;
                    answerStatus.sentenceToAppearChildren.sort(
                      (a, b) => a.srno - b.srno
                    );
                    answerStatus.sentenceToAppearChildren.forEach(
                      (subAnswerStatus) => {
                        subAnswerStatus.checked = false;
                      }
                    );
                  });
                }
                element.notesQuestionnaire.forEach((elementNotesQue) => {
                  elementNotesQue.answerResponseDetails.sort(
                    (a, b) => a.sno - b.sno
                  );
                  elementNotesQue.answerResponseDetails.forEach(
                    (elementChildResponseDetail) => {
                      elementChildResponseDetail.childResponseDetail.sort(
                        (a, b) => a.sno - b.sno
                      );
                    }
                  );
                  if (elementNotesQue.responseListValues != null) {
                    if (elementNotesQue.responseListValues === "YESNO") {
                      element.sentenceToAppears.push("Yes");
                      element.sentenceToAppears.push("No");
                    } else if (
                      elementNotesQue.responseListValues === "TRUEFALSE"
                    ) {
                      element.sentenceToAppears.push("True");
                      element.sentenceToAppears.push("False");
                    } else if (
                      elementNotesQue.responseListValues === "POSITIVENEGATIVE"
                    ) {
                      element.sentenceToAppears.push("Positive");
                      element.sentenceToAppears.push("Negative");
                    } else {
                      element.sentenceToAppears.push("Normal");
                      element.sentenceToAppears.push("Abnormal");
                    }
                  }
                  if (value && value.length > 0) {
                    this.questionList.forEach((que) => {
                      value.forEach((val) => {
                        if (que.id === val.question) {
                          val.question = que.displayName;
                        }
                      });
                    });
                    //"MULTIPLEANSWERS"
                    // if (
                    var data = value.find(
                      (x) => x.question === elementNotesQue.displayName
                    );
                    // );
                    if (
                      data != undefined &&
                      data.question === elementNotesQue.displayName &&
                      elementNotesQue.responseType === "MULTIPLEANSWERS"
                    ) {
                      if (
                        typeof data.sentenceToAppears === "string" &&
                        data.sentenceToAppears != null &&
                        data.sentenceToAppears != ""
                      ) {
                        if (Array.isArray(data.answerList)) {
                          data.answerList.push(data.sentenceToAppears);
                          data.sentenceToAppears = null;
                        } else {
                          data.answerList = data.sentenceToAppears;
                        }
                      } else {
                        data.answerList = data.answerList;
                      }
                      if (data.answerList) {
                        element.answer = value.find(
                          (x) => x.question === elementNotesQue.displayName
                        ).answerList;
                      } else if (data.answer) {
                        element.answer = value.find(
                          (x) => x.question === elementNotesQue.displayName
                        ).answer;
                      }

                      if (
                        data.sentenceToAppearList != undefined &&
                        Array.isArray(data.sentenceToAppearList)
                      ) {
                        element.sentenceToAppearList = value.find(
                          (x) => x.question === elementNotesQue.displayName
                        ).sentenceToAppearList; //.split(',');
                        if (element.sentenceToAppearList) {
                          element.sentenceToAppearList.forEach((child) => {
                            child.sentenceToAppearChildren.forEach(
                              (childItem) => {
                                childItem.name = child.answerOrResponse;
                                this.data.push(childItem);
                              }
                            );
                          });
                        }
                        if (element.sentenceToAppearList != undefined) {
                          element.sentenceToAppears =
                            element.sentenceToAppearList;
                        } else {
                          element.sentenceToAppears = element.sentenceToAppears;
                        }
                      }
                      if (
                        data.sentenceToAppears != undefined &&
                        Array.isArray(data.sentenceToAppears)
                      ) {
                        element.sentenceToAppearList = value.find(
                          (x) => x.question === elementNotesQue.displayName
                        ).sentenceToAppears; //.split(',');
                        if (element.sentenceToAppearList) {
                          element.sentenceToAppearList.forEach((child) => {
                            child.sentenceToAppearChildren.forEach(
                              (childItem) => {
                                childItem.name = child.answerOrResponse;
                                this.data.push(childItem);
                              }
                            );
                          });
                        }
                        if (element.sentenceToAppearList != undefined) {
                          element.sentenceToAppears =
                            element.sentenceToAppearList;
                        } else {
                          element.sentenceToAppears = element.sentenceToAppears;
                        }
                      }
                    }
                    //"TEXT"
                    // if (
                    var data = value.find(
                      (x) => x.question === elementNotesQue.displayName
                    );
                    if (
                      data != undefined &&
                      data.question === elementNotesQue.displayName &&
                      elementNotesQue.responseType === "TEXT"
                    ) {
                      element.answer = value.find(
                        (x) => x.question === elementNotesQue.displayName
                      ).answer;
                    }
                    //"DATEANDTIME"
                    // if (
                    var data = value.find(
                      (x) => x.question === elementNotesQue.displayName
                    );
                    if (
                      data != undefined &&
                      data.question === elementNotesQue.displayName &&
                      elementNotesQue.responseType === "DATEANDTIME"
                    ) {
                      element.answer = value.find(
                        (x) => x.question === elementNotesQue.displayName
                      ).answer;
                    }
                    //"CALENDAR"
                    // if (
                    var data = value.find(
                      (x) => x.question === elementNotesQue.displayName
                    );
                    if (
                      data != undefined &&
                      data.question === elementNotesQue.displayName &&
                      elementNotesQue.responseType === "CALENDAR"
                    ) {
                      if (
                        value.find(
                          (x) => x.question === elementNotesQue.displayName
                        ).answer
                      ) {
                        element.answer = this.datepipe.transform(
                          new Date(
                            value.find(
                              (x) => x.question === elementNotesQue.displayName
                            ).answer
                          ),
                          "yyyy-MM-dd"
                        );
                      }
                    }
                    //"LISTOFVALUES"
                    // if (
                    var data = value.find(
                      (x) => x.question === elementNotesQue.displayName
                    );
                    if (
                      data != undefined &&
                      data.question === elementNotesQue.displayName &&
                      elementNotesQue.responseType === "LISTOFVALUES"
                    ) {
                      element.answer = value.find(
                        (x) => x.question === elementNotesQue.displayName
                      ).answer;
                    }
                    //"DRAWINGPAD"
                    // if (
                    var data = value.find(
                      (x) => x.question === elementNotesQue.displayName
                    );
                    if (
                      data != undefined &&
                      data.question === elementNotesQue.displayName &&
                      elementNotesQue.responseType === "DRAWINGPADSMALL"
                    ) {
                      element.answer = value.find(
                        (x) => x.question === elementNotesQue.displayName
                      ).answer;
                    }
                    // if (
                    var data = value.find(
                      (x) => x.question === elementNotesQue.displayName
                    );
                    if (
                      data != undefined &&
                      data.question === elementNotesQue.displayName &&
                      elementNotesQue.responseType === "DRAWINGPADMEDIUM"
                    ) {
                      element.answer = value.find(
                        (x) => x.question === elementNotesQue.displayName
                      ).answer;
                    }
                    // if (
                    var data = value.find(
                      (x) => x.question === elementNotesQue.displayName
                    );
                    if (
                      data != undefined &&
                      data.question === elementNotesQue.displayName &&
                      elementNotesQue.responseType === "DRAWINGPADLARGE"
                    ) {
                      element.answer = value.find(
                        (x) => x.question === elementNotesQue.displayName
                      ).answer;
                    }
                    //"DYNAMICTABLE"
                    // if (
                    var data = value.find(
                      (x) => x.question === elementNotesQue.displayName
                    );
                    if (
                      data != undefined &&
                      data.question === elementNotesQue.displayName &&
                      elementNotesQue.responseType === "TABLE"
                    ) {
                      element.answer = value.find(
                        (x) => x.question === elementNotesQue.displayName
                      ).answerList;
                      this.selectedData.push(value);
                      this.patientConsultationSoapNotesService.tableVales.next(
                        value
                      );
                      this.selectedData = [];
                    }
                  } else {
                    element.answer = [];
                    this.patientConsultationSoapNotesService.tableVales.next(
                      value
                    );
                  }
                });
              });
            }
          })
          .catch(() => {
            this.spinner.hide("dynemicPortletSpinner");
          })
          .then(() => {
            this.spinner.hide("dynemicPortletSpinner");
          })
          .catch(() => {
            this.spinner.hide("dynemicPortletSpinner");
          });
      }
    }
  }

  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }

  selecprimaryConsultant(id) {
    this.item.portletDetails = new PortletDetails();
    this.item.portletDetails.specialityId = id;
    this.specialityId = id;
  }

  DynemicClick() {
    this.DynemicViewModalpopup();
  }

  DynemicViewModalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.dynemicViewModalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
  }

  OnClearSelect(qa, text) {
    if (qa.answer && qa.answer.length > 0) {
      qa.answer = [];
      this.isDataEdited = true;
      this.isClearButtonClicked = true;
    }
  }

  onTextareaValueChange(a, b) {
    if (a.target.value && b.answer) {
      if (a.target.value !== b.answer) {
        this.isDataEdited = true;
      } else {
        this.isDataEdited = false;
      }
    } else {
      this.isDataEdited = true;
      this.isClearButtonClicked = true;
    }

    b.answer = a.target.value;
  }

  // ngOnDestroy(): void {
  //   clearInterval(this.intervalId);
  // }
}
