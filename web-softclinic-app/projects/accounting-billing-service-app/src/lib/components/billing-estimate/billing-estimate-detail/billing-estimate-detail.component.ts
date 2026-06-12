import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { PatientinfoSearchComponent } from "patient-service-app";
import { BillingEstimentMaster } from "../../../models/billing-estiment-master";
import {
  ButtonDropdownModel,
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  ResourceTranslationService,
  SCTableComponent,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../../services/shared.service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { ActivatedRoute, Router } from "@angular/router";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  switchMap,
  tap,
} from "rxjs/operators";
import { DoctorShareRewardService } from "../../../services/doctor-share-reward-service";
import { BillingEstimentServiceItemDetail } from "../../../models/BillingEstimentServiceItemDetail-model";
import { BillingEstimentItemComponent } from "../billing-estiment-item/billing-estiment-item.component";
import { RejectedResponse } from "pck-api";
import { JwtHelperService } from "@auth0/angular-jwt";
import jwt_decode from "jwt-decode";
import { BillingService } from "../../../services/billing-service";
import { CommonDropdownWithModuleIdModel } from "../../../models/invoice-master";

@Component({
  selector: "acc-billing-estimate-detail",
  templateUrl: "./billing-estimate-detail.component.html",
  styleUrls: ["./billing-estimate-detail.component.scss"],
})
export class BillingEstimateDetailComponent implements OnInit {
  // @Input() itemEstiment: BillingEstimentMaster;
  itemEstiment: BillingEstimentMaster = new BillingEstimentMaster();
  itemEstimentServiceDetail: BillingEstimentServiceItemDetail =
    new BillingEstimentServiceItemDetail();
  details: any;

  @ViewChild("patientInfoComponent", { static: false })
  public patientInfoComponent: PatientinfoSearchComponent;

  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("billingEstimentServiceItemComponent", { static: true })
  billingEstimentServiceItemComponent: BillingEstimentItemComponent;

  @ViewChild("listTable", { static: false })
  public tableComponent: TableComponent;

  @ViewChild("loadmodalContent", { static: true })
  loadmodalContent: TemplateRef<any>;

  @Input() employeeId: string;
  @Input() visitTypeId: string;
  @Output() onGetdataByDateFilter = new EventEmitter<any>();

  BillingEstimentServiceItemList: BillingEstimentServiceItemDetail[] = [];
  modalReference: NgbModalRef;
  disabledDiv: boolean = false;
  isRemoveInvioce: boolean = false;
  disabledpatientinfo: boolean = false;
  DoctorItems: CommonDropdownModel[] = [];
  clinicDisplayData: CommonDropdownModel[];
  visitdata: any;
  appointedDoctorId: string = "00000000-0000-0000-0000-000000000000";
  isTariff: boolean = false;
  text: string = "Invoice";
  isCreateInvoiceMode: string;
  isCreateInvoice: boolean = false;
  canDisable: boolean = false;
  hospitalData: any;
  clinicData: any;
  departmentData: any;
  submitted = false;
  module: string = "BILLINGESTIMENT";
  searching: boolean;
  servicesList: any;
  servicesMasterList: any;
  searchFailed: boolean;
  serviceName: any;
  additem: BillingEstimentServiceItemDetail =
    new BillingEstimentServiceItemDetail();
  isVariable: boolean = false;
  isAllowMultiple: boolean = false;
  isDoctorRequired: boolean;
  testPrice: number = 0;
  doctorShareRewardMasterData: any;
  doctorData: any;
  rateDetails: any;
  opdBedClassId: any;
  serviceMinAmount: number = 0;
  serviceMaxAmount: number = 0;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  freetextflag: boolean;
  allServiceData: any;
  isQuantityDisable: boolean = true;
  isServiceDisable: boolean = false;
  isAmountDisable: boolean = true;
  isEditMode: boolean = false;
  isOptionBtnDisable: boolean = false;
  isServiceOrderWithInvoice: boolean = true;
  optionArray: Array<ButtonDropdownModel> = [];
  pdfSrc: any;
  fileNameOfPdf: any;
  printRights: boolean = false;
  userId: string;
  is64string: any;
  fromdate: any;
  todate: any;
  PatientID: any;

  formGroup = new FormGroup({
    Code: new FormControl(null),
    hospital: new FormControl(null),
    department: new FormControl(null),
    clinic: new FormControl(null),
    InvoiceDate: new FormControl(null),
    InvoiceBy: new FormControl(""),
    Location: new FormControl(null),
    primaryConsultant: new FormControl(null),
    investigationSearch: new FormControl(""),
    referredBy: new FormControl(""),
    ShrDoctorId: new FormControl(null),
    FreetextFlag: new FormControl(""),
    FreetextValue: new FormControl(""),
    Quantity: new FormControl("", [Validators.pattern("^[0-9]*$")]),
    Amount: new FormControl("", [Validators.pattern("^[0-9]*$")]),
  });

  constructor(
    private sharedservice: SharedService,
    public common: CommonMethod,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private DoctorShareRewardService: DoctorShareRewardService,
    public jwtHelperService: JwtHelperService,
    public billingService: BillingService,
    private cd: ChangeDetectorRef,
    private router: Router
  ) { }

