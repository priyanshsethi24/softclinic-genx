import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { InvoicePrintComponent } from 'accounting-billing-service-app';
import { CommonDropdownModel, CommonMethod, Filter, OrderdetailModel, QrCodeViewerModel } from 'pck-general-components';
import { SharedService } from '../../services/shared.service';
import { EnvironmentService } from 'pck-api';
import { DomSanitizer } from '@angular/platform-browser';
import { PatientOrderPrintComponent } from 'cpoe-service-app';
import { InvestigationReportPrintComponent } from 'lab-service-app';
import { SummaryReportComponent } from 'cpoe-service-app';
import { DatePipe } from '@angular/common';
import { LabReportModel, PatientVitalSignRecordingAndReviewingModel, VitalReportData, VitalSignChartConfigurationGroupModel } from 'cpoe-service-app';
import momentImported from 'moment';
const moment = momentImported;

@Component({
  selector: 'rpv-mainreportviewer',
  templateUrl: './mainreportviewer.component.html',
  styleUrls: ['./mainreportviewer.component.scss']
})
export class MainreportviewerComponent implements OnInit {
  @ViewChild("printinvoiceorder", { static: false }) printinvoiceorder: InvoicePrintComponent;
  @ViewChild("printPriscription", { static: false }) printPriscription: PatientOrderPrintComponent;
  @ViewChild("printInvestigation", { static: false }) printInvestigation: InvestigationReportPrintComponent;
  @ViewChild("printVisitSummary", { static: false }) printVisitSummary: SummaryReportComponent;
  invoiceId: any;
  appointmentId: any;
  defaultfooter: boolean;
  contentdata: any;
  htmlHeaderData: any;
  htmlReportFooteData: any;
  // currenturl: any;
  moduleid: any;
  // tenantid: any;
  reportid: any;
  qrcodeviewer: QrCodeViewerModel = new QrCodeViewerModel();
  tenantId: string;
  printheader: any;
  printfooter: any;
  jsonvalue: any;
  patientId: any;
  orderId: any;
  prescriptionData: any;
  stageTypeData: any;
  statusData: any;
  uomDurationData: any;
  vitalSignParameterNameUOM: any;
  allergiesDataList: any;
  ReactionsDataList: any;
  SeveritiesDataList: any;
  ConsumableList: any;
  chiefData: any;
  uomData: any;
  CodedDataList: any;
  frequencymastersData: any;
  durationmastersData: any;
  routeOfAdministrationData: any;
  DrugFormData: any;
  routeData: any;
  problemStatusData: any;
  notesQuestionList: any;
  chiefComplainData: any;
  uomLaboratoryData: any;
  codedInvestigationDataList: any;
  dirationmastersData: any;
  vitalReportData: any[];
  vitalSignParameterEdit: any;
  vitalReportDate: string;
  patientData: any;
  vitalSignChartGroupData: any = [];
  vitalSignParameterNameData: any;
  vitalName: any;
  LabReportData: any[];
  filter = new Filter();
  investigationData: any;
  medicationdetails: any[];
  otherOrderItemDetails: any[];
  medicationData: any;
  druggenericList: any;
  strengthUomData: any;
  medicationList: any;
  laboratoryList: any;
  serviceGroupList: any;
  consumableData: any;
  otherServicesList: any;
  soapNotesHistroyData: any;
  allergyData: any;
  problemData: any;
  diagnosisReportData: any;
  subjectiveObjectiveData: any;
  reviewSystemData: any;
  analysisPlanData: any[];
  summaryAppointmentId: any;
  summaryPatientId: any;
  patientConsultationData: any;

  constructor(
    private route: ActivatedRoute,
    private sharedService: SharedService,
    private commonmethod: CommonMethod,
    private loginenvironmentData: EnvironmentService,
    private sanitizer: DomSanitizer,
    public datepipe: DatePipe,
  ) { }

