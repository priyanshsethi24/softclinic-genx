import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import momentImported from "moment";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
  filter,
} from "rxjs/operators";
import { PatientConsultationSoapNotesService } from "../../../../../lib/services/patient-consultation-soap-notes-service";
import { ChiefComplaintsModel } from "../../../../models/chief-complaints-model";
import { ChiefComplaintsService } from "../../../../services/chief-complaints-service";
import { SharedService } from "../../../../services/shared.service";
import { SoapNoteChiefComplaintsModel } from "./../../../../models/soapnotechiefcomplaints-model";
import { SoapnotechiefcomplaintsService } from "./../../../../services/soapnotechiefcomplaints.service";
import { SoapNoteChiefComplaintsListComponent } from "./chief-complaints-list/soap-note-chief-complaints-list/soap-note-chief-complaints-list.component";
import { PatientConsultationSoapNotesEntryComponent } from "../../patient-consultation-soap-notes-entry/patient-consultation-soap-notes-entry.component";

const moment = momentImported;

@Component({
  selector: "cpoe-patient-chief-complaints",
  templateUrl: "./patient-chief-complaints.component.html",
  styleUrls: ["./patient-chief-complaints.component.scss"],
})
export class PatientChiefComplaintsComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("chiefComplaintList", { static: true })
  public SoapNoteChiefComplaintslistComponnet: SoapNoteChiefComplaintsListComponent;
  @ViewChild(PatientConsultationSoapNotesEntryComponent)
  private patientConsultationSoapNotesEntryComponent: PatientConsultationSoapNotesEntryComponent;
  @Output() sendTemplateData = new EventEmitter();

  @Input() cancelBtn: boolean = false;
  @Input() chiefComplaints: any;
  @Output() onCancelClick = new EventEmitter<any>();
  @Output() sendData = new EventEmitter();
  @Input() submitted;
  modalReference: NgbModalRef;
  chiefComplainName: any;
  IsEdit: boolean = false;
  isFreeTextEnable: boolean = false;

  item: SoapNoteChiefComplaintsModel = new SoapNoteChiefComplaintsModel();
  itemChiefComplaints: ChiefComplaintsModel = new ChiefComplaintsModel();

  focus$ = new Subject<string>();
  click$ = new Subject<string>();

  searching = false;
  searchFailed = false;
  selectedCheifName: any;
  validCheifName: string;
  closeResult: string;
  complain: string;
  hideTxt: boolean = true;
  visitNumId: string;
  appointmentId: string;
  disabled: boolean = false;
  showonsetnumber = false;
  showDate: boolean = false;
  isValueSelectFromSuggestion: boolean = false;
  disPlayData: CommonDropdownModel[];
  displayData: CommonDropdownModel[] = [];
  chifCompaitsData: CommonDropdownModel[] = [];
  chifCompaitsfreetextData: CommonDropdownModel[] = [];
  autoSuggestionData: CommonDropdownModel[];
  durationData: CommonDropdownModel[] = [];

  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = [
    "Backspace",
    "Tab",
    "End",
    "Home",
    "ArrowLeft",
    "ArrowRight",
    "Del",
    "Delete",
  ];

  chiefComplaintsDataForm = new FormGroup({
    chiefComplaintsC: new FormControl("", Validators.required),
    freeText: new FormControl(null),
    display: new FormControl(null),
    onsetNumber: new FormControl(null),
    Duration: new FormControl(null),
    Remarks: new FormControl(null),
  });
  searChchiefComplaintsData: any;
  sections: any;
  isViewEnable: boolean = false;

  constructor(
    public modalService: NgbModal,
    private sharedservice: SharedService,
    public chiefComplaintsService: ChiefComplaintsService,
    public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    private formValidationService: FormValidationService,
    private soapnotechiefcomplaintsService: SoapnotechiefcomplaintsService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    private chiefcomplaintservice: ChiefComplaintsService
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
    this.sharedservice
      .fetch_Enum_From_CPOEService("DisplayPattern")
      .then((response) => {
        this.displayData = response;
        ////this.item.display = "CURRENTVISITS";
        if (this.item.display) {
          this.chiefComplaintsDataForm.patchValue({ display: this.item.display });
        }
      });
    // this.chiefComplaintsService.getbychiefcomplaintsdistinct().then((response: any) => {
    // });

    if (this.SoapNoteChiefComplaintslistComponnet) {
      this.SoapNoteChiefComplaintslistComponnet.patientId =
        this.chiefComplaints.patientId;
      this.SoapNoteChiefComplaintslistComponnet.appointmentId =
        this.chiefComplaints.appointmentId;
    }
    this.sharedservice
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

  onCreate(event) { }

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
          console.log("When user closes");
        },
        () => { }
      );
    }
  }

  public hideTextArea() {
    if (this.hideTxt) {
      this.hideTxt = false;
    } else this.hideTxt = true;
  }

  getData() {
    return this.chiefComplaints;
  }

  onCancel(event) {
    this.onCancelClick.emit(event);
  }

  chiefChange(event) {
    this.item.chiefComplainId = event;
  }

  async save(event: any, isColse?: boolean, isSaveNext?: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    // let buttonElement =
    //   event.srcElement.disabled === undefined
    //     ? event.srcElement.parentElement
    //     : event.srcElement;
    // buttonElement.setAttribute("disabled", true);
    this.item.status = "ACTIVE";
    this.submitted = true;
    this.isFreeTextEnable = false;

    if (this.selectedCheifName?.displayName != this.validCheifName && !this.IsEdit && this.isValueSelectFromSuggestion == false) {
      this.item.chiefComplainId = "";
    }

    if (this.chiefComplaints) {
      this.item.PatientId = this.chiefComplaints.patientId;
      this.item.visitNumberId = this.chiefComplaints.visitNumberId;
      this.item.appointmentId = this.chiefComplaints.appointmentId;
      this.item.doctorId = this.chiefComplaints.doctorId;
      this.item.visitTypeId = this.chiefComplaints.visitTypeId;
      this.item.facilityId = this.chiefComplaints.facilityId;
    }

    if (this.item.freetext) {
      if (
        (this.item.displayCheifName == undefined ||
          this.item.displayCheifName == null ||
          this.item.displayCheifName == "") &&
        isSaveNext == true
      ) {
        this.onBackClick(null, isColse, isSaveNext);
      }
      this.itemChiefComplaints.name = this.item.displayCheifName;
      this.itemChiefComplaints.status = "ACTIVE";
      this.itemChiefComplaints.freetext = this.item.freetext;
      if (this.item.chiefComplainId) {
        this.itemChiefComplaints.id = this.item.chiefComplainId;
        this.chiefComplaintsService
          .fetchOdata("id eq " + this.item.chiefComplainId, "id,name,displayName,code")
          .then(async (response: any) => {
            this.itemChiefComplaints.code = response.value[0].code;
            this.itemChiefComplaints.tenantId = this.item.tenantId;
            this.sharedService.patienConsultationSoapNoteModel.subscribe(
              (modelData) => {
                this.item.patientConsultationSoapNotes = modelData;
              }
            );
            await this.chiefComplaintsService
              .update(this.itemChiefComplaints)
              .then(async () => {
                this.SoapNoteChiefComplaintslistComponnet.patientId =
                  this.item.PatientId;
                this.SoapNoteChiefComplaintslistComponnet.appoinmentId =
                  this.item.appointmentId;
                this.SoapNoteChiefComplaintslistComponnet.visitNumberId =
                  this.item.visitNumberId;
                this.SoapNoteChiefComplaintslistComponnet.doctorId =
                  this.item.doctorId;
                this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
                await this.createCheifComplain(isColse, isSaveNext);
                this.chiefComplaintsDataForm.markAsUntouched();
                this.isValueSelectFromSuggestion = false;
                // this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
                if (isColse || isSaveNext) {
                  setTimeout(() => {
                    this.clear();
                    this.onBackClick(null, isColse, isSaveNext);
                  }, 100);
                }
                this.chiefComplaintsDataForm.markAsUntouched();
                if (isColse || isSaveNext) {
                  this.onBackClick(null, isColse, isSaveNext);
                }
              }).catch(err => {
                this.isValueSelectFromSuggestion = false;
                const nameError = err?.errors?.find(
                  (e: any) => e.message === 'Common.NameExist'
                );
                if (nameError) {
                  this.formValidationService.showFailerToast("Chief Complaints Name Already Added !");
                  return;
                }
                else {
                  this.formValidationService.BindServerErrors(
                    this.chiefComplaintsDataForm,
                    err?.errors
                  );
                }
              });
          });
      } else {
        this.itemChiefComplaints.code = "Auto generated";
        this.itemChiefComplaints.freetext = this.item.freetext;
        // this.sharedService.patienConsultationSoapNoteModel.subscribe((modelData) => {
        //   this.itemChiefComplaints.patientConsultationSoapNotes = modelData;
        // })



        // if (this.selectedCheifName) {
        //   let existingItem = "";
        //   if (this.selectedCheifName &&
        //     typeof this.selectedCheifName === 'object' &&
        //     'id' in this.selectedCheifName) {
        //     existingItem = this.SoapNoteChiefComplaintslistComponnet.ChiefComplaintsData?.body?.find(x => x.chiefComplainId === this.selectedCheifName?.id);
        //   }
        //   else {
        //     existingItem = this.SoapNoteChiefComplaintslistComponnet
        //       ?.ChiefComplaintsData
        //       ?.body
        //       ?.find(x =>
        //         typeof x.displayName === 'string' &&
        //         typeof this.selectedCheifName === 'string' &&
        //         x.displayName.toLowerCase().trim() ===
        //         this.selectedCheifName.toLowerCase().trim()
        //       );

        //   }
        //   if (existingItem) {
        //     this.formValidationService.showFailerToast(this.translationService.translate("Common.NameExist"));
        //     return;
        //   }
        // }

        await this.chiefcomplaintservice
          .create(this.itemChiefComplaints)
          .then((data: any) => {
            this.itemChiefComplaints = data;
            this.item.chiefComplainId = data?.id;
            // this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
          }).catch(err => {
            const nameError = err?.errors?.find(
              (e: any) => e.message === 'Common.NameExist'
            );
            if (nameError) {
              this.formValidationService.showFailerToast("Chief Complaints Name Already Added !");
              return;
            }
            else {
              this.formValidationService.BindServerErrors(
                this.chiefComplaintsDataForm,
                err?.errors
              );
            }

          });
        // this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
        await this.createCheifComplain(isColse, isSaveNext);
        this.isValueSelectFromSuggestion = false;
      }
    } else {
      this.item.freetext = false;

      if (isSaveNext) {
        this.onBackClick(null, isColse, isSaveNext);
      }

      if (
        this.item.displayCheifName == undefined ||
        this.item.displayCheifName == null ||
        this.item.displayCheifName == ""
      ) {
        ///this.onBackClick(null, isColse, isSaveNext);
        this.chiefComplaintsDataForm
          .get("chiefComplaintsC")
          .setValidators([Validators.required]);
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (
        !this.item.chiefComplainId ||
        this.item.chiefComplainId == "00000000-0000-0000-0000-000000000000"
      ) {
        const matchingControl =
          this.chiefComplaintsDataForm.controls["chiefComplaintsC"];
        matchingControl.setErrors({ mustMatch: true });
        this.chiefComplaintsDataForm.updateValueAndValidity();
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }
      await this.createCheifComplain(isColse, isSaveNext);
      this.isValueSelectFromSuggestion = false;

      // this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
    }
  }

  async createCheifComplain(isColse?: boolean, isSaveNext?: boolean) {
    var data;
    this.itemChiefComplaints.name = this.item.displayCheifName;
    this.itemChiefComplaints.status = "ACTIVE";
    this.itemChiefComplaints.id = this.item.chiefComplainId;
    this.itemChiefComplaints.tenantId = this.item.tenantId;
    data = this.itemChiefComplaints;
    const matchingControl =
      this.chiefComplaintsDataForm.controls["chiefComplaintsC"];

    if (!this.item.freetext) {
      if (
        (this.item.displayCheifName == undefined ||
          this.item.displayCheifName == null ||
          this.item.displayCheifName == "") &&
        isSaveNext == true
      ) {
        this.onBackClick(null, isColse, isSaveNext);
      }
      // this.itemChiefComplaints.name = this.item.displayCheifName;
      // this.itemChiefComplaints.status = "ACTIVE";
      if (this.item.chiefComplainId) {
        // this.itemChiefComplaints.id = this.item.chiefComplainId;
        await this.chiefComplaintsService
          .fetchOdata("id eq " + this.item.chiefComplainId, "id,name,displayName,code")
          .then((response: any) => {
            // this.itemChiefComplaints.code = response.value[0].code;
            // this.itemChiefComplaints.tenantId = this.item.tenantId;
            var detail = response.value[0].code;
            data.code = detail;
            this.itemChiefComplaints = data;
            this.chiefComplaintsService
              .update(this.itemChiefComplaints)
              .then(() => {
                this.SoapNoteChiefComplaintslistComponnet.patientId =
                  this.item.PatientId;
                this.SoapNoteChiefComplaintslistComponnet.appoinmentId =
                  this.item.appointmentId;
                this.SoapNoteChiefComplaintslistComponnet.visitNumberId =
                  this.item.visitNumberId;
                this.SoapNoteChiefComplaintslistComponnet.doctorId =
                  this.item.doctorId;
                this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
                ///// this.createCheifComplain(isColse, isSaveNext);
                this.chiefComplaintsDataForm.markAsUntouched();
                // if (isColse || isSaveNext) {
                //   setTimeout(() => {
                //     this.clear();
                //     this.onBackClick(null, isColse, isSaveNext);
                //   }, 100);
                // }

                // this.chiefComplaintsDataForm.markAsUntouched();
                // if (isColse || isSaveNext) {
                //   this.onBackClick(null, isColse, isSaveNext);
                // }
              });
          });
      }
    } else {
      matchingControl.setErrors(null);
    }
    this.chiefComplaintsDataForm.updateValueAndValidity();
    // this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();

    this.item.soapNotesDate = moment();
    if (this.item.id) {
      this.sharedService.patienConsultationSoapNoteModel.subscribe(
        (modelData) => {
          this.item.patientConsultationSoapNotes = modelData;
        }
      );
      this.soapnotechiefcomplaintsService.update(this.item).then(
        (respone: any) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          if (this.chiefComplaints) {
            this.chiefComplaintsDataForm.controls[
              "chiefComplaintsC"
            ].setValidators(null);
            this.chiefComplaintsDataForm.markAsUntouched();
            this.chiefComplaintsDataForm.updateValueAndValidity();
          }
          if (isColse || isSaveNext) {
            this.onBackClick(null, isColse, isSaveNext);
          } else {
            this.SoapNoteChiefComplaintslistComponnet.patientId =
              this.item.PatientId;
            this.SoapNoteChiefComplaintslistComponnet.visitNumberId =
              this.item.visitNumberId;
            this.SoapNoteChiefComplaintslistComponnet.appoinmentId =
              this.item.appointmentId;
            this.SoapNoteChiefComplaintslistComponnet.doctorId =
              this.item.doctorId;
            this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
          }
          this.clear();
          // this.item = new SoapNoteChiefComplaintsModel();
          // this.selectedCheifName = "";
        },
        (rejected: RejectedResponse) => {
          const nameError = rejected?.errors?.find(
            (e: any) => e.message === 'Common.NameExist'
          );
          if (nameError) {
            this.formValidationService.showFailerToast("Chief Complaints Name Already Added !");
            return;
          }
          else {
            this.formValidationService.BindServerErrors(
              this.chiefComplaintsDataForm,
              rejected
            );
          }
        }
      );
    } else {
      this.sharedService.patienConsultationSoapNoteModel.subscribe(
        (modelData) => {
          this.item.patientConsultationSoapNotes = modelData;
          // this.item.patientConsultationSoapNotes.portletDetails = this.item;
        }
      );
      this.soapnotechiefcomplaintsService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.chiefComplaintsDataForm.markAsUntouched();
          if (this.chiefComplaints) {
            this.chiefComplaintsDataForm.markAsUntouched();
            this.chiefComplaintsDataForm.controls[
              "chiefComplaintsC"
            ].setValidators(null);
            this.chiefComplaintsDataForm.updateValueAndValidity();
          }
          if (isColse || isSaveNext) {
            this.onBackClick(null, isColse, isSaveNext);
          } else {
            this.SoapNoteChiefComplaintslistComponnet.patientId =
              this.item.PatientId;
            this.SoapNoteChiefComplaintslistComponnet.visitNumberId =
              this.item.visitNumberId;
            this.SoapNoteChiefComplaintslistComponnet.appoinmentId =
              this.item.appointmentId;
            this.SoapNoteChiefComplaintslistComponnet.doctorId =
              this.item.doctorId;
            this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
            // this.SoapNoteChiefComplaintslistComponnet.prepareDataSource();
          }
          this.clear();
        },
        (rejected: RejectedResponse) => {

          const nameError = rejected?.errors?.find(
            (e: any) => e.message === 'Common.NameExist'
          );
          if (nameError) {
            this.formValidationService.showFailerToast("Chief Complaints Name Already Added !");
            return;
          }
          else {
            this.formValidationService.BindServerErrors(
              this.chiefComplaintsDataForm,
              rejected
            );
          }
        }
      );
    }
  }

  onTextValueChange(field) {
    if (
      field.text == "onsetNumber" &&
      (field.value == "" || field.value == null)
    ) {
      field.value = 0;
      this.onValueOnsetNumber(field);
    }
    this.item[field.text] = field.value;

    if (field.value) {
      this.disabled = true;
    } else {
      this.disabled = false;
    }
  }

  onValueOnsetNumber(field) {
    if (
      field.text == "onsetNumber" &&
      field.value != "" &&
      field.value != undefined &&
      field.value != null
    ) {
      //if (this.itemDiaDetail.onsetNumber != 0)
      if (this.item.onsetNumber < 0 || field.value < 0) this.disabled = true;
    } else {
      this.disabled = false;
    }
    this.ValidationFrom();
  }
  ValidationFrom() {
    if (
      this.item.onsetNumber != null &&
      this.item.onsetNumber != undefined &&
      this.item.onsetNumber !== 0
    ) {
      this.disabled = true;
    }
    this.chiefComplaintsDataForm.updateValueAndValidity();
  }
  public onDurationSelection(id) {
    this.item.onsetDuration = id;

    this.sharedservice
      .getUOMList("uomTypeId eq 'DURATIONPERIOD'", "")
      .then((response: any) => {
        this.durationData = response.value;
        var data = this.durationData.find(
          (x) => x.id == this.item.onsetDuration
        ).displayName;
        if (data) {
          this.showonsetnumber = true;
        } else {
          this.showonsetnumber = false;
        }
      });
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onFreeTextChange(item, event) {
    this.item.freetext = !item.freetext;
    this.item.chiefComplainId = "";

    if ((event.target as HTMLInputElement).checked)
      document.getElementById("myDropdown_").classList.remove("show");
  }

  disPlayDataMethod(event) {
    this.item.display = event;
    ////this.visitNumId = "";
    this.appointmentId = "00000000-0000-0000-0000-000000000000";
    if (this.item.display == "ALLVISITS") {
      // this.item.visitNumberId = this.chiefComplaints.visitNumberId;
      // this.item.appointmentId = this.chiefComplaints.appointmentId;
      this.item.PatientId = this.chiefComplaints.patientId;
      this.SoapNoteChiefComplaintslistComponnet.visitNumberId = "";
      this.SoapNoteChiefComplaintslistComponnet.appointmentId = "";
      //this.SoapNoteChiefComplaintslistComponnet.statusFilter = "";
      this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
    } else if (this.item.display == "CURRENTVISITS") {
      this.SoapNoteChiefComplaintslistComponnet.visitNumberId =
        this.chiefComplaints.visitNumberId;
      this.SoapNoteChiefComplaintslistComponnet.appointmentId =
        this.chiefComplaints.appointmentId;
      //this.SoapNoteChiefComplaintslistComponnet.statusFilter = "";
      this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
    } else {
      this.item.status = "NONACTIVE";
      this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
    }
  }
  numberOnly(event) {
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [
      current.slice(0, position),
      event.key == "Decimal" ? "." : event.key,
      current.slice(position),
    ].join("");
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
  }

  onBackClick(event?: any, isColse?: boolean, isSaveNext?: boolean) {
    this.clear();
    if (isColse || event) this.onCancelClick.emit("chiefComplaints");
    else if (isSaveNext)
      this.onCancelClick.emit({
        portletName: "chiefComplaints",
        saveAndNext: true,
      });

    this.modalService.dismissAll();
  }

  backToList() {
    this.modalService.dismissAll();
  }

  onchiefComplaintEdit(event: any) {
    this.IsEdit = true;
    this.isFreeTextEnable = true;
    this.item = event;
    this.chiefComplaintsService.fetchOdata("", "").then((response: any) => {
      this.chifCompaitsData = response.value;
      if (this.item.chiefComplainId != "00000000-0000-0000-0000-000000000000") {
        this.selectedCheifName = this.chifCompaitsData.find(
          (x) => x.id == this.item.chiefComplainId
        ).displayName;
        this.validCheifName = this.selectedCheifName;
        this.item.displayCheifName = this.validCheifName;
      } else {
        this.selectedCheifName = this.item.name;
        this.validCheifName = this.selectedCheifName;
        this.item.displayCheifName = this.validCheifName;
      }
    });
  }

  get f() {
    return this.chiefComplaintsDataForm.controls;
  }

  public async onComplaintchange(event) {

    // if (!event && this.item.freetext && this.validCheifName !== this.selectedCheifName) {
    //   alert("Your Selected Item is " + this.validCheifName + "and you current text is" + this.selectedCheifName);
    //   return;
    // }

    if (event) {
      this.isFreeTextEnable = true;
    }

    if (event.item == undefined) {
      this.item.chiefComplainId = event.id;
      this.selectedCheifName = event.displayName;
      this.item.displayCheifName = event.displayName;
      this.validCheifName = event.displayName;
    } else {
      if (event.item.id == "ADDNEW") {
        this.itemChiefComplaints.status = "ACTIVE";
        this.itemChiefComplaints.freetext = this.item.freetext;
        this.itemChiefComplaints.code = "Auto generated";
        this.itemChiefComplaints.name = this.selectedCheifName;
        this.chiefcomplaintservice
          .create(this.itemChiefComplaints)
          .then((data: any) => {
            this.itemChiefComplaints = data;
            this.itemChiefComplaints = new ChiefComplaintsModel();
            this.item = new SoapNoteChiefComplaintsModel();
            this.item.PatientId = this.chiefComplaints.patientId;
            this.item.visitNumberId = this.chiefComplaints.visitNumberId;
            this.item.appointmentId = this.chiefComplaints.appointmentId;
            this.item.doctorId = this.chiefComplaints.doctorId;
            this.item.visitTypeId = this.chiefComplaints.visitTypeId;
            this.item.soapNotesDate = moment();
            this.item.chiefComplainId = data.id;
            this.item.status = "ACTIVE";
            this.item.freetext = data.freetext;
            this.soapnotechiefcomplaintsService.create(this.item).then(
              () => {
                this.formValidationService.showSuccessToast(
                  this.translationService.translate("Common.SaveMsg")
                );
                this.SoapNoteChiefComplaintslistComponnet.tableComponent.refresh();
              },
              (rejected: RejectedResponse) => {

                const nameError = rejected?.errors?.find(
                  (e: any) => e.message === 'Common.NameExist'
                );
                if (nameError) {
                  this.formValidationService.showFailerToast("Chief Complaints Name Already Added !");
                  return;
                }
                else {
                  this.formValidationService.BindServerErrors(
                    this.chiefComplaintsDataForm,
                    rejected
                  );
                }
              }
            );
            this.selectedCheifName = "";
          });
      } else {
        this.item.chiefComplainId = event.item.id;
        this.selectedCheifName = event.item.name;
        this.validCheifName = event.item.name;
        this.item.displayCheifName = event.item.name;
      }
    }
    //await this.save(this.item);
  }

  public onBlur(row) {
    this.item.displayCheifName = row.target.value;
  }
  public onvalueset(event) {
    if (!this.item.onsetNumber) {
      event.item.onsetNumber = 0;
    }
  }

  formatter(value: any) {
    if (value.name) return value.name;
    else if (value) return value;
  }

  clear(isFlag?: boolean) {
    this.selectedCheifName = null;
    if (isFlag) {
      this.SoapNoteChiefComplaintslistComponnet.patientId =
        this.chiefComplaints.PatientId;
      this.SoapNoteChiefComplaintslistComponnet.visitNumberId =
        this.chiefComplaints.visitNumberId;
      this.SoapNoteChiefComplaintslistComponnet.appoinmentId =
        this.chiefComplaints.appointmentId;
    }
    this.chiefComplaintsDataForm.markAsUntouched();
    this.itemChiefComplaints = new ChiefComplaintsModel();
    this.item = new SoapNoteChiefComplaintsModel();
    this.submitted = false;
  }

  onfocus(event) {
    this.autoSuggestionData =
      this.patientConsultationSoapNotesService.aiSugessionAllData.find(
        (x) => x.name == "ChiefComplaints"
      ).suggestion;

    if (!this.selectedCheifName) {
      // this.autoSuggestionVisible[index] = true;
      if (this.item.freetext == undefined || this.item.freetext == false) {
        setTimeout(() => {
          document.getElementById("myDropdown_").classList.toggle("show");
        }, 200);
      }
    }
  }

  async onselectvalue(event) {
    //await this.save(this.item);
    this.onComplaintchange(event);
    this.isValueSelectFromSuggestion = true;
    setTimeout(() => {
      // this.autoSuggestionVisible[loopindex] = false;
      document.getElementById("myDropdown_").classList.remove("show");
    }, 500);
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === ""
          ? []
          : new Promise((resolve, reject) => {
            this.isFreeTextEnable = false;
            this.BindMasterChiefcomplaint(term).then(() => {
              if (this.searChchiefComplaintsData && term.length >= 3) {
                this.searChchiefComplaintsData.push({
                  id: "ADDNEW",
                  name: "Add New +",
                });
                document
                  .getElementById("myDropdown_")
                  .classList.remove("show");
              } else {
                document
                  .getElementById("myDropdown_")
                  .classList.remove("show");
              }
              this.searChchiefComplaintsData.filter(
                (x) => x.id === "ADDNEW" && x.name == "Add New +"
              );
              if (this.searChchiefComplaintsData) {
                this.onComplaintchange(this.searChchiefComplaintsData.id);
              }
              resolve(this.searChchiefComplaintsData);
              return this.searChchiefComplaintsData;
            });
          })
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterChiefcomplaint(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedservice.getchiefcomplaintsData(term)]).then(
        function (response) {
          if (current.item?.freetext) {
            var OnlyfreeTextData = response[0].filter(
              (x) => x.freeText == true
            );
            current.searChchiefComplaintsData = OnlyfreeTextData;
          }
          else {
            var WithoutfreeTextData = response[0].filter(
              (x) => x.freeText == false
            );
            current.searChchiefComplaintsData = WithoutfreeTextData;
          }
          resolve();
        }
      );
    });
  }

  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }
}