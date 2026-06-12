import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import momentImported from 'moment';
import { CommonDropdownModel, CommonMethod, Filter, OrderdetailModel } from 'pck-general-components';
import { ColumnComponent } from 'pck-general-components/lib/components/mat-table/column.component';
import { AnalysisPlanModel } from '../../../models/analysis-plan-model';
import { ColumnComponentCpoeModel, VisitHistoryModel } from '../../../models/column-component-cpoe-model';
import { DiagnosisdetailModel } from '../../../models/diagnosisdetail-model';
import { LabReportModel } from '../../../models/lab-report-model';
import { MedicationdetailsModel } from '../../../models/medicationdetails-model';
import { CommonDropdownWithCodeModel } from '../../../models/ordermaster-model';
import { PatientAllergyModel, portletObj, visitHistory } from '../../../models/patient-allergy-model';
import { DynemicModel, PatientConsultationSoapNotesModel } from '../../../models/patient-consultation-soap-notes-model';
import { PatientVitalSignRecordingAndReviewingModel, VitalReportData } from '../../../models/patient-vital-sign-recording-and-reviewing-model';
import { ReviewSystemModel } from '../../../models/review-system-model';
import { SoapNotesHistroyModel } from '../../../models/soap-notes-histroy-model';
import { SubjectiveObjectiveModel } from '../../../models/subjective-objective-model';
import { VitalSignChartConfigurationGroupModel } from '../../../models/vital-sign-chart-configuration-model';
import { AllergenService } from '../../../services/allergen-service';
import { AnalysisPlanService } from '../../../services/analysis-plan-service';
import { ChiefComplaintsService } from '../../../services/chief-complaints-service';
import { DiagnosisDetailService } from '../../../services/diagnosis-detail-service';
import { DiagnosisService } from '../../../services/Diagnosis-service';
import { DirectionmasterService } from '../../../services/directionmaster-service';
import { DurationmasterService } from '../../../services/durationmaster-service';
import { FollowUpService } from '../../../services/follow-up-service';
import { FrequencymasterService } from '../../../services/frequencymaster-service';
import { LabReportService } from '../../../services/lab-report-service';
import { NotesQuestionnaireService } from '../../../services/notes-questionnaire-service';
import { PatientAllergyService } from '../../../services/patient-allergy-service';
import { PatientConsultationSoapNotesService } from '../../../services/patient-consultation-soap-notes-service';
import { PatientVitalSignRecordingAndReviewingService } from '../../../services/patient-vital-sign-recording-and-reviewing-service';
import { ReactionmasterService } from '../../../services/reactionmaster-service';
import { ReviewSystemService } from '../../../services/review-system-service';
import { SeverityService } from '../../../services/severity.service';
import { SharedService } from '../../../services/shared.service';
import { SoapNotesHistroyService } from '../../../services/soap-notes-histroy-service';
import { SoapnotechiefcomplaintsService } from '../../../services/soapnotechiefcomplaints.service';
import { SubjectiveObjectiveService } from '../../../services/subjective-objective-service';
import { TemplatesectionService } from '../../../services/templatesection-service';
import { PrescriptionDetailComponent } from '../../prescription-detail/prescription-detail.component';

const moment = momentImported;

@Component({
  selector: 'cpoe-visit-history',
  templateUrl: './visit-history.component.html',
  styleUrls: ['./visit-history.component.scss']
})
export class VisitHistoryComponent implements OnInit {
  // @ViewChild('PatientConsultation') public PatientConsultation: PatientConsultationSoapNotesEntryComponent;
  @ViewChild("ddlSelectSnapshotColumns") ddlSelectSnapshotColumns;
  @ViewChild("prescriptionDetail", { static: false }) prescriptionDetailComponent: PrescriptionDetailComponent;
  @Input() visitHistoriesData: VisitHistoryModel = new VisitHistoryModel();
  public SelectSnapshotColumns: ColumnComponent[] = [];
  selectedSnapshotColumnIds: any = [];
  public _columnsSnapshot: Array<ColumnComponentCpoeModel> = [];

  durationEnumData: CommonDropdownModel[] = [];
  vitalSignParameterNameUOM: CommonDropdownModel[] = [];
  chiefData: CommonDropdownModel[] = [];
  allergiesDataList: CommonDropdownModel[] = [];
  ReactionsDataList: CommonDropdownModel[] = [];
  SeveritiesDataList: CommonDropdownModel[] = [];
  durationData: CommonDropdownModel[] = [];
  stageTypeData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  public ConsumableList: CommonDropdownModel[];
  public laboratoryList: CommonDropdownModel[];
  // public medicationList: CommonDropdownModel[];
  questionList: CommonDropdownModel[] = [];
  investigationData: CommonDropdownModel[] = [];
  uomData: CommonDropdownModel[] = [];
  druggenericList: CommonDropdownWithCodeModel[] = [];
  frequencymastersData: CommonDropdownModel[] = [];
  durationmastersData: CommonDropdownModel[] = [];
  routeOfAdministrationData: CommonDropdownModel[] = [];
  directionmastersData: CommonDropdownModel[] = [];
  DrugFormData: CommonDropdownModel[] = [];