  ngOnInit(): void {
    this.defaultfooter = true;
    this.route.params.subscribe((params) => {
      this.deocdeallparams(params["reportId"], params["moduleId"], params["tenantId"]).then(() => {
        if(this.tenantId && this.moduleid && this.reportid) {
          this.sharedService.getEncodeDatareportdata(this.reportid, this.moduleid, this.tenantId, "true").then((reportresponse) => {
            this.qrcodeviewer = reportresponse;
            this.validateUser(this.qrcodeviewer.tenantId).then((userresponce) => {
              if(userresponce) {
                this.viewprint();
              }
            });
          });
        }
      });
      this.qrcodeviewer = new QrCodeViewerModel();
      if(this.qrcodeviewer.moduleId == "bill") {
        this.invoiceId = this.qrcodeviewer.reportId;
      }
    });
    // setTimeout(() => {
    //   //this.viewprint();
    // }, 500);

    this.jsonvalue = location.origin.toString() + '/login';
  }

  public ngAfterViewInit() {
    setTimeout(() => {
      this.viewprint();
    }, 500);
  }
  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  deocdeallparams(reportId, moduleId, tenantId): Promise<void> {
    return new Promise((resolve) => {
      if (reportId) { this.reportid = this.jsEncode(reportId); }
      if (moduleId) { this.moduleid = this.jsEncode(moduleId); }
      if (tenantId) { this.tenantId = this.jsEncode(tenantId); }
      resolve();
    })
  }


  viewprint() {
    if (this.qrcodeviewer.moduleId.toLowerCase() == "lab") {
      this.downlodLabReportPDF(this.qrcodeviewer.reportId);
    } else if(this.qrcodeviewer.moduleId == "cpoe") {
      var data = this.qrcodeviewer.reportId.split(';');
      this.appointmentId = data[1];
      this.patientId = data[0];
      this.orderId = data[2];
      if (this.appointmentId && this.patientId)
        this.downlodPrescitionPDF(this.patientId, this.appointmentId);
    } else if(this.qrcodeviewer.moduleId == "bill") {
      console.log("inovice Id :- " + this.qrcodeviewer.reportId);
      this.downlodBillPDF(this.qrcodeviewer.reportId);
    } else if (this.qrcodeviewer.moduleId == "billPDF") { //for html rendar stop start then billPDF to rename bill
      this.invoiceId = this.qrcodeviewer.reportId;
      if(this.printinvoiceorder) {
        this.printinvoiceorder.invoiceData(this.qrcodeviewer.reportId, "A4", "PREVIEW", "").then((htmlresponse) => {
          this.contentdata = htmlresponse.uiBodyHtml;
          this.defaultfooter = true;
          this.htmlHeaderData = this.printinvoiceorder.headerData();
          this.printheader = this.sanitizer.bypassSecurityTrustHtml(this.htmlHeaderData);
          this.htmlReportFooteData = this.printinvoiceorder.footerData();
          this.printfooter = this.sanitizer.bypassSecurityTrustHtml(this.htmlReportFooteData);
        });
      }
    } else if(this.qrcodeviewer.moduleId == "cpoe old") {
      var data = this.qrcodeviewer.reportId.split(';');
      this.appointmentId = data[1];
      this.patientId = data[0];
      this.orderId = data[2];

      if (this.orderId == "undefined")
        this.orderId = undefined;
      if(this.printPriscription) {
        this.printPriscription.print(this.patientId, this.appointmentId, this.orderId).then((htmlresponse) => {
          this.contentdata = htmlresponse;
          this.htmlHeaderData = this.printPriscription.headerData();
          this.defaultfooter = true;
          this.printheader = this.sanitizer.bypassSecurityTrustHtml(this.htmlHeaderData);
          this.htmlReportFooteData = this.printPriscription.footerData();
          this.printfooter = this.sanitizer.bypassSecurityTrustHtml(this.htmlReportFooteData);
        });
      }
    }
    else if(this.qrcodeviewer.moduleId == "summary") {
      var data = this.qrcodeviewer.reportId.split(';');
      this.summaryPatientId = data[0];
      this.summaryAppointmentId = data[1];
      if (this.summaryPatientId && this.summaryAppointmentId)
        this.downlodVisitSummaryPDF(this.summaryPatientId, this.summaryAppointmentId);
    }
  }

