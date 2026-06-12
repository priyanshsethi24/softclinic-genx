import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonDropdownModel, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { DiagnosisService } from '../../../../services/Diagnosis-service';
import { ProblemdetailModel } from '../../../../models/problemdetail-model';
import { PatientVitalSignRecordingAndReviewingService } from '../../../../services/patient-vital-sign-recording-and-reviewing-service';
import { SharedService } from '../../../../services/shared.service';
import { Observable, of, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, merge } from 'rxjs/operators';
import { DiagnosesOrProblemListDetailModel } from '../../../../models/diagnoses-or-problem-list-detail-model';

@Component({
  selector: 'cpoe-problem-list',
  templateUrl: './problem-list.component.html',
  styleUrls: ['./problem-list.component.scss']
})
export class ProblemListComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('problem', { static: false }) problem: InlineEditableTableComponent;
  modalReference: NgbModalRef;
  @Output() onCancelClick = new EventEmitter();
  @Output() OnSelectClick = new EventEmitter();
  @Input() data: any = [];
  @Input() cancelBtn: boolean = false;
  itemProblemDetail: ProblemdetailModel = new ProblemdetailModel();
  diagnosesOrProblemListDetail: DiagnosesOrProblemListDetailModel = new DiagnosesOrProblemListDetailModel();
  diagnosesOrProblemList: DiagnosesOrProblemListDetailModel[] = []
  diagnosisDataList: CommonDropdownModel[] = [];
  problemData: CommonDropdownModel[] = [];
  classificationData: CommonDropdownModel[] = [];
  patientId: string;
  visitNumberId: string;
  visitTypeId: string;
  hidePopup: boolean = false;
  hideTxt: boolean = true;
  focus$ = new Subject<string>();
  searchFailed = false;
  closeResult: string;

  constructor(
    private patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,
    public formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    public diagnosisService: DiagnosisService,
    private sharedService: SharedService,
  ) { }

  ngOnInit() {
    this.patientId = this.patientVitalSignRecordingAndReviewingService.patientId;
    this.visitNumberId = this.patientVitalSignRecordingAndReviewingService.visitNumberId;
    this.visitTypeId = this.patientVitalSignRecordingAndReviewingService.visitTypeId;
    // this.diagnosisService.fetchOdata("", "description,id").then((response: any) => {
    //   response.value.forEach(element => {
    //     element.displayName = element.description;
    //     element.name = element.description;
    //   });
    //   this.diagnosisDataList = response.value;
    // });
    // this.bindcompo();
  }
  public bindcompo() {
    this.problem.bind(() =>
      new Promise((resolve) => {
        this.BindMasterData().then(() => {
          this.data.forEach((element: ProblemdetailModel) => {
            const ClassificationData = this.classificationData.find(
              (x) => x.id === element.classification
            );
            if(ClassificationData) {
              element.classificationName = ClassificationData.displayName;
            }
          });
        });
        resolve(this.data);
      })
    );
    this.problem.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_CPOEService("Classification"),
        // this.diagnosisService.GetAllDaignosis(),

      ]).then(function (response: any) {
        current.classificationData = response[0];
        resolve();
      });
    });
  }
  public openContent(content, event) {
    if ((this.patientVitalSignRecordingAndReviewingService.patientId == undefined || this.patientVitalSignRecordingAndReviewingService.patientId == null) && (this.patientVitalSignRecordingAndReviewingService.visitNumberId == undefined || this.patientVitalSignRecordingAndReviewingService.visitNumberId == null)) {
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
      this.patientId = this.patientVitalSignRecordingAndReviewingService.patientId;
      this.visitNumberId = this.patientVitalSignRecordingAndReviewingService.visitNumberId;
      this.visitTypeId = this.patientVitalSignRecordingAndReviewingService.visitTypeId;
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
  onCancel(event) {
    this.onCancelClick.emit(event);
  }
  crossClick() {
    this.hidePopup = false;
    this.modalReference.close();
  }
  onCancelDiagnosis(event) {
    this.modalReference.close();
    this.data.push(event);
    //this.bindcompo();
  }
  public hideTextArea() {
    if(this.hideTxt) {
      this.hideTxt = false;
    }
    else
      this.hideTxt = true;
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
    this.diagnosesOrProblemList.push(this.diagnosesOrProblemListDetail);
    //this.problem.refresh();
  }
  public onDiagnosisBlur(event) {
    this.itemProblemDetail.problemName = event.target.value;
  }
  onDiagnosisSelect(event: any) {
    this.itemProblemDetail.problemName = event.description;
    this.itemProblemDetail.diagnosisId = event.id;
    this.diagnosisService
      .getDiagnosis(event.id)
      .then((response) => {
        this.itemProblemDetail.problemName = response.description;
        this.itemProblemDetail.diagnosisId = response.id;
        this.itemProblemDetail.code = response.code;
        this.itemProblemDetail.terminology = response.terminologyId;
        this.modalReference.close();
      });
  }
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
  onCancelDiagnosisSearch() {
    this.modalReference.close();
  }
  OnDivClick() {
    this.OnSelectClick.emit();
  }
}