  ngOnInit(): void {
    // this.itemEstiment.visitTypeId = "DIRECTINVOICE";
    // this.itemEstimentServiceDetail.freetextFlag = false;

    this.optionArray.push({
      text: this.translationService.translate("Common.SaveandPrint"),
    });

    this.itemEstiment = new BillingEstimentMaster(); // Ensure initialization

    var tenantId = this.common.getTokenValue("TenantId");
    // this.sharedservice
    //   .getBussinessAcctountDetailsByTenantId(tenantId)
    //   .then((res) => {
    //     if (res.tariffType.toLowerCase() == "tariff") {
    //       this.isTariff = true;
    //     }
    //   });

    this.sharedservice.geaccoutingList("DOCTOR").then((response: any) => {
      this.DoctorItems = response;
    });

    this.itemEstiment.isCreateInvoice = false;
    // if(this.isCreateInvoiceMode == "true") {
    this.isCreateInvoice = true;
    this.bindDataForCreateInvoice();
    // }

    // this.route.params.subscribe(async (params) => {
    //   this.isCreateInvoiceMode = params["isCreate"];
    // var pid = params["patientId"];
    // var crNo = params["crNo"];
    // var visitNumberId = params["visitNumberId"];
    // var appId = params["appId"];
    // var visitTypeId = params["visitTypeId"];
    // this.bedClassId = params["bedClassId"];
    // this.organisationId = params["organisationId"];
    // var entryFrom = params["entryFrom"];

    // if(!visitTypeId && !this.isFromBilling) {
    // visitTypeId = this.visitTypeId;
    // } else {
    // visitTypeId = params["visitTypeId"];
    // }
    // });
  }

  CallBackPatientInfo(event) {
    this.itemEstiment = event;
  }

  clearSelection(args) {
    if (args === "clearCard") {
      this.itemEstiment = new BillingEstimentMaster();
      this.patientInfoComponent.visitNumberData = [];
      // this.clearAll();
    }
  }

  CallBackGetCrNo(event: any) {
    this.itemEstiment = new BillingEstimentMaster();
    //this.itemEstiment = event;
  }

  public async onVisitNumberchange(event) {
    this.visitdata = event;
    this.appointedDoctorId = event.doctorId;
  }

  // seteligibilityData() {
  //   this.modalReference = this.common.OpenNgbModal(
  //     this.modalContent,
  //     false,
  //     true,
  //     null,
  //     "lg"
  //   );
  //   this.modalReference.result.then(
  //     () => { },
  //     (resolve) => { }
  //   );
  // }

  bindDataForCreateInvoice() {
    if (!this.itemEstiment) {
      this.itemEstiment = new BillingEstimentMaster();
    }
    this.itemEstiment.visitTypeId = "DIRECTINVOICE";
    this.itemEstiment.isCreateInvoice = true;
    let userId = this.common.getTokenValue("UserId");

    this.sharedservice
      .getClinicList("locationTypeId eq 'CLINIC' ", "")
      .then((response: any) => {
        this.clinicDisplayData = response.value;
      });

    if (userId) {
      this.sharedservice.getSystemSetting(userId).then((response) => {
        this.sharedservice
          .getFacilityList("", "basecurrencyId,displayName,id,name")
          .then((facilityResponse: any) => {
            this.hospitalData = facilityResponse.value;
            if (response) {
              this.itemEstiment.facilityId = response.facilityId;
              this.itemEstiment.invoiceLocation = response.departmentId;
              this.itemEstiment.clinicId = response.clinicId;
              this.itemEstiment.doctorId = response.doctorId;

              if (this.itemEstiment.facilityId) {
                var obj = this.hospitalData.find(
                  (x) => x.id == this.itemEstiment.facilityId
                );
                if (obj) this.itemEstiment.facilityId = obj.id;
              }

              this.getDepartment(this.itemEstiment.facilityId);
              // if(this.itemEstiment.patientId != undefined) {
              //   this.GetPatientDetail(this.itemEstiment.patientId);
              // }

              // if(this.isTariff) {
              //   this.sharedservice
              //     .getRetePlanByFacilityId(this.itemEstiment.facilityId)
              //     .then((res) => {
              //       this.rateDetails = res;
              //     });
              // }

              // this.CommonPromiseAll(this.itemInvoice.clinicId).then(
              //   (response) => {
              if (this.DoctorItems)
                if (this.DoctorItems.length == 1) {
                  this.itemEstiment.doctorId = this.DoctorItems[0].id;
                }
              // });
            }
          });
      });
    }
  }

  selecthospitalData(id) {
    this.itemEstiment.facilityId = id;
    if (id) {
      var obj = this.hospitalData.find((x) => x.id == id);
      // if (obj)
      // this.paymentService.setCurrencyIdOnPaymentSection.next(
      //   obj.basecurrencyid
      // );
    }
    this.getDepartment(id);
  }

  getDepartment(facilityId) {
    this.sharedservice
      .fetchOdataDepartment(
        "facilityId eq " + facilityId,
        "id,name,displayName,facilityId"
      )
      .then((response: any) => {
        this.departmentData = response.value;

        if (this.itemEstiment.invoiceLocation) {
          this.getClinic(this.itemEstiment.invoiceLocation);
        }
      });
  }