  validateUser(tenantId: any): Promise<any> {
    return new Promise((resolve, reject) => {

      var formdata = new FormData();
      var rt = localStorage.getItem("RefreshToken");
      formdata.append("TenantId", tenantId);
      formdata.append("grant_type", this.loginenvironmentData.GrantTypePassWord);
      formdata.append("client_id", this.loginenvironmentData.ClientId);
      formdata.append("client_secret", this.loginenvironmentData.ClientSecret);

      this.sharedService.getUserDetail(formdata).subscribe(loginresponse => {
        if (loginresponse.status.toLowerCase() === 'success'.toLowerCase()) {
          localStorage.setItem('name', loginresponse.Name);
          localStorage.setItem('access_token', loginresponse.Accesstoken);
          localStorage.setItem('RefreshToken', loginresponse.Refreshtoken);
          localStorage.setItem('hasresetpassword', loginresponse.HasResetPassword ? "true" : "false");
          localStorage.setItem("isLoggedIn", "true");
          resolve(true);
        }
        else {
          resolve(false);
        }

      }, error => {

        console.error(error);
      });
    });
  }

  downlodBillPDF(id) {
    this.sharedService.downlodBillPDF(id).then((res: any) => {
      if(res && res.invoicePaymentDetails && res.invoicePaymentDetails.length > 0) {
        console.log("Downlod file In process bill");
        this.downlod(res.invoicePaymentDetails[0].base64String, res.invoicePaymentDetails[0].pdfFile);
      }
    })
  }

  downlodPrescitionPDF(pateintId, appointmentId) {
    this.sharedService.downlodPresciptionPDF(pateintId, appointmentId, "").then((res: any) => {
      if(res && res.base64String) {
        console.log("Downlod file In process Presciption");
        this.downlod(res.base64String, res.pdfName);
      }
    });
  }

  downlodLabReportPDF(labRequtionId) {
    this.sharedService.downlodLabReportPDF(labRequtionId).then((res: any) => {
      if(res && res.base64String) {
        console.log("Downlod file In process lab Report");
        this.downlod(res.base64String, res.pdf_file);
      }
    });
  }

  downlod(base64String, fileName) {
    if(base64String && fileName) {
      const source = base64String;
      const link = document.createElement("a");
      link.href = source;
      link.download = fileName;
      link.click();
      console.log("Downlod file successfully");
    }
  }

  downlodVisitSummaryPDF(pateintId, appointmentId) {
    // this.bindPageMasterData().then(() => {
    this.bindPatientConsultationData(pateintId, appointmentId).then((base64Response) => {
      if(base64Response && base64Response.base64String) {
        console.log("Downlod file In process of Visit summary");
        this.downlod(base64Response.base64String, base64Response.pdfFile);
      }
      // // this.bindVital(pateintId, appointmentId);
      // // this.bindLabReport(pateintId, appointmentId);
      // // this.getOrderDetailsRecord(pateintId, appointmentId);
      // // this.bindVisitSnapshot(pateintId, appointmentId).then((res: any) => {
      // // });
    });
    // });
  }

  bindPatientConsultationData(pateintId, appointmentId): Promise<any> {
    return new Promise((resolve) => {
      this.sharedService.getpcsn(pateintId, appointmentId).then((response) => {
        this.patientConsultationData = response;
        resolve(response);
      });
    });
  }

