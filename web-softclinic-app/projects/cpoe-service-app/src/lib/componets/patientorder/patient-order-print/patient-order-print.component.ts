import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, FormValidationService, LabordersModel, OrdermasterModel, ResourceTranslationService } from 'pck-general-components';
import { ConsumableOrderModel } from '../../../models/consumable-order-model';
import { MedicationdetailsModel } from '../../../models/medicationdetails-model';
import { DurationmasterService } from '../../../services/durationmaster-service';
import { FrequencymasterService } from '../../../services/frequencymaster-service';
import { PatientorderService } from '../../../services/patientorder-service';
import { SharedService } from '../../../services/shared.service';
import jwt_decode from "jwt-decode";
import { DomSanitizer } from '@angular/platform-browser';
import { DatePipe } from '@angular/common';
import { PatientInfoService } from 'patient-service-app';
import { DirectionmasterService } from '../../../services/directionmaster-service';
import { PrescriptionDetailComponent } from '../../prescription-detail/prescription-detail.component';

@Component({
  selector: 'cpoe-patient-order-print',
  templateUrl: './patient-order-print.component.html',
  styleUrls: ['./patient-order-print.component.scss']
})
export class PatientOrderPrintComponent implements OnInit {
  @ViewChild("printelement", { static: false }) printelement: ElementRef;
  @ViewChild("headtag", { static: false }) headtag: ElementRef;
  @ViewChild("styletag", { static: false }) styletag: ElementRef;
  @ViewChild("pageheader", { static: true }) pageheader: ElementRef;
  @ViewChild("pagefooter", { static: true }) pagefooter: ElementRef;
  @ViewChild("printreportheader", { static: false }) reportheader: ElementRef;
  @ViewChild("reportfooter", { static: false }) reportfooter: ElementRef;
  @ViewChild("paginator", { static: true }) paginator: ElementRef;
  @ViewChild("prescriptionDetail", { static: true }) prescriptionDetailComponent: PrescriptionDetailComponent;

  @Input() patientdetail: OrdermasterModel = new OrdermasterModel();
  @Input() facilityPrintRecord: any;
  @Input() medicationDataVisibility: boolean = true;
  @Input() consumableDataVisibility: boolean = true;
  @Input() laboratoryDataVisibility: boolean = true;
  @Input() jsonvalue: any;

  patientId: string;
  visitNumberId: string;
  orderId: string;

  MulitpleItems: OrdermasterModel;
  item: OrdermasterModel = new OrdermasterModel();
  labmoduleList: CommonDropdownModel[] = [];
  drugmoduleList: CommonDropdownModel[] = [];
  ConsumablemoduleList: CommonDropdownModel[] = [];
  drugFormData: CommonDropdownModel[] = [];
  specialityData: CommonDropdownModel[] = [];
  frequencyData: any;
  durationData: any;
  doctorItem: any;
  doctorDegree: any = "";
  routeData: any;
  directionData: any;
  referredId: any;
  referredName: any;

  medicationPrintData: MedicationdetailsModel[] = [];
  laboretoryPrintData: LabordersModel[] = [];
  consumablePrintData: ConsumableOrderModel[] = [];
  public appointmentListDataByPatient: any = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  referredByData: CommonDropdownModel[] = [];
  degreeData: any = [];
  currentLanguage: string;
  usertenantid = this.commonmethod.getTokenValue("TenantId");
  specialityName: string;
  appointmentId: any;
  facilityImage: any;
  isSign: boolean = false;
  SignatureDoctor: any;
  SignatureImageSing: any;

  constructor(
    private patientorderService: PatientorderService,
    private sharedservice: SharedService,
    private frequencyservice: FrequencymasterService,
    private dureationservice: DurationmasterService,
    public datepipe: DatePipe,
    public sanitizer: DomSanitizer,
    public commonmethod: CommonMethod,
    private patientinfoservice: PatientInfoService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public directionmasterService: DirectionmasterService,
  ) { }

