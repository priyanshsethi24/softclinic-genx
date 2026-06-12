import { DatePipe } from '@angular/common';
import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { PatientInfo } from 'patient-service-app';
import { CommonDropdownModel, CommonMethod, Filter, QrCodeViewerModel } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';
import { RequisitionsEntryService } from '../../../services/requisitions-entry-service';
import { ChildResultEntry, LabPrint, ParameterChildData } from '../../../models/requisitions-model';
import { InvestigationService } from '../../../services/investigation-service';
import { SpecimenService } from '../../../services/specimen-service';
import momentImported from 'moment';
const moment = momentImported;
import jwt_decode from "jwt-decode";

@Component({
  selector: 'lab-investigation-report-print2',
  templateUrl: './investigation-report-print2.component.html',
  styleUrls: ['./investigation-report-print2.component.scss']
})
export class InvestigationReportPrint2Component implements OnInit {

  private printelement: ElementRef;
  facilityAddress: string;
  facilityImageSing: any;
  SignatureDoctor: any;
  SignatureImageSing: SafeUrl;
  isSign: boolean = false;
  SignatureTechnician: any;
  SignatureTechnicianImageSing: SafeUrl;
  isSignTechnician: boolean = false;
  passportNumber: string;
  IdentificationTypeData: any;
  isLabConfigBasic: boolean = true;
  orderNo: string = "";

  @ViewChild('printelement') set vitalSignscontent(content: ElementRef) {
    if (content && !this.printelement) {
      this.printelement = content;
    }
  }
  ////@ViewChild("printelement", { static: false }) printelement: ElementRef;
  @ViewChild("printreportheader", { static: false }) reportheader: ElementRef;
  @ViewChild("printreportfooter", { static: false }) reportfooter: ElementRef;
  @ViewChild("footersignature", { static: false }) footersignature: ElementRef;
  @ViewChild("labHeader", { static: false }) labHeader: ElementRef;

  @Input() patientid: any;
  @Input() visitNumberId: any;
  @Input() appointmentId: string = "00000000-0000-0000-0000-000000000000";
  @Input() doctorId: any;
  @Input() jsonvalue: any;
  patientdetail: PatientInfo = new PatientInfo();
  patientBedNo: any = "";
  appointmentDetail: any;
  doctor: any;
  facilityPrintRecord: any;
  registrationDate: string;
  doctorItem: any;
  doctorDegree: any = "";
  degreeData: any = [];
  DoctorItems: any;
  curDate: any;
  mainItem: LabPrint[];
  footerItem: any;
  InvestigationData: any;
  SectionListData: any;
  uomData: any = [];
  UserData: any;
  TechnicianData: any;
  CodedDataList: any;
  SampleTypeData: any;
  resultData: any;
  employeeId: string;
  specialityName: any;
  designationName: any;
  designationData: CommonDropdownModel[] = [];
  specialityData: CommonDropdownModel[] = [];
  cityList: CommonDropdownModel[] = [];
  statList: CommonDropdownModel[] = [];
  countryList: CommonDropdownModel[] = [];
  patentPrifexData: any;
  specimenSempleName: string = '';
  patientDetails: any;
  refferedId: any;
  entriesdata: any;
  isTextFile: string = "";
  isTemplate: string = "";
  mainreportviewerComponentPath: string;
  modulename: string;
  usertenantid = this.commonMethod.getTokenValue("TenantId");
  qrcodeviewer: QrCodeViewerModel;
  facilityImage: any;
  currentdate: any;
  printedByData: CommonDropdownModel[] = [];
  printBy: any;
  footerImage: any;
  labspeciality: any;
  labspecialityname: string = '';
  registrationOn: string;
  registrationNumber: string;
  approvedOn: string;
  collectionOn: any = "";
  visitType: string = "";
  investigationAllData: CommonDropdownModel[] = [];
  doctorName: any;
  sectionName: any;
  generalorderno: boolean = false;
  entryRemarks: string = '';
  constructor(private sharedservice: SharedService,
    public commonMethod: CommonMethod,
    public sanitizer: DomSanitizer,
    public datepipe: DatePipe,
    public requisitionsEntryService: RequisitionsEntryService,
    private investigationService: InvestigationService,
    private specimenService: SpecimenService,
  ) {
  }

  ngOnInit(): void {
    let labConfig = this.commonMethod.getTokenValue("LabConf");
    this.isLabConfigBasic = labConfig && labConfig == "BASIC";

    this.sharedservice.fetchOdataDesignation("", "").then((response: any) => {
      this.designationData = response.value
    });

    this.sharedservice.fetctOdataspecialityData("", "").then((response: any) => {
      this.specialityData = response.value;
    });

    this.sharedservice.getSpecialityList("", "").then((response: any) => {
      this.labspeciality = response.value;
    });

    this.sharedservice.geaccoutingList("DOCTOR").then((response: any) => {
      this.UserData = response;
    });
    this.sharedservice.geaccoutingList("LABORATORYTECHNICIAN").then((response: any) => {
      this.TechnicianData = response;
    });
    this.employeeId = this.commonMethod.getTokenValue("employeeId");
    if (this.employeeId === "00000000-0000-0000-0000-000000000000") {
      this.designationName = "";
      this.specialityName = "";
    }
    else {
      //this.bindDoctorData(this.employeeId);
    }

    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    if (decoded.employeeId != "00000000-0000-0000-0000-000000000000") {
      this.sharedservice.getReferredByList().then((response) => {
        this.printedByData = response.filter(x => x.id == decoded.employeeId);
      })
    }
    this.printBy = this.printedByData[0] ? this.printedByData[0].displayName : decoded.idp;
    this.currentdate = this.datepipe.transform(new Date(), this.commonMethod.dateTimepipeFormat);
  }

  private isValidGuid(id: any): boolean {
    return !!id && id !== "00000000-0000-0000-0000-000000000000";
  }