  SoapNotes: PatientConsultationSoapNotesModel = new PatientConsultationSoapNotesModel();
  vitalSignParameterEdit: PatientVitalSignRecordingAndReviewingModel = new PatientVitalSignRecordingAndReviewingModel();
  vitalSignChartGroupData: VitalSignChartConfigurationGroupModel[] = [];
  allergyData: PatientAllergyModel[] = [];
  allergiesData: PatientAllergyModel = new PatientAllergyModel();
  soapNotesHistroyDataEdit: SoapNotesHistroyModel = new SoapNotesHistroyModel();
  diagnosisReportData: DiagnosisdetailModel[] = [];
  medicationdetails: MedicationdetailsModel[] = [];
  subjectiveObjectiveDataEdit: SubjectiveObjectiveModel = new SubjectiveObjectiveModel();
  reviewSystemDataEdit: ReviewSystemModel = new ReviewSystemModel();
  analysisPlanDataEdit: AnalysisPlanModel = new AnalysisPlanModel();
  visitHistory: visitHistory[] = [];
  visitHistoryData = new visitHistory();
  filter = new Filter();

  vitalData: any = [];
  chiefComplaintsData: any = [];
  allerigiesReportDataToShow = [];
  soapNotesHistroyData: any = [];
  problemData: any = [];
  labReportData: any = [];
  otherOrderItemDetails: any = [];
  reviewSystemData: any = [];
  analysisPlanData: any = [];
  questionAnsCnt: any = [];
  portletIds: any = [];
  multipleAns: any[] = [];
  appIds: any[] = [];
  bindAllData = [];
  visitDates: any[] = [];
  visitTimes: any[] = [];
  subjectiveObjectiveData: any[] = [];
  followUpData: any;

  vitalName: string;

  vitalReportDate: any;
  patientData: any;
  patientId: any;
  visitNumber: any;
  appointmentId: any;
  diagnosisData: any;
  CodedDataList: any;
  medicationData: any;
  subData: any;
  objData: any;
  templateResponse: any;
  visitDate: any;
  visitTime: any;
  allDataarray = [];
  soapnotedatetime: string;
  vBindDate: number = 0;
  soapNoteData: any;
  removeSnapshotArray: any;
  notSnapshotRemoveArray: any;
  JsonData: any;
  enData: any;
  hnData: any;
  language: any;
  routeData: any;

  public vitalSnapshot = true;
  public allergySnapshot = true;
  public analysisSnapshot = true;
  public chiefComplainSnapshot = true;
  public diagnosisSnapshot = true;
  public historySnapshot = true;
  public labReportSnapshot = true;
  public medicationSnapshot = true;
  public otherOrderSnapshot = true;
  public problemSnapshot = true;
  public reviewSystemSnapshot = true;
  public subObjSnapshot = true;
  public followUpSnapshot = true;
  public billingSnapshot = true;

  constructor(
    public sharedservice: SharedService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public soapnotechiefcomplaintsService: SoapnotechiefcomplaintsService,
    private chiefcomplaintservice: ChiefComplaintsService,
    public allergenService: AllergenService,
    public reactionmasterService: ReactionmasterService,
    public severityService: SeverityService,
    public notesQuestionnaireService: NotesQuestionnaireService,
    public soapNotesHistroyService: SoapNotesHistroyService,
    public diagnosisService: DiagnosisService,
    private labReportService: LabReportService,
    public subjectiveObjectiveService: SubjectiveObjectiveService,
    public reviewSystemService: ReviewSystemService,
    public analysisPlanService: AnalysisPlanService,
    public templatesectionService: TemplatesectionService,
    public diagnosisDetailService: DiagnosisDetailService,
    public allergyService: PatientAllergyService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    public vitalRecordingReviewingService: PatientVitalSignRecordingAndReviewingService,
    private frequencyservice: FrequencymasterService,
    private dureationservice: DurationmasterService,
    public directionmasterService: DirectionmasterService,
    public followUpService: FollowUpService
  ) { }
  formGroup = new FormGroup({
    visitDuration: new FormControl(null)
  });

  uiarray: [];

  ngOnInit() {
    if (this.visitHistoriesData.patientId != "00000000-0000-0000-0000-000000000000")
      this.sharedservice.getPacentList("id eq " + this.visitHistoriesData.patientId, "Language").then((response: any) => {
        this.language = response.value[0].language;
      })
    // this.BindAllPortletData();
    this.visitHistoryData = new visitHistory();
    this.patientConsultationSoapNotesService.getPatientConsultationSoapNotesAppId(this.visitHistoriesData.patientId).then((res: any) => {
      this.soapNoteData = res;
      res.forEach(element => {
        this.appIds.push(element.appointmentId);
      });
      res.forEach(element => {
        this.patientConsultationSoapNotesService.getpcsn(this.visitHistoriesData.patientId, element.appointmentId).then((response) => {
          if(response.portletsIds) {
            this.portletIds = JSON.parse(response.portletsIds);
            if (typeof (this.portletIds[0]) !== "string") {
              this.portletIds = this.portletIds.map(x => x.id);
            }
            this.bindDynamicPortletData();
          }
        });
      });

      this.bindAllData = [];
      this.allDataarray = [];
      this.bindPageMasterData().then(() => {
        this.bindVital();
        this.bindLabReport();
        this.getOrderDetailsRecord();
        this.bindVisitSnapshot()
          .then(() => {
            setTimeout(() => {
              this.bindVisitHistory();
            }, 2000)
          });
      });
    });
  }

