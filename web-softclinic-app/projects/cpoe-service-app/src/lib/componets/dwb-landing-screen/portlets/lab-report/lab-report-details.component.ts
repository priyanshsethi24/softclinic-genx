import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  GeneralNgSelectComponent,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { LabReportModel } from "../../../../models/lab-report-model";
import { LabReportService } from "../../../../services/lab-report-service";
import { SharedService } from "../../../../services/shared.service";
import { LabReportComponent } from "./lab-report.component";
import momentImported from "moment";
import { Observable, Subject, of } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  tap,
  switchMap,
  catchError,
  merge,
} from "rxjs/operators";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { PatientConsultationSoapNotesService } from "../../../../../lib/services/patient-consultation-soap-notes-service";

const moment = momentImported;
@Component({
  selector: "cpoe-lab-report-details",
  templateUrl: "./lab-report-details.component.html",
  styleUrls: ["./lab-report-details.component.scss"],
})
export class LabReportDetailsComponent implements OnInit {
  @ViewChild("labReportList", { static: true })
  public LabReportListComponent: LabReportComponent;
  ////@ViewChild('InvestigationDDL', { static: true }) public InvestigationComponent: GeneralNgSelectComponent; also code commented InvestigationDDL in html
  @ViewChild("UomDDL", { static: true })
  public UomComponent: MatSelectComponent;
  @ViewChild("ModelOpen", { static: true })
  public modalContent: TemplateRef<any>;
  @Input() patientId: string = "";
  @Input() appointmentId: string = "";
  @Input() visitNumberId: string = "";
  @Input() visitType: string = "";
  @Input() facilityId: string;

  @Output() onCancelClick = new EventEmitter();
  @Output() sendTemplateData = new EventEmitter();
  sections: any;

  item: LabReportModel = new LabReportModel();

  formGroup = new FormGroup({
    Investigation: new FormControl("", Validators.required),
    Result: new FormControl("", Validators.required),
    Date: new FormControl("", Validators.required),
    uom: new FormControl(null),
    Remark: new FormControl(null),
    display: new FormControl(null),
    CodeElement: new FormControl("", Validators.required),
  });
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  submitted = false;
  searching = false;
  searchFailed = false;
  isShow = false;
  saving = false;

  displayData: CommonDropdownModel[] = [];
  investigationData: CommonDropdownModel[] = [];
  CodedDataList: CommonDropdownModel[] = [];

  resultEntryConfiguration: any;
  inputType: string = "";
  public bthDate: Date;
  public curDate: Date;
  uomRequire: boolean = false;
  modalReference: any;
  isViewEnable: boolean = false;
  get f() {
    return this.formGroup.controls;
  }

  constructor(
    private labReportService: LabReportService,
    private sharedservice: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) { }

  private syncLabReportControls() {
    this.formGroup.patchValue(
      {
        display: this.item?.display ?? null,
        uom: this.item?.uom ?? null,
        CodeElement: this.item?.codeElement ?? "",
      },
      { emitEvent: false }
    );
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
    this.item.labDate = moment();
    this.item.status = "ACTIVE";
    this.syncLabReportControls();
    this.bindDropdown();
    this.gridDataRefresh("currentvisits");

    this.patientConsultationSoapNotesService.sectionDataSubject.subscribe(
      (value) => {
        this.sections = value;
      }
    );
  }

  bindDropdown() {
    this.sharedservice
      .fetch_Enum_From_CPOEService("DisplayPattern")
      .then((response) => {
        this.displayData = response;
        this.item.display = "CURRENTVISITS";
        this.syncLabReportControls();
      });
    this.sharedservice.getInvestigationList("", "").then((response: any) => {
      this.investigationData = response.value;
      ////this.InvestigationComponent.setDataSource(response.value);
    });
    this.sharedservice
      .getUOMList("uomTypeId eq 'LABORATORYUOM'", "")
      .then((response: any) => {
        response.value.forEach((element) => {
          element.displayName = element.name;
        });
        this.UomComponent.setDataSource(response.value);
      });
  }
  public onInvestigationSelectedChange(event) {
    this.item.investigation = event.item.id;
    this.item.investigationDisplay = event.item.name;
    this.sharedservice.getinvestigation(event.item.id).then((respones: any) => {
      this.resultEntryConfiguration = respones.resultEntryConfigurationDetail;
      this.bindResult();
    });
  }

