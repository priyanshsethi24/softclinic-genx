import { Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { InvoiceMaster } from "../../models/invoice-master";
import { ActivatedRoute, Router } from "@angular/router";
import { PatientregistrationService } from "patient-service-app";
import { DomSanitizer } from "@angular/platform-browser";
import { SharedService } from "../../services/shared.service";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  InlineEditableTableComponent,
  MatSelectComponent,
  ModeOfPayment,
  PaymentService,
  PaymentwithOptionComponent,
  ResourceTranslationService,
  TableActionColumn,
} from "pck-general-components";
import { DatePipe } from "@angular/common";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { BillAdjustmentService } from "../../services/bill-adjustment-service";
import {
  BillAdjustmentOverview,
  ServicesListModel,
  billAdjustmentDiscountModel,
} from "../../models/bill-adjustment-model";
import { RejectedResponse } from "pck-api";
import { BankService } from "../../services/bank-service";
import { BillingService } from "../../services/billing-service";
import { InvoiceServiceDetail } from "../../models/invoice-service-detail";
import { InvoiceServiceItemDetail } from "../../models/invoice-service-item-detail";
import { InvoiceMasterDetail } from "../../models/invoice-master-detail";
import { PreInvoiceService } from "../../services/pre-invoice-service";
import { DepositService } from "../../services/deposit-service";
import { PreInvoiceModel } from "../../models/pre-invoice-model";
import { IpdPackageServiceDetailsComponent } from "./ipd-package-service-details/ipd-package-service-details.component";
import { Guid } from "guid-typescript";

@Component({
  selector: "acc-ipd-billing-details",
  templateUrl: "./ipd-billing-details.component.html",
  styleUrls: ["./ipd-billing-details.component.css"],
})
export class IpdBillingDetailsComponent implements OnInit {
  @ViewChild("invoiceBy", { static: true })
  public invoiceByComponent: MatSelectComponent;

  @ViewChild("invoiceLocation", { static: false })
  public invoiceLocationComponent: MatSelectComponent;

  @ViewChild("bankcontent", { static: true }) bankcontent: TemplateRef<any>;

  @ViewChild("paymentComponent", { static: true })
  paymentComponent: PaymentwithOptionComponent;

  @ViewChild("invoiceServiceGroupItem", { static: true })
  public invoiceServiceGroupItemomponent: InlineEditableTableComponent;

  @ViewChild("invoiceServiceItem", { static: true })
  public invoiceServiceItemTable: InlineEditableTableComponent;

  itemInvoice: InvoiceMaster = new InvoiceMaster();
  serviceListData: any;
  GenderData: CommonDropdownModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  doctorId: string;
  module: string = "INVOICEMASTER";
  bankName: string;
  modalReference: NgbModalRef;
  ServiceGroupItems: any;
  RoundOffData: any;
  CollectionByName: string;
  totalCollectionAmount: number = 0;
  baseCurrencyId: string;
  roundOff: any = "nrcurrency";
  loading: boolean = false;

  formGroup = new FormGroup({
    Code: new FormControl(null),
    InvoiceDate: new FormControl(null),
    InvoiceBy: new FormControl(""),
    InvoiceLocation: new FormControl(null),
    IsSettlement: new FormControl(true),
    SettlementType: new FormControl("FullSettlement"),
    PartialSettlementReason: new FormControl(""),
    discountFormGroup: new FormGroup({
      DiscountMethodId: new FormControl(""),
      DiscountTypeId: new FormControl(""),
      DiscountValue: new FormControl(""),
      DiscountAmount: new FormControl(""),
      RecommendedBy: new FormControl(""),
      EmpNumber: new FormControl(""),
      DiscountReason: new FormControl(""),
      DiscountMasterId: new FormControl(""),
      AuthorizedBy: new FormControl(""),
      TotalBillAmount: new FormControl(""),
      Status: new FormControl(null),
      Remarks: new FormControl(""),
      employeeDependentDetail: new FormGroup({
        crnumber: new FormControl(),
      }),
    }),
    settlementformGroup: new FormGroup({
      TotalInvoiceAmount: new FormControl(""),
      TotalPayableAmount: new FormControl(""),
      TotalDepositeAmount: new FormControl(""),
      TotalAdjustDeposiAmount: new FormControl(""),
      AdjustDeposiAmount: new FormControl(""),
      NetPayableAmount: new FormControl(""),
      RefundAmount: new FormControl(""),
      AdjustAmount: new FormControl(null),
      PartiaSettlementReason: new FormControl(""),
    }),
  });
  submitted = false;
  invoiceAdjustedByData: any;
  employeeId: string;
  billAdjustmentData: billAdjustmentDiscountModel =
    new billAdjustmentDiscountModel();
  invoiceServiceDetail: InvoiceServiceDetail;
  invoiceServiceItemDetail: InvoiceServiceItemDetail;
  isLineWiseDiscount: boolean = false;
  isLineWiseDiscountWithPercentage: boolean = false;
  userId: string;
  packageDetails: CommonDropdownModel[] = [];
  originalInvoiceServiceItems: any[] = [];
  balanceOverview: BillAdjustmentOverview = new BillAdjustmentOverview();

