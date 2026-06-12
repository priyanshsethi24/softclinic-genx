import { Component, HostListener, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { InvoiceDetailItemComponent } from '../cancellation/invoice-detail-item/invoice-detail-item.component';
import { ButtonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, MatSelectComponent, ModeOfPayment, PaymentModeComponent, PaymentService, PaymentwithOptionComponent, ResourceTranslationService } from 'pck-general-components';
import { CancellationItemComponent } from '../cancellation/cancellation-item/cancellation-item.component';
import { InvoiceDetailModel } from '../../models/invoice-detail-model';
import { PatientregistrationService, PatientInfo } from 'patient-service-app';
import { PartialCancellationModel } from '../../models/partial-cacellation-model';
import { CancellationInvoiceModel } from '../../models/cancellation-invoice-model';
import { inventoryItems } from '../../models/inventoryItems-model';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CancellationService } from '../../services/cancellation-service';
import { SettlementService } from '../../services/settlement-service';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';
import { BillingService } from '../../services/billing-service';
import { SharedService } from '../../services/shared.service';
import { BankService } from '../../services/bank-service';
import { RefundReceiptModel } from '../../models/refund-receipt-model';
import moment from 'moment';
import { CancellationReceiptModel } from '../../models/cancellation-receipt-model';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';
import { InvoiceCancellationItemComponent } from './invoice-cancellation-item/invoice-cancellation-item.component';

@Component({
  selector: 'acc-invoice-cancellation',
  templateUrl: './invoice-cancellation.component.html',
  styleUrls: ['./invoice-cancellation.component.scss']
})
export class InvoiceCancellationComponent implements OnInit {
  @ViewChild('invoiceDetailItemComponent', { static: false }) invoiceDetailItemComponent: InvoiceDetailItemComponent;
  @ViewChild('cancellationItemComponent', { static: false }) cancellationItemComponent: InvoiceCancellationItemComponent;
  @ViewChild('documentTypeId', { static: true }) public documenttypeid: MatSelectComponent;
  @ViewChild("bankcontent", { static: true }) bankcontent: TemplateRef<any>;
  @ViewChild("paymentModeComponent", { static: true }) paymentComponent: PaymentwithOptionComponent;
  @ViewChild("paymentModeComponent", { static: true }) PaymentModeComponent: PaymentModeComponent;
  @ViewChild("InvoicemodalContent", { static: true }) InvoicemodalContent: TemplateRef<any>;

  Invoices: InlineEditableTableComponent;
  data: InvoiceDetailModel[] = [];
  item: PatientInfo = new PatientInfo();
  itemCancellation: PartialCancellationModel = new PartialCancellationModel();
  text: string = "Cancellation";
  step = 0;
  multi = true;
  hideToggle = false;
  invoieItem: any = [];
  SettlementInvoiceData: any = [];
  invoiceList: any = [];
  invoieDetailItem: CancellationInvoiceModel = new CancellationInvoiceModel();
  invoieDetailItemSettle: any;
  appointmentListDataByPatient: any = [];
  appid: any;
  optionArray: Array<ButtonDropdownModel> = [];
  inventoryitemarray: inventoryItems[] = [];
  isRemoveInvioce: boolean = false;
  visitNumberVisitIdDisebled: boolean = true;
  employeeId: string;
  update = this.translationService.translate("Swal.Updated");
  bankName: string;
  modalReference: NgbModalRef;
  itemPayment: ModeOfPayment = new ModeOfPayment();

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    CancellationDateTime: new FormControl("", Validators.required),
    DocumentType: new FormControl("", Validators.required),
    DocumentNo: new FormControl("", Validators.required),
    TotalAmount: new FormControl(""),
    TotalDiscount: new FormControl("", null),
    CancellationType: new FormControl("", Validators.required),
    Remarks: new FormControl("", Validators.required),
    ReceiptNo: new FormControl(null),
    ReceiptAmount: new FormControl(null),
    DisplaydocumentDate: new FormControl(null),
    CancellationTime: new FormControl(null),
    DocumentTime: new FormControl(null),
    RefundNo: new FormControl(null),
    RefundAmount: new FormControl(null),
    RefundDateTime: new FormControl(null),
    RefundTime: new FormControl(null),
    fromdate: new FormControl(null),
    todate: new FormControl(null),

