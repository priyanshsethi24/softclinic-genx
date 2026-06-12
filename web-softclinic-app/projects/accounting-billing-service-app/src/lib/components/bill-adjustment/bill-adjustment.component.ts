import { ChangeDetectorRef, Component, HostListener, OnInit, TemplateRef, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  InlineEditableTableComponent,
  LabordersModel,
  MatSelectComponent,
  OrderdetailModel,
  OrdermasterModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { BankService } from "../../services/bank-service";
import { SharedService } from "../../services/shared.service";
import { DomSanitizer } from "@angular/platform-browser";
import { ActivatedRoute, Router } from "@angular/router";
import { DatePipe, DecimalPipe } from "@angular/common";
import { PatientregistrationService } from "patient-service-app";
import { BillingService } from "../../services/billing-service";
import {
  BillAdjustment,
  BillAdjustmentOverview,
  ServicesListModel,
} from "./../../models/bill-adjustment-model";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { BillAdjustmentService } from "../../services/bill-adjustment-service";
import { RejectedResponse } from "pck-api";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { Subject } from "rxjs";
import { PreInvoiceService } from "../../services/pre-invoice-service";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { Decimal } from "../../typings/angular-l10n-decimal-stub";

@Component({
  selector: "acc-bill-adjustment",
  templateUrl: "./bill-adjustment.component.html",
  styleUrls: ["./bill-adjustment.component.scss"],
})
export class BillAdjustmentComponent implements OnInit {
  @ViewChild("invoiceAdjustedBy", { static: true })
  public invoiceAdjustedByComponent: MatSelectComponent;

  @ViewChild("billAdjustmentTable", { static: true })
  public billAdjustmentTable: InlineEditableTableComponent;

  @ViewChild("tableComponent", { static: true })
  public tableComponent: InlineEditableTableComponent;

  @ViewChild("discountContent", { static: true })
  discountModalContent: TemplateRef<any>;
  @ViewChild("depositContent", { static: true })
  depositModalContent: TemplateRef<any>;
  @ViewChild("addServiceContent", { static: true })
  addServiceModalContent: TemplateRef<any>;
  @ViewChild("packageContent", { static: true })
  packageContent: TemplateRef<any>;

  AdjustmentStatusData: any;
  GenderData: CommonDropdownModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  item: BillAdjustment = new BillAdjustment();
  appid: any;
  pid: any;
  visitTypeId: any;
  visitNumberId: any;
  crNo: any;
  doctorId: string = "";
  facilityId: any;
  ServiceGroupItems: any;
  ServicesList: any;
  constTotalAmount: Decimal
  submitted: boolean = false;
  invoiceAdjustedByData: any;
  employeeId: string;
  availableServices: Array<any> = [];
  modalReference: NgbModalRef;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  isLineWiseDiscount: boolean = false;
  isLineWiseDiscountWithPercentage: boolean = false;
  isAdjustmentCompleted: boolean = false;
  userId: string;
  serviceDetail: any;
  IspharmacyService: boolean = false;
  adjustmentData: any;
  adjustmentName: string;
  RoundOffData: any;
  preInvoiceData: [];
  packageDetails: any[] = [];
  filteredPackageDetails: CommonDropdownModel[] = [];
  selectedPackageId: string;
  checkLabPermission: boolean;
  balanceOverview: BillAdjustmentOverview = new BillAdjustmentOverview();

  formGroup = new FormGroup({
    invoiceAdjustedBy: new FormControl("", Validators.required),
    AdjustmentStatus: new FormControl(""),
    Package: new FormControl("")
  });

  constructor(private bankService: BankService,
    public sharedService: SharedService,
    private router: Router,
    public sanitizer: DomSanitizer,
    public billingService: BillingService,
    private datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public common: CommonMethod,
    private commonMethod: CommonMethod,
    public patientregistrationService: PatientregistrationService,
    public billAdjustmentService: BillAdjustmentService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private route: ActivatedRoute,
    private preInvoiceService: PreInvoiceService,
    private _decimalPipe: DecimalPipe,
    private cdRef: ChangeDetectorRef) { }

  async ngOnInit(): Promise<void> {
    this.employeeId = this.commonMethod.getTokenValue("employeeId");
    this.userId = this.commonMethod.getTokenValue("UserId");

    if (this.userId != "00000000-0000-0000-0000-000000000000" && this.userId) {
      this.item.invoiceAdjustedBy = this.userId;
      this.formGroup.controls["invoiceAdjustedBy"].setValue(this.userId);
      this.sharedService
        .getUser(this.item.invoiceAdjustedBy)
        .then((response: any) => {
          this.adjustmentName = response.displayName;
          this.patchBillAdjustmentFormFromItem();
          this.cdRef.detectChanges();
        });
    }

    await this.checkLabRights();

    this.route.params.subscribe(async (params) => {
      this.appid = params["appId"];
      this.crNo = params["crNo"];
      this.visitNumberId = params["visitNumberId"];
      this.pid = params["patientId"];
      this.visitTypeId = params["visitTypeId"];
      this.facilityId = params["facilityId"]

      if (this.item) {
        this.item.patientId = this.pid;
        this.item.appointmentId = this.appid;
        this.item.visitTypeId = this.visitTypeId;
        this.item.visitNumberId = this.visitNumberId;
        this.item.facilityId = this.facilityId;
      }

      if (this.item.patientId) {
        this.GetPatientDetail(this.item.patientId);
      }
      this.getOverviewData();
      this.getPatientOrderDetails();
    });

    await this.getBillAdjustmentData();
    this.bankService.fetch_Enum("AdjustmentStatus").then((response: any) => {
      this.AdjustmentStatusData = response;
      var AdjustmentStatus = this.AdjustmentStatusData.find(
        (x) =>
          x.displayName.toLowerCase().toString() ==
          "Adjustment - in Progress".toLowerCase().toString()
      ).id;
      if (AdjustmentStatus) {
        if (this.item.adjustmentStatus == null) {
          this.item.adjustmentStatus = AdjustmentStatus;
        }
      }
      this.patchBillAdjustmentFormFromItem();
    });

    this.sharedService
      .getVisitEntryOdata(
        "refId in (" + this.item.appointmentId + ")",
        "id,visitType,refId,patientId,facilityId,departmentId,clinicId,doctorId,code"
      )
      .then((response) => {
        this.doctorId = response.value[0]?.doctorId;
      });

    await this.sharedService.getRoundOffValue(this.facilityId).then((response) => {
      this.RoundOffData = response;
    });
  }

  getBillAdjustmentData() {
    this.billAdjustmentService
      .getbyPatientIdAppointmentIdForAdjustment(
        this.item.patientId,
        this.item.appointmentId
      )
      .then((res) => {
        if (res) {
          this.adjustmentData = res;
          this.item.adjustmentStatus = res.adjustmentStatus;
          if (res.invoiceAdjustedBy) {
            this.item.invoiceAdjustedBy = res.invoiceAdjustedBy;
            this.formGroup.controls["invoiceAdjustedBy"].setValue(
              res.invoiceAdjustedBy,
              { emitEvent: false },
            );
            this.sharedService
              .getUser(res.invoiceAdjustedBy)
              .then((u: any) => {
                this.adjustmentName = u?.displayName ?? "";
                this.cdRef.detectChanges();
              });
          }
          this.patchBillAdjustmentFormFromItem();
        }
      });
  }

  private getOverviewData(): void {
    if (!this.item?.patientId || !this.item?.appointmentId) {
      this.balanceOverview = new BillAdjustmentOverview();
      return;
    }

    this.billAdjustmentService
      .getOverviewByPatientIdAppointmentId(this.item.patientId, this.item.appointmentId)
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

  /**
   * gc-mat-select binds only to fControl; [selected] does not drive the displayed value.
   */
  private patchBillAdjustmentFormFromItem(): void {
    if (!this.formGroup) {
      return;
    }
    const emptyGuid = "00000000-0000-0000-0000-000000000000";
    const orEmpty = (v: string | null | undefined) =>
      v != null && String(v) !== "" && String(v) !== emptyGuid ? v : "";

    const inv = this.item?.invoiceAdjustedBy;
    const invoiceByVal =
      inv != null &&
        String(inv) !== "" &&
        String(inv) !== emptyGuid
        ? inv
        : (this.formGroup.get("invoiceAdjustedBy")?.value ?? "");

    this.formGroup.patchValue(
      {
        invoiceAdjustedBy: invoiceByVal,
        AdjustmentStatus: orEmpty(this.item?.adjustmentStatus),
        Package: orEmpty(this.selectedPackageId),
      },
      { emitEvent: false },
    );
    this.cdRef.detectChanges();
  }

  GetPatientDetail(patientId: string) {
    this.patientregistrationService
      .getPatientregistration(patientId)
      .then((mainResponse) => {
        if (mainResponse["patientPhotographDetail"]) {
          this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            mainResponse["patientPhotographDetail"].imagePath
          );
        }
        this.BindMasterData().then(() => {
          this.sharedService
            .getPatientregistrationcrno(mainResponse["code"])
            .then((response) => {
              var timeDiff = Math.abs(
                Date.now() - new Date(response.patregi.dob).getTime()
              );
              this.item.firstName = response.patregi.firstName;
              this.item.lastName = response.patregi.lastName;
              if (this.item.lastName == null) {
                this.item.lastName = "";
              }
              this.item.displayName = response.patregi.displayName;
              this.item.displayCode = response.patregi.code;
              this.item.dob = this.datepipe.transform(
                response.patregi.dob,
                this.commonmethod.datepipeFormat
              );
              if (this.GenderData.length > 0)
                this.item.gender = this.GenderData.find(
                  (x) => x.id == response.patregi.gender
                ).displayName;
              this.item.motherCrNo =
                this.item.firstName + " " + this.item.lastName;
              this.item.mobileNo = response.patientContactDetail.mobileNo;
              this.item.middleName = response.patregi.middleName;
              this.item.doctorName = this.consultingdoctorData.find(
                (x) => x.id === this.doctorId
              )?.displayName;
              if (
                response &&
                response["patientPhotographDetail"] &&
                response["patientPhotographDetail"].imagePath != null &&
                response["patientPhotographDetail"].imagePath != "" &&
                response["patientPhotographDetail"].imagePath != undefined
              )
                this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                  response["patientPhotographDetail"].imagePath
                );
              else if (this.item.gender == "Female")
                this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                  "./assets/images/avatars/female-shape.png"
                );
              else
                this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                  "./assets/images/avatars/man-shape.png"
                );

              this.commonmethod
                .generateAddressFromObject(response["patientContactDetail"])
                .then((add) => {
                  this.item.address = add;
                });
            });
          this.sharedService.getDirectAdmissionById(this.item.appointmentId).then((response: any) => {
            const packageIds =
              response?.packageDetails?.map((pkg: any) => pkg.packageId) ?? [];
            this.filteredPackageDetails = this.packageDetails.filter((x) =>
              packageIds.includes(x.id)
            );
            if (
              this.filteredPackageDetails.length === 1 &&
              !this.selectedPackageId
            ) {
              console.log("this.filteredPackageDetails.....", this.filteredPackageDetails.length, ".....", this.filteredPackageDetails[0].id);

              this.selectedPackageId = this.filteredPackageDetails[0].id;
            }
            this.patchBillAdjustmentFormFromItem();
          });
        });
      });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.GenderData || current.GenderData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.patientregistrationService.fetch_Enum("Gender"),
          this.sharedService.geConsultingDoctorList(),
          this.sharedService.getPackageMasterOData("", "id,name,displayName,packagePrice"),
        ]).then(function (response: any) {
          current.GenderData = response[0];
          current.consultingdoctorData = response[1];
          current.packageDetails = response[2].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  private getPatientOrderDetails(): Promise<any> {
    return new Promise((resolve, reject) => {
      Swal.fire({
        title: this.translationService.translate('Common.Loading'),
        allowOutsideClick: false,
        showCancelButton: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });
      let serviceDataById;
      let current = this;
      current.item.servicesList = [];
      current.serviceDetail = [];
      this.sharedService
        .getserviceslist("type eq 'servicegroup'", "")
        .then(async (serviceGroupResponse: any) => {
          this.ServiceGroupItems = serviceGroupResponse.value;
          this.BindMasterData().then(() => {
            this.preInvoiceService
              .getPreInvoiceByPatientIdAppointmentId(
                this.item.patientId,
                this.item.appointmentId,
                this.selectedPackageId ?? ''
              )
              .then(async (response) => {
                this.preInvoiceData = response;
                if (response) {
                  response.sort((a, b) => b.code - a.code);
                  // this.serviceDetail = response;
                  let serviceIds = response.map((x) => x["serviceId"]);
                  const validServiceIds = serviceIds.filter(
                    (id) => id && id.trim() !== ""
                  );
                  // let serviceDataById =
                  //   await this.sharedService.getserviceslist(
                  //     "id in (" + validServiceIds + ")",
                  //     "*"
                  //   );
                  let services = await this.sharedService.getSelectedServices(this.appid)
                  // if (services != null && services.length > 0) {
                  //   var ids = services.map(x => x.serviceCode);
                  //   serviceDataById = await this.sharedService.getServiceList(
                  //     ids
                  //   );
                  // } else {
                  serviceDataById = await this.sharedService.getServiceList(
                    validServiceIds
                  );
                  // }


                  if (response.length > 0) {
                    response.forEach(item => {
                      const service = services.find(s => s.serviceCode === item.serviceId && s.preInvoiceId === item.id);
                      if (service) {
                        item.render = service.sampleGenerated;
                        item.isSampleRecieved = service.sampleGenerated;
                      }
                      else {
                        item.isSampleRecieved = false;
                      }
                    });
                  }

                  for (let index = 0; index < response.length; index++) {
                    const element = response[index];
                    const res = serviceDataById.find(
                      (x) => x.id === element.serviceId
                    );
                    // const res = await this.sharedService.getService(element.serviceId);
                    if (res &&
                      res.serviceTypeId ==
                      "3dbc8959-ec92-4837-a308-7fd8c2c74260"
                    ) {
                      element.IspharmacyService = true;
                    } else {
                      element.IspharmacyService = false;
                    }

                    if (this.ServiceGroupItems.length > 0) {
                      var serviceGroupName = this.ServiceGroupItems.find(
                        (x) => x.id === element.serviceGrpId
                      )?.displayName;
                    }

                    this.ServicesList = [];
                    this.ServicesList = element;
                    this.ServicesList.serviceGroupName = serviceGroupName;
                    this.ServicesList.netPrice =
                      element.serviceItemAmt - element.patientDiscount;
                    this.ServicesList.isDisabledRender = element.render;
                    this.ServicesList.userId = this.userId;
                    this.ServicesList.isRawDisabled = element.cancellation;
                    this.ServicesList.docShrAmt = element.docShrAmt;
                    this.ServicesList.shrDocName =
                      this.consultingdoctorData.find(
                        (x) => x.id === element.shrDocId
                      )?.displayName ??
                      element.shrDocName ??
                      element.ShrDocName ??
                      element.doctorName ??
                      "";
                    this.ServicesList.displayDate = this.datepipe.transform(
                      element.serviceOrdDt,
                      this.common.datepipeFormat,
                      "UTC"
                    );

                    // Disable Render checkbox for Lab Service
                    if (element.serviceGrpId == "b5f38102-e2fb-4563-8476-c8f227c7cac5") {
                      this.ServicesList.isDisabledRender = true;
                      if (this.ServicesList.render) {
                        this.ServicesList.isRawDisabled = true;
                      }

                      // enable Render checkbox for Lab Service when user does not have lab writes
                      if (this.checkLabPermission == false) {
                        this.ServicesList.isDisabledRender = false;
                        if (this.ServicesList.render) {
                          this.ServicesList.isRawDisabled = false;
                        }
                      }
                    }

                    if (this.ServicesList.packageId && !element.IspharmacyService) {
                      this.ServicesList.packageName =
                        this.packageDetails.find(x => x.id === element.packageId)?.displayName ??
                        element.packageName ??
                        element.PackageName ??
                        "";
                      this.ServicesList.colorCode = "#34ff103b";
                    } else {
                      this.ServicesList.packageName =
                        element.packageName ?? element.PackageName ?? "";
                    }

                    this.serviceDetail.push(this.ServicesList);
                  }

                  await this.getDataForEdit(
                    this.item.patientId,
                    this.item.appointmentId
                  );
                  // resolve(current.item.servicesList);
                  this.bindServiceGroupdataTable();
                  if (this.item.billAdjustmentDiscount) {
                    this.discountEnableDisabled();
                  }
                }
                this.serviceDetail = this.serviceDetail.sort(
                  (a, b) => new Date(b.serviceOrdDt).getTime() - new Date(a.serviceOrdDt).getTime()
                );
                setTimeout(() => {
                  this.getOverviewData();
                  SwalLoaderUtility.hideLoader();
                  resolve(this.serviceDetail);
                  this.billAdjustmentTable.dataSource.data =
                    current.serviceDetail;
                }, 500);
              })
              .catch(error => {
                SwalLoaderUtility.hideLoader();
                reject(error);
              });
          });
        })
        .catch(error => {
          SwalLoaderUtility.hideLoader();
          reject(error);
        });
    });
  }


  async checkLabRights() {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "Laboratory POS" ||
          x.Name == "FD" ||
          x.Name == "BP"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkLabPermission = true;
        } else {
          this.checkLabPermission = false;
        }
      }
      else {
        this.checkLabPermission = false;
      }
    }
  }

  /**
   * Match C# Math.Round(value, 2, MidpointRounding.AwayFromZero) used in running-bill PDF.
   */
  private roundCurrency2(value: number): number {
    const x = Number(value);
    if (!Number.isFinite(x)) {
      return 0;
    }
    if (x === 0) {
      return 0;
    }
    return Math.sign(x) * Math.round(Math.abs(x) * 100) / 100;
  }

  /**
   * Same gross line amount as RuningBillingDetailPrintgeneratePDFcontentQueryHandler:
   * Math.Round(ServiceItemMrp * ServiceItemQty, 2, MidpointRounding.AwayFromZero).
   */
  private lineGrossForRunningBill(ele: any): number {
    const mrp = Number(ele?.serviceItemMrp) || 0;
    const qty =
      ele?.serviceItemQty == null || ele?.serviceItemQty === ""
        ? 0
        : Number(ele.serviceItemQty);
    return this.roundCurrency2(mrp * qty);
  }

  calculateTotalAmount(constTotalAmount) {
    // Fraction must mirror C#: decimal fraction = constTotalAmount - Math.Truncate(constTotalAmount);
    // Using Math.floor breaks negatives under NRCURRENCY (e.g. -284.05).
    const truncated = Math.trunc(constTotalAmount);
    const fraction = parseFloat((constTotalAmount - truncated).toFixed(2));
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
          if (fraction >= 0.00 && fraction <= 0.49) {
            displayTotalAmount = Math.floor(constTotalAmount); // Treat as LOWER
          } else if (fraction >= 0.50 && fraction <= 0.99) {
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


  bindServiceGroupdataTable() {
    const grouped = this.groupBy("serviceGroupName", this.serviceDetail.filter((x) => x.packageId === null || x.packageId === undefined || x.packageId === '00000000-0000-0000-0000-000000000000'));
    var groupData = [];
    grouped.forEach((element) => {
      if (element.key) {
        var sumAmt = 0;
        let sumDiscount = 0;
        let sumNetAmount = 0;
        element.values.forEach((ele) => {

          // Running bill PDF sums rounded(MRP*Qty) per line, not serviceItemAmt (can differ from MRP*Qty).
          const gross2 = this.lineGrossForRunningBill(ele);
          sumAmt += this.calculateTotalAmount(gross2);

          const disc = this.roundCurrency2(Number(ele?.patientDiscount || 0));
          const netBase = this.roundCurrency2(gross2 - disc);
          sumNetAmount += this.calculateTotalAmount(netBase);

          // this.ServicesList = new ServicesListModel();
          // this.ServicesList.serviceGroupName = element.key;
        });
        // this.ServicesList.amount = sumAmt;
        // this.ServicesList.patientAmount = sumAmt;
        // this.ServicesList.patientDiscount = sumDiscount;
        // this.ServicesList.patientNetAmount = sumNetAmount;
        const ServicesList = {
          serviceGroupName: element.key,
          amount: Number(sumAmt.toFixed(2)),
          patientAmount: Number(sumAmt.toFixed(2)),
          patientDiscount: sumDiscount,
          patientNetAmount: Number(sumNetAmount.toFixed(2)),
          select: false,
        };
        // groupData.push(this.ServicesList);
        groupData.push(ServicesList);
      }
    });

    const filteredItems = this.serviceDetail.filter(
      (x) => x.packageId !== null && x.packageId !== undefined && x.packageId !== '00000000-0000-0000-0000-000000000000');

    if (filteredItems.length > 0) {
      const packageGrouped = this.groupBy("packageId", filteredItems);
      console.log("Grouped Package Data:", packageGrouped);

      packageGrouped.forEach((element) => {
        if (element.key) {
          let sumDiscount = 0;
          element.values.forEach((ele) => {
            sumDiscount += ele.patientDiscount ? ele.patientDiscount : 0;
          });

          const ServicesList = {
            serviceGroupName: `Package (${this.packageDetails?.find(x => x.id == element.key)?.displayName})`,
            amount: this.packageDetails?.find(x => x.id == element.key)?.packagePrice,
            patientAmount: this.packageDetails?.find(x => x.id == element.key)?.packagePrice,
            patientDiscount: sumDiscount,
            patientNetAmount: this.packageDetails?.find(x => x.id == element.key)?.packagePrice,
            select: false,
          };

          groupData.push(ServicesList);
        }
      });
    }

    this.tableComponent.dataSource.data = groupData;
    this.tableComponent.footerRow = this.calculateFooterRow(this.tableComponent.dataSource.data)
  }

  private calculateFooterRow(totldata: any[]) {
    const footerRow: any = {
      patientNetAmount: 0,
      amount: 0,
      patientAmount: 0,
      patientDiscount: 0
    };

    totldata.forEach((data) => {
      footerRow.patientNetAmount += parseFloat(data.patientNetAmount);
      footerRow.amount += parseFloat(data.amount);
      footerRow.patientAmount += parseFloat(data.patientAmount);
      footerRow.patientDiscount += parseFloat(data.patientDiscount);
    });

    for (const key in footerRow) {
      footerRow[key] = this._decimalPipe.transform(Number(footerRow[key]), "1.2-2");
    }

    return footerRow;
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

  async getDataForEdit(patientId, appointmentId) {
    await this.sharedService
      .getbyPatientIdAppointmentIdForAdjustment(patientId, appointmentId)
      .then(async (response) => {
        this.availableServices = [];
        if (response) {
          this.item.id = response.id;
          if (
            response.adjustmentStatus != null &&
            response.adjustmentStatus !== ""
          ) {
            this.item.adjustmentStatus = response.adjustmentStatus;
          }
          if (response.invoiceAdjustedBy) {
            this.item.invoiceAdjustedBy = response.invoiceAdjustedBy;
            this.formGroup.controls["invoiceAdjustedBy"].setValue(
              response.invoiceAdjustedBy,
              { emitEvent: false },
            );
            this.sharedService
              .getUser(response.invoiceAdjustedBy)
              .then((u: any) => {
                this.adjustmentName = u?.displayName ?? "";
                this.cdRef.detectChanges();
              });
          }
          if (response.patientDepositDetails)
            this.item.patientDepositDetails = response.patientDepositDetails;
          if (response.billAdjustmentDiscount)
            this.item.billAdjustmentDiscount = response.billAdjustmentDiscount;
          if (response.packageDetails)
            this.item.packageDetails = response.packageDetails;
          if (response.adjustmentStatus == "ADJUSTMENT_COMPLETED") {
            this.isAdjustmentCompleted = true;
          }
          this.patchBillAdjustmentFormFromItem();
        }
      });
  }

  onInvoiceAdjustedByChange(event) {
    this.item.invoiceAdjustedBy = event;
  }

  onAdjustmentStatusChange(event) {
    this.item.adjustmentStatus = event;
  }

  DiscountClick() {
    this.DiscountModalpopup();
  }

  DiscountModalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.discountModalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.discountEnableDisabled();
  }

  AddServiceClick() {
    this.AddServiceModalpopup();
  }

  AddServiceModalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.addServiceModalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom sidebarModal-95percent"
    );
  }

  DepositClick() {
    this.DepositModalpopup();
  }

  DepositModalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.depositModalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  PackageClick() {
    this.PackageModalpopup();
  }

  PackageModalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.packageContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom sidebarModal-95percent"
    );
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        Swal.fire({
          title: this.translationService.translate("Common.YouWantToDelete"),
          text: this.translationService.translate("Common.DeleteConfirmation"),
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#d33',
          cancelButtonColor: '#3085d6',
          confirmButtonText: this.translationService.translate("Common.Yes"),
          cancelButtonText: this.translationService.translate("Common.Cancel")
        }).then((result) => {
          if (result.isConfirmed) {
            this.preInvoiceService.remove(row.id).then(() => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.DeleteMsg")
              );
              this.getPatientOrderDetails();
            });
          }
        });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.IspharmacyService || row.isSampleRecieved) {
          return false;
        } else {
          return true;
        }
      },
    },
  ]


  onSelectFilterCheckbox(event, row) {
    row.select = !row.select;
    this.filterTableBasedOnCheckbox();
  }

  filterTableBasedOnCheckbox() {
    var selectedServiceGroup = this.tableComponent.dataSource.data
      .filter((x) => x.select == true)
      .map((a) => a.serviceGroupName);
    if (selectedServiceGroup.length > 0) {
      var data = this.serviceDetail.filter(function (element, index, array) {
        if (selectedServiceGroup.includes(element.serviceGroupName) && element.packageId === null) {
          return true;
        }
        else if (element.packageId !== null && selectedServiceGroup.includes(`Package (${element.packageName})`)) {
          return true;
        }
        else {
          return false;
        }
      });
      this.billAdjustmentTable.dataSource.data = data;
    } else {
      this.billAdjustmentTable.dataSource.data = this.serviceDetail;
    }
  }

  filterTableBasedOnRenderCheck() {
    var selectedServiceGroup = this.billAdjustmentTable.dataSource.data
      .filter((x) => x.render == true)
      .map((a) => a.serviceGroupName);
    // if (selectedServiceGroup.length > 0) {
    //   var data = this.serviceDetail.filter(function (element, index, array) {
    //     if (selectedServiceGroup.includes(element.serviceGroupName) && element.packageId === null) {
    //       return true;
    //     }
    //     else if (element.packageId !== null && selectedServiceGroup.includes(`Package (${element.packageName})`)) {
    //       return true;
    //     }
    //     else {
    //       return false;
    //     }
    //   });
    //   this.billAdjustmentTable.dataSource.data = data;
    // } else {
    //   this.billAdjustmentTable.dataSource.data = this.serviceDetail;
    // }
  }

  onSelectPackageServiceCheckbox(event, row) {
    if ((event.target as HTMLInputElement).checked == true) {
      row.packageService = true;
    } else {
      row.packageService = false;
    }
  }

  onSelectRenderCheckbox(event, row) {
    if ((event.target as HTMLInputElement).checked == true) {
      row.render = true;
    } else {
      row.render = false;
    }
  }

  onSelectCancelCheckbox(event, row) {
    if ((event.target as HTMLInputElement).checked == true) {
      row.cancellation = true;
    } else {
      row.cancellation = false;
      row.reasonForCancellation = "";
    }
  }

  async save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    button.setAttribute("disabled", true);
    try {
      this.submitted = true;
      this.item.code = "Auto generated";
      this.item.status = "ACTIVE";
      this.formGroup.markAllAsTouched();
      const rendercancelService = this.serviceDetail.filter(
        (x) => x.render == false && x.cancellation == false
      );
      if (rendercancelService.length > 0 &&
        this.item.adjustmentStatus == "ADJUSTMENT_COMPLETED"
      ) {
        button.removeAttribute("disabled");
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.ServiceRenderedcancelMsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }
      if (this.formGroup.invalid) {
        button.removeAttribute("disabled");
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.serviceDetail.length > 0) {
        // for (const element of this.serviceDetail) {
        await this.preInvoiceService.updateMultiplePreinviceData(this.serviceDetail).catch((rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
        // }
        // Below lines of code are commented to resolve the IPD Bill Render Issue
        // this.serviceDetail.forEach((element) => {
        //   this.preInvoiceService.update(element).then(
        //     () => { },
        //     (rejected: RejectedResponse) => {
        //       this.formValidationService.BindServerErrors(
        //         this.formGroup,
        //         rejected
        //       );
        //     }
        //   );
        // });
      }

      if (this.item.id) {
        await this.billAdjustmentService.update(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            button.removeAttribute("disabled");
            (button as HTMLElement).removeAttribute('disabled');
            this.onBackClick();
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      } else {
        this.billAdjustmentService.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            button.removeAttribute("disabled");
            (button as HTMLElement).removeAttribute('disabled');
            this.onBackClick();
          },
          (rejected: RejectedResponse) => {
            button.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      }
    } catch (error) {
      button.removeAttribute("disabled");
    }
  }

  onBackClick() {
    this.router.navigate(["/ipdservice/directadmission"]);
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.tableComponent.dataSource.data.forEach((x) => (x.select = isSelected));
    this.filterTableBasedOnCheckbox();
  }

  onSelectAllRender(isSelected: boolean) {
    // this.billAdjustmentTable.dataSource.data.forEach((x) => (x.render = isSelected));
    this.billAdjustmentTable.dataSource.data.forEach((x) => {
      if (!x.isRawDisabled && !x.isDisabledRender && !x.cancellation) {
        x.render = isSelected;
      }
    });
    this.filterTableBasedOnCheckbox();
  }

  onChangeDiscount(event: any, row: any) {
    if (row.discount < 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.discountValidationZero")
      );
      row.discount = 0;
      return;
    }

    if (row.discount > row.price) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.discountValidation")
      );
      row.discount = 0;
      return;
    }

    let netPrice = row.serviceItemAmt - row.patientDiscount;
    row.netPrice = this._decimalPipe.transform(Number(netPrice), "1.2-2");
  }

  onChangePercentage(event: any, row: any) {
    if (row.percentage > 100) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.PercentageValidation")
      );
      row.percentage = 0;
      return;
    }
    var discount = (row.price * row.percentage) / 100;
    row.patientDiscount = this._decimalPipe.transform(
      Number(discount),
      "1.2-2"
    );
    let netPrice = row.serviceItemAmt - row.patientDiscount;
    row.netPrice = this._decimalPipe.transform(Number(netPrice), "1.2-2");
  }

  discountEnableDisabled() {
    if (this.item.billAdjustmentDiscount.discountType == "Line") {
      this.isLineWiseDiscountWithPercentage = false;
      this.isLineWiseDiscount = false;
      if (this.item.billAdjustmentDiscount.discountMethod == "Percentage") {
        this.isLineWiseDiscountWithPercentage = true;
      } else if (this.item.billAdjustmentDiscount.discountMethod == "Amount") {
        this.isLineWiseDiscount = true;
      }
    }
  }

  onPackageChange(event: any) {
    this.selectedPackageId = event;
    this.formGroup.controls["Package"].setValue(event ?? "", {
      emitEvent: false,
    });
    this.getPatientOrderDetails();
  }

  addServiceModalContentClose(isRefreshTable: boolean) {
    this.modalReference.close();
    if (isRefreshTable) {
      this.getPatientOrderDetails();
    } else {
      this.getOverviewData();
    }
  }

  packageModalContentClose(event: any) {
    if (event.serviceDetail && event.serviceDetail.length > 0 && event.isRefreshTable) {
      this.serviceDetail = event.serviceDetail;

      const updatePromises = this.serviceDetail.map((element) => {
        return this.preInvoiceService.update(element).catch((rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      });
      Promise.all(updatePromises).then(() => {
        this.getPatientOrderDetails();
      });
    }
    this.billAdjustmentTable.dataSource.data = this.serviceDetail;
    this.modalReference.close();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    const modalElement = document.querySelector('.modal.show');
    if (modalElement) return;
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      const saveBtn = document.querySelector('button[type="submit"]') as HTMLButtonElement;
      if (saveBtn && !saveBtn.disabled) {
        saveBtn.click();
      }
      return;
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}

