import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { DepositModel } from '../../../models/deposit-model';
import { SharedService } from '../../../services/shared.service';
import moment from 'moment';
import { BarcodeComponent, CommonDropdownModel, CommonMethod } from 'pck-general-components';
import { DatePipe } from '@angular/common';
import { AppointmentdetailModel } from '../../../models/appointmentdetail-model';
import { DepositService } from '../../../services/deposit-service';

@Component({
  selector: 'acc-deposit-print',
  templateUrl: './deposit-print.component.html',
  styleUrls: ['./deposit-print.component.scss']
})
export class DepositPrintComponent implements OnInit {
  @ViewChild("printelement", { static: false }) printelement: ElementRef;
  @ViewChild("printreportheader", { static: false }) reportheader: ElementRef;
  @ViewChild("printreportFooter", { static: false }) reportfooter: ElementRef;
  @ViewChild("barCode", { static: false }) barcode: BarcodeComponent;

  @Input() item: DepositModel;
  @Input() facilityPrintRecord: any;
  @Input() jsonvalue: any;
  @Input() consultant: boolean = true;
  @Input() depositId: any;

  currencyhexCode: string;
  isSign: boolean = false;
  SignatureImageSing: any;
  facilityImage: any;
  SignatureDoctor: any;
  specialityName: string;
  doctorDegree: any;
  designationName: string;
  designationData: any;
  specialityData: any;
  patentPrifexData: any;
  appointmentDetail: AppointmentdetailModel;
  DoctorItems: CommonDropdownModel[] = [];
  cityList: CommonDropdownModel[] = [];
  statList: CommonDropdownModel[] = [];
  countryList: CommonDropdownModel[] = [];
  depositTypeData: CommonDropdownModel[] = [];
  zipcode: any;
  facilityAddress: string;
  printnow: boolean = false;
  barcodeVal = "123456789012345678901234567890";
  footerImage: any;
  depositeType: any;

  constructor(
    public sanitizer: DomSanitizer,
    private sharedService: SharedService,
    public common: CommonMethod,
    public datepipe: DatePipe,
    public depositService: DepositService
  ) { }

  ngOnInit(): void {
    this.sharedService.fetchOdataDesignation("", "").then((response: any) => {
      this.designationData = response.value
    });

    this.sharedService.getspecialitylist("", "").then((response: any) => {
      this.specialityData = response.value;
    });
    this.sharedService.getCountryList("", "")
      .then((response: any) => {
        this.countryList = response.value;
      });

    this.sharedService.getStateList("", "")
      .then((response: any) => {
        this.statList = response.value;
      });
    this.sharedService.getStatetViseCityList("", "")
      .then((response: any) => {
        this.cityList = response.value;
      });

    this.sharedService.geaccoutingList("DOCTOR").then((response: any) => {
      this.DoctorItems = response;
    });

    this.sharedService.getprefix("prefixType eq 'GEENRALPREFIX'", "").then((response: any) => {
      this.patentPrifexData = response.value;
    });

    this.depositService.fetch_Enum('DepositType').then((response) => {
      this.depositTypeData = response;
      // this.itemDeposit.depositType = this.depositTypeData[0]?.id;
    });
  }

