import { Component, ElementRef, HostListener, OnInit, ViewChild, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonDropdownModel, ResourceTranslationService, CommonMethod, MaskDateInputComponent, InlineEditableTableComponent, FormValidationService } from 'pck-general-components';
import { DiagnosesOrProblemListModel } from '../../../../models/diagnoses-or-problem-list-model';
import { DiagnosisdetailModel } from '../../../../models/diagnosisdetail-model';
import { SharedService } from '../../../../services/shared.service';
import { Observable, of, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, merge, switchMap, tap } from 'rxjs/operators';
import momentImported from 'moment';
import { ActivatedRoute, Router } from '@angular/router';
import { DiagnosisService } from '../../../../services/Diagnosis-service';
import { DiagnosesOrProblemListDetailModel } from '../../../../models/diagnoses-or-problem-list-detail-model';
import { TableComponent } from 'pck-general-components';
import { DiagnosesOrProblemListDetailTableComponent } from '../diagnoses-or-problem-list-detail-table/diagnoses-or-problem-list-detail-table.component';
import { DiagnosisDetailRecordingTableComponent } from '../../../diagnosisproblemrecording/diagnosis-detail-recording-table/diagnosis-detail-recording-table.component';
import { PatientVitalSignRecordingAndReviewingService } from '../../../../services/patient-vital-sign-recording-and-reviewing-service';