  constructor(
    private route: ActivatedRoute,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    public sharedService: SharedService,
    public commonMethod: CommonMethod,
    private datepipe: DatePipe,
    public modalService: NgbModal,
    private bankservice: BankService,
    private billAdjustmentService: BillAdjustmentService,
    private paymentService: PaymentService,
    private router: Router,
    public billingService: BillingService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public preInvoiceService: PreInvoiceService,
    private depositService: DepositService,
  ) { }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "info",
      title: this.translationService.translate("BillingMain.PackageInfo"),
      click: (row: any) => {
        this.modalReference = this.modalService.open(
          IpdPackageServiceDetailsComponent,
          { size: "lg" },
        );
        this.modalReference.componentInstance.selectedPackageRow = row;
        this.modalReference.componentInstance.serviceListData =
          this.serviceListData;
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return (
          row.packageId != undefined &&
          row.packageId != null &&
          row.packageId === "00000000-0000-0000-0000-000000000000"
        );
      },
    },
  ];

  ngOnInit(): void {
    this.formGroup.controls["InvoiceDate"].disable();
    this.itemInvoice.visitTypeId = "INPATIENT";
    
    // Initialize invoice payment object
    if (!this.itemInvoice.invoicePayment) {
      this.itemInvoice.invoicePayment = {
        totalBillAmount: 0,
        toBeCollected: 0,
        totalAmount: 0,
        roundOffAmount: 0,
        discountAmount: 0
      };
    }
    
    // Ensure discount fields are disabled by default
    this.isLineWiseDiscount = false;
    this.isLineWiseDiscountWithPercentage = false;

    this.route.params.subscribe(async (params) => {
      this.itemInvoice.patientId = params["patientId"];
      this.itemInvoice.visitNumberId = params["visitNumberId"];
      this.itemInvoice.visitTypeId = params["visitTypeId"];
      this.itemInvoice.motherCrNo = params["crNo"];
      this.itemInvoice.appointmentId = params["appId"];
      this.itemInvoice.invoiceDate = new Date();
      this.doctorId = params["doctorId"];
      this.itemInvoice.invoiceLocation = params["facilityId"];
      this.itemInvoice.facilityId = params["facilityId"];
      this.itemInvoice.invoiceServiceDetails =
        new Array<InvoiceServiceDetail>();
      this.itemInvoice.invoiceMasterDetail.settlementType = "FullSettlement";
      this.getOverviewData();

      if (this.itemInvoice.patientId) {
        this.getPatientDetail(this.itemInvoice.patientId);
      }
      this.sharedService.getPackageMasterOData("", "").then((response: any) => {
        this.packageDetails = response.value;
        this.getBillAdjustmentData();
      });

      this.sharedService
        .getfacilitylist(
          "id eq " + this.itemInvoice.facilityId,
          "basecurrencyId,displayName,id,name",
        )
        .then((response: any) => {
          this.baseCurrencyId = response.value[0].basecurrencyid;
          this.paymentService.setCurrencyIdOnPaymentSection.next(
            response.value[0].basecurrencyid,
          );
        });
    });
    this.userId = this.commonMethod.getTokenValue("UserId");

    this.employeeId = this.commonMethod.getTokenValue("employeeId");
    if (
      this.employeeId != "00000000-0000-0000-0000-000000000000" &&
      this.employeeId
    ) {
      this.sharedService.getdoctorlist().then((response: any) => {
        this.invoiceAdjustedByData = response;
        this.itemInvoice.invoiceBy = this.employeeId;
        // Patch fControl BEFORE setDataSource so gc-mat-select sees the
        // correct value when it evaluates which option to select on load.
        this.formGroup.patchValue({ InvoiceBy: this.employeeId }, { emitEvent: false });
        this.invoiceByComponent.setDataSource(response);

        this.CollectionByName = this.invoiceAdjustedByData.find(
          (x) => x.id == this.employeeId,
        ).displayName;
      });
    } else {
      if (
        this.userId != "00000000-0000-0000-0000-000000000000" &&
        this.userId
      ) {
        this.itemInvoice.invoiceBy = this.userId;
        // Patch fControl BEFORE setDataSource so gc-mat-select sees the
        // correct value when it evaluates which option to select on load.
        this.formGroup.patchValue({ InvoiceBy: this.userId }, { emitEvent: false });
        this.sharedService
          .getUser(this.itemInvoice.invoiceBy)
          .then((response: any) => {
            const data = [];
            const invoiceBy = new CommonDropdownModel();
            invoiceBy.id = response.id;
            invoiceBy.displayName = response.displayName;
            invoiceBy.name = response.name;
            data.push(invoiceBy);
            this.invoiceByComponent.setDataSource(data);
            this.CollectionByName = response.displayName;
          });
      }
    }
    // Patch InvoiceLocation fControl BEFORE setDataSource so gc-mat-select
    // sees the correct value when it evaluates which option to select on load.
    if (this.itemInvoice.invoiceLocation) {
      this.formGroup.patchValue({ InvoiceLocation: this.itemInvoice.invoiceLocation }, { emitEvent: false });
    }
    this.sharedService.getfacilitylist("", "").then((response: any) => {
      this.invoiceLocationComponent.setDataSource(response.value);
    });
    this.itemInvoice.invoicePaymentDetails = Array<ModeOfPayment>();

    this.sharedService
      .getRoundOffValue(this.itemInvoice.facilityId)
      .then((response) => {
        this.RoundOffData = response;
      });
  }

  private getOverviewData(): void {
    if (!this.itemInvoice?.patientId || !this.itemInvoice?.appointmentId) {
      this.balanceOverview = new BillAdjustmentOverview();
      return;
    }

    this.billAdjustmentService
      .getOverviewByPatientIdAppointmentId(
        this.itemInvoice.patientId,
        this.itemInvoice.appointmentId,
      )
      .then((res) => {
        this.balanceOverview.billAmount = Number(res?.billAmount ?? 0);
        this.balanceOverview.depositAmount = Number(res?.depositAmount ?? 0);
        this.balanceOverview.paidAmount = Number(res?.paidAmount ?? 0);
        this.balanceOverview.refundAmount = Number(res?.refundAmount ?? 0);
      })
      .catch(() => {
        this.balanceOverview = new BillAdjustmentOverview();
      });
  }

  async getBillAdjustmentData() {
    this.sharedService
      .getserviceslist("type eq 'servicegroup'", "")
      .then(async (serviceGroupResponse: any) => {
        this.ServiceGroupItems = serviceGroupResponse.value;
        this.preInvoiceService
          .getPreInvoiceByPatientIdAppointmentId(
            this.itemInvoice.patientId,
            this.itemInvoice.appointmentId,
          )
          .then(async (response) => {
            this.serviceListData = response.filter(
              (x) => x.render == true,
            );
            const packageIds = new Set<string>();
            var packageDetails = [];
            var admissionPackageDetails: any;

            await this.sharedService
              .getDirectAdmissionById(this.itemInvoice.appointmentId)
              .then((admissionResponse: any) => {
                admissionPackageDetails = admissionResponse.packageDetails;
              });

            this.serviceListData.forEach((element) => {
              if (this.ServiceGroupItems.length > 0) {
                element.serviceGroupName = this.ServiceGroupItems.find(
                  (x) => x.id === element.serviceGrpId,
                )?.displayName;
              }

              // Initialize patientDiscount if not present
              if (element.patientDiscount === undefined || element.patientDiscount === null) {
                element.patientDiscount = 0;
              }
              if (element.percentage === undefined || element.percentage === null) {
                const lineGross =
                  (Number(element.serviceItemMrp) || 0) *
                  (Number(element.serviceItemQty) || 1);
                element.percentage =
                  lineGross > 0
                    ? this.roundMoney((Number(element.patientDiscount) / lineGross) * 100)
                    : 0;
              }
              
              // Initialize displayamount for Net column
              const originalAmount = (Number(element.serviceItemMrp) || 0) * (Number(element.serviceItemQty) || 1);
              element.displayamount = originalAmount - (Number(element.patientDiscount) || 0);

              element.displayDate = this.datepipe.transform(
                element.serviceOrdDt,
                this.commonMethod.datepipeFormat,
                "UTC",
              );
              if (
                !element.cancellation &&
                (element.packageId === undefined ||
                  element.packageId === null ||
                  element.packageId === "00000000-0000-0000-0000-000000000000")
              )
                //this.totalCollectionAmount = this.totalCollectionAmount + element.serviceItemMrp * element.serviceItemQty;

                // this.totalCollectionAmount = Math.round(
                //   (this.totalCollectionAmount + element.serviceItemMrp * element.serviceItemQty) * 100
                // ) / 100;

                console.log("serviceItemMrp", element.serviceItemMrp);

              if (
                element.serviceItemMrp <= 0 &&
                (element.packageId == null ||
                  element.packageId == undefined ||
                  element.packageId === "00000000-0000-0000-0000-000000000000")
              ) {
                // this.totalCollectionAmount += element.serviceItemMrp * element.serviceItemQty;
                this.totalCollectionAmount =
                  Math.round(
                    (this.totalCollectionAmount +
                      element.serviceItemMrp * element.serviceItemQty) *
                    100,
                  ) / 100;
              } else {
                var constTotalAmount = 0;
                if (
                  element.packageId === undefined ||
                  element.packageId === null ||
                  element.packageId === "00000000-0000-0000-0000-000000000000"
                ) {
                  constTotalAmount =
                    Math.round(
                      element.serviceItemMrp * element.serviceItemQty * 100,
                    ) / 100;
                }

                const fraction = parseFloat(
                  (constTotalAmount - Math.floor(constTotalAmount)).toFixed(2),
                );
                var dispencetype = "IPDCASH";
                var roundNames = [];

                if (this.RoundOffData != null) {
                  this.RoundOffData.forEach((item1) => {
                    const roundName = item1["roundName"]?.toString();
                    if (roundName && !roundNames.includes(roundName)) {
                      roundNames.push(roundName);
                    }
                  });
                }

                let amount = 0;
                if (roundNames.includes(dispencetype)) {
                  let roundingType = null;
                  this.RoundOffData.forEach((item1) => {
                    if (item1["roundName"]?.toString() === dispencetype) {
                      roundingType = item1["roundType"]?.toString();
                      return;
                    }
                  });

                  switch (roundingType) {
                    case "LOWER":
                      this.totalCollectionAmount =
                        this.totalCollectionAmount +
                        Math.floor(constTotalAmount); // Go to previous integer
                      break;
                    case "UPPER":
                      this.totalCollectionAmount =
                        this.totalCollectionAmount +
                        Math.ceil(constTotalAmount); // Standard round up
                      break;
                    case "NRCURRENCY":
                      if (fraction >= 0.0 && fraction <= 0.49) {
                        this.totalCollectionAmount =
                          this.totalCollectionAmount +
                          Math.floor(constTotalAmount); // Treat as LOWER
                      } else if (fraction >= 0.5 && fraction <= 0.99) {
                        this.totalCollectionAmount =
                          this.totalCollectionAmount +
                          Math.ceil(constTotalAmount);
                      }
                      break;
                    case "NOROUND":
                    default:
                      this.totalCollectionAmount =
                        this.totalCollectionAmount + constTotalAmount;
                      break;
                  }
                } else {
                  this.totalCollectionAmount =
                    this.totalCollectionAmount + constTotalAmount;
                }
              }

              console.log(
                " this.totalCollectionAmount = ",
                this.totalCollectionAmount,
              );
              if (element.packageId) {
                element.packageName = this.packageDetails.find(
                  (pkg: any) => pkg.id === element.packageId,
                )?.displayName;
                packageIds.add(element.packageId);
              }
            });

            await this.sharedService
              .getPackageDetailsByIds(Array.from(packageIds))
              .then(async (packageResponse: any) => {
                packageDetails = packageResponse;
                var allPackageDetails: any[] = [];
                packageIds.forEach((pkgId) => {
                  const packageDetail = packageResponse.find(
                    (pkg: any) => pkg.id === pkgId,
                  );
                  if (packageDetail) {
                    allPackageDetails.push({
                      packageId: packageDetail?.id,
                      packageName: packageDetail?.displayName,
                      packagePrice: packageDetail?.packagePrice,
                      packageStartDate: admissionPackageDetails?.find(
                        (x) => x.packageId === packageDetail.id,
                      )?.startDate,
                      packageEndDate: admissionPackageDetails?.find(
                        (x) => x.packageId === packageDetail.id,
                      )?.endDate,
                    });
                  }
                });

                this.itemInvoice.packageDetails =
                  JSON.stringify(allPackageDetails);

                await this.sharedService
                  .getServiceList(
                    packageResponse.map((pkg: any) => pkg.profitLossServiceId),
                  )
                  .then((serviceResponse: any) => {
                    this.serviceListData.forEach((element) => {
                      element.profitLossServiceId = packageResponse.find(
                        (pkg: any) => pkg.id === element.packageId,
                      )?.profitLossServiceId;
                      if (
                        element.profitLossServiceId !== undefined &&
                        !this.serviceListData.find(
                          (x) => x.serviceId === element.profitLossServiceId,
                        )
                      ) {
                        var packageDetail = packageResponse.find(
                          (x) => x.id === element.packageId,
                        );
                        var admissionPackageDetail =
                          admissionPackageDetails?.find(
                            (x) => x.packageId === element.packageId,
                          );

                        element.packageDetails = {
                          packageId: packageDetail?.id,
                          pacakgeName: packageDetail?.displayName,
                          packagePrice: packageDetail?.packagePrice,
                          packageStartDate: admissionPackageDetail?.startDate,
                          packageEndDate: admissionPackageDetail?.endDate,
                        };

                        this.serviceListData.push({
                          serviceId: element.profitLossServiceId,
                          serviceGrpId: serviceResponse.find(
                            (x) => x.id === element.profitLossServiceId,
                          )?.serviceGroupId,
                          serviceGroupName: this.ServiceGroupItems.find(
                            (x) =>
                              x.id ===
                              serviceResponse.find(
                                (x) => x.id === element.profitLossServiceId,
                              )?.serviceGroupId,
                          )?.displayName,
                          serviceName: serviceResponse.find(
                            (x) => x.id === element.profitLossServiceId,
                          ).displayName,
                          serviceItemQty: 1,
                          packageId: element.packageId,
                          packageName: element.packageName,
                          serviceItemMrp:
                            packageDetail?.packagePrice -
                            element.serviceItemAmt,
                          serviceItemAmt:
                            packageDetail?.packagePrice -
                            element.serviceItemAmt,
                          taxAmt: 0,
                          admDocId: element.admDocId,
                          serviceOrdDt: new Date().toISOString(),
                          displayDate: this.datepipe.transform(
                            new Date(Date.now()),
                            this.commonMethod.datepipeFormat,
                          ),
                          render: true,
                          patientDiscount: 0,
                          percentage: 0,
                          packageDetails: element?.packageDetails,
                        });
                      } else {
                        const existingService = this.serviceListData.find(
                          (item) =>
                            item.serviceId === element.profitLossServiceId,
                        );
                        if (existingService) {
                          existingService.serviceItemMrp -=
                            element.serviceItemAmt;
                          existingService.serviceItemAmt -=
                            element.serviceItemAmt;
                        }
                      }
                    });
                  });
              });
            this.serviceListData = this.serviceListData.sort((a, b) => {
              return (
                new Date(b.serviceOrdDt).getTime() -
                new Date(a.serviceOrdDt).getTime()
              );
            });

            this.invoiceServiceItemTable.dataSource.data = this.serviceListData;

            let newData = [...this.invoiceServiceItemTable.dataSource.data];
            packageDetails.forEach((element) => {
              this.totalCollectionAmount += element.packagePrice;
              newData.push({
                packageId: element.id,
                serviceName: element.displayName,
                serviceItemAmt: element.packagePrice,
                serviceItemMrp: element.packagePrice,
                serviceItemQty: 1,
                patientDiscount: 0,
                percentage: 0,
                colorCode: "#34ff103b",
                displayDate: this.datepipe.transform(
                  new Date(Date.now()),
                  this.commonMethod.datepipeFormat,
                ),
                render: true,
              });
            });

            this.invoiceServiceItemTable.dataSource.data = newData.filter(
              (x) => x.packageName === undefined || x.packageName === null,
            );
            this.originalInvoiceServiceItems = [
              ...this.invoiceServiceItemTable.dataSource.data,
            ];
            this.applyHeaderDiscountFromInvoiceIfNeeded();
            this.calculateBillingAmount();
            this.bindServiceGroupDataTable();
          });
      });
  }

  filterServiceItemTableBasedOnCheckbox() {
    var selectedServiceGroup =
      this.invoiceServiceGroupItemomponent.dataSource.data
        .filter((x) => x.select == true)
        .map((a) => a.serviceGroupName);
    if (selectedServiceGroup.length > 0) {
      var data = [];
      if (selectedServiceGroup.includes("Package")) {
        const packageItems = this.originalInvoiceServiceItems.filter(
          (x) =>
            x.packageId !== null &&
            x.packageId !== undefined &&
            (x.packageName === undefined ||
              x.packageName === null ||
              x.packageId === "00000000-0000-0000-0000-000000000000"),
        );
        data = data.concat(packageItems);

        selectedServiceGroup = selectedServiceGroup.filter(
          (x) => x !== "Package",
        );
      }
      const otherItems = this.originalInvoiceServiceItems.filter((x) =>
        selectedServiceGroup.includes(x.serviceGroupName),
      );
      data = data.concat(otherItems);
      this.invoiceServiceItemTable.dataSource.data = data;
    } else {
      this.invoiceServiceItemTable.dataSource.data =
        this.originalInvoiceServiceItems;
    }
  }

  onDepositClose(depositeDetails) {
    this.itemInvoice.invoiceDepositDetails = depositeDetails;
    console.log(depositeDetails);
  }

  /**
   * Same contract as billing-detail / gc-billingdiscount: { amount, percentage, discounttype }.
   * When discount type is Header (not line-wise), distributes discount to each row's patientDiscount.
   */
  headerDiscountValueChange(discount: any) {
    if (this.isLineWiseDiscount) {
      return;
    }
    this.applyHeaderDiscountToIpdLines({
      amount: discount?.amount ?? 0,
      percentage: discount?.percentage ?? 0,
      discounttype: discount?.discounttype,
    });
  }

  private roundMoney(n: number): number {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  /**
   * Mirrors billing-item.addingHeaderDiscountToServices for IPD rows (patientDiscount / serviceItemAmt).
   */
  private applyHeaderDiscountToIpdLines(discount: {
    amount: number;
    percentage: number;
    discounttype: string;
  }): void {
    const rows = this.invoiceServiceItemTable?.dataSource?.data as any[];
    if (!rows?.length) {
      return;
    }

    const pct = Number(discount.percentage) || 0;
    const amt = Number(discount.amount) || 0;
    if (pct === 0 && amt === 0) {
      rows.forEach((element) => {
        const lineGross =
          (Number(element.serviceItemMrp) || 0) *
          (Number(element.serviceItemQty) || 1);
        element.patientDiscount = 0;
        element.percentage = 0;
        element.displayamount = this.roundMoney(lineGross);
      });
      this.invoiceServiceItemTable?.refresh?.();
      this.calculateBillingAmount();
      this.bindServiceGroupDataTable();
      return;
    }

    if (discount.discounttype == null) {
      return;
    }

    let discountPercentage = Number(discount.percentage);
    discountPercentage = this.roundMoney(discountPercentage);
    let totaldiscount = 0;

    rows.forEach((element) => {
      const lineGross =
        (Number(element.serviceItemMrp) || 0) *
        (Number(element.serviceItemQty) || 1);
      if (lineGross > 0) {
        const pd = (lineGross * discountPercentage) / 100;
        element.patientDiscount = this.roundMoney(pd);
        element.percentage = discountPercentage;
        totaldiscount += element.patientDiscount;
        // Keep serviceItemAmt unchanged, update displayamount instead
        element.displayamount = this.roundMoney(
          lineGross - element.patientDiscount,
        );
      } else {
        element.patientDiscount = 0;
        element.percentage = 0;
        element.displayamount = this.roundMoney(lineGross);
      }
    });

    if (discount.discounttype === "Amount") {
      const remainDiscount = this.roundMoney(
        Number(discount.amount) - totaldiscount,
      );
      if (remainDiscount && rows.length > 0) {
        const last = rows[rows.length - 1];
        const lg =
          (Number(last.serviceItemMrp) || 0) *
          (Number(last.serviceItemQty) || 1);
        last.patientDiscount = this.roundMoney(
          last.patientDiscount + remainDiscount,
        );
        last.percentage =
          lg > 0
            ? this.roundMoney((last.patientDiscount / lg) * 100)
            : 0;
        last.displayamount = this.roundMoney(lg - last.patientDiscount);
      }
    }

    this.invoiceServiceItemTable?.refresh?.();
    this.calculateBillingAmount();
    this.bindServiceGroupDataTable();
  }

  /** After services load, re-apply header discount so new lines get patientDiscount (same as billing-detail). */
  private applyHeaderDiscountFromInvoiceIfNeeded(): void {
    if (this.isLineWiseDiscount) {
      return;
    }
    const inv = this.itemInvoice?.invoiceDiscount;
    if (inv?.discountType === "Line") {
      return;
    }
    if (!inv?.discountMethod) {
      return;
    }
    const hasValue =
      (inv.discountAmount != null && Number(inv.discountAmount) > 0) ||
      (inv.discountValue != null && Number(inv.discountValue) > 0);
    if (!hasValue) {
      return;
    }
    this.applyHeaderDiscountToIpdLines({
      amount: Number(inv.discountAmount) || 0,
      percentage: Number(inv.discountValue) || 0,
      discounttype: inv.discountMethod,
    });
  }

  discountTypeChange(param: any) {
    const discountType = param.discountType;
    if (discountType === "Line") {
      // In IPD, line-wise editing should remain enabled for both Amount and Percentage methods.
      this.isLineWiseDiscount = true;
      this.isLineWiseDiscountWithPercentage =
        (param.discountMethod === "Percentage");
    } else {
      this.isLineWiseDiscount = false;
      this.isLineWiseDiscountWithPercentage = false;

      if (
        this.invoiceServiceItemTable?.dataSource?.data
      ) {
        this.invoiceServiceItemTable.dataSource.data.forEach((item) => {
          if (item.patientDiscount > 0) {
            item.serviceItemAmt =
              (item.serviceItemMrp || 0) * (item.serviceItemQty || 1);
            item.patientDiscount = 0;
            item.percentage = 0;
          }
        });
        this.calculateBillingAmount();
        this.bindServiceGroupDataTable();
        this.invoiceServiceItemTable.refresh();
      }
    }
  }

  onDiscountChange(valueOrEvent: any, row: any) {
    const discountValue =
      valueOrEvent != null &&
      typeof valueOrEvent === "object" &&
      "target" in valueOrEvent
        ? parseFloat((valueOrEvent.target as HTMLInputElement).value) || 0
        : parseFloat(valueOrEvent) || 0;
    const originalAmount =
      (row.serviceItemMrp || 0) * (row.serviceItemQty || 1);

    row.patientDiscount = discountValue;

    if (row.patientDiscount < 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.discountValidationZero"),
      );
      row.patientDiscount = 0;
      row.displayamount = originalAmount;
      row.percentage = 0;
      return;
    }

    if (row.patientDiscount > originalAmount) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.discountValidation"),
      );
      row.patientDiscount = 0;
      row.displayamount = originalAmount;
      row.percentage = 0;
      return;
    }

    // Update displayamount for Net column
    row.displayamount = originalAmount - row.patientDiscount;
    row.percentage =
      originalAmount > 0
        ? this.roundMoney((row.patientDiscount / originalAmount) * 100)
        : 0;
    
    if (this.invoiceServiceItemTable && this.invoiceServiceItemTable.refresh) {
      this.invoiceServiceItemTable.refresh();
    }
    this.calculateBillingAmount();
    this.bindServiceGroupDataTable();
  }

  onChangePercentage(valueOrEvent: any, row: any) {
    const percentageValue =
      valueOrEvent != null &&
      typeof valueOrEvent === "object" &&
      "target" in valueOrEvent
        ? parseFloat((valueOrEvent.target as HTMLInputElement).value) || 0
        : parseFloat(valueOrEvent) || 0;

    const originalAmount =
      (row.serviceItemMrp || 0) * (row.serviceItemQty || 1);

    row.percentage = percentageValue;
    if (row.percentage < 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.PercentageValidationZero"),
      );
      row.percentage = 0;
      row.patientDiscount = 0;
      row.displayamount = originalAmount;
      return;
    }
    if (row.percentage > 100) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.PercentageValidation"),
      );
      row.percentage = 0;
      row.patientDiscount = 0;
      row.displayamount = originalAmount;
      return;
    }

    row.patientDiscount = this.roundMoney((originalAmount * row.percentage) / 100);
    // Update displayamount for Net column
    row.displayamount = this.roundMoney(originalAmount - row.patientDiscount);

    if (this.invoiceServiceItemTable && this.invoiceServiceItemTable.refresh) {
      this.invoiceServiceItemTable.refresh();
    }
    this.calculateBillingAmount();
    this.bindServiceGroupDataTable();
  }

  private async bindDepositPaymentDetails(patientId, appointmentId) {
    await this.depositService
      .getDepositPaymentDetailsByPatient(patientId, appointmentId)
      .then((depositResponse) => {
        var totalDepositAmount: number = 0;
        depositResponse.forEach((element) => {
          element.depositPaymentDetails.forEach((depositPayment) => {
            totalDepositAmount =
              totalDepositAmount + depositPayment.receivedAmount;
          });
        });
        console.log("total Deposit Amount is :", totalDepositAmount);
        this.itemInvoice.invoiceMasterDetail.totalDepositAmount =
          totalDepositAmount;

        if (this.itemInvoice.invoiceMasterDetail.totalDepositAmount > 0) {
          if (
            this.itemInvoice.invoiceMasterDetail.totalDepositAmount >
            this.itemInvoice.invoicePayment.toBeCollected
          ) {
            if (!this.itemInvoice.invoiceMasterDetail.adjustingDepositAmount)
              this.itemInvoice.invoiceMasterDetail.adjustingDepositAmount = 0;

            this.itemInvoice.invoiceMasterDetail.refundAmount =
              this.itemInvoice.invoiceMasterDetail.totalDepositAmount -
              this.itemInvoice.invoiceMasterDetail.adjustingDepositAmount;
          } else this.itemInvoice.invoiceMasterDetail.refundAmount = 0;
        } else {
          this.itemInvoice.invoiceMasterDetail.refundAmount = 0;
        }

        this.itemInvoice.invoiceMasterDetail.totalAdjustedDepositAmount =
          this.itemInvoice.invoiceMasterDetail.totalDepositAmount;
      });
  }

  calculateTotalAmount(constTotalAmount) {
    //const constTotalAmount = Math.round(ele.serviceItemAmt * 100) / 100;
    const fraction = parseFloat(
      (constTotalAmount - Math.floor(constTotalAmount)).toFixed(2),
    );
    let dispencetype = "IPDCASH";
    let roundNames = [];

    if (this.RoundOffData != null) {
      this.RoundOffData.forEach((item1) => {
        const roundName = item1["roundName"]?.toString();
        if (roundName && !roundNames.includes(roundName)) {
          roundNames.push(roundName);
        }
      });
    }

    let sumAmt = 0;
    if (roundNames.includes(dispencetype)) {
      let roundingType = null;
      this.RoundOffData.forEach((item1) => {
        if (item1["roundName"]?.toString() === dispencetype) {
          roundingType = item1["roundType"]?.toString();
          return;
        }
      });
      let displayTotalAmount = constTotalAmount;

      switch (roundingType) {
        case "LOWER":
          displayTotalAmount = Math.floor(constTotalAmount); // Go to previous integer
          break;
        case "UPPER":
          displayTotalAmount = Math.ceil(constTotalAmount); // Standard round up
          break;
        case "NRCURRENCY":
          if (fraction >= 0.0 && fraction <= 0.49) {
            displayTotalAmount = Math.floor(constTotalAmount); // Treat as LOWER
          } else if (fraction >= 0.5 && fraction <= 0.99) {
            displayTotalAmount = Math.ceil(constTotalAmount);
          }
          break;
        case "NOROUND":
        default:
          displayTotalAmount = constTotalAmount;
          break;
      }
      sumAmt = displayTotalAmount;
    } else {
      sumAmt = constTotalAmount;
    }

    return sumAmt;
  }

  bindServiceGroupDataTable() {
    const grouped = this.groupBy(
      "serviceGrpId",
      this.serviceListData.filter(
        (x) =>
          x.packageId === null ||
          x.packageId === undefined ||
          x.packageId === "00000000-0000-0000-0000-000000000000",
      ),
    );
    var groupData = [];
    grouped.forEach((element) => {
      if (element.key) {
        var sumAmt = 0;
        let serviceGroupId = "";
        let ServiceModel = {};
        let serviceGroupName = "";
        element.values.forEach((ele) => {
          const mrp = Number(ele.serviceItemMrp) || 0;
          const qty = ele.serviceItemQty == null || ele.serviceItemQty === '' ? 0 : Number(ele.serviceItemQty);
          const constTotalAmount = Math.sign(mrp * qty) * Math.round(Math.abs(mrp * qty) * 100) / 100;
          if (constTotalAmount < 0) {
            sumAmt += constTotalAmount;
          } else {
            sumAmt += this.calculateTotalAmount(constTotalAmount);
          }

          serviceGroupId = ele.serviceGrpId;
          serviceGroupName = ele.serviceGroupName;
        });
        ServiceModel["serviceGroupName"] = serviceGroupName;
        ServiceModel["serviceGroupId"] = serviceGroupId;
        ServiceModel["amount"] = sumAmt;

        ServiceModel["select"] = false;
        groupData.push(ServiceModel);
      }
    });
    const filteredItems = this.invoiceServiceItemTable.dataSource.data.filter(
      (x) =>
        x.packageId !== null &&
        x.packageId !== undefined &&
        x.packageId !== "00000000-0000-0000-0000-000000000000" &&
        (x.packageName === undefined || x.packageName === null),
    );

    if (filteredItems.length > 0) {
      const totalAmount = filteredItems.reduce(
        (sum, item) => sum + (item.serviceItemAmt || 0),
        0,
      );

      let ServiceModel: any = {};
      ServiceModel["serviceGroupName"] = "Package";
      ServiceModel["amount"] = totalAmount;
      ServiceModel["select"] = false;

      groupData.push(ServiceModel);
    }
    this.invoiceServiceGroupItemomponent.dataSource.data = groupData;
  }

  async save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.loading = true;
    this.bindInvoiceItem();

    if (
      !this.itemInvoice.patientId ||
      this.itemInvoice.patientId == "00000000-0000-0000-0000-000000000000"
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.MsgForSelectPatient"),
      );
      this.loading = false;
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    if (
      !this.itemInvoice.appointmentId ||
      this.itemInvoice.appointmentId == "00000000-0000-0000-0000-000000000000"
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.MsgForSelectAppoitment"),
      );
      this.loading = false;
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.itemInvoice.invoiceType == "Credit") {
      this.itemInvoice.invoiceMasterDetail.settlementType = "PartialSettlement";
      this.itemInvoice.invoiceMasterDetail.partialSettlementReason =
        "credit invoice created";

      var paymnet = new ModeOfPayment();
      paymnet.paymentType = "Cash";
      // paymnet.currencyName = "Us Dollar";
      paymnet.baseCurrencyId = this.baseCurrencyId;
      paymnet.currencyId = this.baseCurrencyId;
      paymnet.chequeDate = new Date();
      paymnet.paidDate = new Date();
      paymnet.totalAmount = 0;
      paymnet.toBeCollected = 0;
      paymnet.receivedAmount = 0;
      paymnet.displayreceivedamount = "0";
      paymnet.facilityId = this.itemInvoice.facilityId;

      this.itemInvoice.invoicePaymentDetails.push(paymnet);
    }

    if (
      this.itemInvoice.invoiceMasterDetail.settlementType == "PartialSettlement"
    ) {
      this.itemInvoice.invoiceMasterDetail.totalInvoiceAmount =
        this.itemInvoice.invoicePayment.totalBillAmount;
      this.itemInvoice.invoiceMasterDetail.totalPayableAmount =
        this.itemInvoice.invoicePayment.totalAmount;
      this.itemInvoice.invoiceMasterDetail.netPayableAmount =
        this.itemInvoice.invoicePayment.totalBillAmount -
        this.itemInvoice.invoicePayment.totalAmount;

      if (
        !this.itemInvoice.invoiceMasterDetail.partialSettlementReason ||
        this.itemInvoice.invoiceMasterDetail.partialSettlementReason == "" ||
        this.itemInvoice.invoiceMasterDetail.partialSettlementReason == null
      ) {
        this.formGroup
          .get("PartialSettlementReason")
          .setErrors({ require: true });
        this.formValidationService.showFailerToast(
          this.translationService.translate("BillingMain.PartialReasonReq"),
        );
        this.loading = false;
        (button as HTMLElement).removeAttribute("disabled");
        return;
      } else {
        this.itemInvoice.invoiceMasterDetail.partialSettlementReason =
          this.itemInvoice.invoiceMasterDetail.partialSettlementReason;
        this.formGroup.get("PartialSettlementReason").setErrors(null);
      }
      if (this.itemInvoice.invoicePayment.toBeCollected < 1) {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "BillingMain.ToBeCollectedValidate",
          ),
        );
        this.loading = false;
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }
    }
    this.formGroup.updateValueAndValidity();

    this.itemInvoice.code = "Auto generated";
    var token;
    this.itemInvoice.invoiceBy =
      this.commonMethod.getTokenValue("employeeId") != ""
        ? this.commonMethod.getTokenValue("employeeId")
        : "00000000-0000-0000-0000-000000000000";
    token = localStorage.getItem("access_token");
    this.itemInvoice.doctorId = this.doctorId;
    //this.invoiceByDisplay = decoded.idp;
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    token = localStorage.getItem("access_token");

    if (
      this.itemInvoice.motherCrNo == undefined ||
      this.itemInvoice.appointmentId == ""
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "PatientOrder.PatientRequiredValidation",
        ),
      );
      this.loading = false;
      (button as HTMLElement).removeAttribute("disabled");
      return;
    } else {
      if (this.itemInvoice.invoiceServiceDetails.length <= 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("BillingMain.ServicesNotFound"),
        );
        this.loading = false;
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }
    }

    const { value: IsSettlement } = this.formGroup.controls["IsSettlement"];
    if (IsSettlement) {
      if (
        this.itemInvoice.invoicePaymentDetails == undefined ||
        this.itemInvoice.invoicePaymentDetails.length === 0
      ) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Billing.PaymentMsg"),
        );
        this.loading = false;
        (button as HTMLElement).removeAttribute("disabled");
        return;
      } else {
        this.itemInvoice.invoicePaymentDetails.forEach((element) => {
          element.facilityId = this.itemInvoice.facilityId;
        });
      }
    } else if (
      this.itemInvoice.invoiceMasterDetail.settlementType != "PartialSettlement"
    ) {
      this.itemInvoice.invoiceMasterDetail = new InvoiceMasterDetail();
      this.itemInvoice.invoiceMasterDetail.isSettlement = false;
      this.itemInvoice.invoiceMasterDetail.settlementType = "NoSettlement";
    }

    for (
      let index = 0;
      index < this.itemInvoice.invoiceServiceDetails.length;
      index++
    ) {
      const element = this.itemInvoice.invoiceServiceDetails[index];
      if (element.isPay == false) {
        this.itemInvoice.invoiceServiceDetails.splice(index, 1);
      }
    }

    if (
      this.itemInvoice.invoiceServiceDetails != undefined &&
      this.itemInvoice.invoiceServiceDetails != null &&
      this.itemInvoice.invoiceServiceDetails.length > 0
    ) {
      if (
        this.itemInvoice.invoiceServiceDetails.filter((f) => f.isPay == false)
          .length > 0
      ) {
        this.itemInvoice.invoiceMasterDetail.isSettlement = true;
        this.itemInvoice.invoiceMasterDetail.settlementType =
          "PartialSettlement";
      }
    }

    if (
      this.itemInvoice.invoiceMasterDetail.settlementType == "FullSettlement" &&
      this.itemInvoice.invoicePayment.toBeCollected != 0
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.AmountNotMatch"),
      );
      this.loading = false;
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    this.itemInvoice.inovicePaidAmount =
      this.itemInvoice.invoicePayment.totalAmount;

    if (
      this.itemInvoice.invoiceMasterDetail.isSettlement == false &&
      this.itemInvoice.invoiceMasterDetail.isSummaryInvoice == false
    ) {
      this.itemInvoice.invoicePaymentDetails = [];
    }

    if (
      this.itemInvoice.invoiceMasterDetail.isSettlement == false &&
      this.itemInvoice.invoiceMasterDetail.isSummaryInvoice == false
    ) {
      this.itemInvoice.invoicePaymentDetails = [];
    }

    if (
      this.itemInvoice.invoiceMasterDetail.isSettlement == false &&
      this.itemInvoice.invoiceMasterDetail.settlementType == "NoSettlement"
    ) {
      this.itemInvoice.invoicePaymentDetails = [];
    }

    if (
      this.itemInvoice.invoiceMasterDetail.settlementType == "FullSettlement"
    ) {
      this.itemInvoice.invoiceMasterDetail.isSettlement = true;
    }

    if (this.itemInvoice.lastName)
      this.itemInvoice.name =
        this.itemInvoice.firstName + " " + this.itemInvoice.lastName;
    else this.itemInvoice.name = this.itemInvoice.firstName;

    var firstName = this.itemInvoice.firstName
      ? "-" + this.itemInvoice.firstName
      : "";
    var lastName = this.itemInvoice.lastName
      ? "-" + this.itemInvoice.lastName
      : "";

    this.itemInvoice.invoiceMasterDetail.isSettlement = true;
    // this.itemInvoice.taxAmount =
    //   this.invoiceServiceItemDetail.taxAmount;
    this.itemInvoice.roundoff = this.itemInvoice.invoicePayment.roundOffAmount;

    if (this.itemInvoice.admissionId && this.itemInvoice.admissionId != '00000000-0000-0000-0000-000000000000') {
      await this.setOrganizationDetails(this.itemInvoice.admissionId);
    }


    this.billingService.create(this.itemInvoice).then(
      (response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg"),
        );
        this.backToList();
        this.loading = false;
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
        this.loading = false;
      },
    );
  }

  async setOrganizationDetails(admissionId: any) {
    try {
      const admissionDetails = await this.sharedService.getDirectAdmissionById(admissionId);
      if (admissionDetails && admissionDetails?.admissionEligibility[0]?.organisationId) {
        this.itemInvoice.organisationId = admissionDetails?.admissionEligibility[0]?.organisationId;
      }
    } catch (error) {
      console.error('Failed to get organization details:', error);
      // Continue with save even if organization details fail
    }
  }

  async bindInvoiceItem() {
    let serviceItem = [];
    this.itemInvoice.invoiceServiceDetails = new Array<InvoiceServiceDetail>();
    let grouped = this.groupBy("serviceGrpId", this.serviceListData);
    var groupData = [];
    grouped.forEach((element) => {
      if (element.key) {
        var sumAmt = 0;
        let serviceGroupId = "";
        let ServiceModel = {};
        let serviceGroupName = "";
        element.values.forEach((ele) => {
          sumAmt += ele.serviceItemAmt;
          serviceGroupId = ele.serviceGrpId;
          serviceGroupName = ele.serviceGroupName;
        });
        ServiceModel["serviceGroupName"] = serviceGroupName;
        ServiceModel["serviceGroupId"] = serviceGroupId;
        ServiceModel["amount"] = sumAmt;

        ServiceModel["select"] = false;
        groupData.push(ServiceModel);
      }
    });
    console.log(groupData);
    groupData.forEach((element) => {
      let groupID: string = "";
      this.invoiceServiceDetail = new InvoiceServiceDetail();
      this.invoiceServiceDetail.invoiceServiceItemDetails =
        new Array<InvoiceServiceItemDetail>();
      this.invoiceServiceDetail.serviceGroupName = element.serviceGroupName;
      this.invoiceServiceDetail.serviceGroupId = element.serviceGroupId;
      this.invoiceServiceDetail.totalAmount = element.amount;
      this.invoiceServiceDetail.isPay = true;
      groupID = element.serviceGroupId;
      this.itemInvoice.invoiceServiceDetails.push(this.invoiceServiceDetail);
      serviceItem = this.itemInvoice.invoiceServiceDetails;

      let serviceItemDetails = this.serviceListData.filter(
        (x) => x.serviceGrpId == element.serviceGroupId,
      );
      this.itemInvoice.admissionId = serviceItemDetails[0]?.admissionId;
      this.itemInvoice.visitId = serviceItemDetails[0]?.visitId;

      serviceItemDetails.forEach((itemDetails) => {
        this.invoiceServiceItemDetail = new InvoiceServiceItemDetail();
        this.invoiceServiceItemDetail.isCancel = itemDetails.cancellation;
        this.invoiceServiceItemDetail.rendered = itemDetails.render;
        this.invoiceServiceItemDetail.isPay = itemDetails.pay;
        this.invoiceServiceItemDetail.discount = itemDetails.patientDiscount;
        this.invoiceServiceItemDetail.requisitionNumber =
          itemDetails.requisitionNumber;
        this.invoiceServiceItemDetail.serviceName = itemDetails.serviceName;
        this.invoiceServiceItemDetail.serviceId = itemDetails.serviceId;
        this.invoiceServiceItemDetail.itemId =
          itemDetails.itemId ?? "00000000-0000-0000-0000-000000000000";
        this.invoiceServiceItemDetail.itemName = itemDetails.serviceName;
        this.invoiceServiceItemDetail.orderId = itemDetails.orderId;
        this.invoiceServiceItemDetail.serviceDate =
          itemDetails.serviceOrdDt &&
          !isNaN(new Date(itemDetails.serviceOrdDt).getTime())
            ? new Date(itemDetails.serviceOrdDt).toISOString()
            : new Date().toISOString();
        this.invoiceServiceItemDetail.quantity = itemDetails.serviceItemQty;
        this.invoiceServiceItemDetail.taxAmount = itemDetails.taxAmt;
        this.invoiceServiceItemDetail.isVariableService =
          itemDetails.variableTariff;
        this.invoiceServiceItemDetail.patientEligibilityDisco =
          itemDetails.sponsorDiscount;
        this.invoiceServiceItemDetail.coPaymentAmount =
          itemDetails.coPaymentAmount;
        this.invoiceServiceItemDetail.price =
          Math.round((itemDetails.serviceItemMrp + Number.EPSILON) * 100) / 100;
        this.invoiceServiceItemDetail.netamonunt =
          Math.round((itemDetails.serviceItemAmt + Number.EPSILON) * 100) / 100;
        if (itemDetails.itemId != null) {
          this.invoiceServiceItemDetail.amount =
            Math.round(
              (this.invoiceServiceItemDetail.netamonunt + Number.EPSILON) * 100,
            ) / 100;
        } else {
          this.invoiceServiceItemDetail.amount =
            Math.round(
              (this.invoiceServiceItemDetail.netamonunt +
                this.invoiceServiceItemDetail.taxAmount +
                Number.EPSILON) *
              100,
            ) / 100;
        }
        this.invoiceServiceItemDetail.docShrAppFlag = itemDetails.docShrAppFlag;
        this.invoiceServiceItemDetail.docShrAmtPrcntFlag =
          itemDetails.docShrAmtPrcntFlag;
        this.invoiceServiceItemDetail.docShrPrcnt = itemDetails.docShrPrcnt;
        this.invoiceServiceItemDetail.docShrAmt = itemDetails.docShrAmt;
        this.invoiceServiceItemDetail.shrDocId = itemDetails.shrDocId;
        this.invoiceServiceItemDetail.opdBedClassId = itemDetails.ptnClsId;
        this.invoiceServiceItemDetail.serviceGroupId = itemDetails.serviceGrpId;
        this.invoiceServiceItemDetail.serviceGroupName =
          itemDetails.serviceGroupName;
        this.invoiceServiceItemDetail.orderingConsultantId =
          itemDetails.admDocId;
        this.invoiceServiceItemDetail.investigationId =
          itemDetails.investigationId;
        this.invoiceServiceItemDetail.packageId = itemDetails.packageId
          ? itemDetails.packageId
          : "00000000-0000-0000-0000-000000000000";
        serviceItem.forEach((ele) => {
          if (ele.serviceGroupId == itemDetails.serviceGrpId) {
            ele.invoiceServiceItemDetails.push(this.invoiceServiceItemDetail);
          }
        });
      });
    });
    this.itemInvoice.invoiceServiceDetails = serviceItem;
  }

  backToList() {
    this.router.navigate(["/ipdservice/directadmission"]);
  }

  groupBy(key, array) {
    return array.reduce((all, current) => {
      const existingKey = all.find((existing) => existing.key === current[key]);
      if (!existingKey) {
        all.push({ key: current[key], values: [current] });
      } else {
        existingKey.values.push(current);
      }
      return all;
    }, []);
  }

  onSelectCancelCheckbox(event, row) {
    if ((event.target as HTMLInputElement).checked == true) {
      row.cancel = true;
    } else {
      row.cancel = false;
      row.reasonForCancellation = "";
    }
  }

  onSelectRenderCheckbox(event, row) {
    if ((event.target as HTMLInputElement).checked == true) {
      row.rendered = true;
    } else {
      row.rendered = false;
    }
  }

  async getPatientDetail(patientId: string) {
    this.patientregistrationService
      .getPatientregistration(patientId)
      .then((mainResponse) => {
        if (mainResponse["patientPhotographDetail"]) {
          this.itemInvoice.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            mainResponse["patientPhotographDetail"].imagePath,
          );
        }
        this.BindMasterData().then(() => {
          this.sharedService
            .getPatientregistrationcrno(mainResponse["code"])
            .then((response) => {
              this.itemInvoice.firstName = response.patregi.firstName;
              this.itemInvoice.lastName = response.patregi.lastName;
              if (this.itemInvoice.lastName == null) {
                this.itemInvoice.lastName = "";
              }
              this.itemInvoice.displayName = response.patregi.displayName;
              // this.itemInvoice.displayCode = response.patregi.code;
              this.itemInvoice.dob = this.datepipe.transform(
                response.patregi.dob,
                this.commonMethod.datepipeFormat,
              );
              if (this.GenderData.length > 0)
                this.itemInvoice.gender = this.GenderData.find(
                  (x) => x.id == response.patregi.gender,
                ).displayName;
              this.itemInvoice.mobileNo =
                response.patientContactDetail.mobileNo;
              this.paymentService.setpatientPhoneNo.next(
                this.itemInvoice.mobileNo,
              );
              this.itemInvoice.middleName = response.patregi.middleName;
              this.itemInvoice.patientId = response["id"];
              this.itemInvoice.doctorName = this.consultingdoctorData.find(
                (x) => x.id === this.doctorId,
              )?.displayName;

              if (
                response &&
                response["patientPhotographDetail"] &&
                response["patientPhotographDetail"].imagePath != null &&
                response["patientPhotographDetail"].imagePath != "" &&
                response["patientPhotographDetail"].imagePath != undefined
              )
                this.itemInvoice.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    response["patientPhotographDetail"].imagePath,
                  );
              else if (this.itemInvoice.gender == "Female")
                this.itemInvoice.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    "./assets/images/avatars/female-shape.png",
                  );
              else
                this.itemInvoice.imagePath =
                  this.sanitizer.bypassSecurityTrustUrl(
                    "./assets/images/avatars/man-shape.png",
                  );

              this.itemInvoice.ageGender = this.commonMethod.CalculateAgeGender(
                response.patregi.dob,
                this.itemInvoice.gender,
                true,
              );
              this.commonMethod
                .generateAddressFromObject(response["patientContactDetail"])
                .then((add) => {
                  this.itemInvoice.address = add;
                });
            });
        });
      });
    await this.bindDepositPaymentDetails(
      this.itemInvoice.patientId,
      this.itemInvoice.appointmentId,
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.GenderData || current.GenderData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.patientregistrationService.fetch_Enum("Gender"),
          this.sharedService.geConsultingDoctorList(),
        ]).then(function (response: any) {
          current.GenderData = response[0];
          current.consultingdoctorData = response[1];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  onSelectAllCheckBox(isSelected: boolean) {
    // this.invoiceServiceGroupItemomponent.dataSource.data.forEach(
    //   (x) => (x.select = isSelected)
    // );
    // this.filterServiceItemTableBasedOnCheckbox();
    this.invoiceServiceItemTable.dataSource.data =
      this.originalInvoiceServiceItems;
  }

  onSelectFilterCheckbox(event, row) {
    row.select = !row.select;
    this.filterServiceItemTableBasedOnCheckbox();
  }

  OnAddBankfun(event) {
    this.bankName = event;
    this.modalReference = this.modalService.open(this.bankcontent, {
      size: "lg",
    });
  }

  calculateBillingAmount() {
    // Calculate total amount considering discounts
    let totalAmount = 0;
    if (this.invoiceServiceItemTable && this.invoiceServiceItemTable.dataSource && this.invoiceServiceItemTable.dataSource.data) {
      this.invoiceServiceItemTable.dataSource.data.forEach(item => {
        const mrp = Number(item.serviceItemMrp) || 0;
        const qty = item.serviceItemQty == null || item.serviceItemQty === '' ? 0 : Number(item.serviceItemQty);
        const lineAmt = Math.sign(mrp * qty) * Math.round(Math.abs(mrp * qty) * 100) / 100;
        if (lineAmt < 0) {
          totalAmount += lineAmt;
        } else {
          totalAmount += this.calculateTotalAmount(lineAmt);
        }
      });
    }

    this.totalCollectionAmount = Math.round(totalAmount * 100) / 100;
    
    if (this.itemInvoice.invoicePayment) {
      this.itemInvoice.invoicePayment.totalBillAmount = this.totalCollectionAmount;
      this.itemInvoice.invoicePayment.toBeCollected = this.totalCollectionAmount;
    }
    
    this.syncLineDiscountTotalToPayment();

    setTimeout(() => {
      if (this.paymentComponent?.setItemPaymentValue) {
        this.paymentComponent.setItemPaymentValue(this.totalCollectionAmount);
      }
      this.paymentComponent?.forceUpdatePaymentAmounts?.();
    }, 0);
  }

  /**
   * Line items par patientDiscount badalne par Mode of Payment → Discount → Total (DiscountAmount)
   * ko sum ke saath sync (billing-detail fetchData jaisa).
   */
  private syncLineDiscountTotalToPayment(): void {
    const rows = this.invoiceServiceItemTable?.dataSource?.data as any[];
    if (!rows?.length) {
      return;
    }

    let totalDiscount = 0;
    let grossTotal = 0;
    rows.forEach((row) => {
      const lineGross =
        (Number(row.serviceItemMrp) || 0) * (Number(row.serviceItemQty) || 1);
      grossTotal += lineGross;
      totalDiscount += Number(row.patientDiscount) || 0;
    });
    totalDiscount = this.roundMoney(totalDiscount);

    if (!this.itemInvoice.invoiceDiscount) {
      return;
    }
    const inv = this.itemInvoice.invoiceDiscount;
    inv.discountAmount = totalDiscount;

    if (inv.discountMethod === "Percentage" && grossTotal > 0) {
      inv.discountValue = this.roundMoney((totalDiscount / grossTotal) * 100);
    }

    const dfg = this.formGroup.get("discountFormGroup");
    if (dfg) {
      dfg
        .get("DiscountAmount")
        ?.setValue(totalDiscount, { emitEvent: false });
      if (inv.discountMethod === "Percentage" && grossTotal > 0) {
        dfg
          .get("DiscountValue")
          ?.setValue(inv.discountValue, { emitEvent: false });
      }
    }

    if (this.itemInvoice.invoicePayment) {
      this.itemInvoice.invoicePayment.discountAmount = totalDiscount;
    }
  }

  modalClose() {
    this.modalReference.close();
  }

  OnBankSubmitCancelClick(event: any) {
    this.bankservice.fetchOdata("", "").then((response: any) => {
      this.paymentComponent.paymentmodeComponent.bankData = response.value;
      this.paymentComponent.paymentmodeComponent.setBankName(
        this.paymentComponent.paymentmodeComponent.bankData,
      );
    });
  }

  onCodeChange(code) {
    this.itemInvoice.code = code;
  }

  onInvoiceBySelectChange(event) {
    this.itemInvoice.invoiceBy = event;
  }

  onInvoiceLocationSelectChange(event) {
    this.itemInvoice.invoiceLocation = event;
  }

  radioChange(val) {
    this.itemInvoice.invoiceType = val;
  }
}