  depositData(depositId): Promise<any> {
    return new Promise((resolve, reject) => {

      this.depositService.getDeposit(depositId).then(
        (response) => {
          if(response) {
            this.item = response;
            if(this.item.depositPaymentDetails) {
              this.item.depositPaymentDetails = this.item.depositPaymentDetails.sort((n1, n2) => {
                if(n1["code"] > n2["code"]) {
                  return 1;
                }
                if(n1["code"] < n2["code"]) {
                  return -1;
                }
                return 0;
              });
              this.item.depositPaymentDetails.forEach(element => {
                // var datatest = moment.utc(element.paidDate).local().format();
                // element.paidDate = this.datepipe.transform(datatest, this.common.dateTimepipeFormat);

                var datatest = moment(element.paidDate)  // keep the date
                  .set({
                    hour: moment().hour(),
                    minute: moment().minute(),
                    second: moment().second()
                  })
                  .format("YYYY-MM-DD hh:mm A");

                element.paidDate = datatest;
              });
            }
            this.depositeType = this.depositTypeData.find(x => x.id == this.item.depositType).displayName;
            this.barcode ? this.barcode.generateBarcode(response.code) : "";
            this.barcodeVal = response.code;
            //var datatest = moment.utc(this.item.depositDate).local().format();
            var datatest = moment(this.item.depositDate)  // keep the date
              .set({
                hour: moment().hour(),
                minute: moment().minute(),
                second: moment().second()
              })
              .format("YYYY-MM-DD hh:mm A");

            //this.item.depositDate = this.datepipe.transform(datatest, this.common.dateTimepipeFormat);
            this.item.depositDate = datatest;
            this.GetPatientDetail(this.item.patientId).then(() => {
              this.appointmentAllData(this.item.appointmentId).then((facilityIdresponse) => {
                this.onselectFacilityId(facilityIdresponse).then(() => {
                  setTimeout(() => {
                    resolve(this.printelement.nativeElement.innerHTML);
                  }, 500);

                });
              });
            });

            this.sharedService.getEmployee(this.item.depositBy).then((response) => {
              console.log(response);

              if(response?.employeeProfessionalDetail.designation === "00000000-0000-0000-0000-000000000000" || response.employeeProfessionalDetail.designation == undefined) {
                this.designationName = "";
              }
              else {
                if (this.designationName)
                  this.designationName = this.designationData.find((x) => x.id === response.employeeProfessionalDetail.designation) ? this.designationData.find((x) => x.id === response.employeeProfessionalDetail.designation).displayName : "";
              }

              if(response.employeeEducationDetail.length > 0) {
                this.doctorDegree = "";
                response.employeeEducationDetail.forEach(element => {
                  this.doctorDegree += element.degree + ', ';
                });
                this.doctorDegree = this.doctorDegree.slice(0, -2);
              }

              if(response.employeeProfessionalDetail.specialityId === "00000000-0000-0000-0000-000000000000" || undefined) {
                this.specialityName = "";
              }
              else {
                if(this.specialityData) {
                  this.specialityName = this.specialityData.find((x) => x.id === response.employeeProfessionalDetail.specialityId) ? this.specialityData.find((x) => x.id === response.employeeProfessionalDetail.specialityId).displayName : "";
                }
              }

              var Signature = response.employeeBiometrics ? response.employeeBiometrics.find(x => x.biometricsType == "SIGNATURE") : undefined;
              if(Signature) {
                var SignaturePath = JSON.parse(Signature.filePath)
                if(SignaturePath.ImagePath) {
                  this.isSign = true;
                  this.SignatureDoctor = SignaturePath.ImagePath;
                  this.SignatureImageSing = this.sanitizer.bypassSecurityTrustUrl(this.SignatureDoctor);
                } else
                  this.isSign = false;
              }
            });


          } else {
            resolve(null);
          }
        }).catch((reason) => {
          console.log(reason);
          resolve(null);
        });
    });
  }