  selectdepartment(id) {
    this.itemEstiment.invoiceLocation = id;
    this.getClinic(this.itemEstiment.invoiceLocation);
  }

  getClinic(departmentId) {
    if (departmentId) {
      this.sharedservice
        .getClinicRC(
          "departmentId eq " + departmentId,
          "id,name,displayName,departmentId,clinicId"
        )
        .then((response: any) => {
          response.value = response.value.filter(
            (thing, i, arr) =>
              arr.findIndex(
                (t) =>
                  t.clinicId === thing.clinicId &&
                  t.departmentId == thing.departmentId &&
                  t.name
              ) === i
          );
          response.value.forEach((element) => {
            if (
              element.clinicId != "00000000-0000-0000-0000-000000000000" &&
              this.clinicDisplayData.length > 0
            ) {
              var data = this.clinicDisplayData.find(
                (x) => x.id == element.clinicId
              )
                ? this.clinicDisplayData.find((x) => x.id == element.clinicId)
                  .displayName
                : "";
              if (data) {
                element.displayName = data;
                element.name = data;
              }
            }
          });
          this.clinicData = response.value;
          if (this.clinicData.length == 1) {
            this.itemEstiment.clinicId = this.clinicData[0].id;
          }
        });
    }
  }

  selectclinicId(event) {
    this.itemEstiment.clinicId = event;
  }

  selectdoctorIds(event) {
    this.itemEstiment.doctorId = event?.id;
  }

  onBackClick() {
    var cancelText = this.translationService.translate(
      "Common.youSureWanttoAreCancel"
    );
    Swal.fire({
      title: "Warning",
      text: cancelText,
      icon: "question",
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok",
    }).then((result) => {
      if (result.value) {
        this.backToList();
      }
    });
  }
  private backToList() {
    this.router.navigate(["/dashboard/home"]);
  }

