import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ResourceTranslationService, FormValidationService, CommonMethod, PaymentwithOptionComponent, PaymentService, CommonDropdownModel, InlineEditableTableColumnComponent, InlineEditableTableComponent, InvoicePayment } from 'pck-general-components';
import { ActivatedRoute, Router } from '@angular/router';
import { SettlementModel } from '../../models/settlement-model';
import { SettlementService } from '../../services/settlement-service';
import { BillingService } from '../../services/billing-service';
import { PatientregistrationService, PatientinfoSearchComponent } from 'patient-service-app';
import { DomSanitizer } from '@angular/platform-browser';
import { SharedService } from '../../services/shared.service';
import { DatePipe, DecimalPipe } from '@angular/common';
import { InvoiceMaster } from '../../models/invoice-master';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { ApplyDiscountModel } from '../../models/apply-discount-model';
import { InvoiceServiceDetail } from '../../models/invoice-service-detail';
import { RejectedResponse } from 'pck-api';


@Component({
  selector: 'acc-apply-discount',
  templateUrl: './apply-discount.component.html',
  styleUrls: ['./apply-discount.component.scss']
})
export class ApplyDiscountComponent implements OnInit {
  @ViewChild('InvoicesServiceItem', { static: true }) public InvoicesServiceItemTable: InlineEditableTableComponent;
  @ViewChild('patientInfoComponent', { static: false }) public patientInfoComponent: PatientinfoSearchComponent;
  @ViewChild('discountComponent', { static: false }) public discountComponent: PaymentwithOptionComponent;

  formGroup = new FormGroup({
    DiscountMethodId: new FormControl(""),
    DiscountTypeId: new FormControl(""),
    DiscountValue: new FormControl(""),
    DiscountAmount: new FormControl(""),
    RecommendedBy: new FormControl(""),
    EmpNumber: new FormControl(""),
    DiscountReason: new FormControl(""),
    AuthorizedBy: new FormControl(""),
    TotalBillAmount: new FormControl(""),
    DiscountMasterId: new FormControl(""),
    Status: new FormControl(null),
  });

  submitted = false;
  CloseButton: boolean = false;
  CloseCancel: boolean = true;
  applyDiscountModel: ApplyDiscountModel = new ApplyDiscountModel();
  itemInvoice: InvoiceMaster = new InvoiceMaster();
  itemSettlement: SettlementModel = new SettlementModel();
  isLineWiseDiscount: boolean = false;
  headerDiscountAmount: number = 0;
  servicesMasterList: any;
  DoctorItems: CommonDropdownModel[] = [];
  ServiceGroupItems: CommonDropdownModel[] = [];
  invoiceServiceItemList: any;
  receivedAmount: number = 0;
  invoiceServiceDetail: InvoiceServiceDetail;
  invoicePayment: InvoicePayment = new InvoicePayment();

  constructor(public translationService: ResourceTranslationService,
    public billingService: BillingService,
    private settlementService: SettlementService,
    private formValidationService: FormValidationService,
    private router: Router,
    private route: ActivatedRoute,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    private sharedservice: SharedService,
    public datepipe: DatePipe,
    public common: CommonMethod,
    private _decimalPipe: DecimalPipe) { }

  get f() {
    return this.formGroup.controls;
  }

  async ngOnInit() {
    this.route.params.subscribe(async (params) => {
      this.applyDiscountModel.patientId = params["patientId"];
      this.applyDiscountModel.invoiceId = params["invoiceId"];
      this.applyDiscountModel.settlementId = params["settlementId"];

      this.GetPatientDetail(this.applyDiscountModel.patientId);
      this.itemSettlement = await this.settlementService.getsettlement(this.applyDiscountModel.settlementId);
      this.getInvoiceDetails();
    });
  }