  ngOnInit() {
    this.sharedservice.geConsultingDoctorList().then((response) => {
      this.consultingdoctorData = response;
    });

    this.sharedservice.fetctOdataspecialityData("", "").then((response: any) => {
      this.specialityData = response.value;
    });

    this.sharedservice
      .getReferralss("", "*")
      .then((response: any) => {
        this.referredByData = response.value;
      });
  }

  bindOrderByOrderId(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.medicationPrintData = [];
      this.laboretoryPrintData = [];
      this.consumablePrintData = [];

      this.patientorderService.getPatientOrder(this.orderId).then((response) => {
        this.BindMasterData().then((data) => {
          this.item = new OrdermasterModel();
          if (response) {
            this.item = response;
            this.item.orderdetails = (this.item.orderdetails || []).filter(
              (o) => o.status !== "DELETED"
            );
            var moduleIds = this.item.orderdetails ? this.item.orderdetails.map(k => k.moduleId) : "00000000-0000-0000-0000-000000000000";
            if (moduleIds.length == 0) {
              moduleIds = "00000000-0000-0000-0000-000000000000";
            }
            this.bindMedicationData(moduleIds).then(() => {
              for (let child = 0; child < this.item.orderdetails.length; child++) {
                const childelement = this.item.orderdetails[child];
                if (childelement.moduleName == "laboratory" && this.laboratoryDataVisibility) {
                  let labordermodel = {} as LabordersModel;
                  labordermodel = JSON.parse(childelement.otherDetail);
                  this.item.detail = labordermodel.specialInstruction;
                  const labName = this.labmoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (labName) {
                    this.item.moduleName = labName.name;
                  }

                  labordermodel.LaboretoryName = this.item.moduleName;
                  this.laboretoryPrintData.push(labordermodel);
                }
                else if (childelement.moduleName == "Consumable" && this.consumableDataVisibility) {
                  let consumableOrdermodel = {} as ConsumableOrderModel;
                  consumableOrdermodel = JSON.parse(childelement.otherDetail);

                  this.item.detail = null;
                  const consumableName = this.ConsumablemoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (consumableName) {
                    this.item.moduleName = consumableName.name;
                  }

                  consumableOrdermodel.ConsumableName = this.item.moduleName;
                  this.consumablePrintData.push(consumableOrdermodel);
                }
              }
            })
            resolve();
          }
        })
      });
    });
  }

  bindOrderByPatientIdVisitNumber(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.medicationPrintData = [];
      this.laboretoryPrintData = [];
      this.consumablePrintData = [];

      this.patientorderService.getOrderByPatientIdVisitNumber(this.patientId, this.appointmentId, "").then((response: any) => {
        if (response == null) {
          this.formValidationService.showFailerToast(this.translationService.translate("DWB.NoPrintPrescription"));
          return;
        }
        // if (response.orderdetails) {
        //   if (response.orderdetails.find(k => k.moduleName != "Drugs" || k.moduleName != "IV Fluids")) {
        //     this.formValidationService.showFailerToast(this.translationService.translate("DWB.NoPrintPrescription"));
        //     return;
        //   }
        // }
        this.BindMasterData().then((data) => {
          this.item = new OrdermasterModel();
          if (response) {
            this.item = response;
            this.item.orderdetails = (this.item.orderdetails || []).filter(
              (o) => o.status !== "DELETED"
            );
            var moduleIds = this.item.orderdetails ? this.item.orderdetails.map(k => k.moduleId) : "00000000-0000-0000-0000-000000000000";
            if (moduleIds.length == 0) {
              moduleIds = "00000000-0000-0000-0000-000000000000";
            }
            this.bindMedicationData(moduleIds).then(() => {
              for (let child = 0; child < this.item.orderdetails.length; child++) {
                const childelement = this.item.orderdetails[child];
                if (childelement.moduleName == "laboratory" && this.laboratoryDataVisibility) {
                  let labordermodel = {} as LabordersModel;
                  labordermodel = JSON.parse(childelement.otherDetail);
                  this.item.detail = labordermodel.specialInstruction;
                  const labName = this.labmoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (labName) {
                    this.item.moduleName = labName.name;
                  }

                  labordermodel.LaboretoryName = this.item.moduleName;
                  this.laboretoryPrintData.push(labordermodel);
                }
                else if (childelement.moduleName == "Consumable" && this.consumableDataVisibility) {
                  let consumableOrdermodel = {} as ConsumableOrderModel;
                  consumableOrdermodel = JSON.parse(childelement.otherDetail);

                  this.item.detail = null;
                  const consumableName = this.ConsumablemoduleList.find(
                    (x) => x.id === childelement.moduleId
                  );
                  if (consumableName) {
                    this.item.moduleName = consumableName.name;
                  }

                  consumableOrdermodel.ConsumableName = this.item.moduleName;
                  this.consumablePrintData.push(consumableOrdermodel);
                }
              }
            })
            resolve();
          }
        })
      });
    });
  }

  onselectFacilityId(facilityId): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedservice.getFacility(facilityId).then((response) => {
        if (response != null) {
          this.facilityPrintRecord = response;

          if (response.base64LogoString != null) {
            this.facilityPrintRecord.facilityLogo = this.sanitizer.bypassSecurityTrustUrl(response.base64LogoString);
          }

          //response.base64LetterHead = response.base64LogoString;
          if (response.base64LetterHead) {
            this.facilityImage = this.sanitizer.bypassSecurityTrustUrl(response.base64LetterHead);
          } else {
            this.facilityImage = '';
          }

          var token, decoded;
          token = localStorage.getItem("access_token");
          decoded = jwt_decode(token);
          this.facilityPrintRecord.username = decoded.idp;
          this.facilityPrintRecord.currentDate = this.datepipe.transform(new Date(), 'dd/MM/yyyy hh:mm a');
          // this.facilityPrintRecord.facilityLogo = response.base64LogoString;

          var countryid = response.facilityAddress.country;
          var cityid = response.facilityAddress.city;
          var stateId = response.facilityAddress.state;
          this.sharedservice.getCountryList("", "").then((response: any) => {
            if (countryid !== "00000000-0000-0000-0000-000000000000") {
              var country = response.value.find(x => x.id === countryid);
              this.facilityPrintRecord.country = country.displayName;
            }
          });
          this.sharedservice.getStateList("", "").then((response: any) => {
            if (stateId !== "00000000-0000-0000-0000-000000000000") {
              var state = response.value.find(x => x.id === stateId);
              this.facilityPrintRecord.state = state.displayName;
            }
          });
          this.sharedservice.getStatetViseCityList("stateId eq " + stateId, "").then((response: any) => {
            if (cityid !== "00000000-0000-0000-0000-000000000000") {
              var city = response.value.find(x => x.id === cityid);
              this.facilityPrintRecord.city = city.displayName;
            }
          });


          /*if (this.facilityPrintRecord != null && this.facilityPrintRecord.facilityLogo != null)
            this.facilityPrintRecord.facilityLogo = this.sanitizer.bypassSecurityTrustUrl(this.facilityPrintRecord.facilityLogo);*/

          console.log("facility record :" + this.facilityPrintRecord);
          resolve();
        }
      });
    });
  }

  getPatientDetailRecord(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedservice.getPatientregistration(id).then((response) => {
        this.patientdetail.patientcode = response.code;
        this.patientdetail.firstName = response["patregi"].firstName;
        this.patientdetail.lastName = response["patregi"].lastName;
        this.patientdetail.middleName = response["patregi"].middleName;
        this.patientdetail.displayName = response["patregi"].displayName;
        this.patientdetail.gender = response["patregi"].gender;

        var timeDiff = Math.abs(Date.now() - new Date(response["patregi"].dob).getTime());
        var dob: any = this.datepipe.transform(response["patregi"].dob, 'dd-MM-yyyy');
        this.patientdetail.dob = dob;
        // this.patientdetail.gender = this.GenderData.find(x => x.id === response["patregi"].gender).displayName;
        this.patientdetail.motherCrNo = this.patientdetail.firstName + " " + this.patientdetail.lastName + " (" + response["patregi"].code + ")";
        this.patientdetail.mobileNo = response["patientContactDetail"].mobileNo;

        // this.patientdetail.dob = this.patientdetail.dob + " (" + Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) + " Years)";
        this.patientdetail.ageGender = this.commonmethod.CalculateAgeGender(response.patregi.dob, this.patientdetail.gender, true);
        var agecombi = this.commonmethod.CalculateAgeGender(response["patregi"].dob, this.patientdetail.gender, false);
        var finalDate: any = this.patientdetail.dob + " (" + agecombi + ")";
        this.patientdetail.dob = finalDate;

        this.patientdetail.age = Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) + " Years";
        if (response && response["patientPhotographDetail"] && response["patientPhotographDetail"].imagePath != null && response["patientPhotographDetail"].imagePath != "" && response["patientPhotographDetail"].imagePath != undefined)
          this.patientdetail.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
        else if (this.patientdetail.gender == "Female")
          this.patientdetail.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/female-shape.png");
        else
          this.patientdetail.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");

        this.patientdetail.patientId = response["patregi"].id;

        this.commonmethod.generateAddressFromObject(response["patientContactDetail"]).then((add) => {
          this.item.address = add;
        });

        this.currentLanguage = response["patregi"].language;
        this.prescriptionDetailComponent.getJSONFile(this.currentLanguage?.toLowerCase());

        this.appointmentData().then(() => {
          resolve();
        })
      });
    });
  }

  appointmentData(): Promise<void> {
    return new Promise((resolve, reject) => {
      // this.patientinfoservice.getAppointmentListByPatientID(this.patientId, "00000000-0000-0000-0000-000000000000").then((response) => {
      this.sharedservice.getVisitData("patientId in(" + this.patientId + ")", "id,Code,name,displayName,createdAt,facilityId,doctorId,refId,patientId").then((response: any) => {
        this.appointmentListDataByPatient = response.value;

        this.appointmentListDataByPatient.forEach((element: any) => {
          if (this.appointmentId == element.refId) {
            this.patientdetail.doctorId = element.doctorId;
            this.patientdetail.facilityId = element.facilityId;
            this.patientdetail.appointmentId = element.refId;
            this.patientdetail.visitNumberId = element.code;
            this.referredId = element?.refId;

            this.patientdetail.appointmentDate = this.datepipe.transform(element.createdAt, 'dd/MM/yyyy');

            this.patientdetail.doctorName = this.consultingdoctorData.find((x) => x.id === this.patientdetail.doctorId)?.name;

            this.sharedservice.getAppointment(this.patientdetail.appointmentId).then((response: any) => {
              var referredBy = response?.referralDetailsModel?.referredByName;
              if (referredBy) {
                this.referredName = this.referredByData.find((x) => x.id === referredBy)?.name;;
              }
            })

            this.bindDegree();

            this.onselectFacilityId(this.patientdetail.facilityId).then(() => {
              resolve();
            });
          }
        });
      });
    });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if ((!current.ConsumablemoduleList || current.ConsumablemoduleList.length == 0 ||
        !current.frequencyData || current.frequencyData.length == 0 ||
        !current.durationData || current.durationData.length == 0)) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getConsumableFilterList("(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')", ""),
          this.frequencyservice.fetchOdata("", "id,name,displayname,value"),
          this.dureationservice.fetchOdata("", "id,name,displayname,days,code"),
          this.sharedservice.RoaListFetchOdata("", "id,name,displayname,code"),
          this.directionmasterService.fetchOdata("", "id,name,displayname,code"),
          this.sharedservice.getDrugFormList("", ""),
        ]).then(function (response: any) {
          current.ConsumablemoduleList = response[0].value;
          current.frequencyData = response[1].value;
          current.durationData = response[2].value;
          current.routeData = response[3].value;
          current.directionData = response[4].value;
          current.drugFormData = response[5].value;
          resolve();
        });
      }
      else {
        resolve();
      }
    });
  }

  public print(patientId, appointmentId, orderId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.patientId = patientId;
      this.appointmentId = appointmentId;
      this.orderId = orderId;
      this.prescriptionDetailComponent.patientId = this.patientId;
      this.prescriptionDetailComponent.appointmentId = this.appointmentId;
      this.prescriptionDetailComponent.orderId = this.orderId;
      if (orderId)
        this.getPatientDetailRecord(this.patientId).then(() => {
          this.prescriptionDetailComponent.facilityId = this.patientdetail.facilityId;
          this.bindOrderByOrderId().then(() => {
            if (this.prescriptionDetailComponent) {
              this.prescriptionDetailComponent.bindOrderByOrderId().then(() => {
                setTimeout(() => {
                  resolve(this.printelement.nativeElement.innerHTML);
                }, 1800);
              });
            } else {
              setTimeout(() => {
                resolve(this.printelement.nativeElement.innerHTML);
              }, 1800);
            }
          })
        }).catch((reason) => {
          console.log(reason);
          resolve(null);
        });
      else {
        this.getPatientDetailRecord(this.patientId).then(() => {
          this.bindOrderByPatientIdVisitNumber().then(() => {
            if (this.prescriptionDetailComponent) {
              this.prescriptionDetailComponent.facilityId = this.patientdetail.facilityId;
              this.prescriptionDetailComponent.bindOrderByPatientIdVisitNumber().then(() => {
                setTimeout(() => {
                  resolve(this.printelement.nativeElement.innerHTML);
                }, 1800);
              });
            } else {
              setTimeout(() => {
                resolve(this.printelement.nativeElement.innerHTML);
              }, 1800);
            }
          });
        }).catch((reason) => {
          console.log(reason);
          resolve(null);
        });
      }
    });
  }

  bindDegree() {
    if (this.patientdetail.doctorId) {
      this.sharedservice.getEmployee(this.patientdetail.doctorId).then((responseDoctor) => {
        this.doctorItem = responseDoctor;//employeeEducationDetail
        this.doctorDegree = "";
        this.degreeData = [];
        if (responseDoctor.employeeEducationDetail.length > 0) {
          responseDoctor.employeeEducationDetail.forEach(element => {
            this.degreeData.push(element.degree);
            this.doctorDegree = this.degreeData.toString();
          });
        }
        if (responseDoctor.employeeProfessionalDetail.specialityId === "00000000-0000-0000-0000-000000000000" || responseDoctor.employeeProfessionalDetail.specialityId == undefined) {
          this.specialityName = "";
        }
        else {
          if (this.specialityData) {
            this.specialityName = this.specialityData.find((x) => x.id === responseDoctor.employeeProfessionalDetail.specialityId) ? this.specialityData.find((x) => x.id === responseDoctor.employeeProfessionalDetail.specialityId).displayName : "";
          }
        }
        var Signature = responseDoctor.employeeBiometrics.find(x => x.biometricsType == "SIGNATURE")
        if (Signature) {
          var SignaturePath = JSON.parse(Signature.filePath)
          if (SignaturePath.ImagePath) {
            this.isSign = true;
            this.SignatureDoctor = SignaturePath.ImagePath;
            this.SignatureImageSing = this.sanitizer.bypassSecurityTrustUrl(this.SignatureDoctor);
          } else
            this.isSign = false;
        }
      });
    }
  }

  bindMedicationData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getDrugList("id in(" + moduleIds + ")", "id,name,displayName"),
        this.sharedservice.getInvestigationList("id in( " + moduleIds + ")", ""),
      ]).then(function (response: any) {
        current.drugmoduleList = response[0].value;
        current.labmoduleList = response[1].value;
        resolve();
      });
    });
  }

  public headerData() {
    return this.reportheader.nativeElement.innerHTML;
  }

  public footerData() {
    return this.reportfooter.nativeElement.innerHTML;
  }
}