  async saveOrder(isSaveAndPrint: boolean, event) {
    // Disable save button to prevent double-clicks
    const button = event.event.target || event.event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.event.srcElement.disabled === undefined
        ? event.event.srcElement.parentElement
        : event.event.srcElement;
    buttonElement.setAttribute("disabled", true);
    console.log("Patient Data : ", this.itemEstiment);

    if (!this.itemEstiment.patientId) {
      this.formValidationService.showFailerToast("Please select patient.");
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (!this.itemEstiment.facilityId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.FacilityReq")
      );
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (!this.itemEstiment.invoiceLocation) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.DepartmentReq")
      );
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (!this.itemEstiment.clinicId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.ClinicReq")
      );
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (!this.itemEstiment.doctorId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.DoctorReq")
      );
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.itemEstiment?.billingEstimentServiceItemDetail === undefined) {
      this.formValidationService.showFailerToast(
        "Please enter at list one service data."
      );
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    } else if (this.itemEstiment.billingEstimentServiceItemDetail.length <= 0) {
      this.formValidationService.showFailerToast(
        "Please enter at list one service data."
      );
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    await this.sharedservice.createBillingEstiment(this.itemEstiment).then(
      async (respone: any) => {
        if (respone) {
          // if(count == this.ItemOrderdetailModel.length) {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');

          if (isSaveAndPrint) {
            this.redirectToPrint(respone.id);
          }

          this.clearAll();
        }
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  // async saveOrder(isSaveAndPrint:boolen) {
  //   if(!this.itemEstiment.patientId) {
  //     this.formValidationService.showFailerToast("Patient information is required.");
  //     return;
  //   }

  //   if(this.itemEstiment.billingEstimentServiceItemDetail.length === 0) {
  //     this.formValidationService.showFailerToast("Please add at least one service.");
  //     return;
  //   }

  //   const payload = {
  //     patientId: this.itemEstiment.patientId,
  //     doctorId: this.itemEstiment.doctorId,
  //     facilityId: this.itemEstiment.facilityId,
  //     clinicId: this.itemEstiment.clinicId,
  //     invoiceDate: new Date(),
  //     invoiceItems: this.itemEstiment.billingEstimentServiceItemDetail,
  //   };

  //   try {
  //     // let response = await this.sharedservice.createInvoice(payload);
  //     this.formValidationService.showSuccessToast("Invoice saved successfully!");
  //     this.clearAll();
  //   } catch(error) {
  //     this.formValidationService.showFailerToast("Error saving invoice.");
  //   }
  // }

  getSRNumber() {
    let TableRecord = this.itemEstiment.billingEstimentServiceItemDetail;
    let srno;
    if (this.itemEstiment.billingEstimentServiceItemDetail.length > 0) {
      srno = Math.max.apply(
        Math,
        TableRecord.map(function (o) {
          return o.srNo;
        })
      );
      return srno + 1;
    } else {
      srno = 0;
      return srno;
    }
  }

  onClearSelect(isPopup?) {
    if (isPopup) {
      this.clearAll();
    } else {
      var clearText = this.translationService.translate(
        "Common.AreYouSureYouWantToClear"
      );
      Swal.fire({
        title: "Warning",
        text: clearText,
        icon: "question",
        cancelButtonText: "<label>Cancel</label>",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Ok",
      }).then((result) => {
        if (result.value) {
          this.clearAll();
        }
      });
    }
  }

  clearAll() {
    this.disabledDiv = false;

    this.itemEstiment = new BillingEstimentMaster();
    this.itemEstiment.billingEstimentServiceItemDetail = [];
    this.itemEstimentServiceDetail = new BillingEstimentServiceItemDetail();

    this.patientInfoComponent.visitNumberData = [];

    this.billingEstimentServiceItemComponent.clearItem();
    this.billingEstimentServiceItemComponent.Invoices.refresh();

    //this.invoiceServiceGroupComponent.clearItem();
    // this.billingEstimentServiceItemComponent.clearItem();
    // this.paymentComponent.clearItem();
    //this.paymentComponent.paymentmodeComponent.clearItem();
    //this.onVisitNumberchange(this.appointmentDetail.id);
    this.disabledpatientinfo = false;
    this.itemEstiment.visitTypeId = "DIRECTINVOICE";
    if (
      this.itemEstiment.invoiceLocation == undefined ||
      this.itemEstiment.invoiceLocation == null
    ) {
      // this.itemInvoice.invoiceLocation = this.locationData[0].id;
      this.itemEstiment.invoiceLocation =
        "00000000-0000-0000-0000-000000000000";
    }
  }

  onCodeChange(code) {
    this.itemEstiment.code = code;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) => {
        if (this.itemEstimentServiceDetail?.freetextFlag) {
          this.searching = false;
          return []; // Return empty result if freetextFlag is true
        }

        return term === "" || term.toString().length < 2
          ? []
          : new Promise((resolve, reject) => {
            this.BindMasterData(term).then(() => {
              resolve(this.servicesList);
              if (this.servicesList.length > 0) return this.servicesList;
              else {
                this.formValidationService.showFailerToast(
                  this.translationService.translate("Common.NodataFound")
                );
                return;
              }
            });
          });
      }),

      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.investigationsearchOtherOrderData(term),
        this.sharedservice.servicesearchOtherOrderData(term),
      ]).then((response: any) => {
        current.servicesList = [];
        current.servicesMasterList = response[1];
        const lab = response[0];

        lab.forEach((element: any) => {
          var data = new CommonDropdownWithModuleIdModel();
          data.displayName = "laboratory";
          data.name = element.name;
          data.moduleId = element.id;
          data.id = element.serviceCode;
          data.serviceGroupName = element.serviceGroupName;
          data.serviceTypeName = element.serviceTypeName;
          current.servicesList.push(data);
        });

        const otherServices = response[1];
        let index = 0;
        otherServices.forEach((element) => {
          index++;
          var found = lab.find((x) => x.serviceCode == element.id);
          if (found) {
            otherServices.splice(index - 1, 1);
          }
        });
        otherServices.forEach((element: CommonDropdownWithModuleIdModel) => {
          element.displayName = "otherServices";
          element.moduleId = element.id;
          current.servicesList.push(element);
        });
        resolve();
      });
    });
  }

  formatter(value: any) {
    return value?.name || value || "";
  }

  async onServiceSelectChange(event: any) {
    this.itemEstimentServiceDetail.serviceId = event.item.id;
    this.itemEstimentServiceDetail.serviceName = event.item.name;
    console.log(this.itemEstimentServiceDetail);
    // this.additem.moduleId = event.item.moduleId;
    // this.additem.moduleName = event.item.displayName;

    var found = await this.checkChargeble(event.item.id);
    console.log(found);
    if (found) {
      // if(this.isTariff) {
      //   this.bindDoctorData(event.item.id);
      //   this.getbaseRatebyService(event.item.id);
      //   if(this.testPrice <= 0) {
      //     this.formValidationService.showFailerToast(
      //       this.translationService.translate("Common.selectChargebleService")
      //     );
      //     return;
      //   }
      // }
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.selectChargebleService")
      );
      return;
    }
  }

  checkChargeble(serviceids): Promise<boolean> {
    var isChargable;
    var _isVariable;
    var _isAllowMultiple;
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedservice.getService(serviceids)]).then(
        function (response: any) {
          var servicesTenantMasterList = response[0];
          console.log(servicesTenantMasterList);
          if (servicesTenantMasterList) {
            if (
              servicesTenantMasterList.serviceInformation &&
              servicesTenantMasterList.serviceInformation.serviceIds
            ) {
              var serviceTypeArray = JSON.parse(
                servicesTenantMasterList.serviceInformation.serviceIds
              );
              console.log(serviceTypeArray);
              serviceTypeArray
                ? serviceTypeArray.forEach((x) => {
                  if (x.id === undefined) {
                    isChargable = serviceTypeArray
                      ? serviceTypeArray.filter(
                        (x) => x.toUpperCase() == "CHARGEABLE"
                      )
                      : [];
                  } else {
                    isChargable = serviceTypeArray
                      ? serviceTypeArray.filter(
                        (x) => x.id.toString().toUpperCase() == "CHARGEABLE"
                      )
                      : [];
                  }
                })
                : [];
              serviceTypeArray
                ? serviceTypeArray.forEach((x) => {
                  if (x.id === undefined) {
                    _isVariable = serviceTypeArray
                      ? serviceTypeArray.filter(
                        (x) => x.toUpperCase() == "VARIABLETARIFFPRICE"
                      )
                      : [];
                  } else {
                    _isVariable = serviceTypeArray
                      ? serviceTypeArray.filter(
                        (x) =>
                          x.id.toString().toUpperCase() ==
                          "VARIABLETARIFFPRICE"
                      )
                      : [];
                  }
                })
                : [];
              serviceTypeArray
                ? serviceTypeArray.forEach((x) => {
                  if (x.id === undefined) {
                    _isAllowMultiple = serviceTypeArray
                      ? serviceTypeArray.filter(
                        (x) => x.toUpperCase() == "ALLOWMULTIPLE"
                      )
                      : [];
                  } else {
                    _isAllowMultiple = serviceTypeArray
                      ? serviceTypeArray.filter(
                        (x) =>
                          x.id.toString().toUpperCase() == "ALLOWMULTIPLE"
                      )
                      : [];
                  }
                })
                : [];

              if (_isVariable.length == 0) {
                current.isVariable = false;
              } else {
                current.isVariable = true;
              }
              console.log(current.isVariable);

              if (_isAllowMultiple.length == 0) {
                current.isAllowMultiple = false;
              } else {
                current.isAllowMultiple = true;
                console.log(current.isAllowMultiple);
              }
              // if(current.isTariff && current.itemEstiment.organisationId) {
              //   var _isDoctorShare = serviceTypeArray ? serviceTypeArray.filter((x) => x.id.toString().toUpperCase() == "SERVICESHAREAPPLICABLE") : [];
              //   current.isDoctorRequired = _isDoctorShare.length > 0 ? true : false;
              // } else {
              current.isDoctorRequired = false;
              console.log(isChargable);
              // }
              if (isChargable.length == 0) {
                console.log("resolve1");
                resolve(false);
              } else {
                console.log("resolve2");
                resolve(true);
              }
            } else {
              console.log("resolve3");
              resolve(false);
            }

            //});
          } else {
            console.log("resolve4");
            resolve(false);
          }
        }
      );
    });
  }

  async bindDoctorData(serviceId: string) {
    await Promise.all([
      this.sharedservice.geConsultingDoctorList(),
      this.DoctorShareRewardService.getDoctorDetailsBasedOnService(
        serviceId,
        this.itemEstiment.organisationId
      ),
    ]).then((response) => {
      let doctorData = response[0];
      this.doctorShareRewardMasterData = response[1];
      let doctorList = this.doctorShareRewardMasterData.map((x) => x.doctorId);
      this.doctorData = doctorData.filter((item) =>
        doctorList.includes(item.id)
      );
      if (this.doctorData.length == 0) {
        // this.additem.docShrAppFlag = "NO";
      }
    });
  }

  async getbaseRatebyService(serviceId: string) {
    if (this.itemEstiment.organisationId) {
      if (this.rateDetails.organisationRatePlanDetails.length > 0) {
        var found = this.rateDetails.organisationRatePlanDetails.find(
          (x) =>
            x.serviceId === serviceId && x.billClassId === this.opdBedClassId
        );
        if (found) {
          this.testPrice = found.defaultRate;
          this.serviceMaxAmount = found.maximumRate;
          this.serviceMinAmount = found.minimumRate;

          // })
        } else {
          this.testPrice = 0;
        }
        [];
      }
    }
  }

  // OnModalContentClose() {
  //   this.modalReference.close("modalsection");
  //   // this.getorganisationData();
  //   this.onVisitNumberchange(this.visitdata)
  // }

  onselectfreetextflagchange(event) {
    this.itemEstimentServiceDetail.freetextFlag = (
      event.target as HTMLInputElement
    ).checked;
    if ((event.target as HTMLInputElement).checked) {
      this.formGroup.controls["Quantity"].setValidators(Validators.required);
      this.formGroup.controls["Amount"].setValidators(Validators.required);
      this.isQuantityDisable = false;
      this.isAmountDisable = false;
    } else {
      this.formGroup.controls["Quantity"].setValidators(null);
      this.formGroup.controls["Amount"].setValidators(null);
      this.isQuantityDisable = true;
      this.isAmountDisable = true;
    }
    this.formGroup.controls["Quantity"].updateValueAndValidity();
    this.formGroup.controls["Amount"].updateValueAndValidity();
  }

  onTextValueChange(field) {
    this.itemEstimentServiceDetail[field.text] = field.value;
  }

  preventNonNumeric(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;

    // Allow only numbers (0-9)
    if (charCode < 48 || charCode > 57) {
      event.preventDefault(); // Stop the keypress event
    }
  }

  // onDeleteService(event: any) {
  // var order = this.invoiceOrderPandingServiceItemList.find(
  //   (x) => x.serviceId == event
  // );
  // if(order) {
  //   var index = this.invoiceOrderPandingServiceItemList.indexOf(order);
  //   this.invoiceOrderPandingServiceItemList.splice(index, 1);
  // }

  // var modal = this.ItemOrderdetailModel.find((x) => x.moduleId == event);
  // if(modal) {
  //   var index = this.ItemOrderdetailModel.indexOf(modal);
  //   this.ItemOrderdetailModel.splice(index, 1);
  // }
  // this.itemEstiment.billingEstimentServiceItemDetail.forEach((element) => {
  //   if(element.invoiceServiceItemDetails) {
  //     var item = element.billingEstimentServiceItemDetail.find(
  //       (x) => x.serviceId == event
  //     );
  //     if(item) {
  //       var index = element.invoiceServiceItemDetails.indexOf(item);
  //       element.invoiceServiceItemDetails.splice(index, 1);
  //     }
  //   }
  // });
  // var ischeck =
  //   this.invoiceServiceDetail &&
  //     this.invoiceServiceDetail.invoiceServiceItemDetails
  //     ? this.invoiceServiceDetail.invoiceServiceItemDetails.some(
  //       (x) => x.isServiceDisable == true
  //     )
  //     : undefined;
  // this.getInvoiceTotalAmount();
  // }

  onDeleteService(srNo: number) {
    // this.itemEstiment.billingEstimentServiceItemDetail = this.itemEstiment.billingEstimentServiceItemDetail.filter(
    //   (item) => item.serviceId !== serviceId
    // );

    let data = this.itemEstiment.billingEstimentServiceItemDetail.find(
      (x) => x.srNo == srNo
    );

    if (data) {
      var index =
        this.itemEstiment.billingEstimentServiceItemDetail.indexOf(data);
      this.itemEstiment.billingEstimentServiceItemDetail.splice(index, 1);
    }

    // Refresh UI Table
    this.billingEstimentServiceItemComponent.Invoices.refresh();
    this.serviceName = null;
    this.itemEstimentServiceDetail.freetextFlag = false;
    this.itemEstimentServiceDetail.freetextValue = null;
    this.isQuantityDisable = true;
    this.isAmountDisable = true;
    this.isServiceDisable = false;
    // this.itemEstimentServiceDetail.quantity = null;
    // this.itemEstimentServiceDetail.price = null;
    this.itemEstimentServiceDetail = new BillingEstimentServiceItemDetail();
    this.isEditMode = false;
  }

  onEditService(servicedata: BillingEstimentServiceItemDetail) {
    // let data = this.itemEstiment.billingEstimentServiceItemDetail.find(
    //   (x) => x.serviceId == serviceId
    // );

    if (!servicedata) return;

    // if(servicedata.freetextFlag) {
    //   this.itemEstimentServiceDetail.freetextFlag = true;
    // }

    // this.isAmountDisable = false;

    // this.additem.serviceId = servicedata.serviceId;
    // this.additem.serviceName = servicedata.serviceName;

    this.isEditMode = true;
    this.serviceName = servicedata.serviceName;

    if (
      servicedata.serviceId != "00000000-0000-0000-0000-000000000000" &&
      !servicedata.freetextFlag
    ) {
      this.isServiceDisable = true;
      this.isQuantityDisable = false;
      this.isAmountDisable = true;

      // this.itemEstimentServiceDetail.serviceId = servicedata.serviceId;
      // this.itemEstimentServiceDetail.serviceName = servicedata.serviceName;
      // this.itemEstimentServiceDetail.serviceGroupId = servicedata.serviceGroupId;
      // this.itemEstimentServiceDetail.serviceDoctorName = servicedata.serviceDoctorName;
      // this.itemEstimentServiceDetail.freetextFlag = servicedata.freetextFlag;
      // this.itemEstimentServiceDetail.quantity = servicedata.quantity;
      // this.itemEstimentServiceDetail.amount = servicedata.amount;
    } else {
      this.isServiceDisable = false;
      this.isQuantityDisable = false;
      this.isAmountDisable = false;
    }

    this.itemEstimentServiceDetail = { ...servicedata };
    // this.additem = { ...servicedata };

    // var index = this.itemEstiment.billingEstimentServiceItemDetail.indexOf(servicedata);
    // this.itemEstiment.billingEstimentServiceItemDetail.values(index, 1);

    // Refresh UI Table
    // this.billingEstimentServiceItemComponent.Invoices.refresh();
  }

  // async onChangeQty(event: any) {
  //   // this.getInvoiceTotalAmount(true, event);
  //   // this.changeRadioButton(this.isServiceOrderWithInvoice);
  //   if(this.isTariff) {
  //     await this.getbaseRatebyService(event.serviceId);
  //     if(event.amount < this.serviceMinAmount || event.amount > this.serviceMaxAmount) {
  //       let error = this.translationService.translate("AddServices.minMaxAmountValidation")
  //       error += this.serviceMinAmount + " - " + this.serviceMaxAmount;
  //       this.formValidationService.showFailerToast(error);
  //       // this.servicerateInValidate = true;
  //     }
  //     else {
  //       // this.servicerateInValidate = false;
  //     }
  //   }
  //   //this.billingItemComponent.Invoices.refresh();
  // }

  fetchData(event) {
    this.allServiceData = event;
    this.itemEstiment.allService = this.allServiceData;
  }

  async AddService() {
    if (!this.itemEstiment.patientId) {
      this.formValidationService.showFailerToast("Please select patient.");
      return;
    }

    if (!this.itemEstiment.facilityId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.FacilityReq")
      );
      return;
    }

    if (!this.itemEstiment.invoiceLocation) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.DepartmentReq")
      );
      return;
    }
    if (!this.itemEstiment.clinicId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.ClinicReq")
      );
      return;
    }

    if (!this.itemEstiment.doctorId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.DoctorReq")
      );
      return;
    }

    if (
      !this.itemEstimentServiceDetail.serviceId &&
      !this.itemEstimentServiceDetail.freetextFlag
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Billing.ServiceReq")
      );
      return;
    }

    if (this.isEditMode) {
      if (!this.serviceName) {
        this.formValidationService.showFailerToast(
          "Please enter service name."
        );
        return;
      }
      if (!this.itemEstimentServiceDetail.quantity.toString()) {
        this.formValidationService.showFailerToast("Please enter quantity.");
        return;
      }
      if (!this.itemEstimentServiceDetail.price.toString()) {
        this.formValidationService.showFailerToast("Please enter amount.");
        return;
      }

      //  let existingIndex = this.itemEstiment.billingEstimentServiceItemDetail.findIndex(
      //     (item) => item.serviceId === this.itemEstimentServiceDetail.serviceId
      //   );

      let data;

      if (this.itemEstimentServiceDetail.freetextFlag) {
        data = this.itemEstiment.billingEstimentServiceItemDetail.find(
          (item) => item.srNo == this.itemEstimentServiceDetail.srNo
        );
      } else {
        data = this.itemEstiment.billingEstimentServiceItemDetail.find(
          (item) => item.serviceId == this.itemEstimentServiceDetail.serviceId
        );
      }

      let existingIndex =
        this.itemEstiment.billingEstimentServiceItemDetail.indexOf(data);

      if (existingIndex !== -1) {
        // **Update existing record**

        if (this.itemEstimentServiceDetail.freetextFlag) {
          this.itemEstimentServiceDetail.freetextValue = this.serviceName;
          this.itemEstimentServiceDetail.serviceName = this.serviceName;
          this.itemEstimentServiceDetail.serviceId =
            "00000000-0000-0000-0000-000000000000";
          this.itemEstimentServiceDetail.serviceGroupId =
            "00000000-0000-0000-0000-000000000000";
        }

        this.itemEstimentServiceDetail.quantity = Number(
          this.itemEstimentServiceDetail.quantity
        );
        this.itemEstimentServiceDetail.price = Number(
          this.itemEstimentServiceDetail.price
        );
        this.itemEstimentServiceDetail.amount =
          this.itemEstimentServiceDetail.quantity *
          this.itemEstimentServiceDetail.price;
        this.itemEstiment.billingEstimentServiceItemDetail[existingIndex] = {
          ...this.itemEstimentServiceDetail,
        };
      }
    } else {
      let newService = new BillingEstimentServiceItemDetail();

      if (this.itemEstiment.billingEstimentServiceItemDetail == undefined) {
        this.itemEstiment.billingEstimentServiceItemDetail =
          Array<BillingEstimentServiceItemDetail>();
      }

      if (this.itemEstimentServiceDetail.freetextFlag) {
        // If Free Text is Checked
        if (!this.serviceName) {
          this.formValidationService.showFailerToast(
            "Please enter service name."
          );
          return;
        }
        if (!this.itemEstimentServiceDetail.quantity) {
          this.formValidationService.showFailerToast("Please enter quantity.");
          return;
        }
        if (!this.itemEstimentServiceDetail.price) {
          this.formValidationService.showFailerToast("Please enter amount.");
          return;
        }
        // this.serviceName = this.itemEstimentServiceDetail.serviceName;
        // newService.serviceId = this.itemEstimentServiceDetail.serviceId;
        newService.serviceId = "00000000-0000-0000-0000-000000000000";
        newService.serviceGroupId = "00000000-0000-0000-0000-000000000000";
        newService.serviceName = this.serviceName;
        newService.serviceDoctorName = this.GetDoctorNameById(
          this.itemEstiment.doctorId
        );
        newService.quantity = Number(this.itemEstimentServiceDetail.quantity);
        newService.price = Number(this.itemEstimentServiceDetail.price);
        newService.amount =
          Number(this.itemEstimentServiceDetail.quantity) *
          Number(this.itemEstimentServiceDetail.price);
        newService.freetextFlag = true;
        newService.freetextValue = this.serviceName;
        newService.srNo = this.getSRNumber();
        this.itemEstiment.billingEstimentServiceItemDetail.push(newService);
      }

      if (
        this.itemEstimentServiceDetail.serviceId !=
        "00000000-0000-0000-0000-000000000000" &&
        !this.itemEstimentServiceDetail.freetextFlag
      ) {
        let existingIndex =
          this.itemEstiment.billingEstimentServiceItemDetail.findIndex(
            (item) =>
              item.serviceId === this.itemEstimentServiceDetail.serviceId
          );

        if (existingIndex >= 0) {
          this.formValidationService.showFailerToast(
            "Entered service already in grid list!."
          );
          return;
        } else {
          await this.sharedservice
            .getService(this.itemEstimentServiceDetail.serviceId)
            .then((response: any) => {
              console.log(response);
              if (response.serviceTariff.standardTariff != undefined) {
                this.itemEstimentServiceDetail.price =
                  response.serviceTariff.standardTariff;
              } else {
                this.itemEstimentServiceDetail.price = 0;
              }
              this.itemEstimentServiceDetail.quantity = 1;
              this.itemEstimentServiceDetail.amount =
                Number(this.itemEstimentServiceDetail.quantity) *
                Number(this.itemEstimentServiceDetail.price);

              if (response.serviceGroupId != undefined) {
                this.itemEstimentServiceDetail.serviceGroupId =
                  response.serviceGroupId;
              }

              newService.serviceId = this.itemEstimentServiceDetail.serviceId;
              newService.serviceGroupId =
                this.itemEstimentServiceDetail.serviceGroupId;
              newService.serviceName =
                this.itemEstimentServiceDetail.serviceName;
              newService.serviceDoctorName = this.GetDoctorNameById(
                this.itemEstiment.doctorId
              );
              newService.quantity = 1;
              newService.price = this.itemEstimentServiceDetail.price;
              newService.amount =
                Number(newService.quantity) *
                Number(this.itemEstimentServiceDetail.price);
              newService.freetextFlag = false;
              newService.srNo = this.getSRNumber();
              this.itemEstiment.billingEstimentServiceItemDetail.push(
                newService
              );
              console.log(this.itemEstiment);
            })
            .catch((err) => {
              console.log(err);
              this.formValidationService.showFailerToast("Invalid Service");
            });
        }
      }
    }

    // Refresh UI Table
    if (this.billingEstimentServiceItemComponent) {
      this.billingEstimentServiceItemComponent.item =
        this.itemEstiment.billingEstimentServiceItemDetail;
      this.billingEstimentServiceItemComponent.Invoices.refresh();
    }

    this.clearServiceFields();

    this.disabledDiv = true;
  }

  clearServiceFields() {
    this.isEditMode = false;
    this.serviceName = null;
    // this.additem = new BillingEstimentServiceItemDetail();
    this.itemEstimentServiceDetail = new BillingEstimentServiceItemDetail();
    this.isServiceDisable = false; // Re-enable service selection
    this.freetextflag = false;
    this.isQuantityDisable = true;
    this.isAmountDisable = true;
  }

  CallBackOptionBtnClick(event) {
    this.isOptionBtnDisable = true;
    if (event.btnText === "Save") {
      // this.CloseButton = true;
      // this.CloseCancel = false;
      // this.invoiceWitoutPayment = false;
      // this.save(false, false);
      this.saveOrder(false, event);
    } else if (event.btnText === "Save and Print") {
      // this.invoiceWitoutPayment = false;
      // this.save(true, false);
      this.saveOrder(true, event);
    } else {
      // this.save(false, false);
    }
  }

  GetDoctorNameById(id: string) {
    let doctorName;
    if (id != undefined) {
      if (this.DoctorItems.length > 0) {
        for (let index = 0; index < this.DoctorItems.length; index++) {
          const element = this.DoctorItems[index];

          if (element.id == id) {
            doctorName = element.name;
          } else {
            continue;
          }
        }
      }
    }
    return doctorName;
  }

  checkBillingPrintRights() {
    var tokenValue = this.jwtHelperService.decodeToken(
      localStorage.getItem("access_token")
    );
    if (tokenValue) {
      var permission = tokenValue.Permission;
      permission = JSON.parse(permission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "Billing Reports" || x.Name == "CB"
      );
      var count = parseInt(getfilterPermistion.permission);
      if (this.common.getRights(count, 16)) {
        this.printRights = true;
      }
    }
  }

  async redirectToPrint(responseID) {
    this.checkBillingPrintRights();
    if (this.printRights == true) {
      if (responseID != undefined) {
        var token, decoded;
        token = localStorage.getItem("access_token");
        decoded = jwt_decode(token);
        this.userId = this.common.getTokenValue("UserId");

        this.billingService
          .billingEstimentpdfServiceGenerate(responseID, "A4", "SAVE")
          .then((htmlresponse) => {
            //this.contentdata = htmlresponse.uiBodyHtml;
            //this.fileNameOfPdf = this.item.invoiceCode + "-" + this.item.firstName + "-" + this.displayDate;
            this.fileNameOfPdf = "BillingEstimate-" + htmlresponse.uuid;
            this.pdfSrc = "data:text/html;base64," + htmlresponse.base64String;
            //this.clearAll();
            this.is64string = true;
          });
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "BillingEstimate.BillEstimateNotGenerated"
          )
        );
        return;
      }
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.RoleRightsMsg")
      );
    }
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  async OnLoadPatientwiseHistoryData() {
    if (this.itemEstiment.patientId != undefined) {
      this.PatientID = this.itemEstiment.patientId;
      this.modalReference = this.common.OpenNgbModal(
        this.loadmodalContent,
        false,
        true,
        null,
        "lg"
      );
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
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

