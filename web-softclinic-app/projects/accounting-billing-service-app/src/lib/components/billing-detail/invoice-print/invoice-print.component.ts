import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnInit, Output, Pipe, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { BarcodeComponent, CommonDropdownModel, CommonMethod, FormValidationService, ModeOfPayment, PreviewService, ResourceTranslationService } from 'pck-general-components';
import { InvoiceMaster } from '../../../models/invoice-master';
import { InvoiceServiceItemDetail } from '../../../models/invoice-service-item-detail';
import { BillingService } from '../../../services/billing-service';
import { SettlementService } from '../../../services/settlement-service';
import { SharedService } from '../../../services/shared.service';
import jwt_decode from "jwt-decode";
import { ActivatedRoute, Router } from '@angular/router';
import { AppointmentdetailModel } from '../../../models/appointmentdetail-model';
import moment from 'moment';
import { DepositService } from '../../../services/deposit-service';
import { map } from 'rxjs/operators';
import { id } from 'date-fns/locale';

@Component({
  selector: 'acc-invoice-print',
  templateUrl: './invoice-print.component.html',
  styleUrls: ['./invoice-print.component.scss']
})
export class InvoicePrintComponent implements OnInit {
  @ViewChild("printelement", { static: false }) printelement: ElementRef;
  @ViewChild("pageheader", { static: false }) pageheader: ElementRef;
  @ViewChild("printreportheader", { static: false }) reportheader: ElementRef;
  @ViewChild("printreportFooter", { static: false }) reportfooter: ElementRef;
  @ViewChild("barCode", { static: false }) barcode: BarcodeComponent;

  @Input() item: InvoiceMaster;
  @Input() facilityPrintRecord: any;
  @Input() itemservice: InvoiceServiceItemDetail;
  @Output() OnCancelClick: EventEmitter<any> = new EventEmitter<any>();
  @Input() settlementPayment: ModeOfPayment[] = [];
  @Input() invoiceServiceItemList: InvoiceServiceItemDetail[] = [];
  @Input() totalAmount: number = 0;
  @Input() amountPaid: number = 0;
  @Input() age: number = 0;
  @Input() currentdate: any;
  @Input() totalBillAmount: number = 0;
  @Input() consultant: boolean = true;

  //paymentType: string;
  @Input() receiptNo: string;
  @Input() receiptDateTime: string;
  @Input() invoiceByDisplay: string;
  invoiceServiceDetails = [];
  invoiceServiceGroupDetails = [];
  payentDetails = [];
  appointmentDetail: AppointmentdetailModel;
  totalDepositAmount: number = 0;
  totalRefundAmount: number = 0;

  @Input() DoctorItems: any;
  filteredServiceData: any;
  cityList: CommonDropdownModel[] = [];

  statList: CommonDropdownModel[] = [];

  CurrencyList: any = [];

  countryList: CommonDropdownModel[] = [];
  totalAmountInWords: string | void;
  printnow: boolean = false;
  count: number = 0;
  intervalid: any;
  whole: string = "";
  testUTC: any;
  content: string;
  patentPrifexData: any;
  @Input() jsonvalue: any;
  discount: number;
  discoutinpercentage: string = "Discount";
  dueAmount: number;
  currencyhexCode: string;
  currencyIcon: string;
  currencyList: any = [];
  barcodeVal = "123456789012345678901234567890";
  @Input() invoiceId: any;
  facilityAddress: string;
  currencyData: CommonDropdownModel[] = [];

  currencyId: any;
  zipcode: any;
  facilityImage: any;
  isSign: boolean = false;
  SignatureDoctor: any;
  SignatureImageSing: any;
  specialityName: string;
  doctorDegree: any;
  designationName: string;
  designationData: any;
  specialityData: any;

  itemData: CommonDropdownModel[] = [];
  currencySign: any;
  currencysymbol: any;

  currencyPipeString: string;
  formatedOutputValue: string;
  FacilityList: any;
  FacilityListBycurrency: any;
  getcurrency: any;
  currencyfetch: any;