  GetPatientDetail(patientId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedService.getPatientregistration(patientId).then((response) => {
        this.common.generateAddressFromObject(response["patientContactDetail"]).then((add) => {
          this.item.address = add.trim();
        });
        var patientPrifex = this.patentPrifexData.find(x => x.id == response.patregi.patientprefixId);
        if(patientPrifex && response["patregi"].firstName) {
          this.item.firstName = patientPrifex.displayName + " " + response["patregi"].firstName;
        } else {
          this.item.firstName = response["patregi"].firstName;
        }
        this.item.lastName = response["patregi"].lastName;
        if (response["patregi"].middleName)
          this.item.middleName = response["patregi"].middleName;
        this.item.gender = response["patregi"].gender;
        this.item.dob = response["patregi"].dob;
        if(this.item.gender) {
          this.item.gender = this.common.CalculateAgeGender(this.item.dob, this.item.gender);
        }
        // Patient search input binds to `motherCrNo`; show the patient name, not the UHID code.
        this.item.displayCode = response["patregi"].code;
        this.item.motherCrNo = (
          (response["patregi"].firstName || "") + " " + (response["patregi"].lastName || "")
        ).trim();
        this.item.mobileNo = response["patientContactDetail"].mobileNo;

        //  add = street + ' ' + houseNumber + ' ' + location + ' ' + address;

        //this.item.address = add;
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
        if (response)
          resolve();
      }).catch((reason) => {
        console.log(reason);
        resolve();
      });
    });
  }

  appointmentAllData(appointmentid): Promise<string> {
    return new Promise((resolve, reject) => {
      var facilityid;
      this.sharedService.getVisitEntryOdata("refId in(" + appointmentid + ")", "id,Code,name,displayName,createdAt,facilityId,doctorId,patientId").then((visitResponse: any) => {
        this.appointmentDetail = visitResponse.value;

        this.item.doctor = this.DoctorItems.find((x) => x.id === this.appointmentDetail[0].doctorId) ? this.DoctorItems.find((x) => x.id === this.appointmentDetail[0].doctorId).displayName : "";

        this.appointmentDetail[0].appointmentDate = this.datepipe.transform(this.appointmentDetail[0].createdAt, this.common.datepipeFormat);
        facilityid = this.appointmentDetail[0].facilityId;
        resolve(facilityid);
      }).catch((reason) => {
        console.log(reason);
        resolve(null);
      });

    });
  }

  onselectFacilityId(id): Promise<void> {
    return new Promise(resolve => {
      this.sharedService.getFacility(id).then(
        (response) => {
          this.facilityPrintRecord = response;
          if(this.facilityPrintRecord.basecurrencyid) {
            if(response.base64LogoString != null) {
              this.facilityPrintRecord.facilityLogo = this.sanitizer.bypassSecurityTrustUrl(response.base64LogoString);
            }

            if(response.base64LetterHead) {
              this.facilityImage = this.sanitizer.bypassSecurityTrustUrl(response.base64LetterHead);
            } else {
              this.facilityImage = '';
            }

            var countryid = response.facilityAddress.country;
            var cityid = response.facilityAddress.city;
            var stateId = response.facilityAddress.state;

            this.facilityPrintRecord.country = this.countryList.find(x => x.id === countryid) ? this.countryList.find(x => x.id === countryid).displayName : "";


            var state = this.statList.find(x => x.id === stateId);
            if(state) {
              this.facilityPrintRecord.state = state.displayName;
            }
            else {
              this.facilityPrintRecord.state = "";
            }

            var city = this.cityList.find(x => x.id === cityid);
            if(city) {
              this.facilityPrintRecord.city = city.displayName;
            }
            else {
              this.facilityPrintRecord.city = "";
            }

            this.zipcode = this.facilityPrintRecord.facilityAddress.zipcode;
            console.log("facility record :" + this.facilityPrintRecord);
            this.facilityAddress = this.sanitizer.bypassSecurityTrustUrl(this.facilityPrintRecord.facilityLogo) + "#,#" + this.facilityPrintRecord['displayName'] + "#,#" + this.facilityPrintRecord.facilityAddress['addressLine1'] + this.facilityPrintRecord.facilityAddress['addressLine2'] + this.facilityPrintRecord.city + this.zipcode + this.facilityPrintRecord.state + this.facilityPrintRecord.country + "#,#" + this.facilityPrintRecord.facilityAddress['phoneNumber1'] + "#,#" + this.facilityPrintRecord.facilityAddress['emailId'];
            this.printnow = true;

            if(this.facilityPrintRecord.base64FooterHead) {
              this.footerImage = this.sanitizer.bypassSecurityTrustUrl(this.facilityPrintRecord.base64FooterHead);
            } else {
              this.footerImage = '';
            }

            resolve();
          }
        }).catch((reason) => {
          console.log(reason);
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