  bindVisitSnapshot(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any[]>([
        // this.severityService.fetchOdata("", ""),
        this.allergyService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds),
        this.soapNotesHistroyService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds),
        this.sharedservice.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds),
        this.diagnosisDetailService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds),
        this.subjectiveObjectiveService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds),
        this.reviewSystemService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds),
        this.analysisPlanService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds),
        this.chiefcomplaintservice.fetchOdata("", ""),
        this.soapnotechiefcomplaintsService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds),
        this.followUpService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds),
      ]).then(function (allResponse: any) {
        // current.ReactionsDataList = allResponse[0].value;
        // current.SeveritiesDataList = allResponse[1].value;
        var allergy = [];
        allResponse[0].forEach(allergyElement => {
          if (allergyElement.allergen != "00000000-0000-0000-0000-000000000000") {
            allergy.push(allergyElement);
          }
        });
        current.allergyData = allergy;
        current.allergyData.forEach((reactionelement) => {
          if (reactionelement.reactions == "00000000-0000-0000-0000-000000000000")
            reactionelement.reactions = "";
          if (reactionelement.severity == "00000000-0000-0000-0000-000000000000")
            reactionelement.severity = "";
          current.ReactionsDataList.forEach(reactionselement => {
            if (reactionelement.reactions == reactionselement.id) {
              reactionselement.displayName = reactionselement.name;
              reactionelement.reactions = reactionselement.displayName;
            }
          });
          current.SeveritiesDataList.forEach(element => {
            if (reactionelement.severity == element.id) {
              element.displayName = element.name;
              reactionelement.severity = element.displayName;
            }
          });
        })

        current.soapNotesHistroyData = allResponse[1];
        current.problemData = allResponse[2];
        current.diagnosisReportData = allResponse[3];
        current.subjectiveObjectiveData = allResponse[4];
        current.reviewSystemData = allResponse[5];
        var data = [];
        allResponse[6].forEach(element => {
          if (element.analysisPlanDetail) {
            data.push(element);
          }
          // current.analysisPlanData = allResponse[8];
        });
        current.analysisPlanData = data;
        current.chiefData = allResponse[7].value;
        current.chiefComplaintsData = allResponse[8];
        current.chiefComplaintsData.forEach((chiefelement) => {
          if (chiefelement.chiefComplainId == "00000000-0000-0000-0000-000000000000")
            chiefelement.displayName = "";
          current.chiefData.forEach(element => {
            if (chiefelement.chiefComplainId == element.id) {
              element.displayName = element.name;
              chiefelement.displayName = element.displayName;
            }
          });
        });
        current.followUpData = allResponse[9];
        resolve();
      })
    });
  }

  bindVital(): Promise<any> {
    return new Promise((resolve, reject) => {
      if ((this.visitHistoriesData.patientId != "00000000-0000-0000-0000-000000000000" && this.visitHistoriesData.patientId != undefined) && (this.appIds.length > 0)) {
        this.vitalRecordingReviewingService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds).then((response: any) => {
          this.vitalData = [];
          this.vitalSignParameterEdit = new PatientVitalSignRecordingAndReviewingModel();

          if(response.length > 0) {
            response.forEach(element => {
              var sortData = element.vitalSignRecordingDetails.sort((a, b) => {
                return <any>new Date(b.displayDateTime) - <any>new Date(a.displayDateTime);
              });
              if(element.vitalSignRecordingDetails.length > 0) {
                sortData.forEach((vitals, index) => {
                  vitals.appointmentId = element.appointmentId;
                  var isData = false;
                  let vitalReport = new VitalReportData();
                  var vital = this.visitHistoriesData.vitalSignParameterNameData.find(a => a.id == vitals.vitalSignParameterId);
                  vitalReport.appointmentId = element.appointmentId;
                  if(!vitals.isskipInDesign) {
                    if(vital && vital.unitofMeasurement != "00000000-0000-0000-0000-000000000000") {
                      var Unit = this.vitalSignParameterNameUOM.find(x => x.id == vital.unitofMeasurement);
                      if(Unit) {
                        vitalReport.vitalUnit = "( " + Unit.displayName + " )";
                      }
                    }

                    if(vitals.vitalValue) {
                      vitalReport.vitalValue = vitals.vitalValue;
                    } else {
                      vitalReport.vitalValue = ""
                    }

                    if (vitalReport.vitalStatus == "low")
                      vitalReport.vitalValue = vitals.vitalValue + " ↓ ";
                    else if (vitalReport.vitalStatus == "high")
                      vitalReport.vitalValue = vitals.vitalValue + " ↑ ";
                    if (vitalReport.vitalStatus == "low")
                      vitalReport.vitalValue = vitals.vitalValue + " ↓ ";
                    else if (vitalReport.vitalStatus == "high")
                      vitalReport.vitalValue = vitals.vitalValue + " ↑ ";
                    else
                      vitalReport.vitalValue = vitals.vitalValue;

                    if(vitals.vitalValue == "undefined" || vitals.vitalValue == null || vitals.vitalValue == 0 || vitals.vitalValue == "NaN") {
                      vitalReport.vitalValue = "";
                    }
                    else {
                      vitalReport.vitalValue = vitals.vitalValue;
                    }

                    if(vitals.vitalSignChartSectionId != '00000000-0000-0000-0000-000000000000') {
                      this.selectVitalSignChart(vitals.vitalSignChartSectionId).then(() => {
                        vitalReport.vitalName = this.vitalName;
                      });
                      vitalReport.chartSectionId = vitals.vitalSignChartSectionId == "00000000-0000-0000-0000-000000000000" ? "none" : vitals.vitalSignChartSectionId;
                    } else {
                      vitalReport.vitalName = vital.displayName;
                      vitalReport.chartSectionId = vital.id == "00000000-0000-0000-0000-000000000000" ? "none" : vital.id;
                    }
                    vitalReport.sequenceNumber = vitals.sequence;

                    if(this.vitalData.length > 0) {
                      var data = this.vitalData.find(x => x.chartSectionId == vitals.vitalSignChartSectionId && x.appointmentId == vitals.appointmentId);
                      if(data) {
                        isData = true;
                        var val;
                        if (vitals.vitalValue == "undefined" || vitals.vitalValue == null || vitals.vitalValue == 0 || vitals.vitalValue == "NaN")
                          val = "";
                        else
                          val = vitals.vitalValue ? vitals.vitalValue : "";

                        var value;
                        if(data.vitalValue) {
                          if(data.sequenceNumber > vitalReport.sequenceNumber) {
                            var datavalue = data.vitalValue;
                            data.vitalValue = "";
                            value = val + "/";
                            value += datavalue;
                          }
                          else
                            value = "/" + val;
                        }
                        else
                          value = val;

                        data.vitalValue += value;
                      } else {
                        isData = false;
                      }
                    }

                    vitalReport.vitalDate = this.commonmethod.DiffDuration(sortData[0].displayDateTime);
                    if (!isData)
                      this.vitalData.push(vitalReport);
                  }
                  if(this.vitalData && this.vitalData.length > 0 && this.vitalData[0].sequenceNumber) {
                    this.vitalData.sort((a, b) => a.sequenceNumber - b.sequenceNumber)
                  }
                });
                resolve(this.vitalData);
              }
              else {
                resolve(null);
              }
            });
          }
        }).catch((reason) => {
          console.log(reason);
          resolve(null);
        });
      }
    });
  }

  selectVitalSignChart(event): Promise<string> {
    return new Promise((resolve, reject) => {
      this.sharedservice.fetchOdataChartSection("id eq " + event, "").then((Response: any) => {
        this.vitalName = Response.value[0].displayName;
        resolve(this.vitalName);
      });
    });
  }

  bindLabReport() {
    this.labReportData = [];
    var selectedId = "";
    var LabData = [];
    if ((this.visitHistoriesData.patientId != "00000000-0000-0000-0000-000000000000" && this.visitHistoriesData.patientId != undefined) && (this.appIds.length > 0)) {
      this.labReportService.getbypatientIdAppointmentIds(this.visitHistoriesData.patientId, this.appIds).then((labReportresponse: any) => {
        var invIds = labReportresponse.map(k => k.investigation);
        this.BindMasterLab(invIds)
          .then(() => {
            if(labReportresponse.length > 0) {
              labReportresponse = labReportresponse.filter(x => x != null);
              labReportresponse.forEach((element: LabReportModel) => {
                const investigation = this.investigationData.find(
                  (x) => x.id === element.investigation
                );
                if(investigation) {
                  if (investigation.displayName)
                    element.investigationDisplay = investigation.displayName;
                  else
                    element.investigationDisplay = investigation.name;

                }
                const uom = this.uomData.find(x => x.id == element.uom);
                if (element.labResult && this.isGuid(element.labResult)) {
                  this.CodedDataList.forEach(element => {
                    element.displayName = element.name;
                  });
                  var code = this.CodedDataList.find(x => x.id == element.labResult);
                  if(code && uom) {
                    element.labResultUom = code.displayName + " " + uom.name;
                  } else if(code) {
                    element.labResultUom = code.displayName;
                  }

                } else {
                  if(uom && element.labResult) {
                    element.labResultUom = element.labResult + "  " + uom.name;
                  } else
                    element.labResultUom = element.labResult ? element.labResult : "";
                }

                element.dateDisplay = this.datepipe.transform(element.labDate, this.commonmethod.datepipeFormat);
                var portletName = element.investigationDisplay + ":" + element.labResultUom;
                LabData.push({ date: element.dateDisplay, result: portletName, appointmentId: element.appointmentId });
              });
            }
            this.labReportData = LabData.reduce((r, { date, appointmentId }) => {
              if (!r.some(o => o.date == date)) {
                r.push({ date, appointmentId, groupItem: LabData.filter(v => v.date == date) });
              }
              return r;
            }, []);
            this.labReportData.sort((a, b) => (a.date < b.date) ? 1 : -1);
            this.bindAllData.push(this.labReportData);
          })

      });
    }
  }

  private BindInvestigationData(invIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if(!invIds) {
        invIds = '00000000-0000-0000-0000-000000000000';
      }
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationList("id in( " + invIds + ")", ""),
      ]).then(function (response: any) {
        current.laboratoryList = response[0].value;
        resolve();
      });
    });
  }
  getOrderDetailsRecord() {
    this.medicationdetails = [];
    this.otherOrderItemDetails = [];
    if ((this.visitHistoriesData.patientId != "00000000-0000-0000-0000-000000000000" && this.visitHistoriesData.patientId != undefined) && (this.appIds.length > 0)) {
      this.sharedservice.getbypatientIdAppointmentIdsOrder(this.visitHistoriesData.patientId, this.appIds).then((response: any) => {
        this.medicationdetails = [];
        this.otherOrderItemDetails = [];
        this.medicationData = response;
        if(this.medicationData) {
          let medicationRecord;
          let laborderRecord;
          let consumableRecord;
          this.medicationData.forEach(element => {
            medicationRecord = element.orderdetails.filter(x => x.moduleName == "Drugs" || x.moduleName == "IV Fluids");
            laborderRecord = element.orderdetails.filter(x => x.moduleName == "laboratory");
            consumableRecord = element.orderdetails.filter(x => x.moduleName == "Consumable");

            if(medicationRecord.length > 0) {
              medicationRecord.forEach((orderelement: OrderdetailModel) => {
                var medData = JSON.parse(orderelement.otherDetail);
                var genericparam = "";

                this.sharedservice.getDrug(orderelement.moduleId).then(
                  (response) => {
                    if(response != null) {
                      if(response["drugDetails"].length > 0) {
                        var strengthparam = "";
                        response["drugDetails"].forEach((element: any) => {
                          let stengthtemp = strengthparam ? strengthparam + " / " : " ";
                          strengthparam = stengthtemp + element.strength;

                          let value = "";
                          const genericName = this.druggenericList.find(
                            (x) => x.id === element.genericCode
                          );
                          if(genericName) {
                            value = genericName.displayName;
                          }

                          let generictemp = genericparam ? genericparam + " , " : "";
                          genericparam = generictemp + (value + " " + element.strength + " mg");
                        });
                        medData.drugName = '(' + genericparam + ')';
                        medData.MedicationName = response.displayName;
                      }
                    }
                  });


                var orderdate = this.datepipe.transform(new Date(element.orderDate), this.commonmethod.datepipeFormat);
                var startDate = this.datepipe.transform(new Date(medData.startDateAndTime), this.commonmethod.datepipeFormat);
                if(orderdate == "01/01/0001" || orderdate == "01-01-0001") {
                  medData.startDateAndTime = "";
                } else {
                  if (orderdate == startDate || new Date(medData.startDateAndTime) < new Date(this.medicationData.orderDate)) {
                    medData.startDateAndTime = "";
                  } else {
                    medData.startDateAndTime = '(' + startDate + ')';
                  }
                }


                medData.appointmentId = element.appointmentId;

                medData.frequency = this.frequencymastersData.find((x) => x.id === medData.frequency).name;
                medData.directions = this.directionmastersData.find(x => x.id === medData.directions) ? this.directionmastersData.find(x => x.id === medData.directions).name : "";
                medData.duration = this.durationmastersData.find((x) => x.id === medData.duration).name;
                medData.routeOfAdministration = this.routeData.find((x) => x.id === medData.routeOfAdministration) ? this.routeData.find(x => x.id === medData.routeOfAdministration).name : "";

                var DrugFormaadData = this.DrugFormData.find(x => x.id == medData.drugForm)
                if(DrugFormaadData) {
                  medData.drugForm = DrugFormaadData.name;
                }

                var totalQua = Number(medData.totalQuantity);
                medData.totalQuantity = Number((totalQua).toFixed(2));
                medData.status = this.medicationData.orderStatus;
                medData.appointmentId = element.appointmentId;
                this.medicationdetails.push(medData);
                this.bindAllData.push(this.medicationdetails);
                // }
              });
            }

            if(laborderRecord.length > 0) {
              laborderRecord.forEach((laborderRecordelement: any) => {
                var labdata = JSON.parse(laborderRecordelement.otherDetail);
                var invIds = laborderRecord.map(k => k.moduleId);
                this.BindInvestigationData(invIds)
                  .then(() => {
                    if(this.laboratoryList.length > 0) {
                      labdata.orderItemName = this.laboratoryList.find(x => x.id == laborderRecordelement.moduleId) ? this.laboratoryList.find(x => x.id == laborderRecordelement.moduleId).displayName : '';
                    }
                  })
                labdata.status = this.medicationData.orderStatus;
                labdata.appointmentId = element.appointmentId;
                this.otherOrderItemDetails.push(labdata);
                this.bindAllData.push(this.otherOrderItemDetails);
              });
            }

            if(consumableRecord.length > 0) {
              consumableRecord.forEach((consumable: any) => {
                var consumabledata = JSON.parse(consumable.otherDetail);
                if (this.ConsumableList)
                  consumabledata.orderItemName = this.ConsumableList.find(x => x.id == consumable.moduleId) ? this.ConsumableList.find(x => x.id == consumable.moduleId).displayName : '';
                consumabledata.status = this.medicationData.orderStatus;
                consumabledata.appointmentId = element.appointmentId;
                this.otherOrderItemDetails.push(consumabledata);
                this.bindAllData.push(this.otherOrderItemDetails);
              });
            }

          });
        }
      })
    }
  }

  bindDynamicPortletData() {
    // this.questionAnsCnt = [];
    if (typeof (this.portletIds[0]) !== "string") {
      this.portletIds = this.portletIds.map(x => x.id);
    }
    if(this.portletIds.length > 0) {
      this.portletIds = this.portletIds.filter(function (item, index, inputArray) { return inputArray.indexOf(item) == index; });
      if ((this.visitHistoriesData.patientId != "00000000-0000-0000-0000-000000000000" && this.visitHistoriesData.patientId != undefined) && (this.appIds.length > 0)) {
        this.templatesectionService.getbypatientIdAppointmentIds(this.portletIds, this.visitHistoriesData.patientId, this.appIds).then((templateresponse: any) => {
          // this.questionAnsCnt = [];
          if(templateresponse.length > 0) {
            this.templateResponse = templateresponse;
            templateresponse.forEach(element => {
              if (element.portletDetails) {
                var list = JSON.parse(element.portletDetails.dynemicPortletValue);
                element.portletDetails.dynemicPortletValue = [];
                list.forEach(elementPortlet => {
                  var listQA = new DynemicModel();
                  var qa = JSON.parse(elementPortlet);
                  listQA.question = this.questionList.find(x => x.id === qa.question).displayName;
                  if ((qa.answer === "No" || qa.answer === "Yes") || (qa.answer === "True" || qa.answer === "False") || (qa.answer === "Positive" || qa.answer === "Negative") || (qa.answer === "Positive" || qa.answer === "Negative" || typeof (qa.answer) === "string")) {
                    if (moment(qa.answer).isValid()) {
                      listQA.dateAnswer = qa.answer;
                      listQA.answer = this.datepipe.transform(new Date(Date.parse(qa.answer)), this.commonmethod.datepipeFormat);
                    }
                    else {
                      listQA.answer = qa.answer;
                    }
                  }
                  else {
                    let selectedItem = qa.sentenceToAppears.filter(x => x.checked === true);
                    this.multipleAns = [];
                    selectedItem.forEach(ans => {
                      if (ans.sentenceToAppearChildren.length > 0) {
                        let selectedChildItem = ans.sentenceToAppearChildren.filter(x => x.checked === true);
                        if (selectedChildItem.length > 0)
                          listQA.sentenceToAppears = ans.answerOrResponse + " " + "(" + String(selectedChildItem.map(a => a.answerOrResponse)).replace(/,/g, ', ') + ")"
                        else
                          listQA.sentenceToAppears = ans.answerOrResponse;
                      }
                      else {
                        listQA.sentenceToAppears = ans.answerOrResponse;
                      }
                      this.multipleAns.push(listQA.sentenceToAppears);
                    });
                    listQA.sentenceToAppears = this.multipleAns.toString();
                    listQA.sentenceToAppears = listQA.sentenceToAppears.replace(/,/g, ', ');
                    listQA.sentenceToAppearList = qa.sentenceToAppears;
                    listQA.answerList = qa.answer;
                  }
                  element.portletDetails.dynemicPortletValue.push(listQA);
                  // element.appointmentId = element.appointmentId;
                });
              }
              if(element && element.sectionType === 'QUESTIONANDANSWERS') {
                if(this.questionAnsCnt.length > 0) {
                  var data = [];
                  data = this.questionAnsCnt.filter(x => x.displayName == element.displayName && x.appointmentId == element.appointmentId);
                  if(data.length == 0) {
                    this.questionAnsCnt.push(element);
                  }
                } else {
                  this.questionAnsCnt.push(element);
                }
              }
            });
            this.questionAnsCnt = Array.from(new Set(this.questionAnsCnt));
          }
        });
      }
    }
  }

  private BindMasterLab(invIds?: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if(!invIds || invIds.length == 0) {
        invIds = '00000000-0000-0000-0000-000000000000';
      }
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationList("id in( " + invIds + ")", ""),
        this.sharedservice.getUOMList("uomTypeId eq 'LABORATORYUOM'", ""),
        this.sharedservice.getInvestigationTypeList("InvestigationResultType eq 'CODEDELEMENT'", ""),
      ]).then(function (response: any) {
        current.investigationData = response[0].value;
        current.uomData = response[1].value;
        current.CodedDataList = response[2].value;
        resolve();
      });

    });
  }

  isGuid(stringToTest) {
    if(stringToTest[0] === "{") {
      stringToTest = stringToTest.substring(1, stringToTest.length - 1);
    }
    var regexGuid = /^(\{){0,1}[0-9a-fA-F]{8}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{4}\-[0-9a-fA-F]{12}(\}){0,1}$/gi;
    return regexGuid.test(stringToTest);
  }

  bindPageMasterData(): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.fetch_Enum_From_CPOEService("StageType"),
        this.sharedservice.fetch_Enum_From_CPOEService("ProblemStatus"),
        this.sharedservice.getUOMList("uomTypeId eq 'DURATIONPERIOD'", ""),
        this.sharedservice.getDurationUOMList("uomTypeId eq 'VITALSIGNS'", ""),
        this.allergenService.fetchOdata("", ""),
        this.reactionmasterService.fetchOdata("", ""),
        this.severityService.fetchOdata("", ""),
        this.sharedservice.getConsumableFilterList("(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')", ""),
        this.notesQuestionnaireService.fetchOdata("", ""),
        // this.sharedservice.getDrugFilterList("itemtype eq 'IVFLUIDS' or itemtype eq 'DRUGS'", ""),
        this.chiefcomplaintservice.fetchOdata("", ""),
        //this.diagnosisService.GetAllDaignosis(),
        this.sharedservice.getUOMList("uomTypeId eq 'LABORATORYUOM'", ""),
        this.sharedservice.getInvestigationTypeList("InvestigationResultType eq 'CODEDELEMENT'", ""),
        this.allergenService.fetchOdata("", ""),
        this.frequencyservice.fetchOdata("", "id,name,displayname,value"),
        this.dureationservice.fetchOdata("", "id,name,displayname,days,code"),
        this.sharedservice.RoaListFetchOdata("", "id,name,displayname,code"),
        this.directionmasterService.fetchOdata("", "id,name,displayname,code"),
        this.sharedservice.getDrugFormList("", ""),
        this.sharedservice.RoaListFetchOdata("", "id,name,displayname,code"),
      ]).then(function (response: any) {
        current.stageTypeData = response[0];
        current.statusData = response[1];
        current.durationData = response[2].value;
        if(current.durationData) {
          current.durationData.forEach(element => {
            element.displayName = element.name;
          });
        }
        current.vitalSignParameterNameUOM = response[3].value;
        if(current.vitalSignParameterNameUOM) {
          current.vitalSignParameterNameUOM.forEach(element => {
            element.displayName = element.name;
          });
        }

        current.allergiesDataList = response[4].value;
        if(current.allergiesDataList) {
          current.allergiesDataList.forEach(element => {
            element.displayName = element.name;
          });
        }

        current.ReactionsDataList = response[5].value;
        if(current.ReactionsDataList) {
          current.ReactionsDataList.forEach(element => {
            element.displayName = element.name;
          });
        }

        current.SeveritiesDataList = response[6].value;
        if(current.SeveritiesDataList) {
          current.SeveritiesDataList.forEach(element => {
            element.displayName = element.name;
          });
        }

        current.ConsumableList = response[7].value;
        current.questionList = response[8].value;
        // current.medicationList = response[9].value;
        current.chiefData = response[9].value;
        //current.diagnosisData = response[11];
        current.uomData = response[10].value;
        current.CodedDataList = response[11].value;
        current.allergiesDataList = response[12].value;
        current.frequencymastersData = response[13].value;
        current.durationmastersData = response[14].value;
        current.routeOfAdministrationData = response[15].value;
        current.directionmastersData = response[16].value;
        current.DrugFormData = response[17].value;
        current.routeData = response[18].value;
        resolve();
      });
    });
  }

  bindVisitHistory() {
    var portlet: portletObj = new portletObj();
    this.soapNoteData.forEach(element => {
      element.soapNotesDate = this.datepipe.transform(element.soapNotesDate, this.commonmethod.datepipeFormat);
      this.visitHistoryData.visitDateTime = element.soapNotesDate;
      this.visitHistoryData.appointmentId = element.appointmentId;
      this.visitHistoryData.patientId = this.visitHistoriesData.patientId;
      if(element.appointmentId) {
        portlet.vitalData = this.vitalData.filter(x => x.appointmentId == element.appointmentId);
        if(portlet.vitalData && portlet.vitalData.length > 0 && portlet.vitalData[0].sequenceNumber) {
          portlet.vitalData.sort((a, b) => a.sequenceNumber - b.sequenceNumber)
        }
        portlet.chiefComplaintsData = this.chiefComplaintsData.filter(x => x.appointmentId === element.appointmentId);
        portlet.allergyData = this.allergyData.filter(x => x.appointmentId === element.appointmentId);
        portlet.historyData = this.soapNotesHistroyData.filter(x => x.appointmentId === element.appointmentId);
        portlet.problemData = this.problemData.filter(x => x.appointmentId === element.appointmentId);
        portlet.diagnosisReportData = this.diagnosisReportData.filter(x => x.appointmentId === element.appointmentId);
        portlet.labReportData = this.labReportData.filter(x => x.appointmentId === element.appointmentId);
        portlet.medicationdetails = this.medicationdetails.filter(x => x.appointmentId === element.appointmentId);
        portlet.otherOrderItemDetails = this.otherOrderItemDetails.filter(x => x.appointmentId === element.appointmentId);
        portlet.subjectiveObjectiveData = this.subjectiveObjectiveData.filter(x => x.appointmentId === element.appointmentId);
        portlet.reviewSystemData = this.reviewSystemData.filter(x => x.appointmentId === element.appointmentId);
        portlet.analysisPlanData = this.analysisPlanData.filter(x => x.appointmentId === element.appointmentId);
        portlet.questionAnsCnt = this.questionAnsCnt.filter(x => x.appointmentId === element.appointmentId);
        this.followUpData.forEach(element => {
          element.followUpDateDisplay = this.datepipe.transform(new Date(element.followUpDate), this.commonmethod.datepipeFormat);
          if (element.followUpDateDisplay == "01/01/0001" || element.followUpDateDisplay == "01-01-0001")
            element.followUpDateDisplay = undefined;
        });
        portlet.followUpData = this.followUpData.filter(x => x.appointmentId === element.appointmentId);
      }

      if(portlet.vitalData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Vital Signs Review And Recording".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Vital Signs Review And Recording".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.chiefComplaintsData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Chief Complaints".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Chief Complaints".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.allergyData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Allergy".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Allergy".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.historyData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Histories".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Histories".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.problemData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Problems".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Problems".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.diagnosisReportData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Diagnosis And Problem List Review And Recording".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Diagnosis And Problem List Review And Recording".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.labReportData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Lab Report".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Lab Report".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.medicationdetails.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Medications".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Medications".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.otherOrderItemDetails.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Other Orders".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Other Orders".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.subjectiveObjectiveData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Objective / Physical Examination".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Objective / Physical Examination".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.reviewSystemData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Review Of Systems".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Review Of Systems".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.analysisPlanData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "Assessment And Plan".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "Assessment And Plan".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(portlet.followUpData.length > 0) {
        if (this.visitHistoriesData.columnData.some(e => e.displayName.toLowerCase() === "followup".toLowerCase())) {
          var colelement = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === "followup".toLowerCase());
          this.selectedSnapshotColumnIds.push(colelement);
        }
      }
      if(this.questionAnsCnt.length > 0) {
        this.questionAnsCnt.forEach(questionAnsCntelement => {
          if (questionAnsCntelement.portletDetails != null) {
            if(questionAnsCntelement.portletDetails.dynemicPortletValue.length > 0) {
              var dynamicPortletName = this.visitHistoriesData.columnData.find(e => e.displayName.toLowerCase() === questionAnsCntelement.name.toLowerCase());
              this.selectedSnapshotColumnIds.push(dynamicPortletName);
            }
          }
        });
      }

      this.visitHistoryData.portlet = portlet;
      this.visitHistory.push(this.visitHistoryData);
      this.SelectSnapshotColumns = this.selectedSnapshotColumnIds;
      this.visitHistoryData = new visitHistory();
      portlet = new portletObj();
    });
  }

  showColumnPatientSnapshotSelection() {
    this._columnsSnapshot = this.visitHistoriesData.columnData;
    this.ddlSelectSnapshotColumns.open();
  }

  onApplySnapshotBtn() {
    this.onSnapshotSelectapply();
    if(this.ddlSelectSnapshotColumns) {
      this.ddlSelectSnapshotColumns.close();
    }
  }
  onClearSnapshotColumn() { }

  onSnapshotSelectapply() {
    this.removeSnapshotArray = this.visitHistoriesData.columnData.filter(val => !this.SelectSnapshotColumns.includes(val));
    this.notSnapshotRemoveArray = this.visitHistoriesData.columnData.filter(val => this.SelectSnapshotColumns.includes(val))
    this.SelectSnapshotColumns = this.notSnapshotRemoveArray;

    this.removeSnapshotArray.forEach(element => {
      if (element.dataValue == 'Vital Signs Review And Recording') {
        this.vitalSnapshot = false;
      }
      if(element.dataValue == 'Allergy') {
        this.allergySnapshot = false;
      }
      if(element.dataValue == 'Assessment And Plan') {
        this.analysisSnapshot = false;
      }
      if(element.dataValue == 'Chief Complaints') {
        this.chiefComplainSnapshot = false;
      }
      if(element.dataValue == 'Diagnosis And Problem List Review And Recording') {
        this.diagnosisSnapshot = false;
      }
      if(element.dataValue == 'Histories') {
        this.historySnapshot = false;
      }
      if(element.dataValue == 'Lab Report') {
        this.labReportSnapshot = false;
      }
      if(element.dataValue == 'Medications') {
        this.medicationSnapshot = false;
      }
      if(element.dataValue == 'Other Orders') {
        this.otherOrderSnapshot = false;
      }
      if(element.dataValue == 'Problems') {
        this.problemSnapshot = false;
      }
      if(element.dataValue == 'Review Of Systems') {
        this.reviewSystemSnapshot = false;

      }
      if(element.dataValue == 'Objective / Physical Examination') {
        this.subObjSnapshot = false;
      }
      if(element.dataValue == 'Follow Up') {
        this.followUpSnapshot = false;
      }
      if(element.dataValue == 'Billing') {
        this.billingSnapshot = false;
      }
      if(this.questionAnsCnt.length > 0) {
        this.questionAnsCnt.forEach(questionAnsCntelement => {
          var x = document.getElementById(questionAnsCntelement.id);
          if(element.dataValue == questionAnsCntelement.name && x != null) {
            x.style.visibility = 'hidden';
            x.style.display = 'none';
          }
        });
      }
    });

    this.notSnapshotRemoveArray.forEach(element => {
      if (element.dataValue == 'Vital Signs Review And Recording') {
        this.vitalSnapshot = true;
      }
      if(element.dataValue == 'Allergy') {
        this.allergySnapshot = true;
      }
      if(element.dataValue == 'Assessment And Plan') {
        this.analysisSnapshot = true;
      }
      if(element.dataValue == 'Chief Complaints') {
        this.chiefComplainSnapshot = true;
      }
      if(element.dataValue == 'Diagnosis And Problem List Review And Recording') {
        this.diagnosisSnapshot = true;
      }
      if(element.dataValue == 'Histories') {
        this.historySnapshot = true;
      }
      if(element.dataValue == 'Lab Report') {
        this.labReportSnapshot = true;
      }
      if(element.dataValue == 'Medications') {
        this.medicationSnapshot = true;
      }
      if(element.dataValue == 'Other Orders') {
        this.otherOrderSnapshot = true;
      }
      if(element.dataValue == 'Problems') {
        this.problemSnapshot = true;
      }
      if(element.dataValue == 'Review Of Systems') {
        this.reviewSystemSnapshot = true;
      }
      if(element.dataValue == 'Objective / Physical Examination') {
        this.subObjSnapshot = true;
      }
      if(element.dataValue == 'Follow Up') {
        this.followUpSnapshot = true;
      }
      if(element.dataValue == 'Billing') {
        this.billingSnapshot = true;
      }
      if(this.questionAnsCnt.length > 0) {
        this.questionAnsCnt.forEach(questionAnsCntelement => {
          var x = document.getElementById(questionAnsCntelement.id);
          if(element.dataValue == questionAnsCntelement.name && x != null) {
            x.style.visibility = 'visible';
            x.style.display = 'block';
          }
        });
      }
    });
  }
}