  constructor(public previewService: PreviewService,
    public datepipe: DatePipe,
    private sharedService: SharedService,
    public billingService: BillingService,
    public settlementService: SettlementService,
    public sanitizer: DomSanitizer,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private _decimalPipe: DecimalPipe,
    private currencyPipe: CurrencyPipe,
    private depositService: DepositService
  ) {
  }
  ngOnInit() {
    this.testUTC = new Date().getTimezoneOffset();
    this.currentdate = this.datepipe.transform(new Date(), this.common.dateTimepipeFormat);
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

    // this.sharedService.geaccoutingList("DOCTOR").then((response: any) => {
    //   this.DoctorItems = response;
    // });

    this.sharedService.getprefix("prefixType eq 'GEENRALPREFIX'", "").then((response: any) => {
      this.patentPrifexData = response.value;
    });
    this.BindMasterData();
  }

  printinvoice(id, location?, isprint?): string {
    this.totalAmount = 0;
    this.totalBillAmount = 0;
    this.dueAmount = 0;
    this.invoiceServiceDetails = [];
    this.invoiceServiceGroupDetails = [];
    var invoiceId = id;
    if(invoiceId != undefined) {
      this.billingService.getInvoice(invoiceId).then(
        (response) => {
          this.item = response;
          if(this.item?.invoicePaymentDetails) {
            this.item?.invoicePaymentDetails.forEach(element => {
              var datatest = moment.utc(element.paidDate).local().format();
              element.paidDate = this.datepipe.transform(datatest, this.common.dateTimepipeFormat);
              this.totalAmount = this.totalAmount + element.receivedAmount;
            });
          }
          var serviceAmount = 0;
          this.item.invoiceServiceDetails.forEach(element => {

            this.totalBillAmount = this.totalBillAmount + element.totalAmount;
          });

          var datatest = moment.utc(this.item.invoiceDatetime).local().format();
          this.item.invoiceDatetime = this.datepipe.transform(datatest, this.common.dateTimepipeFormat);
          this.GetPatientDetail(this.item.patientId);

          if(this.item.invoiceServiceDetails) {
            this.item.allPay = true;
            this.item.invoiceServiceDetails.forEach(async element => {
              var serviceIds = element.invoiceServiceItemDetails.map(k => k.serviceId);
              var servicegrouptotalamount = 0;
              var servicegroupname = "";
              var serviceGPTotal = "";
              await this.BindServiceData(serviceIds);
              // .then(() => {
              element.invoiceServiceItemDetails.forEach(x => {
                x.serviceDate = this.datepipe.transform(x.serviceDate, this.common.datepipeFormat);
                if(this.filteredServiceData.length > 0) {
                  x.serviceId = this.filteredServiceData.find((y) => y.id === x.serviceId) ? this.filteredServiceData.find((y) => y.id === x.serviceId).displayName : "";
                } else {
                  x.serviceId = this.itemData.find((y) => y.id === x.serviceId) ? this.itemData.find((y) => y.id === x.serviceId).displayName : "";
                }
                servicegrouptotalamount += Number(x.amount);
                x.serviceGroupName = element.serviceGroupName;
                this.invoiceServiceDetails.push(x);

              });
              // }

              element.serviceGroupTotalAmount = element.serviceGroupName + " Total: " + this._decimalPipe.transform(Number(servicegrouptotalamount), "1.2-2");
              serviceGPTotal = element.serviceGroupTotalAmount;
              this.invoiceServiceGroupDetails.push({ serviceGroupName: servicegroupname, total: serviceGPTotal });
            });


          }
          this.sharedService.getVisitEntryOdata("refId in(" + this.item.appointmentId + ")", "id,Code,name,displayName,createdAt,facilityId,doctorId,patientId").then((visitResponse: any) => {
            this.appointmentDetail = visitResponse.value;
            this.item.doctor = this.DoctorItems.find((x) => x.id === this.appointmentDetail[0].doctorId) ? this.DoctorItems.find((x) => x.id === this.appointmentDetail[0].doctorId).displayName : "";
            this.appointmentDetail.appointmentDate = this.datepipe.transform(this.appointmentDetail[0].appointmentDate, this.common.datepipeFormat);
            this.onselectFacilityId(this.appointmentDetail.facilityId);
          });
        });
    }
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.invoiceByDisplay = decoded.idp;
    if (this.item.invoiceDiscount.discountType.toString() == "Header") {
      this.discoutinpercentage = this.discoutinpercentage + "(" + this.item.invoiceDiscount.discountValue + "%)";
      this.discount = this.item.invoiceDiscount.discountAmount;
    } else {
      this.discount = this.item.invoiceDiscount.discountAmount;
    }
    this.totalBillAmount = this.totalBillAmount + this.item.invoiceDiscount.discountAmount;
    this.dueAmount = this.totalBillAmount - this.totalAmount - this.item.invoiceDiscount.discountAmount;
    var htmlData = this.printelement.nativeElement.innerHTML;
    return this.printelement.nativeElement.innerHTML;
  }

