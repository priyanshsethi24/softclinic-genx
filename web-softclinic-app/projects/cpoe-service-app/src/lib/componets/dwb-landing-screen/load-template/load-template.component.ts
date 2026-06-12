import { DatePipe } from "@angular/common";
import { Component, OnInit, Input, Output, EventEmitter } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import {
  CommonMethod,
  Filter,
  FormValidationService,
  OrderdetailModel,
  OrdermasterModel,
  ResourceTranslationService,
} from "pck-general-components";
import { AnalysisPlanService } from "../../../services/analysis-plan-service";
import { DiagnosisDetailService } from "../../../services/diagnosis-detail-service";
import { DiagnosisService } from "../../../services/Diagnosis-service";
import { ProblemDetailService } from "../../../services/problem-detail-service";
import { SharedService } from "../../../services/shared.service";
import { SoapnotechiefcomplaintsService } from "../../../services/soapnotechiefcomplaints.service";
import { SoapnotestamplateService } from "../../../services/soapnotestamplate-service";
import { PatientorderService } from "../../../services/patientorder-service";

@Component({
  selector: "cpoe-load-template",
  templateUrl: "./load-template.component.html",
  styleUrls: ["./load-template.component.scss"],
})
export class LoadTemplateComponent implements OnInit {
  @Input() templateBindName;

  @Input() medicationData: any;

  medication: any;

  @Output() onClose = new EventEmitter<any>();

  // Item = new OrdermasterModel();

  Orderdetail = new OrderdetailModel();

  orderdetails: any = [];

  visitNumberId: any;
  patientId: any;
  otherOrderdata: any;
  isSummury: any;
  visitType: any;
  crNo: any;
  appointmentId: any;
  isDoctorId: any;

  dataForChiefComplain: any;
  dataForDiagnosis: any;
  dataForProblems: any;
  analysisAndPlan: any;
  medicationdetails: any;

  filter = new Filter();
  orderdetailForSaveMedication: any;

  constructor(
    private sharedservice: SharedService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    public soapnotestamplateService: SoapnotestamplateService,
    public soapnotechiefcomplaintsService: SoapnotechiefcomplaintsService,
    private _router: Router,
    public diagnosisService: DiagnosisService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public analysisPlanService: AnalysisPlanService,
    public diagnosisDetailRecordingservice: DiagnosisDetailService,
    public problemDetailRecordingservice: ProblemDetailService,
    private patientorderService: PatientorderService
  ) { }

  ngOnInit(): void {
    this.activatedRoute.params.subscribe((params) => {
      this.patientId = params["patientId"];
      this.visitNumberId = params["visitNumberId"];
      this.appointmentId = params["appId"];
      this.isDoctorId = params["doctorId"];
      this.visitType = params["type"];
      this.crNo = params["crNo"];
      this.isSummury = params["isSummury"];
    });

    this.sharedservice.getTemplateData("", "*").then((response: any) => {
      var data = response.find(
        (x) => x.ModuleName == "DWB" && x.TemplateName == this.templateBindName
      );
      var jsondata = JSON.parse(data.TemplateData);
      this.dataForChiefComplain = JSON.parse(jsondata.chiefComplain);
      this.dataForDiagnosis = JSON.parse(jsondata.diagnosis);
      this.dataForProblems = JSON.parse(jsondata.problems);
      this.analysisAndPlan = JSON.parse(jsondata.analysisAndPlan);
      this.medicationdetails = JSON.parse(jsondata.medicationdetails);
      if (jsondata.OrderdetailForSaveMedication != undefined) {
        this.orderdetailForSaveMedication = JSON.parse(jsondata.OrderdetailForSaveMedication);
      }

      if (jsondata.otherOrder.length > 0) {
        this.otherOrderdata = JSON.parse(jsondata.otherOrder);
      }
    });
  }