  async bindDoctorData(item): Promise<void> {
    // proceed if either certifiedBy (doctor) OR technicianId is present and valid
    const hasDoctor = this.isValidGuid(item?.certifiedBy);
    const hasTechnician = this.isValidGuid(item?.technicianId);

    if (!hasDoctor && !hasTechnician) {
      // nothing to do
      this.footerItem = this.getEmptyFooterItem();
      return;
    }

    try {
      // fetch both in parallel but only request those we need
      const doctorPromise = hasDoctor ? this.sharedservice.getEmployee(item.certifiedBy) : Promise.resolve(null);
      const techPromise = hasTechnician ? this.sharedservice.getEmployee(item.technicianId) : Promise.resolve(null);

      // use Promise.all so both results are available; either may be null
      const [response, response2] = await Promise.all([doctorPromise, techPromise]);

      // reset fields that we will populate
      item.designationName = item.designationName || "";
      item.doctorDegree = item.doctorDegree || "";
      item.registrationNo = item.registrationNo || "";
      item.specialityName = item.specialityName || "";
      item.isSign = false;
      item.SignatureImageSing = null;
      item.isSignTechnician = false;
      item.SignatureTechnicianImageSing = null;
      item.SignatureDoctor = item.SignatureDoctor || "";
      item.SignatureTechnician = item.SignatureTechnician || "";

      // SAFE: handle doctor data if available
      if (response && response.employeeProfessionalDetail) {
        try {
          const prof = response.employeeProfessionalDetail;

          // designation
          if (this.isValidGuid(prof.designation)) {
            item.designationName = this.designationData?.find(x => x.id === prof.designation)?.displayName || "";
          } else {
            item.designationName = "";
          }

          // education (degrees & registration)
          if (Array.isArray(response.employeeEducationDetail) && response.employeeEducationDetail.length > 0) {
            item.doctorDegree = response.employeeEducationDetail
              .map(e => e.degree || '')
              .filter(Boolean)
              .join(', ');
            item.registrationNo = response.employeeEducationDetail
              .map(e => e.registrationNo || '')
              .filter(Boolean)
              .join(', ');
          }

          // speciality
          if (this.isValidGuid(prof.specialityId)) {
            item.specialityName = this.specialityData?.find(x => x.id === prof.specialityId)?.displayName || "";
          } else {
            item.specialityName = "";
          }

          // signature (doctor) - defensive parse
          if (Array.isArray(response.employeeBiometrics)) {
            const sign = response.employeeBiometrics.find(x => x.biometricsType === "SIGNATURE");
            if (sign) {
              try {
                const p = JSON.parse(sign.filePath || '{}');
                if (p?.ImagePath) {
                  item.isSign = true;
                  item.SignatureDoctor = p.ImagePath;
                  item.SignatureImageSing = this.sanitizer.bypassSecurityTrustUrl(item.SignatureDoctor);
                }
              } catch (parseErr) {
                console.warn("Failed to parse doctor signature filePath:", parseErr);
              }
            }
          }
        } catch (docErr) {
          // do not throw — just log and continue (we still want technician if available)
          console.warn("Error while handling doctor fields (non-fatal):", docErr);
        }
      }

      // SAFE: handle technician data if available
      if (response2) {
        try {
          // signature (technician)
          if (Array.isArray(response2.employeeBiometrics)) {
            const sign2 = response2.employeeBiometrics.find(x => x.biometricsType === "SIGNATURE");
            if (sign2) {
              try {
                const p2 = JSON.parse(sign2.filePath || '{}');
                if (p2?.ImagePath) {
                  item.isSignTechnician = true;
                  item.SignatureTechnician = p2.ImagePath;
                  item.SignatureTechnicianImageSing = this.sanitizer.bypassSecurityTrustUrl(item.SignatureTechnician);
                }
              } catch (parseErr2) {
                console.warn("Failed to parse technician signature filePath:", parseErr2);
              }
            }
          }
        } catch (techErr) {
          console.warn("Error while handling technician fields (non-fatal):", techErr);
        }
      }

      // cleanup registrationNo & doctorDegree (remove 'null'/'undefined' and extra spaces)
      const cleanList = (s: string) =>
        (s || '')
          .split(',')
          .map(v => (v || '').trim())
          .filter(v => v && v !== 'null' && v !== 'undefined')
          .join(',');

      const cleanedRegistrationNo = cleanList(item.registrationNo);
      const doctorDegreeName = cleanList(item.doctorDegree);

      // Build footer from whatever is available
      this.footerItem = {
        SignatureImageSing: item.SignatureImageSing || null,
        isSign: !!item.isSign,
        reportedBy: response?.displayName || '',
        doctorDegree: doctorDegreeName,
        specialityName: item.specialityName || '',
        registrationNo: cleanedRegistrationNo,
        designationName: item.designationName || '',
        SignatureTechnician: response2?.displayName || '',
        SignatureTechnicianImageSing: item.SignatureTechnicianImageSing || null,
        isSignTechnician: !!item.isSignTechnician
      };

      // If both are missing actual useful data, fallback to empty footer
      const anySignature = this.footerItem.isSign || this.footerItem.isSignTechnician;
      const anyName = (this.footerItem.reportedBy && this.footerItem.reportedBy.trim()) || (this.footerItem.SignatureTechnician && this.footerItem.SignatureTechnician.trim());
      if (!anySignature && !anyName) {
        this.footerItem = this.getEmptyFooterItem();
      }

    } catch (error) {
      // only run this when network/other fatal issue occurs (not when one side missing)
      console.error("Fatal error while fetching doctor/technician data:", error);
      this.footerItem = this.getEmptyFooterItem();
    }
  }


  getEmptyFooterItem() {
    return {
      SignatureImageSing: null,
      isSign: false,
      reportedBy: "",
      doctorDegree: "",
      specialityName: "",
      registrationNo: "",
      technicianName: "",
      technicianImageSing: "",
      SignatureTechnician: "",
      SignatureTechnicianImageSing: "",
      isSignTechnician: false
    };
  }

  isLongText(item: any): boolean {
    // console.log('isLongText check (print2):', {
    //   dataName: item.dataName,
    //   hasFreeText: !!item.freeText,
    //   freeTextLength: item.freeText?.length || 0,
    //   hasResult: !!item.result,
    //   resultLength: item.result?.toString().length || 0,
    //   result: item.result
    // });
    // For print2, check if freeText exists OR result is very long (increased threshold to 40)
    const result = item.freeText || (item.result && item.result.toString().length > 40);
    return result;
  }