@Component({
  selector: 'cpoe-diagnoses-or-problem-list',
  templateUrl: './diagnoses-or-problem-list.component.html',
  styleUrls: ['./diagnoses-or-problem-list.component.scss']
})
export class DiagnosesOrProblemListComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('diagnosis', { static: false }) diagnosis: InlineEditableTableComponent;
  @ViewChild("DiagnosesOrProblemListDetailTable", { static: false })
  public DiagnosesOrProblemListDetailTable: DiagnosesOrProblemListDetailTableComponent;
  @Input() cancelBtn: boolean = false;
  // @Input() patientId: string;
  // @Input() visitNumberId: string;
  @Output() onCancelClick = new EventEmitter();
  @Output() OnSelectClick = new EventEmitter();


  modalReference: NgbModalRef;
  closeResult: string;
  hideTxt: boolean = true;
  hidePopup: boolean = false;
  item: DiagnosesOrProblemListModel;
  visitTypeData: CommonDropdownModel[] = [];
  visitNumberData: CommonDropdownModel[] = [];
  diagnosesOrProblemList: DiagnosesOrProblemListDetailModel[] = []
  diagnosesOrProblemListDetail: DiagnosesOrProblemListDetailModel = new DiagnosesOrProblemListDetailModel();
  @ViewChild('DiagnosisDetailRecordingTableComponent', { static: false })
  public DiagnosisDetailRecordingTableComponent: DiagnosisDetailRecordingTableComponent;
  formGroup = new FormGroup({
    // VisitNumber: new FormControl(null),
    Diagnosis: new FormControl(null),
    VisitTypeId: new FormControl(null)
  });
  submitted = false;

  // test
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  diagnosisDataList: CommonDropdownModel[] = [];
  searchFailed = false;
  selectedDiagnosisName: string = "";
  itemDiaDetail: DiagnosisdetailModel = new DiagnosisdetailModel();
  patientId: string;
  visitNumberId: string;
  appointmentId: string;
  visitTypeId: string;
  classificationData: CommonDropdownModel[] = [];
  diagnosisData: CommonDropdownModel[] = [];
  constructor(public modalService: NgbModal,
    private patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService,
    public diagnosisService: DiagnosisService,
    public formValidationService: FormValidationService) { }
  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.patientId = this.patientVitalSignRecordingAndReviewingService.patientId;
    this.visitNumberId = this.patientVitalSignRecordingAndReviewingService.visitNumberId;
    this.appointmentId = this.patientVitalSignRecordingAndReviewingService.appointmentId;
    this.visitTypeId = this.patientVitalSignRecordingAndReviewingService.visitTypeId;
    this.sharedService.fetch_Enum_From_CPOEService("AddToVisit").then((response: any) => {
      this.visitTypeData = response;
    });
    this.diagnosisService.GetAllDaignosis().then((response: any) => {
      response.forEach(element => {
        element.displayName = element.description;
        element.name = element.description;
      });
      this.diagnosisDataList = response;
    });
    if (this.patientId && this.visitNumberId)
      this.bindcompo();
    else
      this.DiagnosesOrProblemListDetailTable.tableComponent.refresh();

  }
  public bindcompo() {
    this.DiagnosesOrProblemListDetailTable.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        this.BindMasterData().then(() => {
          this.sharedService.getdiagnosiPatientIdVisitNumber(filter, this.patientId, this.appointmentId, "").then((response: any) => {

            response.body.forEach((element: DiagnosisdetailModel) => {
              const ClassificationData = this.classificationData.find(
                (x) => x.id === element.classification
              );
              if(ClassificationData) {
                element.classificationName = ClassificationData.displayName;
              }
              const DiagnosisData = this.diagnosisData.find(
                (x) => x.id === element.diagnosisName
              );
              if(DiagnosisData) {
                element.diagnosisName = DiagnosisData.displayName;
              }
            });
            resolve(response);

          });

        });
      })
    );
    this.DiagnosesOrProblemListDetailTable.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_CPOEService("Classification"),
        this.diagnosisService.GetAllDaignosis(),

      ]).then(function (response: any) {
        current.classificationData = response[0];
        current.diagnosisData = response[1];
        resolve();
      });
    });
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
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  crossClick() {
    this.hidePopup = false;
    this.modalReference.close();
  }
  public openContent(content, event) {
    if ((this.patientVitalSignRecordingAndReviewingService.patientId === undefined || this.patientVitalSignRecordingAndReviewingService.patientId === null) && (this.patientVitalSignRecordingAndReviewingService.visitNumberId === undefined || this.patientVitalSignRecordingAndReviewingService.visitNumberId === null)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("VitalSignRecording.SelectPatient")
      );
      return;
    }
    this.hidePopup = event;
    if(!event) {
      this.modalReference.close();
    }
    else {
      this.modalReference = this.modalService.open(content, {
        size: "xl",
        windowClass: 'modal-holder', centered: true
      });
      this.modalReference.result.then(() => {
        event = false;
        this.hidePopup = false;
        console.log('When user closes');
      }, () => {
      });
    }
  }
  public hideTextArea() {
    if(this.hideTxt) {
      this.hideTxt = false;
    }
    else
      this.hideTxt = true;
  }
  onAddToVisitSelection(id) {
    this.item.addToVisit = id;
  }
  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }
  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map(term => term === '' ? []
        : this.diagnosisDataList.filter(v => v.name.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  }

  public onDiagnosischange(event) {
    this.diagnosesOrProblemListDetail = new DiagnosesOrProblemListDetailModel();
    this.diagnosesOrProblemListDetail.diagnosesOrProblem = event.item.name;
    this.diagnosesOrProblemListDetail.classific = "medical";
    this.diagnosesOrProblemList.push(this.diagnosesOrProblemListDetail);
    this.DiagnosesOrProblemListDetailTable.tableComponent.refresh();
  }
  public onDiagnosisBlur(event) {
    this.itemDiaDetail.diagnosisName = event.target.value;
  }
  onDiagnosisSelect(event: any) {
    this.itemDiaDetail.diagnosisName = event.description;
    this.itemDiaDetail.diagnosisId = event.id;
    this.diagnosisService
      .getDiagnosis(event.id)
      .then((response) => {
        this.itemDiaDetail.diagnosisName = response.description;
        this.itemDiaDetail.diagnosisId = response.id;
        this.itemDiaDetail.code = response.code;
        this.itemDiaDetail.terminology = response.terminologyId;
        this.modalReference.close();
      });
  }
  onCancel(event) {
    this.onCancelClick.emit(event);
  }
  onCancelDiagnosisSearch() {
    this.modalReference.close();
  }
  onCancelDiagnosis(event) {
    this.modalReference.close();
    // this.data.push(event)
    this.bindcompo();
    // this.DiagnosisDetailRecordingTableComponent.DiagnosistableComponent.refresh();
  }

  OnDivClick() {
    this.OnSelectClick.emit();
  }
  // ngOnChanges(change: SimpleChanges) {
  //   if (change.visitNumberId)
  //     this.bindcompo();
  // }

}