  loadTemplate(Save) {
    this.bindSoapChiefComplains();
    this.bindProblemDetailRecording();
    this.bindDiagnosisDetailRecording();
    this.bindMedication();
    this.bindAnalysisPlan();
  }

  bindSoapChiefComplains() {
    if (this.dataForChiefComplain != null ||
      this.dataForChiefComplain != undefined
    ) {
      for (let index = 0; index < this.dataForChiefComplain.length; index++) {
        const element = this.dataForChiefComplain[index];
        element.id = "00000000-0000-0000-0000-000000000000";
        element.visitNumberId = this.visitNumberId;
        element.appointmentId = this.appointmentId;
        element.PatientId = this.patientId;
        this.soapnotechiefcomplaintsService.create(element).then(() => {
          console.log("save");
        });
        this.Close(element);
        this.refresh(element);
      }
    }
  }

  bindProblemDetailRecording() {
    for (let index = 0; index < this.dataForProblems.length; index++) {
      const element = this.dataForProblems[index];
      element.id = "00000000-0000-0000-0000-000000000000";
      element.visitNumberId = this.visitNumberId;
      element.appointmentId = this.appointmentId;
      element.PatientId = this.patientId;
      element.onsetNumber = 1;
      element.recordedDate = new Date();
      this.problemDetailRecordingservice.create(element).then(() => {
        console.log("save");
      });
      this.Close(element);
    }
  }

  bindDiagnosisDetailRecording() {
    for (let index = 0; index < this.dataForDiagnosis.length; index++) {
      const element = this.dataForDiagnosis[index];
      element.id = "00000000-0000-0000-0000-000000000000";
      element.visitNumberId = this.visitNumberId;
      element.appointmentId = this.appointmentId;
      element.PatientId = this.patientId;
      element.createDate = new Date();
      element.problemStatus = "ACTIVE";
      element.classification = "MEDICAL";
      element.diagnosisStage = "PROVISIONALDIAGNOSIS";
      this.diagnosisDetailRecordingservice.create(element).then(() => {
        console.log("save");
      });
      this.Close(element);
    }
  }

  bindAnalysisPlan() {
    for (let index = 0; index < this.analysisAndPlan.length; index++) {
      const element = this.analysisAndPlan[index];
      element.id = "00000000-0000-0000-0000-000000000000";
      element.visitNumberId = this.visitNumberId;
      element.appointmentId = this.appointmentId;
      element.PatientId = this.patientId;
      this.analysisPlanService.create(element).then(() => {
        console.log("save");
      });
      this.Close(element);
    }
  }

  bindMedication() {
    if (this.orderdetailForSaveMedication) {
      this.orderdetailForSaveMedication.id =
        "00000000-0000-0000-0000-000000000000";
      this.orderdetailForSaveMedication.visitNumberId = this.visitNumberId;
      this.orderdetailForSaveMedication.appointmentId = this.appointmentId;
      this.orderdetailForSaveMedication.PatientId = this.patientId;
      this.orderdetailForSaveMedication.orderdetails.forEach((element) => {
        element.id = element.id = "00000000-0000-0000-0000-000000000000";
        element.orderId = element.orderId =
          "00000000-0000-0000-0000-000000000000";
        element.srNo = element.srNo;
        element.taperingDose = element.taperingDose;
        element.moduleName = element.moduleName;
      });
      this.patientorderService
        .create(this.orderdetailForSaveMedication)
        .then((response) => { });
      this.Close(this.orderdetailForSaveMedication);
    }
  }

  Close(element) {
    this.onClose.emit(element);
  }

  refresh(element): void {
    this._router.routeReuseStrategy.shouldReuseRoute = () => false;
    this._router.onSameUrlNavigation = "reload";
    this.router.navigate([
      "/cpoe/patient-soap-notes",
      element.chiefComplainId,
      element.patientId,
      this.crNo,
      element.visitNumberId,
      this.isSummury,
      element.doctorId,
      "OUTPATIENT",
    ]);
  }
}
