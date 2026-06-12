import { DatePipe } from "@angular/common";
import {
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { DomSanitizer } from "@angular/platform-browser";
import { ActivatedRoute } from "@angular/router";
import jwt_decode from "jwt-decode";
import {
  CommonDropdownModel,
  CommonMethod,
  GeneralQRCodeComponent,
} from "pck-general-components";
import { SummaryReportModel } from "../../models/column-component-cpoe-model";
import { SharedService } from "../../services/shared.service";
import { PrescriptionDetailComponent } from "../prescription-detail/prescription-detail.component";

@Component({
  selector: "cpoe-summary-report",
  templateUrl: "./summary-report.component.html",
  styleUrls: ["./summary-report.component.scss"],
})
export class SummaryReportComponent implements OnInit, OnChanges {
  @ViewChild("printelement", { static: false }) printelement: ElementRef;
  @ViewChild("printreportheader", { static: false }) reportheader: ElementRef;
  @ViewChild("reportfooter", { static: true }) reportfooter: ElementRef;
  @ViewChild("generalqrcomponent", { static: true })
  generalqrcomponent: GeneralQRCodeComponent;
  @ViewChild("prescriptionDetail", { static: true })
  prescriptionDetailComponent: PrescriptionDetailComponent;
  @Input() summaryReportData: SummaryReportModel = new SummaryReportModel();
  @Input() validDataCount: number = 0;
  dynamicStyles: Record<string, string> = {};
  currentTime: string = "";
  @Input() visitTypeId: string;
  ReferredBData: CommonDropdownModel[] = [];
  addmissionId: string = "";
  isSign: boolean = false;
  SignatureDoctor: any;
  SignatureImageSing: any;
  facilityId: string;
  facilityImage: any;
  rowHeaders: string[] = [];
  questionData: any;
  private count: number = 0;
  private id: string = "";
  private countTwo: number = 0;
  private idTwo: string = "";

  constructor(
    private sharedservice: SharedService,
    public datepipe: DatePipe,
    public sanitizer: DomSanitizer,
    public commonmethod: CommonMethod,
    private activatedRoute: ActivatedRoute
  ) { }

  ngOnInit() {
    if (
      this.summaryReportData.patientid &&
      this.summaryReportData.patientid != "00000000-0000-0000-0000-000000000000"
    )
      this.getPatient(this.summaryReportData.patientid);

    this.sharedservice.geaccoutingList("DOCTOR").then((response: any) => {
      this.summaryReportData.DoctorItems = response;
    });
    this.sharedservice
      .fetctOdataspecialityData("", "")
      .then((response: any) => {
        this.summaryReportData.specialityData = response.value;
      });

    this.sharedservice
      .getprefix("prefixType eq 'GEENRALPREFIX'", "")
      .then((response: any) => {
        this.summaryReportData.patentPrifexData = response.value;
      });

    this.sharedservice
      .getReferralss("", "name,displayName,id,referredBy")
      .then((response: any) => {
        this.ReferredBData = response.value;
      });

    this.dynamicStyles = {
      "font-weight": "700",
      "font-size": "25px",
    };

    if(this.visitTypeId == "INPATIENT") {
      this.activatedRoute.params.subscribe((params) => {
        this.addmissionId = params["appId"];
      });
    }
  }

  getPatient(id): Promise<any> {
    return new Promise((resolve) => {
      this.sharedservice
        .getPacentList("id eq " + id, "Language")
        .then((response: any) => {
          this.summaryReportData.language = response.value[0].language;
          resolve(response);
        });
    });
  }

  ngAfterViewInit() {
    if (this.generalqrcomponent)
      this.generalqrcomponent.QRJson = this.summaryReportData.QRJson;
    this.bindSummaryData().then(() => {
      if(this.summaryReportData.questionAnsCnt) {
        this.validDataCount = this.summaryReportData.questionAnsCnt.filter(
          (x) =>
            x.portletDetails != null &&
            x.portletDetails.dynemicPortletValue != null
        ).length;
      }
    });
    // this.bindTable(this.summaryReportData);
  }

  bindDegree(): Promise<void> {
    return new Promise((resolve) => {
      if (this.summaryReportData.doctorId)
        this.sharedservice
          .getEmployee(this.summaryReportData.doctorId)
          .then((responseDoctor) => {
            this.summaryReportData.doctorItem = responseDoctor; //employeeEducationDetail
            if (this.summaryReportData.DoctorItems)
              this.summaryReportData.doctor =
                this.summaryReportData.DoctorItems.find(
                  (x) => x.id === this.summaryReportData.doctorId
                )
                  ? this.summaryReportData.DoctorItems.find(
                    (x) => x.id === this.summaryReportData.doctorId
                  ).displayName
                  : "";
            this.summaryReportData.doctorDegree = "";
            this.summaryReportData.degreeData = [];
            if(responseDoctor.employeeEducationDetail.length > 0) {
              responseDoctor.employeeEducationDetail.forEach((element) => {
                //this.degreeData.push(element.degree);
                this.summaryReportData.doctorDegree += element.degree + ", ";
              });
              this.summaryReportData.doctorDegree =
                this.summaryReportData.doctorDegree.slice(0, -2);
            }
            if(responseDoctor.employeeProfessionalDetail.specialityId ===
              "00000000-0000-0000-0000-000000000000" ||
              undefined
            ) {
              this.summaryReportData.specialityName = "";
            } else {
              if(this.summaryReportData.specialityData) {
                this.summaryReportData.specialityName =
                  this.summaryReportData.specialityData.find(
                    (x) =>
                      x.id ===
                      responseDoctor.employeeProfessionalDetail.specialityId
                  )
                    ? this.summaryReportData.specialityData.find(
                      (x) =>
                        x.id ===
                        responseDoctor.employeeProfessionalDetail.specialityId
                    ).displayName
                    : "";
              }
            }

            var Signature = responseDoctor.employeeBiometrics.find(
              (x) => x.biometricsType == "SIGNATURE"
            );
            if(Signature) {
              var SignaturePath = JSON.parse(Signature.filePath);
              if(SignaturePath.ImagePath) {
                this.isSign = true;
                this.SignatureDoctor = SignaturePath.ImagePath;
                this.SignatureImageSing = this.sanitizer.bypassSecurityTrustUrl(
                  this.SignatureDoctor
                );
              } else this.isSign = false;
            }
          })
          .catch((reason) => {
            resolve(reason);
          });
    });
  }

  ngOnChanges(changes: SimpleChanges) {
    if(changes.summaryReportData) {
      this.questionData = changes.summaryReportData.currentValue;
      // this.bindTable(changes.summaryReportData.currentValue)
    }
  }

  bindSummaryData(): Promise<void> {
    return new Promise((resolve) => {
      this.bindDegree();
      if(this.summaryReportData.appointmentId !=
        "00000000-0000-0000-0000-000000000000" &&
        this.summaryReportData.appointmentId != undefined
      ) {
        this.appointmentData();
      }
      if(this.summaryReportData.patientid !=
        "00000000-0000-0000-0000-000000000000" &&
        this.summaryReportData.patientid != undefined
      ) {
        this.getNextAppointmentData();
        //   this.GetPatientDetail(this.summaryReportData.patientid);
      }
      // if(this.summaryReportData) {
      //   this.bindTable(this.summaryReportData);
      // }
      if(this.visitTypeId == "INPATIENT") {
        this.addmissionData();
      }
      resolve();
    });
  }

  public dataSet(): Promise<string> {
    return new Promise((resolve) => {
      this.bindSummaryData()
        .then(() => {
          this.validDataCount = this.summaryReportData.questionAnsCnt.filter(
            (x) =>
              x.portletDetails != null &&
              x.portletDetails.dynemicPortletValue != null
          ).length;
          setTimeout(() => {
            resolve(this.printelement.nativeElement.innerHTML);
          }, 500);
        })
        .catch((reason) => {
          resolve(reason);
        });
    });
  }

  public headerData() {
    if(this.reportheader &&
      this.reportheader.nativeElement &&
      this.reportheader.nativeElement.innerHTML
    ) {
      return this.reportheader.nativeElement.innerHTML;
    }
    return "";
  }

  public headerPrintData(): Promise<string> {
    return new Promise((resolve) => {
      this.dataSet()
        .then(() => {
          setTimeout(() => {
            resolve(this.reportheader.nativeElement.innerHTML);
          }, 0);
        })
        .catch((reason) => {
          resolve(reason);
        });
    });
  }

  public footerData() {
    return this.reportfooter.nativeElement.innerHTML;
  }

  onselectFacilityId(facilityId): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedservice.getFacility(facilityId).then((response) => {
        this.summaryReportData.facilityPrintRecord = response;
        var token, decoded;
        token = localStorage.getItem("access_token");
        decoded = jwt_decode(token);
        if(this.summaryReportData.facilityPrintRecord) {
          if(this.summaryReportData.facilityPrintRecord.displayName.length > 37
          ) {
            this.dynamicStyles = {
              "font-weight": "700",
              "font-size": "18px",
            };
          }

          this.summaryReportData.facilityPrintRecord.username = decoded.idp;
          this.summaryReportData.facilityPrintRecord.currentDate =
            this.datepipe.transform(new Date(), "dd-MM-yyyy hh:mm a");
          this.summaryReportData.facilityPrintRecord.facilityLogo =
            response.base64LogoString;

          var countryid = response.facilityAddress.country;
          var cityid = response.facilityAddress.city;
          var stateId = response.facilityAddress.state;
          this.sharedservice.getCountryList("", "").then((response: any) => {
            var country = response.value.find((x) => x.id === countryid);
            if (country)
              this.summaryReportData.facilityPrintRecord.country =
                country.displayName;
          });
          this.sharedservice.getStateList("", "").then((response: any) => {
            var state = response.value.find((x) => x.id === stateId);
            if (state)
              this.summaryReportData.facilityPrintRecord.state =
                state.displayName;
          });
          this.sharedservice
            .getStatetViseCityList("stateId eq " + stateId, "")
            .then((response: any) => {
              var city = response.value.find((x) => x.id === cityid);
              if (city)
                this.summaryReportData.facilityPrintRecord.city =
                  city.displayName;
            });

          if(response.base64LetterHead) {
            this.summaryReportData.facilityImage =
              this.sanitizer.bypassSecurityTrustUrl(response.base64LetterHead);
          } else {
            this.summaryReportData.facilityImage = "";
          }

          if (
            this.summaryReportData.facilityPrintRecord != null &&
            this.summaryReportData.facilityPrintRecord.facilityLogo != null
          )
            this.summaryReportData.facilityPrintRecord.facilityLogo =
              this.sanitizer.bypassSecurityTrustUrl(
                this.summaryReportData.facilityPrintRecord.facilityLogo
              );
          console.log(
            "facility record :" + this.summaryReportData.facilityPrintRecord
          );
          this.summaryReportData.facilityAddress =
            this.sanitizer.bypassSecurityTrustUrl(
              this.summaryReportData.facilityPrintRecord.facilityLogo
            ) +
            "#,#" +
            this.summaryReportData.facilityPrintRecord["displayName"] +
            "#,#" +
            this.summaryReportData.facilityPrintRecord.facilityAddress[
            "addressLine1"
            ] +
            this.summaryReportData.facilityPrintRecord.facilityAddress[
            "addressLine2"
            ] +
            this.summaryReportData.facilityPrintRecord.city +
            this.summaryReportData.facilityPrintRecord.state +
            this.summaryReportData.facilityPrintRecord.country +
            "#,#" +
            this.summaryReportData.facilityPrintRecord.facilityAddress[
            "phoneNumber1"
            ] +
            "#,#" +
            this.summaryReportData.facilityPrintRecord.facilityAddress[
            "emailId"
            ];
        }
        resolve();
      });
    });
  }
  // GetPatientDetail(patientId: string): Promise<void> {
  //   return new Promise((resolve, reject) => {
  //     this.sharedservice.getPatientregistration(patientId).then((response) => {
  //       this.commonmethod.generateAddressFromObject(response["patientContactDetail"]).then((add) => {
  //         this.summaryReportData.patientdetail.address = add;
  //       });

  //       var patientPrifex = this.summaryReportData.patentPrifexData.find(x => x.id == response.patregi.patientprefixId);
  //       if(patientPrifex && response["patregi"].firstName) {
  //         this.summaryReportData.patientdetail.firstName = patientPrifex.displayName + " " + response["patregi"].firstName;
  //       } else {
  //         this.summaryReportData.patientdetail.firstName = response["patregi"].firstName;
  //       }

  //       this.summaryReportData.patientdetail.lastName = response["patregi"].lastName;
  //       this.summaryReportData.patientdetail.gender = response["patregi"].gender;
  //       this.summaryReportData.patientdetail.dob = response["patregi"].dob;
  //       if(this.summaryReportData.patientdetail.gender) {
  //         this.summaryReportData.patientdetail.dob = this.commonmethod.CalculateAgeGender(this.summaryReportData.patientdetail.dob, this.summaryReportData.patientdetail.gender);
  //       }
  //       this.summaryReportData.patientdetail.motherCrNo = response["patregi"].code;
  //       this.summaryReportData.patientdetail.mobileNo = response["patientContactDetail"].mobileNo;

  //       this.summaryReportData.patientdetail.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
  //     });
  //   });
  // }

  appointmentData(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedservice
        .getVisitData(
          "refid in(" + this.summaryReportData.appointmentId + ")",
          "id,Code,name,displayName,createdAt,facilityId,doctorId"
        )
        .then((visitResponse: any) => {
          this.summaryReportData.appointmentDetail = visitResponse.value;
          if(this.summaryReportData.appointmentDetail) {
            this.summaryReportData.registrationDate = this.datepipe.transform(
              this.summaryReportData.appointmentDetail[0].createdAt,
              this.commonmethod.datepipeFormat
            );
            this.currentTime = this.datepipe.transform(
              this.summaryReportData.appointmentDetail[0].createdAt,
              "hh:mm:ss"
            );
            // if (this.summaryReportData.DoctorItems)
            //   this.summaryReportData.doctor = this.summaryReportData.DoctorItems.find((x) => x.id === this.summaryReportData.appointmentDetail[0].doctorId) ? this.summaryReportData.DoctorItems.find((x) => x.id === this.summaryReportData.appointmentDetail[0].doctorId).displayName : "";
            this.summaryReportData.appointmentDetail[0].createdAt =
              this.datepipe.transform(
                this.summaryReportData.appointmentDetail[0].createdAt,
                this.commonmethod.datepipeFormat
              );
            this.facilityId =
              this.summaryReportData.appointmentDetail[0].facilityId;
            this.onselectFacilityId(
              this.summaryReportData.appointmentDetail[0].facilityId
            );
          }
          this.bindDegree();
        });
    });
  }

  getNextAppointmentData(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.summaryReportData.followupDate = "";
      this.summaryReportData.startTime = "";
      this.sharedservice
        .getVisitData(
          "patientId in(" + this.summaryReportData.patientid + ")",
          "createdAt,code"
        )
        .then((nextAppointresponse: any) => {
          this.summaryReportData.nextAppointmentDetail =
            nextAppointresponse.value;
          this.summaryReportData.nextAppointmentDetail.forEach((element) => {
            var createdAt = this.datepipe.transform(
              element.createdAt,
              this.commonmethod.datepipeFormat
            );
            var stTime = this.datepipe.transform(element.createdAt, "hh:mm:ss");
            if(createdAt > this.summaryReportData.registrationDate) {
              this.summaryReportData.followupDate = createdAt;
              this.summaryReportData.startTime = stTime;
            } else if(createdAt == this.summaryReportData.registrationDate) {
              if(stTime > this.currentTime) {
                this.summaryReportData.followupDate = createdAt;
                this.summaryReportData.startTime = stTime;
              }
            }
          });
        });
    });
  }

  getHtmlDataString(): any {
    // this.printelement.nativeElement.innerHTML.getElementById('patientdetail').style.display = 'block';
    // this.printelement.nativeElement.innerHTML.getElementById('facilityPrintRecord').style.display = 'block';
    var obj = this.printelement.nativeElement.innerHTML;
    // this.printelement.nativeElement.innerHTML.getElementById('patientdetail').style.display = 'none';
    // this.printelement.nativeElement.innerHTML.getElementById('facilityPrintRecord').style.display = 'none';
    return obj;
  }

  addmissionData(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedservice
        .getDirectAdmissionById(this.addmissionId)
        .then((admissionResponse: any) => {
          this.summaryReportData.addmissionDetail = admissionResponse;
          if(this.summaryReportData.addmissionDetail) {
            this.summaryReportData.admissionno =
              this.summaryReportData.addmissionDetail.code;
            this.summaryReportData.admissionDate = this.datepipe.transform(
              this.summaryReportData.addmissionDetail.admissionDate,
              this.commonmethod.datepipeFormat
            );
            if(this.summaryReportData.addmissionDetail.dischargeDate !=
              "0001-01-01T00:00:00"
            ) {
              this.summaryReportData.dischargeDate = this.datepipe.transform(
                this.summaryReportData.addmissionDetail.dischargeDate,
                this.commonmethod.datepipeFormat
              );
            } else {
              this.summaryReportData.dischargeDate = "";
            }
            if(this.summaryReportData.addmissionDetail.referralDetail) {
              this.summaryReportData.addmissionRefBy = this.ReferredBData.find(
                (x) =>
                  x.id ===
                  this.summaryReportData.addmissionDetail.referralDetail
                    .referredBy
              )
                ? this.ReferredBData.find(
                  (x) =>
                    x.id ===
                    this.summaryReportData.addmissionDetail.referralDetail
                      .referredBy
                ).displayName
                : "";
            }
          }
        });
    });
  }

  // isDate(value: any): boolean {
  //   const parsedDate = Date.parse(value);
  //   if (!isNaN(parsedDate) && typeof value === "string") {
  //     const datePattern = /^\d{4}-(\d{2})-(\d{2})$/;
  //     return datePattern.test(value);
  //   }
  //   return false;
  // }

  private dateCache = new Set<string>(); // Track already validated dates

  isDate(value: any): boolean {
    // 1. Basic checks
    if (!value || typeof value !== 'string') return false;
    // 2. Regex validation (YYYY-MM-DDTHH:mm) `
    const dateTimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
    if (!dateTimeRegex.test(value)) return false;

    // 3. Date  validity check
    const parsedDate = new Date(value);
    if (isNaN(parsedDate.getTime())) return false;

    // 4. Check cache to prevent duplicate API calls
    if (!this.dateCache.has(value)) {
      this.dateCache.add(value); // Add to cache first to prevent race conditions
    }

    return true;
  }

  trackByIndex(index: number): number {
    return index;
  }

  getUniqueAnswers(answers: string[]): string[] {
    const uniqueAnswers = new Set(answers); // Create a Set to store unique values
    return Array.from(uniqueAnswers); // Convert the Set back to an array
  }

  isAnswerListEmpty(dynData): boolean {
    if(dynData && dynData.length > 0) {
      const found = dynData.filter((x) => x.rowHeader);
      if(found && found.length > 0) {
        return found.every(
          (x) =>
            x.answerList &&
            x.answerList.length > 0 &&
            x.answerList.every((x) => x == "")
        );
      } else {
        return true;
      }
    } else {
      return true;
    }
  }

  isDataValid(val): boolean {
    if(typeof val === "string") {
      var data = JSON.parse(val);
    } else {
      data = val;
    }
    // if(data && data.length > 0) {
    //   return data.some(
    //     (x) =>
    //       (x.answer &&
    //         x.answerList &&
    //         (x.answer != "" || x.answer.length > 0)) ||
    //       (x.answerList && !x.answerList.every((y) => y == ""))
    //   );
    // } else {
    //   return false;
    // }
    if(data && data.length > 0) {
      return data.some((x) => {
        const isAnswerValid =
          x.answer &&
          (x.answer !== "" || (Array.isArray(x.answer) && x.answer.length > 0));
        const isAnswerListValid =
          Array.isArray(x.answerList) && !x.answerList.every((y) => y === "");
        return isAnswerValid || isAnswerListValid;
      });
    } else {
      return false;
    }
  }

  isAllEmpty(answerList: any[]): boolean {
    if(answerList) {
      return answerList.every((value) => value === "");
    } else {
      return true;
    }
  }

  isRowEmpty(answerList: any[]): boolean {
    if(answerList) {
      return answerList.every((value) => value === "");
    } else {
      return true;
    }
  }

  isValid(i, val, portletDetails, valData): boolean {
    if (
      this.count > 0 &&
      this.id != "" &&
      (portletDetails.portletId != this.id || this.validDataCount == 1)
    ) {
      this.id = "";
      this.count = 0;
      if(this.validDataCount == 1) {
        return false;
      }
    }
    if(valData.rowHeader && valData.rowHeader.length == 1) {
      return true;
    } else {
      if(i > 0 && this.count == 0) {
        if(val[i].question == val[i - 1].question) {
          this.id = portletDetails.portletId;
          this.count = 1;
          return true;
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
  }

  // isValidTwo(i, val, portletDetails): boolean {
  //   if (this.countTwo > 0 && (this.idTwo != "" && portletDetails.portletId != this.idTwo)) {
  //     this.idTwo = "";
  //     this.countTwo = 0;
  //   }
  //   if(i > 0 && this.countTwo == 0) {
  //     if(val[i].question == val[i - 1].question) {
  //       this.idTwo = portletDetails.portletId;
  //       this.countTwo = 1;
  //       return true
  //     }
  //     else {
  //       return false
  //     }
  //   }
  //   else {
  //     return false
  //   }
  // }

  // isRowValid(rowHeader): boolean {
  //   return rowHeader && rowHeader.length == 1;
  // }
}
