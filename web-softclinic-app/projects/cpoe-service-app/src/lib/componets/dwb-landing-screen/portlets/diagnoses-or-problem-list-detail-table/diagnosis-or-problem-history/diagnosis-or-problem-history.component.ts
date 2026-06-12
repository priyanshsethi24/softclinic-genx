import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CommonDropdownModel, ResourceTranslationService, TableComponent } from 'pck-general-components';
import { DiagnosisdetailModel } from '../../../../../models/diagnosisdetail-model';
import { PatientVitalSignRecordingAndReviewingService } from '../../../../../../lib/services/patient-vital-sign-recording-and-reviewing-service';
import { SharedService } from '../../../../../services/shared.service';
import { DiagnosisService } from '../../../../../services/Diagnosis-service';
import { DiagnosesOrProblemListDetailTableComponent } from '../diagnoses-or-problem-list-detail-table.component';
import { DiagnosisDetailService } from '../../../../../services/diagnosis-detail-service';
import { DiagnosisDetailRecordingComponent } from '../../../../diagnosisproblemrecording/diagnosis-detail-recording/diagnosis-detail-recording.component';

@Component({
  selector: 'cpoe-dia-gnosisor-problem-history',
  templateUrl: './diagnosis-or-problem-history.component.html',
  styleUrls: ['./diagnosis-or-problem-history.component.scss']
})
export class DiagnosisOrProblemHistoryComponent implements OnInit {
  @ViewChild("diagnosis", { static: true })
  public DiagnosisDetailRecordingComponent: DiagnosisDetailRecordingComponent;

  @Input() cancelBtn: boolean = false;
  @Output() onCancelClick = new EventEmitter();
  @Input() data: any = [];
  @Input() pId: string;
  @Input() vId: string;
  patientId: string;
  visitNumberId: string;
  visitTypeId: string;
  itemDiaDetail: DiagnosisdetailModel = new DiagnosisdetailModel();
  DiagnosesOrProblem: string;
  Classification: string;
  visitTypeData: CommonDropdownModel[] = [];
  diagnosisDataList: CommonDropdownModel[] = [];
  classificationData: CommonDropdownModel[] = [];
  diagnosisData: CommonDropdownModel[] = [];
  displayData: CommonDropdownModel[] = [];

  hide: boolean;


  constructor(
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public diagnosisService: DiagnosisService,
    public diagnosisDetailRecordingservice: DiagnosisDetailService,
    public patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,


  ) { }

  ngOnInit() {
    this.sharedService.fetch_Enum_From_CPOEService("DisplayPattern").then((response) => {
      this.displayData = response;
    });
    this.DiagnosesOrProblem = this.translationService.translate("DiagnosesOrProblemlist.Diagnoses");
    this.Classification = this.translationService.translate("DiagnosisRecording.Classification");
    this.patientId = this.patientVitalSignRecordingAndReviewingService.patientId;
    this.visitNumberId = this.patientVitalSignRecordingAndReviewingService.visitNumberId;
    this.visitTypeId = this.patientVitalSignRecordingAndReviewingService.visitTypeId;
    this.sharedService.fetch_Enum_From_CPOEService("AddToVisit").then((response: any) => {
      this.visitTypeData = response;
    });
    // this.diagnosisService.GetAllDaignosis().then((response: any) => {
    //   response.forEach(element => {
    //     element.displayName = element.description;
    //     element.name = element.description;
    //   });
    //   this.diagnosisDataList = response;
    // });

    if(this.pId) {
      this.DiagnosisDetailRecordingComponent.ngOnInit();
    }
  }
  onCancelDiagnosis(event) {
  }

  // private prepareDataSource() {
  //   this.DiagnosesOrProblemListDetailTable.tableComponent.bind(() =>
  //     new Promise((resolve, reject) => {
  //       resolve(this.data);
  //     })
  //   );
  //   this.DiagnosesOrProblemListDetailTable.tableComponent.refresh();
  // }



  // public bindcompo() {
  //   this.DiagnosesOrProblemListDetailTable.tableComponent.bind((filter) =>
  //     new Promise((resolve, reject) => {
  //       this.BindMasterData().then(() => {
  //         this.sharedService.getdiagnosiPatientIdVisitNumber(filter, this.patientId, this.visitNumberId, "").then((response: any) => {

  //           response.body.forEach((element: DiagnosisdetailModel) => {
  //             const ClassificationData = this.classificationData.find(
  //               (x) => x.id === element.classification
  //             );
  //             if(ClassificationData) {
  //               element.classificationName = ClassificationData.displayName;
  //             }
  //             const DiagnosisData = this.diagnosisData.find(
  //               (x) => x.id === element.diagnosisName
  //             );
  //             if(DiagnosisData) {
  //               element.diagnosisName = DiagnosisData.displayName;
  //             }
  //           });
  //           resolve(response);

  //         });

  //       });
  //     })
  //   );
  //   this.DiagnosesOrProblemListDetailTable.tableComponent.refresh();
  // }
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

  onCloseClick() {
    this.hide = false;
    this.onCancelClick.emit();
  }
  public ondisplaySelection1(id) {
  }
}
