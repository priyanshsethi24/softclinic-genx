import {
  Component,
  OnInit,
  Input,
  ViewChild,
  Output,
  EventEmitter,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { PatientConsultationSoapNotesModel } from "../../../../models/patient-consultation-soap-notes-model";
import {
  ButtonDropdownModel,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import { SharedService } from "../../../../services/shared.service";
import { PatientConsultationSoapNotesEntryComponent } from "../patient-consultation-soap-notes-entry.component";
import { from } from "rxjs";
import momentImported from "moment";
const moment = momentImported;

@Component({
  selector: "cpoe-ipd-print-setting",
  templateUrl: "./ipd-print-setting.component.html",
  styleUrls: ["./ipd-print-setting.component.css"],
})
export class IpdPrintSettingComponent implements OnInit {
  @Input() item: PatientConsultationSoapNotesModel;
  @Input() soapNoteTypeData: CommonDropdownModel;
  @Input() roundNoteData: any[];
  @Output() onPrintClick = new EventEmitter();
  formGroup: FormGroup;
  roundNoteNo: any;
  optionArray: Array<ButtonDropdownModel> = [];
  dateWisePrintLable: string = "";
  printType: string = "DateWise";
  fromDate: any;
  toDate: any;
  dropdownSettings: IDropdownSettings = {
    singleSelection: false,
    defaultOpen: false,
    idField: "code",
    textField: "code",
    selectAllText: "Select All",
    unSelectAllText: "UnSelect All",
    enableCheckAll: true,
    itemsShowLimit: 7,
  };
  constructor(
    private modalService: NgbModal,
    private translationService: ResourceTranslationService,
    private sharedService: SharedService,
  ) {}

  ngOnInit(): void {
    this.toDate = new Date();
    this.dateWisePrintLable =
      this.translationService.translate("DWB.DateWisePrint");
    this.optionArray.push({ text: this.dateWisePrintLable });
    this.getAdmissionData();
    this.bindFormGroup();
    // Set default print type to enable preview
    this.printType = "DateWise";
  }

  bindFormGroup() {
    this.formGroup = new FormGroup({
      FromDate: new FormControl(),
      ToDate: new FormControl(),
      SoapNoteType: new FormControl(),
    });
  }

  getAdmissionData() {
    if (
      this.item.appointmentId &&
      this.item.appointmentId != null &&
      this.item.appointmentId != ""
    ) {
      this.sharedService
        .getDirectAdmissionById(this.item.appointmentId)
        .then((response) => {
          if (response != null) {
            this.fromDate = response.admissionDate;
          }
        });
    }
  }

  onBackClick() {
    this.modalService.dismissAll();
  }

  onDateChange(datevalue, dateType) {
    if (dateType === "FromDate") {
      this.fromDate = datevalue;
    }
    if (dateType === "ToDate") {
      this.toDate = datevalue;
    }
  }

  onRadioChange(event, type) {
    this.printType = event.value;
  }

  onPrint(event) {
    console.log(this.roundNoteNo);
    this.onPrintClick.emit({
      event: event,
      printType: this.printType,
      fromDate: this.fromDate,
      toDate: this.toDate,
      roundNote: this.roundNoteNo,
      soapNoteType: this.item.soapNoteType,
    });
  }
}