  getPatientAdmissionBedNoData(patientId: string): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice.getDirectAdmission(new Filter(), "", "", patientId, "ADMITTED", "", "", "", "", "", "", "").then((response) => {
        const bedId = response.body[0]?.bedId;
        if (bedId) {
          this.sharedservice.getBedmaster(bedId).then((bedResponse) => {
            this.patientBedNo = bedResponse?.name;
            resolve();
          }).catch(() => {
            this.patientBedNo = "";
            resolve();
          });
        } else {
          this.patientBedNo = "";
          resolve();
        }
      }).catch(() => {
        this.patientBedNo = "";
        resolve();
      });
    });
  }

  specimenSample(obj) {
    var specimenName = '';
    if (obj.length > 0 && obj.length > 0) {
      obj.forEach(sample => {
        if (this.SampleTypeData && this.SampleTypeData.length > 0) {
          var specimen = this.SampleTypeData.find(x => x.id === sample.sampleType);
          this.specimenSempleName = specimen ? specimen.displayName : "";
          if (this.specimenSempleName) {
            specimenName += this.specimenSempleName + ', ';
          }
        }
      });
      specimenName = specimenName.trim().slice(0, -1);
    }
    return specimenName;
  }

  decodeURI(requisitionId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "lab";
      var reportId = requisitionId;
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedservice.getEncodeDatareportdata(this.modulename, reportId, this.usertenantid, "false").then((reportresponse) => {
        this.qrcodeviewer = reportresponse;
        resolve(this.qrcodeviewer);
      });
    });
  }

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }



  printData(row: any): Promise<any> {

    console.log("row===>", row);
    this.refferedId = row?.referredBy;
    this.doctorName = row?.doctorName || '';
    this.entryRemarks = row?.entryRemarks || '';

    return new Promise(async (resolve, reject) => {
      // if (row[0])
      //   row.patientId = row[0];
      // if (row[1])
      //   row.id = row[1];

      if (row?.invoiceId) {
        const order_no = await this.sharedservice.invoicemastersfetchOdata("id eq " + row.invoiceId, "orderNumber");
        this.orderNo = order_no.value[0]?.orderNumber || '';
      }

      if (row?.facilityId) {

        this.sharedservice.getApplicationConfigurationList("facilityId eq " + row.facilityId, "showOrederNo,preparedBy").then((generalResult) => {

          this.generalorderno = generalResult[0]?.ShowOrederNo;
        });
      }

      await this.getPatientAdmissionBedNoData(row.patientId); // await the bedNo data

      this.mainreportviewerComponentPath = "/reportviewer/mainreport/";
      this.decodeURI(row.id).then((qrresponse) => {
        qrresponse.moduleId = this.jsEncode(qrresponse.moduleId);
        qrresponse.reportId = this.jsEncode(qrresponse.reportId);
        qrresponse.tenantId = this.jsEncode(qrresponse.tenantId);
        var url = location.origin.toString() + this.mainreportviewerComponentPath + qrresponse.moduleId + "/" + qrresponse.reportId + "/" + qrresponse.tenantId;
        this.jsonvalue = url;
      });

      var pincode = this.patientDetails["patientContactDetail"].pincode ? this.patientDetails["patientContactDetail"].pincode : "";
      this.commonMethod.generateAddressFromObject(this.patientDetails["patientContactDetail"]).then((add) => {
        this.patientdetail.address = add + ' - ' + pincode;
      });

      var patientPrifex = this.patentPrifexData.find(x => x.id == this.patientDetails.patregi.patientprefixId);
      if (patientPrifex && this.patientDetails["patregi"].firstName) {
        this.patientdetail.firstName = patientPrifex.displayName + " " + this.patientDetails["patregi"].firstName;
      } else {
        this.patientdetail.firstName = this.patientDetails["patregi"].firstName;
      }
      this.patientdetail.lastName = this.patientDetails["patregi"].lastName;
      if (this.patientDetails["patregi"].middleName) {
        this.patientdetail.middleName = this.patientDetails["patregi"].middleName;
      } else {
        this.patientdetail.middleName = '';
      }
      this.patientdetail.gender = this.patientDetails["patregi"].gender;
      this.patientdetail.dob = this.patientDetails["patregi"].dob;
      if (this.patientdetail.gender) {
        this.patientdetail.dob = this.commonMethod.CalculateAgeGender(this.patientdetail.dob, this.patientdetail.gender);
      }
      this.patientdetail.motherCrNo = this.patientDetails["patregi"].code;
      this.patientdetail.mobileNo = this.patientDetails["patientContactDetail"].mobileNo;
      this.patientdetail.imagePath = this.sanitizer.bypassSecurityTrustUrl(this.patientDetails["patientPhotographDetail"].imagePath);
      this.curDate = this.datepipe.transform(new Date(), this.commonMethod.dateTimepipeFormat) || '';
      // // this.requisitionsEntryService.getresult(row.id).then(async (response) => {
      this.mainItem = [];

      if (this.patientDetails["patientPersonalIdentificationDetails"] && this.patientDetails["patientPersonalIdentificationDetails"].length > 0) {
        var Passportid = this.IdentificationTypeData.find(x => x.displayName == "Passport").id;
        var PassportidentificationNo = this.patientDetails["patientPersonalIdentificationDetails"].find(x => x.identificationTypeId == Passportid)?.identificationNo;
        if (PassportidentificationNo) {
          this.passportNumber = PassportidentificationNo + " (" + "Passport" + ")";
        } else {
          this.passportNumber = "";
        }
      }



      /*var mainInvestigationObjProfile = response.filter(x => x.id === '00000000-0000-0000-0000-000000000000');
      var mainInvestigationObjParameter = response.filter(x => x.parameterId === '00000000-0000-0000-0000-000000000000' && x.id != '00000000-0000-0000-0000-000000000000');
      var mainInvestigationObjDirect = response.filter(x => x.parameterId === '00000000-0000-0000-0000-000000000000' && x.profileId === '00000000-0000-0000-0000-000000000000');
      var mainSpecimenName = '';
      var profileSpecimenName = '';
      var parameterSpecimenName = '';
      if(mainInvestigationObjProfile.length > 0) {
        profileSpecimenName = this.specimenSample(mainInvestigationObjProfile);
      }
      if(mainInvestigationObjParameter.length > 0) {
        parameterSpecimenName = this.specimenSample(mainInvestigationObjParameter);
      }
      if(mainInvestigationObjDirect.length > 0) {
        mainSpecimenName = this.specimenSample(mainInvestigationObjDirect);
      }*/

      if (this.isLabConfigBasic) {
        this.resultData = this.resultData.filter(x => x.id != '00000000-0000-0000-0000-000000000000' && (x.certified != false || x.resultType === 'DISPLAY'));
      }
      else {
        this.resultData = this.resultData.filter(x => x.id != '00000000-0000-0000-0000-000000000000' && (x.certified != false || x.resultType === 'DISPLAY') && x.sampleNo == row.dtlSampleNumber);
      }
      this.resultData.sort((a, b) => a.srNo - b.srNo);
      var profileIdIds = this.resultData.map(k => k.profileId);
      var investigationIdIds = this.resultData.map(k => k.investigationId);
      var invIds = [];
      invIds = [...profileIdIds.filter((n, i) => profileIdIds.indexOf(n) === i), ...investigationIdIds.filter((n, i) => investigationIdIds.indexOf(n) === i)];
      await this.BindInvestigationData(invIds).then(async () => {
        for (let index = 0; index < this.resultData.length; index++) {
          const element = this.resultData[index];
          var item = new LabPrint();
          this.visitNumberId = row.visitNumberId || '';
          this.registrationNumber = this.patientDetails["patregi"]?.code || '';
          this.visitType = row?.visitTypeId || '';
          if (element.createdAt) {
            //var datatest = moment.utc(this.patientDetails['patregi'].registrationDate).local().format();
            this.registrationOn = this.patientDetails['patregi']?.registrationDate ? this.datepipe.transform(this.patientDetails['patregi'].registrationDate, this.commonMethod.dateTimepipeFormat) : '';
          }

          if (element?.investigation?.sectionMasterId && element?.investigation?.sectionMasterId != "00000000-0000-0000-0000-000000000000") {
            const section = this.SectionListData.find(x => x.id === element.investigation.sectionMasterId);
            if (section) {
              item.sectionName = section.displayName;
            }
          }

          if (element.profileId && element.profileId != "00000000-0000-0000-0000-000000000000") {
            if (this.mainItem.length == 0 || this.mainItem.find(e => e.investigationId == element.profileId) === undefined) {
              item.investigationType = "profile";
              const parentInvData = this.InvestigationData;
              if (parentInvData && parentInvData.length > 0) {
                var _invRecord = parentInvData.find(x => x.id === element.profileId);
                item.investigationName = _invRecord ? _invRecord.name : "";
              }
              if (_invRecord) {
                if (_invRecord.specialtyCode != '00000000-0000-0000-0000-000000000000') {
                  var spName = this.labspeciality.find(x => x.id === _invRecord.specialtyCode);
                  item.labSpecialtyName = spName.displayName;
                }
              }

              item.investigationId = element.profileId;

              if (this.investigationAllData && this.investigationAllData.length > 0) {
                var _singlerecord = this.investigationAllData.find(x => x.id === element.profileId);
                if (_singlerecord) {
                  if (_singlerecord['method']) {
                    item.method = _singlerecord['method'];
                  }
                }
                if (_singlerecord) {
                  if (_singlerecord['investigationDescription']) {
                    item.description = _singlerecord['investigationDescription'];
                  }
                }
                if (_singlerecord) {
                  if (_singlerecord['investigationSpecimenSamples'].length > 0) {
                    item.specimenSempleName = this.specimenSample(_singlerecord['investigationSpecimenSamples']);
                  }
                }

              }

              /*if(element.investigation) {
                item.method = element.investigation.method;
                item.description = element.investigation.investigationDescription;
              }*/
              var profileData = this.resultData.filter(f => f.profileId == element.profileId);
              /* profile --> Investigation */
              var invIds = profileData.map(k => k.investigationId);
              await this.BindInvestigationData(invIds).then(async () => {
                for (let index = 0; index < profileData.length; index++) {
                  const profileChild = profileData[index];
                  var childItem = new ChildResultEntry();
                  childItem.dataId = profileChild.investigationId;
                  childItem.dataType = "profile";
                  if (this.InvestigationData && this.InvestigationData.length > 0) {
                    var _invRecord = this.InvestigationData.find(x => x.id === profileChild.investigationId);
                    childItem.dataName = _invRecord ? _invRecord.name : "";
                  }
                  /* profile --> Investigation --> Parameter */

                  if (profileChild.parameterId && profileChild.parameterId != "00000000-0000-0000-0000-000000000000") {
                    if (item.data.length == 0 || item.data.find(e => e.dataId == profileChild.investigationId) === undefined) {

                      childItem.dataType = "parameter";
                      var parameterData = profileData.filter(f => f.investigationId == profileChild.investigationId);
                      var parameterIds = parameterData.map(k => k.parameterId);
                      await this.BindInvestigationData(parameterIds).then(() => {
                        parameterData.forEach(parameterChild => {
                          var parameterChildData = new ParameterChildData();
                          parameterChildData.dataId = parameterChild.parameterId;
                          if (this.InvestigationData && this.InvestigationData.length > 0) {
                            var _invRecord = this.InvestigationData.find(x => x.id === parameterChild.parameterId);
                            parameterChildData.dataName = _invRecord ? _invRecord.name : "";
                          }

                          if (parameterChild.resultType === 'CODEDELEMENT') {
                            if (this.CodedDataList && this.CodedDataList.length > 0) {
                              var codedResult = this.CodedDataList.find(x => x.id === parameterChild.result);
                              parameterChildData.result = codedResult ? codedResult.name : "";
                            }
                          }
                          else {
                            parameterChildData.result = parameterChild.result;
                          }

                          if (parameterChild.investigation && parameterChild.investigation.resultEntryConfigurationDetail) {
                            if (parameterChild.investigation.resultEntryConfigurationDetail.freeText) {
                              parameterChildData.freeText = parameterChild.investigation.resultEntryConfigurationDetail.freeText;
                            } else {
                              var resultEntryResultText = profileChild.investigation.resultEntryConfigurationDetail?.resultEntryResultText;

                              var resultEntryReferenceRange = parameterChild.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0];
                              parameterChildData.rangeLoop = parameterChild.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange;
                              if (resultEntryReferenceRange) {
                                parameterChildData.rangeFrom = resultEntryReferenceRange.rangeFrom;
                                parameterChildData.rangeTo = resultEntryReferenceRange.rangeTo;
                                if (parameterChildData.result < parameterChildData.rangeFrom) {
                                  parameterChildData.rangeMode = "L"
                                } else if (parameterChildData.result > parameterChildData.rangeTo) {
                                  parameterChildData.rangeMode = "H"
                                }
                              }
                              //change during the resultType='Text' and need to set the resultTypeText value to rangeLoop for rangeFrom and rangeTo
                              if ((profileChild.resultType === 'TEXT' || profileChild.resultType == 'CODEDELEMENT' || profileChild.resultType == 'TEMPLATE' || profileChild.resultType == 'TEMPLATECANNEDFILE' || profileChild.resultType == 'TEXTFILE') && resultEntryResultText?.resultEntryText) {
                                childItem.rangeFrom = resultEntryResultText?.resultEntryText;
                                if (childItem.rangeLoop && childItem.rangeLoop.length > 0) {
                                  childItem.rangeLoop[0].rangeFrom = resultEntryResultText?.resultEntryText;
                                  childItem.rangeLoop[0].rangeTo = '';
                                }
                                else {
                                  childItem.rangeLoop = new Array();
                                  childItem.rangeLoop[0] = { rangeFrom: resultEntryResultText?.resultEntryText };
                                }
                              }
                            }
                          }
                          if (this.uomData && this.uomData.length > 0 && parameterChild.uom) {
                            var _invUom = this.uomData.find(x => x.id === parameterChild.uom);
                            parameterChildData.units = _invUom ? _invUom.name : "";
                          }
                          // if(parameterChild.investigation.resultEntryConfigurationDetail.method) {
                          //   parameterChildData.method = parameterChild.investigation.resultEntryConfigurationDetail.method;
                          // }
                          parameterChildData.certified = parameterChild.certified;
                          if (parameterChild.entryRemarks) {
                            parameterChildData.entryRemarks = parameterChild.entryRemarks;
                          }
                          childItem.parameterChildData.push(parameterChildData);
                        });
                      });
                      item.data.push(childItem);

                    }
                  }
                  else {

                    if (profileChild.resultType === 'CODEDELEMENT') {
                      if (this.CodedDataList && this.CodedDataList.length > 0) {
                        var codedResult = this.CodedDataList.find(x => x.id === profileChild.result);
                        childItem.result = codedResult ? codedResult.name : "";
                      }
                    }
                    else {
                      childItem.result = profileChild.result;
                    }
                    if (childItem) {
                      var resultEntryResultText = profileChild.investigation.resultEntryConfigurationDetail.resultEntryResultText;

                      var resultEntryReferenceRange = profileChild.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0];
                      childItem.rangeLoop = profileChild.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange;
                      if (resultEntryReferenceRange) {
                        childItem.rangeFrom = resultEntryReferenceRange.rangeFrom;
                        childItem.rangeTo = resultEntryReferenceRange.rangeTo;
                        if (childItem.result < childItem.rangeFrom) {
                          childItem.rangeMode = "L"
                        } else if (childItem.result > childItem.rangeTo) {
                          childItem.rangeMode = "H"
                        }
                      }
                      //change during the resultType='Text' and need to set the resultTypeText value to rangeLoop for rangeFrom and rangeTo
                      if ((profileChild.resultType === 'TEXT' || profileChild.resultType == 'CODEDELEMENT' || profileChild.resultType == 'TEMPLATE' || profileChild.resultType == 'TEMPLATECANNEDFILE' || profileChild.resultType == 'TEXTFILE') && resultEntryResultText?.resultEntryText) {
                        childItem.rangeFrom = resultEntryResultText?.resultEntryText;
                        if (childItem.rangeLoop && childItem.rangeLoop.length > 0) {
                          childItem.rangeLoop[0].rangeFrom = resultEntryResultText?.resultEntryText;
                          childItem.rangeLoop[0].rangeTo = '';
                        }
                        else {
                          childItem.rangeLoop = new Array();
                          childItem.rangeLoop[0] = { rangeFrom: resultEntryResultText?.resultEntryText };
                        }
                      }
                    }

                    if (this.uomData && this.uomData.length > 0 && profileChild.uom) {
                      var _invUom = this.uomData.find(x => x.id === profileChild.uom);
                      childItem.units = _invUom ? _invUom.name : "";
                    }
                    childItem.certified = profileChild.certified;
                    if (profileChild.entryRemarks) {
                      childItem.entryRemarks = profileChild.entryRemarks;
                    }

                    item.data.push(childItem);
                  }
                };
              })
              item.certifiedBy = element.certifiedBy;

              if (element.certifiedBy) {
                item.reportedBy = this.UserData.find(x => x.id === element.certifiedBy) ? this.UserData.find(x => x.id === element.certifiedBy).name : "";
              }
              if (element.technicianId) {
                item.technicianId = element.technicianId;
                item.technicianName = this.TechnicianData.find(x => x.id === element.technicianId) ? this.TechnicianData.find(x => x.id === element.technicianId).name : "";
              }
              if (element.entryRemarks) {
                item.entryRemarks = element.entryRemarks;
              }
              if (this.DoctorItems.value) {
                this.doctor = this.DoctorItems.value.find((x) => x.id === row.referredBy) ? this.DoctorItems.value.find((x) => x.id === row.referredBy).displayName : "";
              }

              if (row.certifiedOn) {
                row.certifiedOn = row.certifiedOn == "0001-01-01T00:00:00" ? new Date() : row.certifiedOn;
                // var datatest = moment.utc(row.certifiedOn).local().format();
                const datatest = moment.utc(row.certifiedOn).local().toDate();
                // this.approvedOn = this.datepipe.transform(datatest, "MM/dd/yyyy hh:mm a");
                this.approvedOn = this.datepipe.transform(datatest, this.commonMethod.dateTimepipeFormat);
                // this.approvedOn = this.datepipe.transform(datatest, this.commonMethod.dateTimepipeFormat);
              }
              if (row.displayCollectionDatetime) {
                this.collectionOn = row?.displayCollectionDatetime || '';
              }
              await this.bindDoctorData(item);
              this.mainItem.push(item);
            }
          }
          else if (element.parameterId && element.parameterId != "00000000-0000-0000-0000-000000000000") {
            if (this.mainItem.length == 0 || this.mainItem.find(e => e.investigationId == element.investigationId) === undefined) {
              item.investigationType = "parameter";
              item.investigationId = element.investigationId;
              if (this.InvestigationData && this.InvestigationData.length > 0) {
                var _invRecord = this.InvestigationData.find(x => x.id === element.investigationId);
                item.investigationName = _invRecord ? _invRecord.name : "";
                //item.specimenSempleName = parameterSpecimenName;
              }

              if (_invRecord && _invRecord.specialtyCode != '00000000-0000-0000-0000-000000000000') {
                var spName = this.labspeciality.find(x => x.id === _invRecord.specialtyCode);
                item.labSpecialtyName = spName.displayName;
              }

              if (this.investigationAllData && this.investigationAllData.length > 0) {
                var _singlerecord = this.investigationAllData.find(x => x.id === element.investigationId);
                if (_singlerecord && _singlerecord['method']) {
                  item.method = _singlerecord['method'];
                }
                if (_singlerecord && _singlerecord['investigationDescription']) {
                  item.description = _singlerecord['investigationDescription'];
                }
                if (_singlerecord && _singlerecord['investigationSpecimenSamples'].length > 0) {
                  item.specimenSempleName = this.specimenSample(_singlerecord['investigationSpecimenSamples']);
                }
              }

              /*if(element.investigation) {
                item.method = element.investigation.method;
                item.description = element.investigation.investigationDescription;
              }*/
              var profileData = this.resultData.filter(f => f.investigationId == element.investigationId);
              var parameterIds = profileData.map(k => k.parameterId);
              await this.BindInvestigationData(parameterIds).then(() => {
                profileData.forEach(profileChild => {
                  var childItem = new ChildResultEntry();
                  childItem.dataId = profileChild.parameterId;
                  childItem.dataType = "parameter"
                  if (this.InvestigationData && this.InvestigationData.length > 0) {
                    var _invRecord = this.InvestigationData.find(x => x.id === profileChild.parameterId);
                    childItem.dataName = _invRecord ? _invRecord.name : "";
                  }

                  if (profileChild.resultType === 'CODEDELEMENT') {
                    if (this.CodedDataList && this.CodedDataList.length > 0) {
                      var codedResult = this.CodedDataList.find(x => x.id === profileChild.result);
                      childItem.result = codedResult ? codedResult.name : "";
                    }
                  }
                  else {
                    childItem.result = profileChild.result;
                  }

                  if (profileChild.investigation && profileChild.investigation.resultEntryConfigurationDetail) {
                    var resultEntryReferenceRange = profileChild.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0];
                    var resultEntryResultText = profileChild.investigation.resultEntryConfigurationDetail.resultEntryResultText;
                    if (profileChild.investigation.resultEntryConfigurationDetail.freeText) {
                      childItem.freeText = profileChild.investigation.resultEntryConfigurationDetail.freeText;
                    } else {
                      var resultEntryReferenceRange = profileChild.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0];
                      childItem.rangeLoop = profileChild.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange;
                      if (resultEntryReferenceRange) {
                        childItem.rangeFrom = resultEntryReferenceRange.rangeFrom;
                        childItem.rangeTo = resultEntryReferenceRange.rangeTo;
                        if (childItem.result < childItem.rangeFrom) {
                          childItem.rangeMode = "L"
                        } else if (childItem.result > childItem.rangeTo) {
                          childItem.rangeMode = "H"
                        }
                      }
                      //change during the resultType='Text' and need to set the resultTypeText value to rangeLoop for rangeFrom and rangeTo
                      if ((profileChild.resultType === 'TEXT' || profileChild.resultType == 'CODEDELEMENT' || profileChild.resultType == 'TEMPLATE' || profileChild.resultType == 'TEMPLATECANNEDFILE' || profileChild.resultType == 'TEXTFILE') && resultEntryResultText?.resultEntryText) {
                        childItem.rangeFrom = resultEntryResultText?.resultEntryText;
                        if (childItem.rangeLoop && childItem.rangeLoop.length > 0) {
                          childItem.rangeLoop[0].rangeFrom = resultEntryResultText?.resultEntryText;
                          childItem.rangeLoop[0].rangeTo = '';
                        }
                        else {
                          childItem.rangeLoop = new Array();
                          childItem.rangeLoop[0] = { rangeFrom: resultEntryResultText?.resultEntryText };
                        }
                      }
                    }
                  }
                  if (this.uomData && this.uomData.length > 0 && profileChild.uom) {
                    var _invUom = this.uomData.find(x => x.id === profileChild.uom);
                    childItem.units = _invUom ? _invUom.name : "";
                  }
                  childItem.certified = profileChild.certified;
                  if (profileChild.entryRemarks) {
                    childItem.entryRemarks = profileChild.entryRemarks;
                  }

                  childItem.method = profileChild.investigation.resultEntryConfigurationDetail.method;
                  item.data.push(childItem);
                });
                item.data.sort((a, b) => {
                  const aIsText = a.freeText || (a.result && a.result.toString().length > 40);
                  const bIsText = b.freeText || (b.result && b.result.toString().length > 40);
                  if (aIsText && !bIsText) return 1;
                  if (!aIsText && bIsText) return -1;
                  return 0;
                });
              })
              item.certifiedBy = element.certifiedBy;
              if (element.certifiedBy) {
                item.reportedBy = this.UserData.find(x => x.id === element.certifiedBy) ? this.UserData.find(x => x.id === element.certifiedBy).name : "";
              }
              if (element.technicianId) {
                item.technicianId = element.technicianId;
                item.technicianName = this.TechnicianData.find(x => x.id === element.technicianId) ? this.TechnicianData.find(x => x.id === element.technicianId).name : "";
              }
              if (element.entryRemarks) {
                item.entryRemarks = element.entryRemarks;
              }
              if (this.DoctorItems.value) {
                this.doctor = this.DoctorItems.value.find((x) => x.id === row.referredBy) ? this.DoctorItems.value.find((x) => x.id === row.referredBy).displayName : "";
              }

              if (row.certifiedOn) {
                row.certifiedOn = row.certifiedOn == "0001-01-01T00:00:00" ? new Date() : row.certifiedOn;
                // var datatest = moment.utc(row.certifiedOn).local().format();
                const datatest = moment.utc(row.certifiedOn).local().toDate();
                // this.approvedOn = this.datepipe.transform(datatest, this.commonMethod.dateTimepipeFormat);
                // this.approvedOn = this.datepipe.transform(datatest, "MM/dd/yyyy hh:mm a");
                this.approvedOn = this.datepipe.transform(datatest, this.commonMethod.dateTimepipeFormat);

              }
              if (row.displayCollectionDatetime) {
                this.collectionOn = row?.displayCollectionDatetime || '';
              }
              await this.bindDoctorData(item);
              this.mainItem.push(item);
            }
          }
          else if (element.investigationId && element.investigationId != "00000000-0000-0000-0000-000000000000") {
            item.investigationType = "investigationDirect";
            item.investigationId = element.investigationId;
            await this.BindInvestigationData(item.investigationId).then(async () => {
              if (this.InvestigationData && this.InvestigationData.length > 0) {
                var _invRecord = this.InvestigationData.find(x => x.id === element.investigationId);
                item.investigationName = _invRecord ? _invRecord.name : "";
                //item.specimenSempleName = mainSpecimenName;
              }
              if (this.InvestigationData.length > 0) {
                if (_invRecord && _invRecord.specialtyCode != '00000000-0000-0000-0000-000000000000') {
                  var spName = this.labspeciality.find(x => x.id === _invRecord.specialtyCode);
                  item.labSpecialtyName = spName.displayName;
                }
              }

              if (this.investigationAllData && this.investigationAllData.length > 0) {
                var _singlerecord = this.investigationAllData.find(x => x.id === element.investigationId);
                if (_singlerecord) {
                  if (_singlerecord['method']) {
                    item.method = _singlerecord['method'];
                  }
                  if (_singlerecord['investigationDescription']) {
                    item.description = _singlerecord['investigationDescription'];
                  }
                  if (_singlerecord['investigationSpecimenSamples'].length > 0) {
                    item.specimenSempleName = this.specimenSample(_singlerecord['investigationSpecimenSamples']);
                  }
                }
              }

              /*if(element.investigation) {
                item.method = element.investigation.method;
                item.description = element.investigation.investigationDescription;
              }*/
              /*if(element.investigation.investigationSpecimenSamples.length > 0) {
                element.investigation.investigationSpecimenSamples.forEach(sample => {
                  if (this.SampleTypeData && this.SampleTypeData.length > 0) {
                    var specimen = this.SampleTypeData.find(x => x.id === sample.sampleType);
                    this.specimenSempleName = specimen.displayName ? specimen.displayName : "";
                    item.specimenSempleName += this.specimenSempleName + ', ';
                  }
                });
                item.specimenSempleName = item.specimenSempleName.trim().slice(0, -1);
              }*/


              var childItem = new ChildResultEntry();
              childItem.dataId = element.investigationId;
              childItem.dataType = "investigationDirect"
              childItem.dataName = item.investigationName
              if (element.resultType === 'TEMPLATE' || element.resultType === 'TEXTFILE') {
                item.resultTypeSelection = false;
              } else {
                item.resultTypeSelection = true;
              }
              if (element.resultType) {
                if (element.resultType === 'CODEDELEMENT') {
                  item.isTextFile = '';
                  item.isTemplate = '';
                  if (this.CodedDataList && this.CodedDataList.length > 0) {
                    var codedResult = this.CodedDataList.find(x => x.id === element.result);
                    childItem.result = codedResult ? codedResult.name : "";
                  }
                } else if (element.resultType === 'TEXTFILE') {
                  item.isTextFile = '1';
                  item.isTemplate = '';
                  childItem.result = element.result;
                } else if (element.resultType === 'TEMPLATE') {
                  item.isTextFile = '';
                  item.isTemplate = '1';
                  childItem.result = element.result;
                } else {
                  item.isTextFile = '';
                  item.isTemplate = '';
                  childItem.result = element.result;//22
                }
              }
              if (element.investigation && element.investigation.resultEntryConfigurationDetail) {
                var resultEntryReferenceRange = element.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0];
                if (element.investigation.resultEntryConfigurationDetail.freeText) {
                  childItem.freeText = element.investigation.resultEntryConfigurationDetail.freeText;
                } else {
                  var resultEntryResultText = element.investigation.resultEntryConfigurationDetail.resultEntryResultText;

                  var resultEntryReferenceRange = element.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0];
                  childItem.rangeLoop = element.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange;
                  if (resultEntryReferenceRange) {
                    childItem.rangeFrom = resultEntryReferenceRange.rangeFrom;//20
                    childItem.rangeTo = resultEntryReferenceRange.rangeTo;//25
                    if (childItem.result < childItem.rangeFrom) {
                      childItem.rangeMode = "L"
                    } else if (childItem.result > childItem.rangeTo) {
                      childItem.rangeMode = "H"
                    }
                  }
                  //change during the resultType='Text' and need to set the resultTypeText value to rangeLoop for rangeFrom and rangeTo
                  if ((element.resultType === 'TEXT' || element.resultType == 'CODEDELEMENT' || element.resultType == 'TEMPLATE' || element.resultType == 'TEMPLATECANNEDFILE' || element.resultType == 'TEXTFILE') && resultEntryResultText?.resultEntryText) {
                    childItem.rangeFrom = resultEntryResultText?.resultEntryText;
                    if (childItem.rangeLoop && childItem.rangeLoop.length > 0) {
                      childItem.rangeLoop[0].rangeFrom = resultEntryResultText?.resultEntryText;
                      childItem.rangeLoop[0].rangeTo = '';
                    }
                    else {
                      childItem.rangeLoop = new Array();
                      childItem.rangeLoop[0] = { rangeFrom: resultEntryResultText?.resultEntryText };
                    }
                  }

                }
              }
              if (this.uomData && this.uomData.length > 0 && element.uom) {
                var _invUom = this.uomData.find(x => x.id === element.uom);
                childItem.units = _invUom ? _invUom.name : "";
              }
              childItem.certified = element.certified;
              if (element.entryRemarks) {
                childItem.entryRemarks = element.entryRemarks;
              }
              item.data.push(childItem);

              item.certifiedBy = element.certifiedBy;
              if (element.certifiedBy) {
                item.reportedBy = this.UserData.find(x => x.id === element.certifiedBy) ? this.UserData.find(x => x.id === element.certifiedBy).name : "";
              }
              if (element.technicianId) {
                item.technicianId = element.technicianId;
                item.technicianName = this.TechnicianData.find(x => x.id === element.technicianId) ? this.TechnicianData.find(x => x.id === element.technicianId).name : "";
              }
              if (element.entryRemarks) {
                item.entryRemarks = element.entryRemarks;
              }
              if (this.DoctorItems.value) {
                this.doctor = this.DoctorItems.value.find((x) => x.id === row.referredBy) ? this.DoctorItems.value.find((x) => x.id === row.referredBy).displayName : "";
              }
              if (row.certifiedOn) {
                row.certifiedOn = row.certifiedOn == "0001-01-01T00:00:00" ? new Date() : row.certifiedOn;
                // var datatest = moment.utc(row.certifiedOn).local().format();
                const datatest = moment.utc(row.certifiedOn).local().toDate();
                // this.approvedOn = this.datepipe.transform(datatest, this.commonMethod.dateTimepipeFormat);
                // this.approvedOn = this.datepipe.transform(datatest, "MM/dd/yyyy hh:mm a");
                this.approvedOn = this.datepipe.transform(datatest, this.commonMethod.dateTimepipeFormat);

              }
              if (row.displayCollectionDatetime) {
                this.collectionOn = row?.displayCollectionDatetime || '';
              }
              await this.bindDoctorData(item);
              this.mainItem.push(item);
            });
          }
        };
      })
      setTimeout(() => {
        var returnResolve = [];
        returnResolve.push(this.reportheader?.nativeElement.innerHTML);
        returnResolve.push(this.printelement?.nativeElement.innerHTML);
        returnResolve.push(this.labHeader?.nativeElement.innerHTML);
        // returnResolve.push(this.footersignature?.nativeElement.innerHTML);
        resolve(returnResolve);
      }, 3000);
    });
  }

  headerData(facilityId, patientId, rowid): Promise<any> {
    return new Promise(async (resolve, reject) => {
      await this.GetAllDetail(patientId, rowid).then(() => {
        this.onselectFacilityId(facilityId).then(() => {
          setTimeout(() => {
            resolve(this.reportheader?.nativeElement.innerHTML);
          }, 50);
        })
      });
    });
  }

  footerData(): Promise<any> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        resolve(this.reportfooter?.nativeElement.innerHTML);
      }, 50);
    });
  }

  bindDegree(event): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice.getEmployee(event).then(
        (responseDoctor) => {
          this.doctorItem = responseDoctor;//employeeEducationDetail
          this.doctorDegree = "";
          this.degreeData = [];
          if (responseDoctor.employeeEducationDetail.length > 0) {
            responseDoctor.employeeEducationDetail.forEach(element => {
              this.degreeData.push(element.degree);
              this.doctorDegree = this.degreeData.toString();
            });
          }
        }).catch((reason) => {
          console.log(reason);
          resolve(reason);
        });
    });
  }

  // // GetResult(patientId: string, rowid: string): Promise<void> {
  // //   return new Promise((resolve, reject) => {
  // //     let current = this;
  // //     Promise.all<any[]>([
  // //       this.requisitionsEntryService.getresult(rowid)
  // //     ]).then(function (response: any) {
  // //       current.resultData = response[0];
  // //       // // if(response[0] && response[0].length > 0) {
  // //       // //   current.bindDoctorData(response[0][0].certifiedBy);
  // //       // // }
  // //       resolve();
  // //     });
  // //   });
  // // }

  GetAllDetail(patientId: string, rowid: string): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedservice.getPatientregistration(patientId),
        this.sharedservice.getCountryList("", ""),
        this.sharedservice.getStateList("", ""),
        this.sharedservice.getStatetViseCityList("", ""),
        this.sharedservice.getprefix("prefixType eq 'GEENRALPREFIX'", ""),
        this.sharedservice.getPreparationTimeUOMList("uomTypeId eq 'LABORATORYUOM'", ""),
        this.sharedservice.getInvestigationTypeList("InvestigationResultType eq 'CODEDELEMENT'", ""),
        this.specimenService.fetchOdata("", ""),
        this.sharedservice.getIdentificationType("", ""),
        this.requisitionsEntryService.getresult(rowid)
      ]).then(function (response: any) {
        current.patientDetails = response[0];
        current.countryList = response[1].value;
        current.statList = response[2].value;
        current.cityList = response[3].value;
        current.patentPrifexData = response[4].value;
        current.uomData = response[5].value;
        response[6].value.forEach(element => {
          element.displayName = element.name;
        });
        current.CodedDataList = response[6].value;
        current.SampleTypeData = response[7].value;
        current.IdentificationTypeData = response[8].value;
        current.resultData = response[9];
        resolve();
      });
    });
  }

  appointmentData(appointmentId): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedservice.getAppointment(this.appointmentId).then((appointresponse: any) => {
        this.appointmentDetail = appointresponse;
        this.registrationDate = this.datepipe.transform(new Date(appointresponse.appointmentDate), 'dd-MM-yyyy hh:mm a');

        if (this.DoctorItems) {
          this.doctor = this.DoctorItems.find((x) => x.id === appointresponse.referredBy) ? this.DoctorItems.find((x) => x.id === appointresponse.referredBy).displayName : "";
        }
        this.appointmentDetail.appointmentDate = this.datepipe.transform(appointresponse.appointmentDate, this.commonMethod.datepipeFormat);
        this.onselectFacilityId(this.appointmentDetail.facilityId);
      });
    });
  }

  public onselectFacilityId(id): Promise<void> {
    return new Promise(resolve => {
      this.sharedservice.getFacility(id).then(
        (response) => {
          this.facilityPrintRecord = response;
          if (response.base64LogoString != null) {
            this.facilityPrintRecord.facilityLogo = this.sanitizer.bypassSecurityTrustUrl(response.base64LogoString);
          }

          if (response.base64LetterHead) {
            this.facilityImage = this.sanitizer.bypassSecurityTrustUrl(response.base64LetterHead);
          } else {
            this.facilityImage = '';
          }
          this.currentdate = this.datepipe.transform(new Date(), this.commonMethod.dateTimepipeFormat);

          if (response.base64FooterHead) {
            this.footerImage = this.sanitizer.bypassSecurityTrustUrl(response.base64FooterHead);
          } else {
            this.footerImage = '';
          }

          var countryid = response.facilityAddress.country;
          var cityid = response.facilityAddress.city;
          var stateId = response.facilityAddress.state;
          this.facilityPrintRecord.country = this.countryList.find(x => x.id === countryid).displayName;
          var state = this.statList.find(x => x.id === stateId);
          if (state) {
            this.facilityPrintRecord.state = state.displayName;
          }
          else {
            this.facilityPrintRecord.state = "";
          }

          var city = this.cityList.find(x => x.id === cityid);
          if (city) {
            this.facilityPrintRecord.city = city.displayName;
          }
          else {
            this.facilityPrintRecord.city = "";
          }
          this.facilityAddress = this.sanitizer.bypassSecurityTrustUrl(this.facilityPrintRecord.facilityLogo) + "#,#" + this.facilityPrintRecord['displayName'] + "#,#" + this.facilityPrintRecord.facilityAddress['addressLine1'] + this.facilityPrintRecord.facilityAddress['addressLine2'] + this.facilityPrintRecord.city + this.facilityPrintRecord.state + this.facilityPrintRecord.country + "#,#" + this.facilityPrintRecord.facilityAddress['phoneNumber1'] + "#,#" + this.facilityPrintRecord.facilityAddress['emailId'];
          resolve();

        }).catch((reason) => {
          console.log(reason);
          resolve();
        });
    });
  }

  private BindInvestigationData(invIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;

      // Fetch multiple data asynchronously
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationData(invIds),
        this.sharedservice.getAllInvestigationListDistinct(invIds),
        this.sharedservice.getReferralss("", "name,displayName,id,referredBy"),
        this.sharedservice.getSectionList("sectionType eq 'LAB'", "id,name,displayName,sectionType")
      ]).then(function (response: any) {
        current.SectionListData = response[3].value;
        // Handle Investigation Data
        if (current.InvestigationData) {
          current.InvestigationData = [...current.InvestigationData, ...response[0]];
        } else {
          current.InvestigationData = response[0];
        }

        if (current.investigationAllData) {

          // Handle Section List and create a lookup map
          let sectionList = response[3].value; // sectionList data is at index 3
          // If it's wrapped in an object, extract the array
          if (sectionList && sectionList.data && Array.isArray(sectionList.data)) {
            sectionList = sectionList.data;
          }

          // Validate that sectionList is an array before reduce
          if (Array.isArray(sectionList)) {
            const sectionMap = sectionList.reduce((acc: any, section: any) => {
              acc[section.id] = section; // Assuming 'id' is unique in sectionList
              return acc;
            }, {});

            // Combine old and new investigation data
            current.investigationAllData = [...current.investigationAllData, ...(Array.isArray(response[1]) ? response[1] : [])];

            // Iterate over the updated investigationAllData
            current.investigationAllData.forEach((element: any) => {
              if (element?.sectionMasterId) {
                // Lookup section in the map by sectionMasterId
                const section = sectionMap[element.sectionMasterId];
                if (section) {
                  current.sectionName = section.name;
                } else {
                  console.log("No matching section found for sectionMasterId:", element.sectionMasterId);
                }
              }
            });
          } else {
            console.error("sectionList is not an array:", sectionList);
          }
        } else {
          current.investigationAllData = response[1];
        }

        // Handle other data
        current.DoctorItems = response[2];
        resolve();

      }).catch((error: any) => {
        console.error("Error in fetching data:", error);
        reject(error);
      });
    });
  }
}