  GetPatientDetail(patientId: string) {
    this.patientregistrationService
      .getPatientregistration(patientId)
      .then((mainResponse) => {
        if(mainResponse["patientPhotographDetail"]) {
          this.applyDiscountModel.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            mainResponse["patientPhotographDetail"].imagePath
          );
        }
        this.sharedservice
          .getPatientregistrationcrno(mainResponse["code"])
          .then((response) => {
            var timeDiff = Math.abs(
              Date.now() - new Date(response.patregi.dob).getTime()
            );
            this.applyDiscountModel.patientId = this.applyDiscountModel.patientId;
            this.applyDiscountModel.firstName = response.patregi.firstName;
            this.applyDiscountModel.lastName = response.patregi.lastName;
            if(this.applyDiscountModel.lastName == null) {
              this.applyDiscountModel.lastName = "";
            }
            this.applyDiscountModel.displayName = response.patregi.displayName;
            this.applyDiscountModel.displayCode = response.patregi.code;
            this.applyDiscountModel.dob = this.datepipe.transform(response.patregi.dob, this.common.datepipeFormat);
            this.applyDiscountModel.motherCrNo =
              this.applyDiscountModel.firstName + " " + this.applyDiscountModel.lastName;
            this.applyDiscountModel.mobileNo = response.patientContactDetail.mobileNo;
            this.applyDiscountModel.middleName = response.patregi.middleName;
            this.applyDiscountModel.ageGender = response.patregi.gender;
            this.applyDiscountModel.gender = response.patregi.gender;

            if (
              response &&
              response["patientPhotographDetail"] &&
              response["patientPhotographDetail"].imagePath != null &&
              response["patientPhotographDetail"].imagePath != "" &&
              response["patientPhotographDetail"].imagePath != undefined
            )
              this.applyDiscountModel.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                response["patientPhotographDetail"].imagePath
              );
            else if (this.applyDiscountModel.gender == "Female")
              this.applyDiscountModel.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                "./assets/images/avatars/female-shape.png"
              );
            else
              this.applyDiscountModel.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                "./assets/images/avatars/man-shape.png"
              );

            this.common
              .generateAddressFromObject(response["patientContactDetail"])
              .then((add) => {
                this.applyDiscountModel.address = add;
              });
          });
      });
  }

  getInvoiceDetails() {
    this.billingService.getInvoice(this.applyDiscountModel.invoiceId).then((response) => {
      this.itemInvoice = response;
      if(this.itemInvoice.invoiceServiceDetails) {
        this.itemInvoice.allPay = true;
        var serviceItem = this.itemInvoice.invoiceServiceDetails.map(
          (o) => o.invoiceServiceItemDetails
        );
        const serviceItemCollection = [].concat(...serviceItem);
        var ids = serviceItemCollection.map((x) => x.serviceId);

        this.bindMasterDataViewMode(ids).then(() => {
          this.itemInvoice.invoiceServiceDetails.forEach((element) => {
            if(this.ServiceGroupItems.length > 0) {
              var serviceGroupItem = this.ServiceGroupItems.find(
                (x) => x.id === element.serviceGroupId
              );
              if(serviceGroupItem) {
                element.serviceGroupName = serviceGroupItem.displayName
                  ? serviceGroupItem.displayName
                  : "";
              }
              element.isPay = true;
            }
            if(element.invoiceServiceItemDetails) {
              element.invoiceServiceItemDetails.forEach((itemelement) => {
                itemelement.isPay = true;
                if(this.servicesMasterList.length > 0) {
                  var investigation = this.servicesMasterList.find(
                    (x) => x.id === itemelement.serviceId
                  );
                  if(investigation) {
                    itemelement.serviceName = investigation.displayName
                      ? investigation.displayName
                      : "";
                    investigation.serviceCode;
                  }
                }
                if(itemelement.serviceDate) {
                  itemelement.displayserviceDate = new Date(
                    itemelement.serviceDate
                  );
                }
                if(this.DoctorItems.length > 0) {
                  var doctor = this.DoctorItems.find(
                    (x) => x.id === itemelement.orderingConsultantId
                  );
                  if(doctor) {
                    this.itemInvoice.doctor =
                      itemelement.serviceDoctorName = doctor.displayName
                        ? doctor.displayName
                        : "";
                  }
                }
              });
            }
          });
          var serviceItem = this.itemInvoice.invoiceServiceDetails.map(
            (o) => o.invoiceServiceItemDetails
          );
          this.invoiceServiceItemList = [].concat(...serviceItem);
          this.invoiceServiceItemList.forEach((ele) => {
            ele.netamonunt = ele.price * ele.quantity;
            ele.isServiceDisable = true;
            ele.isVariableService = true;
            ele.amount =
              Math.round(
                (ele.netamonunt + ele.taxAmount + Number.EPSILON) * 100
              ) / 100;
            ele.displaynetamonunt = this._decimalPipe.transform(
              Number(ele.netamonunt),
              "1.2-2"
            );
            ele.displayamount = this._decimalPipe.transform(
              Number(ele.amount),
              "1.2-2"
            );
            ele.displaytax = this._decimalPipe.transform(
              Number(ele.taxAmount),
              "1.2-2"
            );
            ele.previousDiscount = ele.discount;
            ele.discount = 0;
          });
          this.InvoicesServiceItemTable.dataSource.data = this.invoiceServiceItemList;

          // this.itemSettlement.invoiceDiscount = this.itemInvoice.invoiceDiscount;
          // this.billingItemComponent.item = serviceItems;
          // this.billingItemComponent.Invoices.refresh();
        });

      }

      var discount = 0;

      if(this.discountComponent && this.itemInvoice.invoiceDiscount) {
        ///this.paymentComponent.paymentmodeComponent.invoicePayment.discountAmount = this.paymentComponent.paymentmodeComponent.invoicePayment.discountAmount + element.invoiceDiscount.discountAmount ? element.invoiceDiscount.discountAmount : 0;
        discount = discount + this.itemInvoice.invoiceDiscount.discountAmount;///this.paymentComponent.paymentmodeComponent.invoicePayment.discountAmount;
      }
      this.itemSettlement.invoiceDiscount = this.itemInvoice.invoiceDiscount;
      this.itemInvoice.invoiceServiceDetails.forEach(servicegroup => {
        this.invoiceServiceDetail = new InvoiceServiceDetail();
        this.invoiceServiceDetail.serviceGroupName = servicegroup.serviceGroupName;
        var groupAmount = 0;
        if(servicegroup.totalAmount == 0) {
          servicegroup.invoiceServiceItemDetails.forEach(element => {
            groupAmount = groupAmount + element.amount;
          });
          this.invoiceServiceDetail.totalAmount = groupAmount;
        }
        else {
          this.invoiceServiceDetail.totalAmount = servicegroup.totalAmount;
        }


        //this.itemSettlement.settlementDetail.totalInvoiceAmount += this.invoiceServiceDetail.totalAmount;
        this.itemSettlement.settlementDetail.totalPayableAmount = this.itemSettlement.settlementDetail.totalInvoiceAmount;
        this.itemSettlement.settlementDetail.netPayableAmount = this.itemSettlement.settlementDetail.totalInvoiceAmount;
      });
      this.receivedAmount = 0;
      this.itemSettlement.settlementPayment.forEach(element => {
        this.receivedAmount = this.receivedAmount + element.receivedAmount;
        element.paymentType = element.paymentType.substring(0, 1) + element.paymentType.substring(1, element.paymentType.length).toLowerCase();
        element.displayreceivedamount = element.receivedAmount.toString();
      });
      this.itemSettlement.invoicePaymentDetails = this.itemSettlement.settlementPayment;

      this.itemSettlement.settlementPayments = new InvoicePayment();
      if(this.itemSettlement.settlementPayments) {
        if(this.itemSettlement.invoiceDiscount) {
          discount = this.itemSettlement.invoiceDiscount.discountAmount;
        }

        this.itemSettlement.settlementPayments.totalBillAmount = this.itemSettlement.settlementDetail.totalInvoiceAmount;
        this.itemSettlement.settlementPayments.totalAmount = this.receivedAmount;
        this.itemSettlement.settlementPayments.discountAmount = discount;
        this.itemSettlement.settlementPayments.toBeCollected =
          this.itemSettlement.settlementPayments.totalBillAmount
          - this.receivedAmount - discount - this.itemInvoice.invoiceMasterDetail.adjustingDepositAmount;

        this.itemSettlement.settlementPayments.toBeCollected = this.itemSettlement.settlementPayments.toBeCollected.toFixed(2);
        // this.paymentComponent.setItemPaymentValue(this.itemSettlement.settlementPayments.toBeCollected);
        ////this.itemSettlement.settlementPayments.toBeCollected = Math.floor(this.itemSettlement.settlementPayments.toBeCollected);
        this.createInvoicePaymentModel(this.itemSettlement.settlementPayments);
      }
      // this.settlementInvoiceItem.invoiceId = element.id;
      // this.itemSettlement.settlementInvoice.push(this.settlementInvoiceItem);
    });
  }

  createInvoicePaymentModel(model) {
    this.invoicePayment.discountAmount = model.discountAmount;
    this.invoicePayment.toBeCollected = model.toBeCollected;
    this.invoicePayment.totalAmount = model.totalAmount;
    this.invoicePayment.totalBillAmount = model.totalBillAmount;
  }

  discountTypeChange(param: any) {
    if(param.discountType == "Line") {
      this.isLineWiseDiscount = true;
    }
    else {
      this.isLineWiseDiscount = false;
    }
  }

  bindMasterDataViewMode(serviceids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.fetchOdataServices(
          "id in(" + serviceids + ")",
          "id,name,displayName"
        ),
        this.sharedservice.fetctOdataServicesTenantMaster(
          "serviceId in (" + serviceids + ")",
          "id,serviceId",
          false,
          "serviceTariff,serviceInformation"
        ),
        this.sharedservice.geaccoutingList("DOCTOR"),
        this.sharedservice.getserviceslist("type eq 'servicegroup'", "")
      ]).then(function (response: any) {
        current.servicesMasterList = response[0].value;
        var servicesTenantMasterList = response[1].value;
        current.DoctorItems = response[2];
        current.ServiceGroupItems = response[3].value;

        resolve();
      });
    });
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
      if(result.value) {
        this.backToList();
      }
    });
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.submitted = true;

    if(this.formGroup.invalid) {
      console.log("error");
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.applyDiscountModel.invoiceServiceItems = this.invoiceServiceItemList;

    this.billingService.applyDiscount(this.applyDiscountModel).then(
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
  }

  public backToList() {
    this.router.navigate(["/accounts/billing-main"]);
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
      if(result.value) {
        this.clearAll();
      }
    });
  }

  clearAll() {
    this.applyDiscountModel = new ApplyDiscountModel();
    this.itemInvoice = new InvoiceMaster();
    this.itemInvoice.appointmentId = "";
    if(this.patientInfoComponent) {
      this.patientInfoComponent.visitNumberData = [];
    }
    // this.paymentComponent.clearItem();

    //this.patientInfoComponent.visitNumberData = [];
    // this.disabledpatientinfo = false;
  }

  onColseClick() {
    this.router.navigate(["/accounts/billing-main"]);
  }

  headerDiscountValueChange(discount: any) {
    if(this.isLineWiseDiscount == false) {
      this.headerDiscountAmount = discount.amount;
      this.applyHeaderDiscountToServices(this.headerDiscountAmount, discount.percentage, discount.discounttype);
    }
  }

  applyHeaderDiscountToServices(discountAmount: number, discountPercentage: number, discountType: string) {
    let discountAddForSingleService = discountAmount / this.invoiceServiceItemList.length;

    this.invoiceServiceItemList.forEach(element => {
      if (discountType == "Percentage") {
        element.discount = (element.price * discountPercentage) / 100;
        element.percentage = discountPercentage;
      } else {
        element.discount = discountAddForSingleService;
        element.percentage = discountPercentage;
      }
    });
    this.InvoicesServiceItemTable.dataSource.data = this.invoiceServiceItemList;

    this.invoicePayment.discountAmount = this.itemSettlement.settlementPayments.discountAmount + discountAmount;
    this.invoicePayment.toBeCollected = this.itemSettlement.settlementPayments.toBeCollected - discountAmount;
  }

  onChangeDiscount(event: any, row: any) {
    console.log(event);
    if(row.discount < 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("Common.discountValidationZero"));
      row.discount = 0;
      return;
    }

    if(row.discount > row.price) {
      this.formValidationService.showFailerToast(this.translationService.translate("Common.discountValidation"));
      row.discount = 0;
      return;
    }

    row.percentage = (row.discount / row.price) * 100;
    // this.updateDisplayValues(row);
    // this.Invoices.refresh();
    console.log(event);
  }

  onChangePercentage(event: any, row: any) {
    if(row.percentage < 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("Common.PercentageValidationZero"));
      row.percentage = 0;
      return;
    }

    if(row.percentage > 100) {
      this.formValidationService.showFailerToast(this.translationService.translate("Common.PercentageValidation"));
      row.percentage = 0;
      return;
    }

    row.discount = (row.price * row.percentage) / 100;
    // this.updateDisplayValues(row);
    // this.Invoices.refresh();
    console.log(event);
  }
}