  bindPageMasterData() {
    return new Promise<void>((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_CPOEService("StageType"),
        this.sharedService.fetch_Enum_From_CPOEService("ProblemStatus"),
        this.sharedService.getUOMList("uomTypeId eq 'DURATIONPERIOD'", ""),
        this.sharedService.getUOMList("uomTypeId eq 'VITALSIGNS'", ""),
        this.sharedService.fetchOdataAllergen("", ""),
        this.sharedService.fetchOdataReaction("", ""),
        this.sharedService.fetchOdataseverity("", ""),
        // this.sharedService.getConsumableFilterList("(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')", ""),
        this.sharedService.fetchOdataNotesquestionnaires("", ""),
        this.sharedService.fetchOdataChiefcomplaints("", ""),
        this.sharedService.getUOMList("uomTypeId eq 'LABORATORYUOM'", ""),
        this.sharedService.getInvestigationTypeList("InvestigationResultType eq 'CODEDELEMENT'", ""),
        this.sharedService.fetchOdataFrequency("", "id,name,displayname,value"),
        this.sharedService.fetchOdataDuration("", "id,name,displayname,days,code"),
        this.sharedService.RouteListFetchOdata("", "id,name,displayname,code"),
        this.sharedService.fetchOdataDirection("", "id,name,displayname,code"),
        this.sharedService.getDrugFormList("", ""),
        this.sharedService.getServicesList("type eq 'servicegroup'", ""),
        this.sharedService.getDrugGenericList("", "")
      ]).then(function (response: any) {
        current.stageTypeData = response[0];
        current.problemStatusData = response[1];
        current.uomDurationData = response[2].value;
        if(current.uomDurationData) {
          current.uomDurationData.forEach(element => {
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

        // current.ConsumableList = response[7].value;
        current.notesQuestionList = response[7].value;
        current.chiefComplainData = response[8].value;
        current.uomLaboratoryData = response[9].value;
        current.codedInvestigationDataList = response[10].value;
        current.frequencymastersData = response[11].value;
        current.durationmastersData = response[12].value;
        current.routeOfAdministrationData = response[13].value;
        current.dirationmastersData = response[14].value;
        current.DrugFormData = response[15].value;
        current.serviceGroupList = response[16].value;
        current.druggenericList = response[17].value;
        resolve(undefined);
      });
    });
  }

  bindVital(pateintId, appointmentId): Promise<any> {
    return new Promise((resolve) => {
      var endDate = this.datepipe.transform(new Date, this.commonmethod.inputMomentDateFormat);
      if ((pateintId != "00000000-0000-0000-0000-000000000000" && pateintId != undefined) && (appointmentId != "00000000-0000-0000-0000-000000000000" && appointmentId != undefined)) {
        this.sharedService.getDataByPatientId(pateintId, appointmentId, "00000000-0000-0000-0000-000000000000", "", endDate).then((response: any) => {
          this.vitalReportData = [];
          this.vitalSignParameterEdit = new PatientVitalSignRecordingAndReviewingModel();

          if(response.item1.length > 0) {
            var sortData = response.item1.sort((a, b) => {
              return <any>new Date(b.displayDateTime) - <any>new Date(a.displayDateTime);
            });
            response.item1.forEach(element => {
              var vitalDate = element.vitalSignChartDate;
              element.displayDateTime = this.datepipe.transform(element.vitalSignChartDate, this.commonmethod.inputMomentDateFormat);
              element.displayDateTime = element.displayDateTime + ' ' + element.vitalSignChartTime;
            });

            if(sortData[0]) {
              this.vitalSignParameterEdit = sortData[0];
              this.vitalReportDate = moment(sortData[0].displayDateTime, "YYYY-MM-DD hh:mm a").format("DD/MM/YYYY hh:mm a");
              this.BindMasterDataVital(pateintId).then(() => {
                var dob = this.commonmethod.CalculateAgeGender(this.patientData[0].dob, this.patientData[0].gender);
                var dobData = dob.split(/[\s,]+/);
                this.vitalReportData = [];

                sortData[0].vitalSignRecordingDetails.forEach(element => {
                  const grouped = this.groupBy(sortData[0].vitalSignRecordingDetails);
                  grouped.forEach(element => {
                    if (element.vitalSignChartSectionId !== '00000000-0000-0000-0000-000000000000') {
                      for(let index = 0; index < sortData[0].vitalSignRecordingDetails.length; index++) {
                        if(sortData[0].vitalSignRecordingDetails[index].vitalSignChartSectionId === element.vitalSignChartSectionId) {
                          var objModel = new VitalSignChartConfigurationGroupModel();
                          objModel.index = index;
                          objModel.vitalSignChartSectionId = element.vitalSignChartSectionId;
                          this.vitalSignChartGroupData.push(objModel);
                        }
                      }
                    }
                  });
                  if(element.vitalSignChartSectionId !== '00000000-0000-0000-0000-000000000000') {
                    sortData[0].vitalSignRecordingDetails[this.vitalSignChartGroupData[1].index].isskipInDesign = true;
                  }
                });

                sortData[0].vitalSignRecordingDetails.sort((a, b) => a.vitalSignChartSectionId - b.vitalSignChartSectionId);
                sortData[0].vitalSignRecordingDetails.forEach((vitals, index) => {
                  let vitalReport = new VitalReportData();
                  var vital = this.vitalSignParameterNameData.find(a => a.id == vitals.vitalSignParameterId);
                  var isGendar = false;
                  var isData = false;
                  if(vital && vital.unitofMeasurement != "00000000-0000-0000-0000-000000000000") {
                    var Unit = this.vitalSignParameterNameUOM.find(x => x.id == vital.unitofMeasurement);
                    if(Unit) {
                      vitalReport.vitalUnit = "( " + Unit.displayName + " )";
                    }
                  }
                  if ((vitals.vitalSignParameter.parameterType == "NUMERIC" || vitals.vitalSignParameter.parameterType == "INTEGER" || vitals.vitalSignParameter.parameterType == "DECIMAL") && vitals.vitalSignParameter.parameterReference == "MULTIPLE") {
                    if(vitals.vitalSignParameter.referencerangedetails.length > 0) {
                      if(vitals.vitalSignParameter.genderWise && vitals.vitalValue) {
                        var GenderWiseData = vitals.vitalSignParameter.referencerangedetails.filter(item => item.gender == this.patientData[0].gender);

                        var status = this.vitalHighLow(GenderWiseData, vitals, dobData);
                        if(status) {
                          vitalReport.vitalStatus = status;
                          isGendar = true;
                        }
                      }

                      if(vitals.vitalSignParameter.ageWise && !isGendar && vitals.vitalValue) {
                        var AgeWiseData = vitals.vitalSignParameter.referencerangedetails.filter(item => item.gender == "");
                        var status = this.vitalHighLow(AgeWiseData, vitals, dobData);
                        if (status)
                          vitalReport.vitalStatus = status;
                      }
                    }
                  }
                  if(vitals.vitalValue == "undefined" || vitals.vitalValue == null || vitals.vitalValue == 0 || vitals.vitalValue == "NaN") {
                    vitals.vitalValue = "";
                  }
                  if (vitalReport.vitalStatus == "low")
                    vitalReport.vitalValue = vitals.vitalValue + " ↓ ";
                  else if (vitalReport.vitalStatus == "high")
                    vitalReport.vitalValue = vitals.vitalValue + " ↑ ";
                  else
                    vitalReport.vitalValue = vitals.vitalValue;

                  if(vitals.vitalSignChartSectionId != '00000000-0000-0000-0000-000000000000') {
                    this.selectVitalSignChart(vitals.vitalSignChartSectionId).then(() => {
                    });
                    vitalReport.chartSectionId = vitals.vitalSignChartSectionId == "00000000-0000-0000-0000-000000000000" ? "none" : vitals.vitalSignChartSectionId;

                    if(this.vitalReportData.length > 0) {
                      var data = this.vitalReportData.find(x => x.chartSectionId == vitals.vitalSignChartSectionId);
                      if(data) {
                        isData = true;
                        var val = vitals.vitalValue ? vitals.vitalValue : "";
                        var value = "/" + val;
                        data.vitalValue += value;
                      } else {
                        isData = false;
                      }

                    }

                  } else {
                    vitalReport.vitalName = vitals.vitalSignParameter.name;
                  }
                  vitalReport.sequenceNumber = vitals.sequenceNumber;

                  vitalReport.vitalDate = this.commonmethod.DiffDuration(sortData[0].displayDateTime);
                  if (!isData)
                    this.vitalReportData.push(vitalReport);
                });
                if(this.vitalReportData && this.vitalReportData.length > 0 && this.vitalReportData[0].sequenceNumber) {
                  this.vitalReportData.sort((a, b) => a.sequenceNumber - b.sequenceNumber)
                }
              });
              resolve(this.vitalReportData);

            } else {
              this.vitalSignParameterEdit = new PatientVitalSignRecordingAndReviewingModel();
            }
          } else {
            resolve(null);
          }
        }).catch((reason) => {
          console.log(reason);
          resolve(null);
        });
      }
    })
  }

  private BindMasterDataVital(patientId): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedService.getPatientList("id eq " + patientId, "dob,Gender"),
      ]).then(function (response: any) {
        current.patientData = response[0].value;
        resolve();
      });
    });
  }

  groupBy(data) {
    return data.reduce((r, { vitalSignChartSectionId }) => {
      if (!r.some(o => o.vitalSignChartSectionId == vitalSignChartSectionId)) {
        r.push({ vitalSignChartSectionId, groupItem: data.filter(v => v.vitalSignChartSectionId == vitalSignChartSectionId) });
      }
      return r;
    }, []);
  }

  vitalHighLow(genderAgeData: any, vital: any, dobData: any): string {
    var ymd: number = dobData[0];
    if(genderAgeData) {
      var checkVitalValue = genderAgeData.find((x) => ymd >= x.ageFrom && ymd <= x.ageTo);
      if(checkVitalValue) {
        if(vital.vitalValue >= checkVitalValue.minimumValue && vital.vitalValue <= checkVitalValue.maximumValue) {
          return "normal";
        } else if(checkVitalValue.minimumValue > vital.vitalValue) {
          return "low";
        } else if(checkVitalValue.maximumValue < vital.vitalValue) {
          return "high";
        }
      }
    }
  }

  selectVitalSignChart(event): Promise<string> {
    return new Promise((resolve, reject) => {
      this.sharedService.fetchOdataChartSection("id eq " + event, "").then((Response: any) => {
        this.vitalName = Response.value[0].displayName;
        resolve(this.vitalName);
      });
    });
  }

  bindLabReport(pateintId, appointmentId) {
    this.LabReportData = [];
    var selectedId = "";
    var LabData = [];
    if(appointmentId != '00000000-0000-0000-0000-000000000000' && pateintId != '00000000-0000-0000-0000-000000000000') {
      this.sharedService.getLabReports(this.filter, selectedId, appointmentId, pateintId, "ACTIVE").then((response: any) => {
        var invIds = response.body.map(k => k.investigation);
        if(invIds.length === 0) {
          invIds = '00000000-0000-0000-0000-000000000000';
        }
        this.BindMasterLab(invIds).then(() => {
          if(response.body.length > 0) {
            response.body.forEach((element: LabReportModel) => {
              const investigation = this.investigationData.find((x) => x.id === element.investigation);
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
              LabData.push({ date: element.dateDisplay, result: portletName });
            });
          }
          this.LabReportData = LabData.reduce((r, { date }) => {
            if (!r.some(o => o.date == date)) {
              r.push({ date, groupItem: LabData.filter(v => v.date == date) });
            }
            return r;
          }, []);
          this.LabReportData.sort((a, b) => (a.date < b.date) ? 1 : -1);
        })
      });
    }
  }

  private BindMasterLab(invIds?: any): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      if(!invIds) {
        invIds = '00000000-0000-0000-0000-000000000000';
      }
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getInvestigationList("id in( " + invIds + ")", ""),
        this.sharedService.getUOMList("uomTypeId eq 'LABORATORYUOM'", ""),
        this.sharedService.getInvestigationTypeList("InvestigationResultType eq 'CODEDELEMENT'", ""),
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

  getOrderDetailsRecord(pateintId, appointmentId) {
    this.medicationdetails = [];
    this.otherOrderItemDetails = [];
    if ((pateintId != "00000000-0000-0000-0000-000000000000" && pateintId != undefined) && (appointmentId != "00000000-0000-0000-0000-000000000000" && appointmentId != undefined)) {
      this.sharedService.getOrderByPatientIdVisitNumber(pateintId, appointmentId).then((response: any) => {
        this.medicationdetails = [];
        this.otherOrderItemDetails = [];
        this.medicationData = response;
        if(this.medicationData && this.medicationData.orderdetails.length > 0) {
          let medicationRecord = this.medicationData.orderdetails.filter(x => x.moduleName == "Drugs" || x.moduleName == "IV Fluids");
          if(medicationRecord.length > 0) {
            var moduleIds = medicationRecord ? medicationRecord.map(k => k.moduleId) : undefined;
            this.medicationdetails = [];
            this.otherOrderItemDetails = [];
            this.bindMedicationData(moduleIds).then(() => {
              medicationRecord.forEach((element: OrderdetailModel) => {
                var medData = JSON.parse(element.otherDetail);
                var genericparam = "";
                medData.startDateAndTime
                this.sharedService.getDrug(element.moduleId).then((response) => {
                  if(response != null) {
                    if(response["drugDetails"].length > 0) {
                      var strengthparam = "";
                      var uomIds = response["drugDetails"] ? response["drugDetails"].map(k => k.strengthUom) : undefined;
                      this.bindUomData(uomIds).then(() => {
                        response["drugDetails"].forEach((element: any) => {
                          let stengthtemp = strengthparam ? strengthparam + " / " : " ";
                          strengthparam = stengthtemp + element.strength;

                          let value = "";
                          let strengthUomName;
                          const genericName = this.druggenericList.find((x) => x.id === element.genericCode);
                          if(genericName) {
                            value = genericName.displayName;
                          }
                          const strengthUom = this.strengthUomData.find((x) => x.id === element.strengthUom);
                          if(strengthUom) {
                            strengthUomName = strengthUom.displayName;
                          }
                          let generictemp = genericparam ? genericparam + " , " : "";
                          genericparam = generictemp + (value + " " + element.strength + strengthUomName);
                        });
                        medData.drugName = '(' + genericparam + ')';
                      });
                    }
                  }
                });

                if(this.medicationList) {
                  var data = this.medicationList.find(x => x.id == element.moduleId);
                  if(data) {
                    medData.orderItemName = data.displayName;
                    medData.MedicationName = medData.orderItemName;
                  }
                  medData.frequencyadddata = this.frequencymastersData.find((x) => x.id === medData.frequency).displayName;
                  medData.directionadddata = this.dirationmastersData.find(x => x.id === medData.directions) ? this.dirationmastersData.find(x => x.id === medData.directions).name : "";
                  medData.durationadddata = this.durationmastersData.find((x) => x.id === medData.duration).name;
                  medData.directions = medData.directionadddata;
                  medData.duration = medData.durationadddata;
                  var frequency = this.frequencymastersData.find(x => x.id == medData.frequency)
                  if(frequency) {
                    medData.frequency = frequency.name;
                  }
                  var DrugFormaadData = this.DrugFormData.find(x => x.id == medData.drugForm)
                  if(DrugFormaadData) {
                    medData.DrugFormdisplaydata = DrugFormaadData.displayName;
                    medData.drugForm = DrugFormaadData.name;
                  }
                  var routeData = this.routeOfAdministrationData.find(x => x.id == medData.routeOfAdministration)
                  if(routeData) {
                    medData.routeOfAdministrationData = routeData.name;
                    medData.routeOfAdministration = medData.routeOfAdministrationData;
                  }
                  medData.freeTextSigDisplay = 'Take' + " " + medData.intakeUnit + " " + medData.DrugFormdisplaydata + "  " + medData.frequencyadddata;
                  medData.startDateAndTime = this.datepipe.transform(new Date(medData.startDateAndTime), this.commonmethod.dateTimepipeFormat);
                  medData.status = this.medicationData.orderStatus;
                  var totalQua = Number(medData.totalQuantity);
                  medData.totalQuantity = Number((totalQua).toFixed(2));
                  this.medicationdetails.push(medData);
                }
              });
            });
          }

          let laborderRecord = this.medicationData.orderdetails.filter(x => x.moduleName == "laboratory");
          if(laborderRecord.length > 0) {
            laborderRecord.forEach((element: any) => {
              var labdata = JSON.parse(element.otherDetail);
              var invIds = laborderRecord.map(k => k.moduleId);
              if(invIds.length === 0) {
                invIds = '00000000-0000-0000-0000-000000000000';
              }
              this.BindLabOrderData(invIds).then(() => {
                if(this.laboratoryList) {
                  labdata.orderItemName = this.laboratoryList.find(x => x.id == element.moduleId) ? this.laboratoryList.find(x => x.id == element.moduleId).displayName : '';
                }
              });
              labdata.serviceGroup = this.serviceGroupList.find(x => x.id == labdata.serviceGroupId) ? this.serviceGroupList.find(x => x.id == labdata.serviceGroupId).displayName : '';
              labdata.status = this.medicationData.orderStatus;
              this.otherOrderItemDetails.push(labdata);
            });
          }

          let consumableRecord = this.medicationData.orderdetails.filter(x => x.moduleName == "Consumable");
          if(consumableRecord.length > 0) {
            var moduleIds = consumableRecord ? consumableRecord.map(k => k.moduleId) : undefined;
            this.bindConsumableOrderData(moduleIds).then(() => {
              consumableRecord.forEach((element: any) => {
                var consumabledata = JSON.parse(element.otherDetail);
                if (this.ConsumableList)
                  consumabledata.orderItemName = this.ConsumableList.find(x => x.id == element.moduleId) ? this.ConsumableList.find(x => x.id == element.moduleId).displayName : '';
                consumabledata.status = this.medicationData.orderStatus;
                this.consumableData.push(consumabledata);
              });
            });
          }

          let otherServicesRecord = this.medicationData.orderdetails.filter(x => x.moduleName == "otherServices");
          if(otherServicesRecord.length > 0) {
            var moduleIds = otherServicesRecord ? otherServicesRecord.map(k => k.moduleId) : undefined;
            this.bindOtherOrderData(moduleIds).then(() => {
              otherServicesRecord.forEach((element: any) => {
                var otherServicesData: any = [];
                if (element.otherDetail)
                  otherServicesData = JSON.parse(element.otherDetail);
                if(this.otherServicesList) {
                  otherServicesData["orderItemName"] = this.otherServicesList.find(x => x.id == element.moduleId) ? this.otherServicesList.find(x => x.id == element.moduleId).displayName : '';
                  otherServicesData["serviceGroup"] = this.otherServicesList.find(x => x.id == element.moduleId).serviceGroupId;
                  otherServicesData.serviceGroup = this.serviceGroupList.find(x => x.id == otherServicesData.serviceGroup) ? this.serviceGroupList.find(x => x.id == otherServicesData.serviceGroup).displayName : '';
                }
                otherServicesData.status = this.medicationData.orderStatus;
                this.otherOrderItemDetails.push(otherServicesData);
              });
            });
          }
        }
      })
    }
  }

  bindMedicationData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getDrugFilterList("id in(" + moduleIds + ")", "id,name,displayName"),
        this.sharedService.getServicelist("id in(" + moduleIds + ")", "id,Code,name,displayName", false)
      ]).then(function (response: any) {
        current.medicationList = response[0].value;
        current.otherServicesList = response[1].value;
        resolve();
      });
    });
  }

  bindUomData(uomIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getUOMList("id in(" + uomIds + ")", "id,name,displayName")
      ]).then(function (response: any) {
        current.strengthUomData = response[0].value;
        resolve();
      });
    });
  }

  private BindLabOrderData(invIds?: any): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      if(!invIds) {
        invIds = '00000000-0000-0000-0000-000000000000';
      }
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getInvestigationList("id in( " + invIds + ")", ""),
      ]).then(function (response: any) {
        current.laboratoryList = response[0].value;
        resolve();
      });
    });
  }

  bindConsumableOrderData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getConsumableFilterList("(id in(" + moduleIds + ") and itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')", ""),
      ]).then(function (response: any) {
        current.ConsumableList = response[0].value;
        resolve();
      });
    });
  }

  bindOtherOrderData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getServicelist("id in(" + moduleIds + ")", "id,Code,name,displayName,serviceGroupId", false)
      ]).then(function (response: any) {
        current.otherServicesList = response[0].value;
        resolve();
      });
    });
  }

  bindVisitSnapshot(patientId, appointmentId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      var selectedId = "";
      Promise.all<any[]>([
        this.sharedService.getbypatientIdAppointmentIdsAllergy(patientId, appointmentId),
        this.sharedService.getbypatientIdAppointmentIdsSoapNotesHistory(patientId, appointmentId),
        this.sharedService.getbypatientIdAppointmentIdsProblem(patientId, appointmentId),
        this.sharedService.getbypatientIdAppointmentIdsDiagnosis(patientId, appointmentId),
        this.sharedService.getbypatientIdAppointmentIdsSubjectiveObjective(patientId, appointmentId),
        this.sharedService.getbypatientIdAppointmentIdsReviewSystem(patientId, appointmentId),
        this.sharedService.getbypatientIdAppointmentIdsAnalysisPlan(patientId, appointmentId),
        this.sharedService.fetchOdataChiefcomplaints("", ""),
        this.sharedService.getbypatientIdAppointmentIdsSoapNoteChiefComplain(this.filter, selectedId, appointmentId, patientId),
      ]).then(function (allResponse: any) {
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
        if (allResponse[6])
          current.analysisPlanData = allResponse[6].analysisPlanDetail;
        // allResponse[6].forEach(element => {
        //   if (element.analysisPlanDetail) {
        //     data.push(element);
        //   }
        //   // current.analysisPlanData = allResponse[6];
        // });
        // current.analysisPlanData = data;
        current.chiefData = allResponse[7].value;
        current.chiefComplainData = allResponse[8].body;
        current.chiefComplainData.forEach((chiefelement) => {
          if (chiefelement.chiefComplainId == "00000000-0000-0000-0000-000000000000")
            chiefelement.displayName = "";
          current.chiefData.forEach(element => {
            if (chiefelement.chiefComplainId == element.id) {
              element.displayName = element.name;
              chiefelement.displayName = element.displayName;
            }
          });
        });
        resolve();
      })
    });
  }
}