    refundfg: new FormGroup({
      RefundNo: new FormControl(null),
      RefundAmount: new FormControl(null),
      refundDateTime: new FormControl(null),
      refundTime: new FormControl(null),
    })
  });

  module: string = "CANCELLATION";
  submitted = false;
  cancellationTypeData: any = [];
  documentNoData: any = [];
  documentTypeData: any = [];
  CancellationData: any = [];
  patientData: any = [];
  disabledpatientinfo: boolean;
  isZeroInvoice: boolean;
  visitId: string;
  settlementtype: string = "";
  today: Date;
  hours: string;
  configuarationData: any;
  timezoneData: any;
  totalAdjustedDepositAmount: number = 0;
  fromDate: any;
  toDate: any;

  constructor(public translationService: ResourceTranslationService,
    private cancellationService: CancellationService,
    private settlementService: SettlementService,
    private formValidationService: FormValidationService,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    private route: ActivatedRoute,
    public datepipe: DatePipe,
    private billingService: BillingService,
    private sharedservice: SharedService,
    private router: Router,
    public common: CommonMethod,
    public modalService: NgbModal,
    private bankservice: BankService,
    private paymentService: PaymentService) { }

  ngOnInit() {
    this.formGroup.controls["DisplaydocumentDate"].disable();
    this.today = new Date();
    this.hours = this.today.getHours().toString();
    var Minuts = this.today.getMinutes().toString();

    if (Number(this.hours) > 12) {
      this.hours = String(Number(this.hours) - 12);
    }
    if (Number(this.hours) < 10) {
      this.hours = "0" + this.hours;
    }
    if (Number(Minuts) < 10) {
      Minuts = "0" + Minuts;
    }
    this.fromDate = new Date().toDateString();
    this.toDate = new Date().toDateString();
    this.itemCancellation.createdAt = new Date();
    this.itemCancellation.displaycreatedAt = this.datepipe.transform(new Date(), this.common.dateTimepipeFormat);
    this.itemCancellation.refundReceipt = new RefundReceiptModel();
    this.itemCancellation.refundReceipt.refundDateTime = new Date();
    this.itemCancellation.refundReceipt.displayrefundDateTime = moment();
    this.itemCancellation.refundReceipt.refundTime = this.hours + ":" + Minuts;
    // this.itemCancellation.refundReceipt.displayrefundDateTime = this.datepipe.transform(new Date(), this.common.inputMomentDateFormat);
    this.itemCancellation.invoicePaymentDetails = Array<ModeOfPayment>();

    this.cancellationService.fetch_Enum("CancellationType").then((response: any) => {
      this.cancellationTypeData = response;
    });
    this.cancellationService.fetch_Enum("DocumentType").then((response: any) => {
      this.documentTypeData = response;
    });

    // this.route.params.subscribe((params) => {
    //   this.appid = params["appId"];
    //   var crNo = params["crNo"];
    //   var visitNumberId = params["visitNumberId"];
    //   var pid = params["patientId"];
    //   var visitTypeId = params["visitTypeId"];
    //   var facilityId = params["facilityId"];

    //   this.sharedservice.getApplicationConfigurationList("facilityId eq " + facilityId, "timezoneId").then((res) => {
    //     this.configuarationData = res;

    //     const timeZone = res.find(x => x.TimezoneId)
    //     this.sharedservice.getTimeZoneData(timeZone.TimezoneId).then((timezone) => {
    //       this.timezoneData = timezone;
    //     })
    //   });

    //   if(visitTypeId == 'PHARMACY' || visitTypeId == 'LABORATORY') {
    //     this.isRemoveInvioce = true;
    //     this.visitNumberVisitIdDisebled = true;
    //     this.employeeId = '00000000-0000-0000-0000-000000000000';
    //   }
    //   else {
    //     this.isRemoveInvioce = false;
    //     this.visitNumberVisitIdDisebled = false;
    //   }
    //   this.itemCancellation.motherCrNo = crNo;
    //   this.itemCancellation.visitTypeId = visitTypeId;
    //   this.itemCancellation.visitNumberId = visitNumberId;
    //   this.itemCancellation.facilityId = facilityId;
    //   this.disabledpatientinfo = true;
    //   this.GetPatientDetail(pid)
    //   if(this.appid) {
    //     this.onVisitNumberchange(this.appid);
    //   } else {
    //     this.onVisitNumberchange(null);
    //   }
    //   this.modelAssign();

    // });
    // if(this.appid) {
    //   this.disabledpatientinfo = true;
    // } else {
    //   this.disabledpatientinfo = false;
    // }
    // this.bindcompo();
    // this.allAccordion.openAll();
  }
  CallBackOptionBtnClick(name, event) {
    if (name === 'Save') {
      this.save(event);
    }
    else {
      this.save(event);
    }
  }

  cancellationTypeDataChange(event) {
    this.itemCancellation.cancellationReason = event;
  }
  onTextValueChange(field) {
    this.itemCancellation[field.text] = field.value;
  }
  changeSlotTime(field) {
    if (field.text == "cancellationtime") {
      this.itemCancellation.cancellationReceipt.receiptTime = field.value;
    } else {
      this.itemCancellation[field.text] = field.value;
    }
  }

  convertToTimeZone(utcDateTime: Date, offsetHours: number, offsetMinutes: number): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }

  onDateValueChange(datevalue, fieldName) {
    if (fieldName === 'FromDate') {
      this.fromDate = datevalue._d.toDateString();
      if (this.fromDate == null || this.fromDate == undefined) {
        this.fromDate = "";
      }
    }
    if (fieldName === 'ToDate') {
      this.toDate = datevalue._d.toDateString();
      if (this.toDate == null || this.toDate == undefined) {
        this.toDate = "";
      }
    }
  }

  OnInoviceModalClose(event) {
    this.modalReference.close();
    this.invoieItem = event;
    if (event !== undefined && event !== null) {
      this.setcancellationData(event);
    }
  }

  SearchInvoiceData() {
    if (!this.itemCancellation.patientId) {
      this.formValidationService.showFailerToast(this.translationService.translate("Common.MsgForSelectPatient"));
      return;
    }
    if (this.fromDate == null || this.fromDate == undefined || this.toDate == null || this.toDate == undefined) {
      this.formValidationService.showFailerToast(this.translationService.translate("Common.PleaseSelectFromAndToDate"));
      return;
    }
    this.modalReference = this.common.OpenNgbModal(this.InvoicemodalContent, false, true, null, 'lg');
  }

  async setcancellationData(data) {
    this.appid = data.appointmentId;
    this.itemCancellation.appointmentId = data.appointmentId;
    this.itemCancellation.motherCrNo = data.motherCrno;
    this.itemCancellation.visitTypeId = data.visitTypeId;
    this.itemCancellation.visitNumberId = data.visitNumberId;
    this.itemCancellation.facilityId = data.facilityId;
    this.itemCancellation.patientId = data.patientId;
    this.itemCancellation.documentId = data.id;
    this.itemCancellation.documentNo = data.code;
    this.formGroup.controls["DocumentNo"].setValue(data.code);
    this.disabledpatientinfo = true;
    this.GetPatientDetail(this.itemCancellation.patientId);
    this.configuarationData = await this.sharedservice.getApplicationConfigurationList("facilityId eq " + this.itemCancellation.facilityId, "timezoneId");
    const timeZone = this.configuarationData.find(x => x.TimezoneId)
    this.timezoneData = await this.sharedservice.getTimeZoneData(timeZone.TimezoneId);

    if (this.itemCancellation.visitTypeId == 'PHARMACY' || this.itemCancellation.visitTypeId == 'LABORATORY') {
      this.isRemoveInvioce = true;
      // this.visitNumberVisitIdDisebled = true;
      this.employeeId = '00000000-0000-0000-0000-000000000000';
    }
    else {
      this.isRemoveInvioce = false;
      // this.visitNumberVisitIdDisebled = false;
    }
    this.modelAssign();
    if (this.appid) {
      this.disabledpatientinfo = true;
    } else {
      this.disabledpatientinfo = false;
    }
    this.documenttypeid.selected = "Invoice";
    this.ontypeSelectedChange(this.documenttypeid.selected);
    if (this.itemCancellation.facilityId) {
      this.sharedservice.getfacilitylist("id eq " + this.itemCancellation.facilityId, "basecurrencyId,displayName,id,name")
        .then((response: any) => {
          this.paymentService.setCurrencyIdOnPaymentSection.next(response.value[0].basecurrencyid);
        });
    }
    // this.bindcompo();
    // this.cancellationItemComponent.addItem(data);
  }

  GetPatientDetail(patientId: string) {
    this.patientregistrationService
      .getPatientregistration(patientId)
      .then((response) => {
        var country = "";
        var state = "";
        var city = "";
        var street = response["patientContactDetail"].street ? response["patientContactDetail"].street : "";
        var houseNumber = response["patientContactDetail"].houseNumber ? response["patientContactDetail"].houseNumber : "";
        var location = response["patientContactDetail"].location ? response["patientContactDetail"].location : "";
        var address = "";
        var add = "";

        this.sharedservice.getCountryList("Id eq " + response["patientContactDetail"].countryId + "", "")
          .then((result: any) => {
            if (result.value != null && result.value.length > 0) {
              country = result.value[0].displayName;
              address = country + ',' + state + ',' + city;
            }

            add = street + ',' + houseNumber + ',' + location + ',' + address;
            this.itemCancellation.address = this.itemCancellation.mobileNo + ' ,' + add;
          });

        this.sharedservice.getStateList("Id eq " + response["patientContactDetail"].countryId + "", "")
          .then((result: any) => {
            if (result.value != null && result.value.length > 0) {
              state = result.value[0].displayName;
              address = country + ',' + state + ',' + city;
            }

            add = street + ',' + houseNumber + ',' + location + ',' + address;
            this.itemCancellation.address = this.itemCancellation.mobileNo + ' ,' + add;
          });

        this.sharedservice.getStatetViseCityList("Id eq " + response["patientContactDetail"].countryId + "", "")
          .then((result: any) => {
            if (result.value != null && result.value.length > 0) {
              city = result.value[0].displayName;
              address = country + ',' + state + ',' + city;
            }

            add = street + ',' + houseNumber + ',' + location + ',' + address;
            this.itemCancellation.address = this.itemCancellation.mobileNo + ',' + add;
          });

        this.itemCancellation.firstName = response["patregi"].firstName;
        this.itemCancellation.lastName = response["patregi"].lastName;
        this.itemCancellation.dob = response["patregi"].dob;
        this.itemCancellation.gender = response["patregi"].gender;
        // Patient search input binds to `motherCrNo`; show the patient name, not the UHID code.
        this.itemCancellation.displayCode = response["patregi"].code;
        this.itemCancellation.motherCrNo = (
          (response["patregi"].firstName || "") + " " + (response["patregi"].lastName || "")
        ).trim();
        this.itemCancellation.mobileNo = response["patientContactDetail"].mobileNo;

        add = street + ',' + houseNumber + ',' + location + ',' + address;

        this.itemCancellation.address = this.itemCancellation.mobileNo + ' ,' + add;
        this.itemCancellation.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
      });
  }
  get f() {
    return this.formGroup.controls;
  }

  get refundf() {
    var refundfG = this.formGroup.controls["refundfg"] as FormGroup;
    return refundfG.controls;
  }


  modelAssign() {
    if (this.itemCancellation === undefined) {
      this.itemCancellation = new PartialCancellationModel();
      this.itemCancellation.createdAt = new Date();
      this.itemCancellation.displaycreatedAt = this.datepipe.transform(new Date(), this.common.dateTimepipeFormat);
    }
    if (this.itemCancellation.cancellationReceipt == undefined || this.itemCancellation.cancellationReceipt == null) {
      this.itemCancellation.cancellationReceipt = new CancellationReceiptModel();
    }
    if (this.itemCancellation.refundReceipt == undefined || this.itemCancellation.refundReceipt == null) {
      this.itemCancellation.refundReceipt = new RefundReceiptModel();
      this.itemCancellation.refundReceipt.refundDateTime = new Date();
      this.itemCancellation.refundReceipt.displayrefundDateTime = moment();
      // this.itemCancellation.refundReceipt.displayrefundDateTime = this.datepipe.transform(new Date(), this.common.inputMomentDateFormat);
    }
    if (this.itemCancellation.cancellationInvoice == undefined || this.itemCancellation.cancellationInvoice == null) {
      this.itemCancellation.cancellationInvoice = [];
    }
  }

  onTotalAmountChange(data) {
    this.itemCancellation.totalAmount = data.totalAmount;
    this.itemCancellation.totalDiscount = data.totalDiscount;
    this.itemPayment.receivedAmount = this.itemCancellation.totalAmount;
    this.itemCancellation.refundReceipt.refundAmount = this.itemCancellation.totalAmount;
    this.PaymentModeComponent.invoicePayment.toBeCollected = this.itemCancellation.totalAmount;
    this.itemPayment.displayreceivedamount = this.itemCancellation.totalAmount?.toString();
    // this.onDocNoSelectedChange();
  }

  public ontypeSelectedChange(event) {
    this.itemCancellation.documentType = event;
    var name = event;
    if (name === undefined) {
      this.clearAll();
      return;
    }
    const matchingControl = this.formGroup.controls["refundfg"] as FormGroup;
    if (name === "Invoice") {
      // this.billingService.fetchOdata("visitNumberId eq '" + this.itemCancellation.visitNumberId + "'", "code,id").then((response: any) => {
      //   this.documentNoData = response.value;
      //   if(response.value.length === 0) {
      //     this.cancellationItemComponent.clearItem();
      //     this.invoiceDetailItemComponent.clearItem();
      //     this.itemCancellation.displaydocumentDate = "";
      //     this.itemCancellation.documentDate = null;
      //     this.itemCancellation.totalAmount = 0;
      //     this.itemCancellation.refundReceipt.refundAmount = 0;
      //     this.itemCancellation.refundReceipt.displayrefundDateTime = "";
      //   }
      //   if(response.value.length === 1) {
      // this.itemCancellation.documentId = response.value[0].id;
      if (this.itemCancellation.documentId)
        this.onDocNoSelectedChange();

      // }
      // });
      matchingControl.disable();
      //matchingControl.setValue({ RefundNo: "", RefundAmount: "", refundDateTime: "" });
    }
    else if (name === "Settlement") {
      this.settlementService.fetchOdata("visitNumberId eq '" + this.itemCancellation.visitNumberId + "'", "code,id").then((response: any) => {
        this.documentNoData = response.value;
        if (response.value.length === 0) {
          this.cancellationItemComponent.clearItem();
          this.invoiceDetailItemComponent.clearItem();
          this.itemCancellation.displaydocumentDate = "";
          this.itemCancellation.documentDate = null;
          this.itemCancellation.totalAmount = 0;
          this.itemCancellation.refundReceipt.refundAmount = 0;
          this.itemCancellation.refundReceipt.displayrefundDateTime = "";
        }
        if (response.value.length === 1) {
          this.itemCancellation.documentId = response.value[0].id;
          this.onDocNoSelectedChange();

        }
      });
      matchingControl.disable();
    }

  }

  public onDocNoSelectedChange() {
    setTimeout(() => {
      if (this.itemCancellation.documentType === "Invoice") {
        this.cancellationItemComponent.clearItem();
        this.invoiceDetailItemComponent.clearItem();
        // this.settlementService.getinvoiceitem(event).then((response) => {
        var response = this.invoieItem;
        this.itemCancellation.totalDiscount = response?.invoiceDiscount?.discountAmount;

        this.itemPayment.receivedAmount = this.itemCancellation.totalAmount + this.totalAdjustedDepositAmount;
        this.PaymentModeComponent.invoicePayment.toBeCollected = this.itemCancellation.totalAmount;
        this.itemPayment.displayreceivedamount = this.itemCancellation.totalAmount?.toString();
        const offset = this.timezoneData.value.split(':');
        const utcDateTime = new Date(response.invoiceDatetime);
        const offsetHours = offset[0];
        const offsetMinutes = offset[1];
        const selectedTimeZoneDateTime = this.convertToTimeZone(utcDateTime, parseInt(offsetHours), parseInt(offsetMinutes));
        const formattedDateTime = this.datepipe.transform(selectedTimeZoneDateTime, this.common.dateTimepipeFormat);
        this.itemCancellation.documentDate = response.invoiceDatetime;
        var currentdate = new Date();
        this.itemCancellation.cancellationReceipt.receiptDateTime = currentdate;
        var timeArray = formattedDateTime.split(" ")[1].split(":").slice(0, 2);
        var ampm = formattedDateTime.split(" ")[2];
        if (ampm === "PM" && timeArray[0] !== "12") {
          timeArray[0] = String(Number(timeArray[0]) + 12);
        }
        var hours = currentdate.getHours();
        // this.itemCancellation.cancellationReceipt.receiptTime = this.hours + ":" + currentdate.getMinutes();
        this.itemCancellation.cancellationReceipt.receiptTime = hours + ":" + currentdate.getMinutes();
        this.itemCancellation.documenTime = timeArray.join(":");
        this.itemCancellation.displaydocumentDate = this.datepipe.transform(selectedTimeZoneDateTime, 'dd/MM/yyyy');
        this.formGroup.controls["DisplaydocumentDate"].setValue(this.itemCancellation.displaydocumentDate);
        // this.itemCancellation.totalAmount = 0;
        var totalAmount = 0;
        if (response.invoicePaymentDetails?.length > 0) {
          response.invoicePaymentDetails.forEach((x) => {
            totalAmount = totalAmount + Number(x.receivedAmount);
          });
        } else {
          response.invoiceServiceDetails.forEach(element => {
            // element.invoiceServiceItemDetails.forEach(elementser => {
            //   totalAmount = totalAmount + Number(elementser.amount);
            // })
            totalAmount = totalAmount += element.totalAmount;
          });
        }

        // this.itemCancellation.totalAmount = totalAmount;
        // this.itemCancellation.totalAmount = this.cancellationItemComponent.totalAmount;
        this.itemPayment.receivedAmount = this.itemCancellation.totalAmount;
        this.itemCancellation.refundReceipt.refundAmount = this.itemCancellation.totalAmount;
        this.PaymentModeComponent.invoicePayment.toBeCollected = this.itemCancellation.totalAmount;
        this.itemPayment.displayreceivedamount = this.itemCancellation.totalAmount?.toString();
        response.invoiceServiceDetails.forEach(element => {
          element.invoiceServiceItemDetails.forEach(elementser => {
            if (elementser.serviceGroupName == "Pharmacy") {
              this.sharedservice.getItem(elementser.serviceId).then((response: any) => {
                elementser.serviceGroupName = response.displayName != null ? response.displayName : response.name;
                elementser.requisitionNumber = response.code;
              })
            }
            else {
              this.sharedservice.getService(elementser.serviceId).then((response: any) => {
                elementser.serviceGroupName = response.displayName != null ? response.displayName : response.name;
                elementser.requisitionNumber = response.code;
              });
            }
          });
          // this.itemCancellation.refundReceipt.refundAmount = this.itemCancellation.totalAmount;
        });

        this.settlementService.getsettlement(this.itemCancellation.appointmentId).then((responsesettle) => {
          this.invoieDetailItem.stallmentMasterId = responsesettle.id;
        });
        this.cancellationItemComponent.addItem(response);
        this.invoieDetailItem.invoiceId = response.id;
        // this.itemCancellation.refundReceipt.refundAmount = this.itemCancellation.totalAmount;
        this.itemCancellation.cancellationInvoice.push(this.invoieDetailItem);

        // });
      }
      if (this.itemCancellation.documentType === "Settlement") {
        this.cancellationItemComponent.clearItem();
        this.invoiceDetailItemComponent.clearItem();
        this.settlementService.getsettlement(this.itemCancellation.documentId).then((response) => {
          const offset = this.timezoneData.value.split(':');
          const utcDateTime = new Date(response.createdAt);
          const offsetHours = offset[0];
          const offsetMinutes = offset[1];
          const selectedTimeZoneDateTime = this.convertToTimeZone(utcDateTime, parseInt(offsetHours), parseInt(offsetMinutes));
          const formattedDateTime = this.datepipe.transform(selectedTimeZoneDateTime, this.common.dateTimepipeFormat);
          this.itemCancellation.documentDate = response.createdAt;
          var currentdate = new Date();
          this.itemCancellation.cancellationReceipt.receiptDateTime = currentdate;
          var timeArray = formattedDateTime.split(" ")[1].split(":").slice(0, 2);
          var ampm = formattedDateTime.split(" ")[2];
          if (ampm === "PM" && timeArray[0] !== "12") {
            timeArray[0] = String(Number(timeArray[0]) + 12);
          }
          var hours = currentdate.getHours();
          var ampm = hours >= 12 ? "PM" : "AM";
          this.itemCancellation.cancellationReceipt.receiptTime = hours + ":" + currentdate.getMinutes();
          this.formGroup.controls['CancellationTime'].setValue(this.itemCancellation.cancellationReceipt.receiptTime);
          this.itemCancellation.documenTime = timeArray.join(":");
          this.itemCancellation.displaydocumentDate = this.datepipe.transform(selectedTimeZoneDateTime, 'dd/MM/yyyy');
          this.itemCancellation.documentDate = response.createdAt;
          var totalAmount: number = 0;
          this.settlementtype = response.settlementDetail.settlementType.toLocaleLowerCase();
          if (this.settlementtype != "fullsettlement") {
            this.isZeroInvoice = false;
            if (this.settlementtype == "nosettlement") {
              this.isZeroInvoice = true;
            }
            response.settlementPayment.forEach((x) => {
              totalAmount = totalAmount + Number(x.receivedAmount);
            });
          }
          // this.itemCancellation.totalAmount = totalAmount + this.totalAdjustedDepositAmount;
          this.itemCancellation.refundReceipt.refundAmount = this.itemCancellation.totalAmount;
          this.invoiceDetailItemComponent.addItem(response);
          this.invoieDetailItem.stallmentMasterId = response.id;
          this.itemCancellation.cancellationInvoice.push(this.invoieDetailItem);
        });
      }
    }, 100);
  }
  public bindcompo() {
    if (this.Invoices) {
      this.Invoices.bind(() =>
        new Promise((resolve, reject) => {

          resolve(this.data);
        })
      );
      this.Invoices.refresh();
    }
  }
  onTextAreaValueChange(field) {
    this.itemCancellation[field.text] = field.value;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'cancellationDateTime') {
      this.itemCancellation.cancellationReceipt.receiptDateTime = datevalue;
    }
    else if (fieldName === 'displaydocumentDate') {
      this.itemCancellation.displaydocumentDate = datevalue;
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    const { value: DocumentType } = this.formGroup.controls["DocumentType"];
    const matchingControl = this.formGroup.controls["refundfg"] as FormGroup;
    if (DocumentType === "Settlement") {
      matchingControl.controls["RefundNo"].setValidators([Validators.required]);
      matchingControl.controls["RefundAmount"].setValidators([Validators.required]);
      matchingControl.controls["refundDateTime"].setValidators([Validators.required]);
    } else {
      matchingControl.controls["RefundNo"].setValidators(null);
      matchingControl.controls["RefundAmount"].setValidators(null);
      matchingControl.controls["refundDateTime"].setValidators(null);
    }
    matchingControl.controls["RefundNo"].updateValueAndValidity();
    matchingControl.controls["RefundAmount"].updateValueAndValidity();
    matchingControl.controls["refundDateTime"].updateValueAndValidity();
    matchingControl.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
    if (this.itemCancellation.totalAmount > 0 || this.isZeroInvoice) {
      this.formGroup.controls["TotalAmount"].setErrors(null);
      this.formGroup.updateValueAndValidity();
    }

    if (this.formGroup.invalid) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.itemCancellation.invoicePaymentDetails.forEach(x => {
      x.facilityId = this.itemCancellation.facilityId;
    });
    this.itemCancellation.refundPaymentDetails = this.itemCancellation.invoicePaymentDetails;

    let receivedAmount = 0;
    this.itemCancellation.refundPaymentDetails.forEach(x => {
      receivedAmount += x.receivedAmount;
    });

    if (this.itemCancellation.totalAmount != receivedAmount) {
      this.formValidationService.showFailerToast(this.translationService.translate("Refund.RefundAmountMissMatch"));
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.itemCancellation.invoiceServiceDetail = this.cancellationItemComponent.selectedServicedetails;

    if (this.itemCancellation.invoiceServiceDetail === undefined || this.itemCancellation.invoiceServiceDetail.some(x => x.invoiceServiceItemDetails.length <= 0)) {
      this.formValidationService.showFailerToast(this.translationService.translate("Cancellation.PleaseAddItems"));
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.settlementService.getsettlementinvoicelist(this.itemCancellation.appointmentId).then((response: any) => {
      this.SettlementInvoiceData = response;
      // });
      this.SettlementInvoiceData.forEach(element => {
        element.settlementInvoice.forEach(settlementinvoices => {
          this.invoiceList.push(settlementinvoices);
        });
      });
      const isSettlementInvoiec = this.invoiceList.find((x) => x.invoiceId === this.itemCancellation.documentId);
      // if(this.itemCancellation.id) {
      //   this.cancellationService
      //     .update(this.itemCancellation)
      //     .then((response) => {
      //       this.formValidationService.showSuccessToast(
      //         this.translationService.translate("Common.UpdateMsg")
      //       );
      //     });
      // }
      if (isSettlementInvoiec != undefined) {
        var title = this.translationService.translate("Swal.deleteTitle");
        var text = this.translationService.translate("Swal.SettlementInvoiecText");
        var updateconfirmButtonText = this.translationService.translate("Swal.updateconfirmButtonText");
        if (isSettlementInvoiec.invoiceId === this.itemCancellation.documentId) {
          Swal.fire({
            title: title,
            text: text,
            icon: 'info',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: updateconfirmButtonText
          }).then((result) => {
            if (result.value) {
              this.itemCancellation.refundReceipt.refundNumber = this.itemCancellation.code;
              this.cancellationService.createCancellationInvoice(this.itemCancellation).then(
                (response) => {
                  if (this.inventoryitemarray != undefined && this.inventoryitemarray != null)
                    this.sharedservice.updateitemclosingstock(this.inventoryitemarray).then((response) => { })

                  this.formValidationService.showSuccessToast(
                    this.translationService.translate("Common.SaveMsg")
                  );
                  this.backToList();
                },
                (rejected: RejectedResponse) => {
                  this.formValidationService.BindServerErrors(this.formGroup, rejected);
                }
              );
              Swal.fire(this.update, '', 'success')
            }
          });
        }
      }
      else {
        var title = this.translationService.translate("Swal.deleteTitle");
        var text = this.translationService.translate("Swal.OnlyInvoiecText");
        var updateconfirmButtonText = this.translationService.translate("Swal.updateconfirmButtonText");
        Swal.fire({
          title: title,
          text: text,
          icon: 'info',
          showCancelButton: true,
          confirmButtonColor: '#3085d6',
          cancelButtonColor: '#d33',
          confirmButtonText: updateconfirmButtonText
        }).then((result) => {
          if (result.value) {
            this.cancellationService.create(this.itemCancellation).then(
              (response) => {
                this.formValidationService.showSuccessToast(
                  this.translationService.translate("Common.SaveMsg")
                );
                this.backToList();
              },
              (rejected: RejectedResponse) => {
                this.formValidationService.BindServerErrors(this.formGroup, rejected);
              }
            );
            Swal.fire(this.update, '', 'success')
          }
        });

      }
    });
  }
  public onVisitNumberchange(event) {
    if (event) {
      if (typeof (event) == 'string') {
        this.itemCancellation.appointmentId = event;
      } else {
        this.itemCancellation.appointmentId = event.appointmentId;
      }
      this.documenttypeid.selected = "Invoice";
      this.ontypeSelectedChange(this.documenttypeid.selected);
    }
    else {
      this.sharedservice
        .getAppointmentListByPatientID(this.itemCancellation.patientId)
        .then((response) => {
          this.appointmentListDataByPatient = response;
          this.appointmentListDataByPatient.forEach(element => {
            if (this.itemCancellation.visitNumberId === element.visitNumber) {
              this.itemCancellation.appointmentId = element.id;
            }
          });
        });
    }
    if (this.itemCancellation.appointmentId) {
      this.sharedservice.getVisitEntryOdata("refId in (" + this.itemCancellation.appointmentId + ") and (visitType eq 'PHARMACY' or visitType eq 'LABORATORY') ", "id,visitType,refId,patientId,facilityId,departmentId,clinicId,doctorId,code").then((visitResponse: any) => {
        if (visitResponse.value.length > 0)
          this.visitId = visitResponse.value[0].id;
        if (this.itemCancellation.facilityId) {
          this.sharedservice.getfacilitylist("id eq " + this.itemCancellation.facilityId, "basecurrencyId,displayName,id,name")
            .then((response: any) => {
              this.paymentService.setCurrencyIdOnPaymentSection.next(response.value[0].basecurrencyid);
            });
        }
      });
      this.settlementService.getsettlementbyinvoice(this.itemCancellation.appointmentId).then((response) => {
        if (this.invoieItem === undefined) { this.invoieItem = []; }
        this.invoieItem = response;

        this.totalAdjustedDepositAmount = this.invoieItem[0].invoiceMasterDetail.adjustingDepositAmount;
        if (this.invoieItem[0] != null && this.invoieItem[0].visitTypeId == "PHARMACY") {
          this.inventoryitemarray = new Array<inventoryItems>();
          this.invoieItem[0].invoiceServiceDetails[0].invoiceServiceItemDetails.forEach(element => {
            let inventoryitemobj = new inventoryItems();
            inventoryitemobj.batchNumber = element.batchNumber;
            inventoryitemobj.itemId = element.serviceId;
            inventoryitemobj.closingstockQuantity = element.quantity;
            this.inventoryitemarray.push(inventoryitemobj);
          })
        }
        this.cancellationItemComponent.addItem(this.invoieItem);
      });
    }
    // else {
    //   this.clearAll();
    // }

  }
  onCodeChange(code) {
    this.itemCancellation.code = code;
  }
  public backToList() {
    this.router.navigate(["/accounts/billing-main"]);
  }

  clearAll() {
    this.cancellationItemComponent.clearItem();
    this.invoiceDetailItemComponent.clearItem();
    this.itemCancellation.displaydocumentDate = "";
    this.itemCancellation.documentNo = "";
    this.itemCancellation.documentDate = null;
    this.itemCancellation.cancellationtime = "";
    this.itemCancellation.totalAmount = 0;
    this.itemCancellation.documenTime = "";
    this.itemCancellation.documentType = "";
    this.itemCancellation.documentId = "";
    this.itemCancellation.refundReceipt.refundAmount = 0;
    this.itemCancellation.refundReceipt.displayrefundDateTime = "";
    this.disabledpatientinfo = false;
    this.itemCancellation = new PartialCancellationModel();
  }

  onBackClick() {
    var cancelText = this.translationService.translate("Common.youSureWanttoAreCancel");
    Swal.fire({
      title: 'Warning',
      text: cancelText,
      icon: 'question',
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if (result.value) {
        this.backToList();
      }
    });
  }

  onClearSelect() {
    var clearText = this.translationService.translate("Common.AreYouSureYouWantToClear");
    Swal.fire({
      title: 'Warning',
      text: clearText,
      icon: 'question',
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if (result.value) {
        this.clearAll();
      }
    });
  }

  OnAddBankfun(event) {
    this.bankName = event;
    this.modalReference = this.modalService.open(this.bankcontent, {
      size: "lg",
    });
  }

  OnBankSubmitCancelClick(event: any) {
    this.bankservice.fetchOdata("", "").then((response: any) => {
      this.paymentComponent.paymentmodeComponent.bankData = response.value;
      this.paymentComponent.paymentmodeComponent.setBankName(this.paymentComponent.paymentmodeComponent.bankData);
    });
  }

  modalClose() {
    this.modalReference.close();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Alt+Shift+S: Search Invoice Data
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.SearchInvoiceData();
      return;
    }

    // Alt+Shift+F: Focus on search box (patient search or first input)
    if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      event.stopPropagation();
      const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    // Alt+Shift+X: Cancel/Back
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }

}