  bindEditData(id) {
    this.sharedservice.getinvestigation(id).then((respones: any) => {
      this.resultEntryConfiguration = respones.resultEntryConfigurationDetail;
      this.bindResult();
    });
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "Date") {
      this.item.labDate = datevalue;
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onUomSelectChange(event) {
    this.item.uom = event;
    this.syncLabReportControls();
  }

  onBackClick(isSaveNext?: boolean) {
    this.clear();
    if (isSaveNext)
      this.onCancelClick.emit({ portletName: "labreport", saveAndNext: true });
    else this.onCancelClick.emit("labreport");
  }

  save(event, isSaveNext?: boolean) {
    if (this.saving) return;
    this.saving = true;
    this.formGroup.markAllAsTouched();
    this.submitted = true;

    if (this.patientId && this.appointmentId) {
      this.item.patientId = this.patientId;
      this.item.appointmentId = this.appointmentId;
      this.item.visitNumberId = this.visitNumberId;
      this.item.visitType = this.visitType;
      this.item.facilityId = this.facilityId;
    } else {
      console.log("select patient");
      this.saving = false;
      return;
    }
    this.isValidDate();
    if (this.item.codeElement && !this.isShow) {
      this.item.labResult = this.item.codeElement;
      this.formGroup.controls["Result"].setErrors(null);
      this.formGroup.controls["uom"].setErrors(null);
    } else if (this.isShow) {
      this.formGroup.controls["CodeElement"].setErrors(null);
    } else {
      this.formGroup.get("Result").setValidators([Validators.required]);
      this.formGroup.get("Result").setErrors({ required: true });
      this.formGroup.get("CodeElement").setValidators([Validators.required]);
      this.formGroup.get("CodeElement").setErrors({ required: true });
    }
    this.formGroup.updateValueAndValidity();

    if (
      (this.formGroup.controls.Investigation.value == null ||
        this.formGroup.controls.Investigation.value == undefined ||
        this.formGroup.controls.Investigation.value == "") && isSaveNext != true
    ) {
      this.formGroup.get("Investigation").setErrors({ required: true });
      this.saving = false;
      return;
    } else {
      this.formGroup.get("Investigation").setValidators(null);
    }

    if (isSaveNext) {
      this.UomComponent.selected = "";
      this.formGroup.controls["Result"].setErrors(null);
      this.formGroup.controls["Investigation"].setErrors(null);
      this.formGroup.controls["CodeElement"].setErrors(null);
      this.formGroup.controls["Result"].setErrors(null);
      this.formGroup.controls["uom"].setErrors(null);
      this.formGroup.updateValueAndValidity();
      this.formGroup.markAllAsTouched();
    }

    if (this.formGroup.invalid) {
      this.saving = false;
      return;
    }

    if (this.item.id) {
      this.labReportService.update(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.UomComponent.selected = "";
          this.gridDataRefresh("current visits");
          if (isSaveNext) {
            this.onBackClick(isSaveNext);
          } else this.clear();
          this.saving = false;
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
          this.saving = false;
        }
      );
    } else {
      this.labReportService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.UomComponent.selected = "";
          this.formGroup.get("Result").setValidators(null);
          this.formGroup.get("Investigation").setValidators(null);
          this.formGroup.get("CodeElement").setValidators(null);
          this.formGroup.updateValueAndValidity();
          this.formGroup.markAllAsTouched();
          this.gridDataRefresh("current visits");
          if (isSaveNext) {
            this.onBackClick(isSaveNext);
          } else this.clear();
          this.saving = false;
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
          this.saving = false;
        }
      );
    }
  }

  onLabReportEdit(event) {
    this.item = event;
    if (
      this.item.labResult &&
      this.isGuid(this.item.labResult) &&
      this.isGuid(this.item.investigation)
    ) {
      this.item.codeElement = this.item.labResult;
      this.item.labResult = undefined;
      this.bindEditData(event.investigation);
    } else this.bindEditData(event.investigation);
  }

  gridDataRefresh(event) {
    this.item.display = event;
    this.syncLabReportControls();
    if (this.item.display.toLowerCase() == "allvisits") {
      this.LabReportListComponent.patientId = this.patientId;
      this.LabReportListComponent.appointmentId = "";
      this.LabReportListComponent.status = "ACTIVE";
    } else if (this.item.display.toLowerCase() == "currentvisits") {
      this.LabReportListComponent.patientId = this.patientId;
      this.LabReportListComponent.appointmentId = this.appointmentId;
      this.LabReportListComponent.status = "ACTIVE";
    } else if (this.item.display.toLowerCase() == "nonactive") {
      this.LabReportListComponent.patientId = this.patientId;
      this.LabReportListComponent.appointmentId = "";
      this.LabReportListComponent.status = "NONACTIVE";
    }
    this.LabReportListComponent.refresh();
  }

  clear() {
    this.formGroup.markAllAsTouched();
    this.item = new LabReportModel();
    this.item.labDate = moment();
    this.item.status = "ACTIVE";
    this.CodedDataList = [];
    this.syncLabReportControls();
  }

  bindResult() {
    if (
      this.resultEntryConfiguration.uom !=
      "00000000-0000-0000-0000-000000000000"
    )
      this.UomComponent.dataSource.forEach((element) => {
        if (element.id == this.resultEntryConfiguration.uom) {
          this.UomComponent.selected = this.resultEntryConfiguration.uom;
          this.item.uom = this.resultEntryConfiguration.uom;
          this.syncLabReportControls();
        }
      });
    // else
    //   this.UomComponent.selected = "";

    if (
      this.resultEntryConfiguration.resultType.toLowerCase() == "codedelement"
    ) {
      ////this.resultEntryConfiguration.resultEntryCodedElement.map(x => x.codedElement);
      this.isShow = false;
      this.uomRequire = false;
      this.formGroup.get("uom").setValidators(null);
      this.formGroup.get("uom").setErrors(null);
      this.formGroup.updateValueAndValidity();
      this.sharedservice
        .getInvestigationTypeList(
          "InvestigationResultType eq 'CODEDELEMENT'",
          ""
        )
        .then((response: any) => {
          //response.value.forEach(element => {
          this.CodedDataList = [];
          this.resultEntryConfiguration.resultEntryCodedElement.forEach(
            (resultCodeelement) => {
              var checkExist = response.value.find(
                (x) => x.id == resultCodeelement.codedElement
              );
              if (checkExist) {
                var cmdd = new CommonDropdownModel();
                cmdd.id = resultCodeelement.codedElement;
                cmdd.displayName = checkExist.name;
                this.CodedDataList.push(cmdd);
              }
            }
          );
          //});
        });
    } else if (
      this.resultEntryConfiguration.resultType.toLowerCase() == "text"
    ) {
      this.inputType = "text";
      this.isShow = true;
      this.uomRequire = false;
      this.formGroup.get("uom").setValidators(null);
      this.formGroup.get("uom").setErrors(null);
      this.formGroup.updateValueAndValidity();
    } else if (
      this.resultEntryConfiguration.resultType.toLowerCase() == "numeric"
    ) {
      this.inputType = "number";
      this.isShow = true;
      this.uomRequire = false;
      this.formGroup.get("uom").setValidators([Validators.required]);
      this.formGroup.get("uom").setErrors({ required: true });
      this.formGroup.get("uom").setErrors(null);
      this.formGroup.updateValueAndValidity();
    }
    else {
      this.inputType = "text";
      this.isShow = true;
      this.uomRequire = false;
      this.formGroup.get("uom").setValidators(null);
      this.formGroup.get("uom").setErrors(null);
      this.formGroup.updateValueAndValidity();
    }
  }
  onCodeSelectChange(event) {
    this.item.codeElement = event;
    this.syncLabReportControls();
  }

  isGuid(stringToTest) {
    if (stringToTest[0] === "{") {
      stringToTest = stringToTest.substring(1, stringToTest.length - 1);
    }
    var regexGuid =
      /^(\{){0,1}[0-9a-fA-F]{8}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{12}(\}){0,1}$/gi;
    return regexGuid.test(stringToTest);
  }

  isValidDate() {
    let date = new Date(this.item.labDate);
    let currentDate = new Date();

    this.bthDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
    this.curDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      currentDate.getDate()
    );
    if (this.bthDate > this.curDate) {
      this.formGroup.controls["Date"].setErrors({ incorrect: true });
      this.formGroup.updateValueAndValidity();
      return;
    } else {
      this.formGroup.controls["Date"].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }
  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => (this.searching = true)),
      switchMap((term) =>
        this.sharedservice.searchInvestigationData(term).pipe(
          tap(() => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          })
        )
      ),
      tap(() => (this.searching = false))
    );

  resultViewer() {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  onClosePopUp(event) {
    this.modalReference.close();
  }

  onSelectItemClick(item) {
    this.sendTemplateData.emit(item);
  }
}