  private BindServiceData(serviceIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getserviceslist("id in( " + serviceIds + ")", "serviceSynonymName,id,name,displayName"),
        this.sharedService.getitemlist("id in (" + serviceIds + ")", "id,name,displayName"),
        this.sharedService.getBaseCurrencyList("", "id,name,displayName,symbol"),
        this.sharedService.getappointmentdetailByFacilityList("", "facilityId"),
      ]).then(function (response: any) {
        current.filteredServiceData = response[0].value;
        current.filteredServiceData.forEach(element => {
          element.name = element.serviceSynonymName;
          element.displayName = element.serviceSynonymName;
        });
        current.itemData = response[1].value;
        current.CurrencyList = response[2].value;
        current.getcurrency = response[3].value;
        console.log(current.getcurrency)
        resolve();
      });
    });
  }

  invoiceData(invoiceId: string, pageType: string, actionType: string, printType: string): Promise<any> {
    return new Promise((resolve, reject) => {

      this.totalAmount = 0;
      this.totalBillAmount = 0;
      this.invoiceServiceDetails = [];
      this.invoiceServiceGroupDetails = [];
      this.billingService.getInvoice(invoiceId).then(
        async (response) => {
          if(response) {
            this.item = response;

            this.barcode ? this.barcode.generateBarcode(response.code) : "";
            this.barcodeVal = response.code;
            if(this.item?.invoicePaymentDetails) {
              this.item?.invoicePaymentDetails.forEach(element => {
                var datatest = moment.utc(element.paidDate).local().format();
                element.paidDate = this.datepipe.transform(datatest, this.common.datepipeFormat);
                if(element.paymentType == "EWALLET") {
                  element.paymentType = "E-WALLET";
                }
                this.totalAmount = this.totalAmount + element.receivedAmount;
              });
            }
            var serviceAmount = 0;
            var appointmentWiseDiscount = 0;
            await this.billingService.getAppoimentdata(this.item.appointmentId).then(
              (appresponse) => {
                this.item.invoiceServiceDetails = [];
                appresponse.forEach(apelement => {
                  apelement.invoiceServiceDetails.forEach(element => {
                    this.item.invoiceServiceDetails.push(element);
                  });
                  appointmentWiseDiscount = appointmentWiseDiscount + apelement.invoiceDiscount.discountAmount;
                });
                this.item.invoiceServiceDetails.forEach(element => {
                  if (element.invoiceServiceItemDetails) {
                    element.invoiceServiceItemDetails.forEach(childelement => {
                      serviceAmount = serviceAmount + childelement.amount;
                    })
                  }
                  this.totalBillAmount = this.totalBillAmount + element.totalAmount;
                });
              });
            if(serviceAmount > 0) {
              this.totalBillAmount = serviceAmount;
            }
            if(appointmentWiseDiscount) {
              this.dueAmount = Number((this.totalBillAmount - this.totalAmount).toFixed(2)) - appointmentWiseDiscount;
              this.item.invoiceDiscount.discountAmount = appointmentWiseDiscount;
            }
            else {
              this.dueAmount = this.totalBillAmount - this.totalAmount;
            }
            this.totalDepositAmount = 0;
            this.totalRefundAmount = 0;

            await this.depositService.getDepositPaymentDetails(this.item.appointmentId).then((depositResponse) => {
              depositResponse.forEach(element => {
                element.depositPaymentDetails.forEach(depositPayment => {
                  this.totalDepositAmount = this.totalDepositAmount + depositPayment.receivedAmount;
                });
              });
            });
            this.totalRefundAmount = this.totalDepositAmount - this.totalBillAmount - this.totalAmount;
            if(this.totalRefundAmount > this.totalBillAmount) {
              this.dueAmount = 0;
            } else {
              this.dueAmount = this.dueAmount - this.totalDepositAmount;
            }

            var datatest = moment.utc(this.item.invoiceDatetime).local().format();
            this.item.invoiceDatetime = this.datepipe.transform(datatest, this.common.dateTimepipeFormat);
            if(this.item.invoiceServiceDetails) {
              this.item.allPay = true;
              this.item.invoiceServiceDetails.forEach(async element => {
                var serviceIds = element.invoiceServiceItemDetails.map(k => k.serviceId);
                var servicegrouptotalamount = 0;
                var servicegroupname = "";
                var serviceGPTotal = "";

                await this.BindServiceData(serviceIds);
                // .then(() => {
                element.invoiceServiceItemDetails.forEach(x => {
                  x.serviceDate = this.datepipe.transform(x.serviceDate, this.common.datepipeFormat);
                  if(this.filteredServiceData.length > 0) {
                    x.serviceId = this.filteredServiceData.find((y) => y.id === x.serviceId) ? this.filteredServiceData.find((y) => y.id === x.serviceId).displayName : "";
                  } else {
                    x.serviceId = this.itemData.find((y) => y.id === x.serviceId) ? this.itemData.find((y) => y.id === x.serviceId).displayName : "";
                  }
                  servicegrouptotalamount += Number(x.amount);
                  x.serviceGroupName = element.serviceGroupName;
                  this.invoiceServiceDetails.push(x);
                });


                this.invoiceServiceDetails.sort((a, b) => (a.serviceId < b.serviceId ? -1 : 1));
                // })
                if(this.item?.invoicePaymentDetails) {
                  this.currencySign = this.CurrencyList?.find(x => x.id == this.item?.invoicePaymentDetails[0]?.currencyId)?.symbol;
                  if(this.currencySign) {
                    this.currencysymbol = this.currencySign;
                  } else {
                    var fid = this.getcurrency.map(x => x.facilityId)[0]
                    this.getcurrencyData(fid)
                      .then(() => {
                        var basecurrencyId = this.FacilityList.map(x => x.basecurrencyid)[0]
                        this.sharedService.getBaseCurrencyList("id eq(" + basecurrencyId + ")", "symbol").then((response: any) => {
                          this.currencysymbol = response.value[0].symbol;
                        });
                      })
                  }
                }

                servicegroupname = element.serviceGroupName;
                var amount_symbol = '';
                if(this.currencySign) {
                  amount_symbol = this.currencyPipe.transform(Number(servicegrouptotalamount), this.currencySign, 'symbol', '1.2-2');
                } else {
                  amount_symbol = this._decimalPipe.transform(Number(servicegrouptotalamount), "1.2-2")
                }

                element.serviceGroupTotalAmount = element.serviceGroupName + " Total: " + amount_symbol;
                serviceGPTotal = element.serviceGroupTotalAmount;
                this.invoiceServiceGroupDetails.push({ serviceGroupName: servicegroupname, total: serviceGPTotal });
                this.invoiceServiceGroupDetails.sort((a, b) => (a.serviceGroupName < b.serviceGroupName ? -1 : 1));


              });
            }
            // // this.GetPatientDetail(this.item.patientId).then(() => {
            // //   this.appointmentAllData(this.item.appointmentId).then((facilityIdresponse) => {
            // //     this.onselectFacilityId(facilityIdresponse).then(() => {
            // //       setTimeout(() => {
            // //         resolve(this.printelement.nativeElement.innerHTML);
            // //       }, 500);

            // //     });
            // //   });
            // // });
            this.billingService.pdfServiceGenerate(this.item.id, pageType, actionType, printType).then((response) => {
              resolve(response);
            });

            this.sharedService.getEmployee(this.item.invoiceBy).then((response) => {
              if(response) {
                if(response?.employeeProfessionalDetail?.designation === "00000000-0000-0000-0000-000000000000" || response?.employeeProfessionalDetail?.designation == undefined) {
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
              }
            });
          } else {
            resolve(null);
          }
        }).catch((reason) => {
          resolve(null);
        });
    });
  }


  appointmentAllData(appointmentid): Promise<string> {
    return new Promise((resolve, reject) => {
      var facilityid;
      // this.sharedService.getAppointment(appointmentid).then((appointresponse: any) => {
      this.sharedService.getVisitEntryOdata("refId in(" + appointmentid + ")", "id,Code,name,displayName,createdAt,facilityId,doctorId,patientId").then((visitResponse: any) => {
        this.appointmentDetail = visitResponse.value;

        this.item.doctor = this.DoctorItems.find((x) => x.id === this.appointmentDetail[0].doctorId) ? this.DoctorItems.find((x) => x.id === this.appointmentDetail[0].doctorId).displayName : "";

        this.appointmentDetail[0].appointmentDate = this.datepipe.transform(this.appointmentDetail[0].createdAt, this.common.datepipeFormat);
        facilityid = this.appointmentDetail[0].facilityId;
        //this.onselectFacilityId(this.appointmentDetail.facilityId);
        resolve(facilityid);
      }).catch((reason) => {
        console.log(reason);
        resolve(null);
      });

    });
  }
  printin(location?: any, isprint?: boolean): string {
    this.intervalid = setInterval(() => {
      this.count = this.count + 1;
      if(this.printnow == true) {
        this.formValidationService.cleartoastr();
        window.onafterprint = function() {
          window.location.href = "/accounts/mainbilling";
        };
        this.content = this.printelement.nativeElement.innerHTML;
        var title = this.item.code + "_" + this.item.firstName + "_" + this.item.lastName;
        if(isprint) {
          return this.content     //   this.previewService.show(this.content, title, "", "", "", "", "", isprint);
        } else {
          return this.content      //    this.previewService.show(this.content, title, "", "", "", "", "");
        }
        this.DestroyInterval();
      }
    }, 1500);
    return this.content
  }

  public DestroyInterval() {
    if(this.intervalid || this.count > 5) {
      clearInterval(this.intervalid);
    }
  }

  public onselectFacilityId(id): Promise<void> {
    return new Promise(resolve => {
      this.sharedService.getFacility(id).then(
        (response) => {
          this.facilityPrintRecord = response;
          if(this.facilityPrintRecord?.basecurrencyid) {
            if(response.base64LogoString != null) {
              this.facilityPrintRecord.facilityLogo = this.sanitizer.bypassSecurityTrustUrl(response.base64LogoString);
            }

            //response.base64LetterHead = response.base64LogoString;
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
            resolve();
          }
        }).catch((reason) => {
          console.log(reason);
          resolve();
        });

    });
  }

  GetPatientDetail(patientId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedService
        .getPatientregistration(patientId)
        .then((response) => {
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
          this.item.motherCrNo = response["patregi"].code;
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

  public print(e) {
  }

  convertNumberToWords(amount) {
    var words = new Array();
    words[0] = '';
    words[1] = 'One';
    words[2] = 'Two';
    words[3] = 'Three';
    words[4] = 'Four';
    words[5] = 'Five';
    words[6] = 'Six';
    words[7] = 'Seven';
    words[8] = 'Eight';
    words[9] = 'Nine';
    words[10] = 'Ten';
    words[11] = 'Eleven';
    words[12] = 'Twelve';
    words[13] = 'Thirteen';
    words[14] = 'Fourteen';
    words[15] = 'Fifteen';
    words[16] = 'Sixteen';
    words[17] = 'Seventeen';
    words[18] = 'Eighteen';
    words[19] = 'Nineteen';
    words[20] = 'Twenty';
    words[30] = 'Thirty';
    words[40] = 'Forty';
    words[50] = 'Fifty';
    words[60] = 'Sixty';
    words[70] = 'Seventy';
    words[80] = 'Eighty';
    words[90] = 'Ninety';
    amount = amount.toString();
    var atemp = amount.split(".");
    var number = atemp[0].split(",").join("");
    var n_length = number.length;
    var words_string = "";
    if(n_length <= 9) {
      var n_array = new Array(0, 0, 0, 0, 0, 0, 0, 0, 0);
      var received_n_array = new Array();
      for(var i = 0; i < n_length; i++) {
        received_n_array[i] = number.substr(i, 1);
      }
      for(var i = 9 - n_length, j = 0; i < 9; i++, j++) {
        n_array[i] = received_n_array[j];
      }
      for(var i = 0, j = 1; i < 9; i++, j++) {
        if(i == 0 || i == 2 || i == 4 || i == 7) {
          if(n_array[i] == 1) {
            n_array[j] = 10 + Number(n_array[j]);
            n_array[i] = 0;
          }
        }
      }
      var value;
      for(var i = 0; i < 9; i++) {
        if(i == 0 || i == 2 || i == 4 || i == 7) {
          value = n_array[i] * 10;
        } else {
          value = n_array[i];
        }
        if(value != 0) {
          words_string += words[value] + " ";
        }
        if ((i == 1 && value != 0) || (i == 0 && value != 0 && n_array[i + 1] == 0)) {
          words_string += "Crores ";
        }
        if ((i == 3 && value != 0) || (i == 2 && value != 0 && n_array[i + 1] == 0)) {
          words_string += "Lakhs ";
        }
        if ((i == 5 && value != 0) || (i == 4 && value != 0 && n_array[i + 1] == 0)) {
          words_string += "Thousand ";
        }
        if (i == 6 && value != 0 && (n_array[i + 1] != 0 && n_array[i + 2] != 0)) {
          words_string += "Hundred ";
        } else if(i == 6 && value != 0) {
          words_string += "Hundred ";
        }
      }
      words_string = words_string.split("  ").join(" ");
    }
    return words_string;
  }

  withDecimal(n) {
    var currencydisplay = "";
    var currency: any;

    if(this.item?.invoicePaymentDetails?.length > 0 && this.item?.invoicePaymentDetails[0]?.currencyId != null && this.item?.invoicePaymentDetails[0]?.currencyId != undefined) {
      this.currencyId = this.item?.invoicePaymentDetails[0]?.currencyId;
      currency = this.currencyData.find(x => x.id == this.currencyId);
    }
    else {
      this.currencyId = this.facilityPrintRecord?.basecurrencyid;
      currency = this.currencyData.find(x => x.id == this.currencyId);
    }
    var nums = n.toString().split('.')
    this.whole = this.convertNumberToWords(nums[0])
    if(nums.length == 2) {
      if(nums[1].length == 1) {
        nums[1] = nums[1] * 10;
      }
      var fraction = this.convertNumberToWords(nums[1]);
      this.whole = fraction ? this.whole + ' And ' + fraction + 'Paisa' : this.whole;
      currencydisplay = currency ? this.whole + " " + currency.displayName : this.whole + ' And ' + fraction + 'Only';
      return currencydisplay;
    } else {
      if(this.whole != "" || this.whole != null) {
        currencydisplay = currency ? this.whole + " " + currency.displayName : this.whole;
        return currencydisplay
      } else {
        currencydisplay = currency ? this.whole + " " + currency.displayName : this.whole;
        return currencydisplay;
      }
    }
  }

  public headerData() {
    return this.reportheader.nativeElement.innerHTML;
  }

  public footerData() {
    return this.reportfooter.nativeElement.innerHTML;
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getcurrencylist("", "")
      ]).then(function (response) {
        current.currencyData = response[0].value;
        resolve();
      });
    });
  }

  private getcurrencyData(fid): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getFacilityList("id in(" + fid + ")", "basecurrencyid"),
      ]).then(function (response) {
        current.FacilityList = response[0].value;
        resolve();
      });
    });
  }




}
