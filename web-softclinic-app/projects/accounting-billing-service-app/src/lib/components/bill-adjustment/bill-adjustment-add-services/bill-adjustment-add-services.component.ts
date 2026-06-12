import {
  Component,
  EventEmitter,
  Output,
  OnInit,
  Input,
  ViewChild,
  HostListener,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  AddBillAdjustmentServicesModel,
  BillAdjustment,
} from "../../../models/bill-adjustment-model";
import { SharedService } from "../../../services/shared.service";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { CommonDropdownWithModuleIdModel } from "../../../models/invoice-master";
import { DatePipe, DecimalPipe } from "@angular/common";
import { RejectedResponse } from "pck-api";
import { BillAdjustmentService } from "../../../services/bill-adjustment-service";
import momentImported from "moment";
import { DoctorShareRewardService } from "../../../services/doctor-share-reward-service";
import { PreInvoiceModel } from "../../../models/pre-invoice-model";
import { OrganisationService } from "../../../services/organisation-service";
import { OrganisationRatePlanService } from "../../../services/organisation-rateplan-service";
const moment = momentImported;

@Component({
  selector: "acc-bill-adjustment-add-services",
  templateUrl: "./bill-adjustment-add-services.component.html",
  styleUrls: ["./bill-adjustment-add-services.component.css"],
})
export class BillAdjustmentAddServicesComponent implements OnInit {
  @Input() billAdjustmentItem: BillAdjustment = new BillAdjustment();
  @Input() preInvoiceData: [];
  @Input() tableListName: string = "Bill-Adjustment-Add-Services-list";
  @Output() closeModal = new EventEmitter<any>();

  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @HostListener("window:keydown.alt.a", ["$event"])
  addService(event: KeyboardEvent) {
    this.AddService();
  }
  @HostListener("window:keydown.alt.s", ["$event"])
  saveServices(event: KeyboardEvent) {
    this.saveAllServices();
  }

  formGroup: FormGroup;

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  submitted: boolean;
  allowMultipleQuentity: boolean;
  allowChangeTarrif: boolean;
  minDate: Date;
  maxDate: Date;
  facilityId: string;
  bedClassId: string;
  bedMasterId: string;
  admittingConsultantId: string;
  servicesList: any;
  serviceName: any;
  doctorData: any;
  allConsultantList: any;
  doctorShareRewardMasterData: any;
  isDoctorRequired: boolean;

  laboratoryData: CommonDropdownModel[] = [];
  additem: AddBillAdjustmentServicesModel =
    new AddBillAdjustmentServicesModel();
  disableAutoChargeButton: boolean = false;
  disableSaveButton: boolean = false;
  preInvoiceItems: PreInvoiceModel[] = new Array<PreInvoiceModel>();
  preInvoiceItem: PreInvoiceModel = new PreInvoiceModel();
  patientOrganizationId: string;
  ratePlanServiceResponse: any;
  isTariff: boolean = false;
  rateNotDefinedForAutoFetchServices: any = [];
  serviceMaxAmount: number;
  serviceMinAmount: number;

  constructor(
    public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
    private datepipe: DatePipe,
    private _decimalPipe: DecimalPipe,
    private billAdjustmentService: BillAdjustmentService,
    private DoctorShareRewardService: DoctorShareRewardService,
    private organisationService: OrganisationService,
    private OrganisationRatePlanService: OrganisationRatePlanService
  ) {}

  async ngOnInit(): Promise<void> {
    var tenantId = this.common.getTokenValue("TenantId");
    let configResponse =
      await this.sharedService.getBussinessAcctountDetailsByTenantId(tenantId);
    this.isTariff =
      configResponse.tariffType.toLowerCase() == "tariff" ? true : false;
    this.getIpdFacilityData();
    this.setFormGroup();
    this.bindcompo();
    this.bindAllDoctorList();
  }
  bindAllDoctorList() {
    this.sharedService.geConsultingDoctorList().then((response) => {
      this.allConsultantList = response;
    });
  }
  async bindDoctorData(serviceId: string, organizationId: string) {
    await Promise.all([
      this.DoctorShareRewardService.getDoctorDetailsBasedOnService(
        serviceId,
        organizationId
      ),
    ]).then((response) => {
      this.doctorShareRewardMasterData = response[0];
      let doctorList = this.doctorShareRewardMasterData.map((x) => x.doctorId);
      this.doctorData = this.allConsultantList.filter((item) =>
        doctorList.includes(item.id)
      );
    });
  }

  getIpdFacilityData() {
    this.sharedService
      .getAdmissionById(this.billAdjustmentItem.appointmentId)
      .then(async (response: any) => {
        if (response) {
          this.minDate = response.admissionDate;
          this.maxDate =
            response.admissionStatus == "DISCHARGED"
              ? response.dischargeDate
              : new Date();
          this.facilityId = response.facilityId;
          this.bedClassId = response.bedClassId;
          this.admittingConsultantId = response.admittingConsultantId;
          this.bedMasterId = response.bedId;
          this.additem.date = new Date(this.maxDate);

          if (this.isTariff) {
            this.patientOrganizationId =
              response.admissionEligibility[0]?.organisationId;
            if (
              this.patientOrganizationId ==
                "00000000-0000-0000-0000-000000000000" ||
              !this.patientOrganizationId
            ) {
              let baseRateOrganizationResponse =
                await this.organisationService.fetchOdata(
                  "baseRateOrganization eq true",
                  "*"
                );
              this.patientOrganizationId =
                baseRateOrganizationResponse.value[0]?.id;
            }
            let organizationResponse =
              await this.organisationService.getOrganisation(
                this.patientOrganizationId
              );
            let rateplanId =
              organizationResponse
                .organisationAgreementTariffsClaimPatternsDtls[0]
                ?.organisationRatePlanId;
            let ratePlanServiceResponse =
              await this.OrganisationRatePlanService.getRatePlan(rateplanId);
            // if (ratePlanServiceResponse.facilityId == this.facilityId)
            this.ratePlanServiceResponse = ratePlanServiceResponse;
          }
        }
      });
  }

  setFormGroup() {
    this.formGroup = new FormGroup({
      ServiceId: new FormControl(null),
      Date: new FormControl("", Validators.required),
      Quantity: new FormControl("", Validators.required),
      Amount: new FormControl("", Validators.required),
      TotalAmount: new FormControl("", Validators.required),
      DoctorId: new FormControl(null),
      DocShrAmt: new FormControl(null),
    });
  }

  bindcompo() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.preInvoiceItems.forEach((element) => {
            element["date"] = element.serviceOrdDt;
            element["dateDisplay"] = this.datepipe.transform(
              new Date(element["date"]),
              this.common.datepipeFormat
            );
            element["serviceName"] = element.serviceName;
            element["quantity"] = element.serviceItemQty;
            element["amount"] = element.serviceItemMrp;
            element["totalAmount"] = element.serviceItemAmt;
            element["doctorName"] = this.allConsultantList?.find(
              (x) => x.id == element.shrDocId
            )?.displayName;
          });
          console.log("filter :", filter);

          if (filter.orderBy?.toString()?.trim() == "serviceName") {
            if (filter.orderBy && filter.direction == "asc")
              this.preInvoiceItems.sort((a, b) =>
                b[filter.orderBy.toString().trim()].localeCompare(
                  a[filter.orderBy.toString().trim()]
                )
              );
            else if (filter.orderBy && filter.direction == "desc") {
              this.preInvoiceItems.sort((a, b) =>
                a[filter.orderBy.toString().trim()].localeCompare(
                  b[filter.orderBy.toString().trim()]
                )
              );
            }
          } else {
            if (filter.orderBy && filter.direction == "asc")
              this.preInvoiceItems.sort(
                (a, b) =>
                  new Date(b[filter.orderBy.toString().trim()]).getTime() -
                  new Date(a[filter.orderBy.toString().trim()]).getTime()
              );
            else if (filter.orderBy && filter.direction == "desc") {
              this.preInvoiceItems.sort(
                (a, b) =>
                  new Date(a[filter.orderBy.toString().trim()]).getTime() -
                  new Date(b[filter.orderBy.toString().trim()]).getTime()
              );
            }
          }

          resolve(this.preInvoiceItems);
        })
    );

    this.tableComponent.bindFooterRow(
      () =>
        new Promise((resolve) => {
          const footerRow = this.calculateFooterRow(
            this.tableComponent.dataSource.data
          );
          resolve(footerRow);
        })
    );
  }

  onFilterSelect(event: any) {
    this.tableComponent.refresh();
  }

  private calculateFooterRow(totldata: any[]) {
    const footerRow: any = {
      quantity: 0,
      amount: 0,
      totalAmount: 0,
      docShrAmt: 0,
    };

    totldata.forEach((data) => {
      footerRow.quantity += parseFloat(data.quantity);
      footerRow.amount += parseFloat(data.amount);
      footerRow.totalAmount += parseFloat(data.totalAmount);
      footerRow.docShrAmt +=
        data?.docShrAmt > 0 ? parseFloat(data?.docShrAmt) : 0;
    });

    for (const key in footerRow) {
      footerRow[key] = this._decimalPipe.transform(
        Number(footerRow[key]),
        "1.2-2"
      );
    }

    return footerRow;
  }

  actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteService(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 2
          ? []
          : new Promise((resolve, reject) => {
              this.BindServiceMasterData(term).then(() => {
                this.searching = false;
                resolve(this.servicesList);
                if (this.servicesList.length > 0) return this.servicesList;
                else {
                  this.formValidationService.showFailerToast(
                    this.translationService.translate("Common.NodataFound")
                  );
                  return;
                }
              });
            })
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  BindServiceMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.serviceSearchForIPD(term)]).then(
        (response: any) => {
          current.servicesList = [];
          const otherServices = response[0];
          otherServices.forEach((element: CommonDropdownWithModuleIdModel) => {
            element.displayName = "otherServices";
            element.moduleId = element.investigationId;
            current.servicesList.push(element);
          });
          resolve();
        }
      );
    });
  }

  async onServiceSelectChange(event: any) {
    this.additem.quantity = 1;
    this.additem.date = new Date(this.maxDate);
    this.additem.serviceId = event.item.id;
    this.additem.serviceName = event.item.name;
    var found = await this.checkChargeble(event.item.id);
    if (found) {
      if (
        event.item.displayName &&
        (event.item.displayName.toLowerCase() == "laboratory" ||
          event.item.displayName.toLowerCase() == "new lab" ||
          event.item.displayName.toLowerCase() == "otherservices")
      ) {
        this.labOrder(event.item);
      }
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.selectChargebleService")
      );
      return;
    }
  }

  checkChargeble(serviceids): Promise<boolean> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getService(serviceids)]).then(
        function (response: any) {
          var servicesTenantMasterList = response[0];
          if (servicesTenantMasterList) {
            if (
              servicesTenantMasterList.serviceInformation &&
              servicesTenantMasterList.serviceInformation.serviceIds
            ) {
              var serviceTypeArray = JSON.parse(
                servicesTenantMasterList.serviceInformation.serviceIds
              );
              var isChargable = serviceTypeArray
                ? serviceTypeArray.filter(
                    (x) => x.id.toString().toUpperCase() == "CHARGEABLE"
                  )
                : [];
              if (isChargable.length == 0) {
                resolve(false);
              } else {
                resolve(true);
              }
            } else {
              resolve(false);
            }
          } else {
            resolve(false);
          }
        }
      );
    });
  }

  labOrder(event: any): Promise<void> {
    return new Promise((resolve) => {
      this.preInvoiceItem = new PreInvoiceModel();
      this.preInvoiceItem.investigationId = event.moduleId;
      this.preInvoiceItem.serviceItemQty = 1;

      this.sharedService
        .getService(event.id)
        .then(async (serviceResponse: any) => {
          if (
            serviceResponse != null &&
            serviceResponse["serviceTariff"] != null
          ) {
            var testPrice = serviceResponse["serviceTariff"].standardTariff;
            this.additem.quantity = this.preInvoiceItem.serviceItemQty;
            if (this.isTariff) {
              if (this.ratePlanServiceResponse) {
                let ratePlanResponse =
                  this.ratePlanServiceResponse.organisationRatePlanDetails.find(
                    (x) =>
                      x.serviceId == event.id &&
                      x.billClassId == this.bedClassId &&
                      x.facilityId == this.facilityId
                  );
                if (!ratePlanResponse?.defaultRate) {
                  this.formValidationService.showFailerToast(
                    this.translationService.translate(
                      "AddServices.serviceNotAddedInRateTarrif"
                    )
                  );
                  this.clearAllModels();
                  return;
                }
                this.preInvoiceItem.serviceItemMrp =
                  ratePlanResponse.defaultRate;
                this.serviceMaxAmount = ratePlanResponse.maximumRate;
                this.serviceMinAmount = ratePlanResponse.minimumRate;
              } else {
                this.formValidationService.showFailerToast(
                  this.translationService.translate(
                    "AddServices.serviceNotAddedInRateTarrif"
                  )
                );
                this.clearAllModels();
                return;
              }
            } else {
              this.preInvoiceItem.serviceItemMrp = testPrice;
            }

            this.preInvoiceItem.serviceItemAmt =
              testPrice * this.preInvoiceItem.serviceItemQty;
            this.preInvoiceItem.serviceGrpId = serviceResponse.serviceGroupId;
            this.preInvoiceItem.serviceId = serviceResponse.id;
            this.preInvoiceItem.serviceName = serviceResponse.displayName;
            this.preInvoiceItem.investigationId = event.moduleId;

            var serviceTypeArray = JSON.parse(
              serviceResponse.serviceInformation.serviceIds
            );
            if (serviceTypeArray != null) {
              var isDefaultRendered = serviceTypeArray.filter(
                (x) => x.id.toString().toUpperCase() == "DEFAULTRENDERED"
              );
              var _isVariable = serviceTypeArray
                ? serviceTypeArray.filter(
                    (x) =>
                      x.id.toString().toUpperCase() == "VARIABLETARIFFPRICE"
                  )
                : [];
              var _isAllowMultiple = serviceTypeArray
                ? serviceTypeArray.filter(
                    (x) => x.id.toString().toUpperCase() == "ALLOWMULTIPLE"
                  )
                : [];
              var _isDoctorShare = serviceTypeArray
                ? serviceTypeArray.filter(
                    (x) =>
                      x.id.toString().toUpperCase() == "SERVICESHAREAPPLICABLE"
                  )
                : [];

              this.allowChangeTarrif = _isVariable.length > 0 ? true : false;
              this.allowMultipleQuentity =
                _isAllowMultiple.length > 0 ? true : false;
              this.preInvoiceItem.render =
                isDefaultRendered.length > 0 ? true : false;
              this.isDoctorRequired = _isDoctorShare.length > 0 ? true : false;
            }

            this.additem.amount = this.preInvoiceItem.serviceItemMrp;
            this.additem.totalAmount =
              this.preInvoiceItem.serviceItemQty *
              this.preInvoiceItem.serviceItemMrp;
            this.setDisabledControlValue("Quantity", this.additem.quantity);
            this.setDisabledControlValue("Amount", this.additem.amount);
            this.setDisabledControlValue(
              "TotalAmount",
              this.additem.totalAmount
            );
            this.bindDoctorData(event.id, this.patientOrganizationId);
            resolve();
          } else {
            resolve();
          }
        });
    });
  }

  onTextValueChange(field) {
    if (
      field.text == "amount" &&
      this.isTariff &&
      this.ratePlanServiceResponse &&
      (field.value < this.serviceMinAmount ||
        field.value > this.serviceMaxAmount)
    ) {
      let error = this.translationService.translate(
        "AddServices.minMaxAmountValidation"
      );
      error += this.serviceMinAmount + " - " + this.serviceMaxAmount;
      this.formValidationService.showFailerToast(error);
      this.additem[field.text] = null;
      return;
    }
    this.additem[field.text] = field.value;
    if (field.text == "quantity" || field.text == "amount")
      this.calculateTotalAmount();
  }

  onDoctorOnChange(event) {
    this.additem.doctorId = event.id;
    let doctorDetails = this.doctorShareRewardMasterData
      ?.find((x) => x.doctorId == event.id)
      ?.doctorShareRewardMasterDetails?.find(
        (a) =>
          a.classId == this.bedClassId &&
          a.serviceItemId == this.additem.serviceId
      );
    this.additem.docShrAppFlag = "YES";
    this.additem.docShrAmtPrcntFlag = doctorDetails.shareType;

    if (this.additem.docShrAmtPrcntFlag === "Percentage") {
      this.additem.docShrPrcnt = doctorDetails.value;
      this.additem.docShrAmt =
        (this.additem.totalAmount * doctorDetails.value) / 100;
    } else {
      this.additem.docShrPrcnt = 0;
      this.additem.docShrAmtSingleService = doctorDetails.value;
      this.additem.docShrAmt =
        this.additem.quantity * this.additem.docShrAmtSingleService;
    }
  }

  onDateChange(datevalue, fieldName) {
    this.additem.date = datevalue;
  }

  calculateTotalAmount() {
    this.additem.totalAmount = this.additem.quantity * this.additem.amount;
    this.setDisabledControlValue("Quantity", this.additem.quantity);
    this.setDisabledControlValue("Amount", this.additem.amount);
    this.setDisabledControlValue("TotalAmount", this.additem.totalAmount);

    if (this.additem.doctorId) {
      if (this.additem.docShrAmtPrcntFlag === "Percentage") {
        this.additem.docShrAmt =
          (this.additem.totalAmount * this.additem.docShrPrcnt) / 100;
      } else {
        this.additem.docShrPrcnt = 0;
        this.additem.docShrAmt =
          this.additem.quantity * this.additem.docShrAmtSingleService;
      }
    }
  }

  setDisabledControlValue(control, value) {
    this.formGroup.controls[control].setValue(value);
  }

  formatter(value: any) {
    if (value.name) return value.name;
  }

  AddService() {
    if (!this.additem.serviceId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("AddServices.ServiceRequiredAdd")
      );
      return;
    }

    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) {
      return;
    }

    if (!this.validateSelectedDate()) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("AddServices.serviceDateValidation")
      );
      this.additem.date = new Date(this.maxDate);
      return;
    }

    let found = this.preInvoiceItems.find(
      (x) =>
        x.investigationId == this.additem.serviceId &&
        x["dateDisplay"] ==
          this.datepipe.transform(
            new Date(this.additem.date),
            this.common.datepipeFormat
          )
    );
    if (!found) {
      this.preInvoiceItem.serviceOrdDt = moment(this.additem.date).utcOffset(0, true).toDate();
      this.preInvoiceItem.serviceName = this.additem.serviceName;
      this.preInvoiceItem.serviceItemQty = this.additem.quantity;
      this.preInvoiceItem.serviceItemMrp = this.additem.amount;
      this.preInvoiceItem.serviceItemAmt = this.additem.totalAmount;
      this.preInvoiceItem.patientId = this.billAdjustmentItem.patientId;
      this.preInvoiceItem.appointmentId = this.billAdjustmentItem.appointmentId;
      if (this.billAdjustmentItem.visitTypeId === "INPATIENT") {
        this.preInvoiceItem.admissionId = this.billAdjustmentItem.appointmentId;
      }
      this.preInvoiceItem.status = "ACTIVE";
      this.preInvoiceItem.code = "Auto Generated";
      this.preInvoiceItem.admDocId = this.billAdjustmentItem.doctorId;
      this.preInvoiceItem.facilityId = this.billAdjustmentItem.facilityId;
      // this.preInvoiceItem.orderTime = this.datepipe.transform(this.preInvoiceItem.orderDate, 'hh:mm');
      this.preInvoiceItem.docShrAppFlag = this.additem.docShrAppFlag;
      this.preInvoiceItem.docShrAmtPrcntFlag = this.additem.docShrAmtPrcntFlag;
      this.preInvoiceItem.docShrPrcnt = this.additem.docShrPrcnt;
      this.preInvoiceItem.docShrAmt = this.additem.docShrAmt;
      this.preInvoiceItem.shrDocId = this.additem.doctorId;

      this.preInvoiceItems.push(this.preInvoiceItem);
      this.tableComponent.refresh();
      this.clearAllModels();
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "AddServices.OrderItemAddedValidation"
        )
      );
    }
  }

  validateSelectedDate() {
    var selectedDate = new Date(this.additem.date);
    selectedDate.setHours(0, 0, 0, 0);
    let mindate = new Date(this.minDate);
    mindate.setHours(0, 0, 0, 0);
    let maxDate = new Date(this.maxDate);
    maxDate.setHours(0, 0, 0, 0);

    if (selectedDate < mindate) {
      return false;
    } else if (selectedDate > maxDate) {
      return false;
    }
    return true;
  }

  deleteService(row: PreInvoiceModel) {
    this.tableComponent.refresh();
    let index = this.preInvoiceItems.findIndex((x) => x == row);
    this.preInvoiceItems.splice(index, 1);
    this.tableComponent.refresh();
  }

  clearAllModels() {
    this.additem = new AddBillAdjustmentServicesModel();
    this.preInvoiceItem = new PreInvoiceModel();

    this.serviceName = [];
    this.isDoctorRequired = false;
    setTimeout(() => {
      this.formGroup.markAsUntouched();
      this.setFormGroup();
      this.formGroup.updateValueAndValidity();

      this.additem.date = new Date(this.maxDate);
      this.additem.quantity = 0;
      this.additem.amount = 0;
      this.additem.totalAmount = 0;
    }, 100);
  }

  saveAllServices() {
    this.disableSaveButton = true;

    if (!(this.preInvoiceItems.length > 0)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("AddServices.ServiceRequired")
      );
      this.disableSaveButton = false;
      return;
    }
    this.billAdjustmentService
      .saveAllServicesInPreInvoice(this.preInvoiceItems)
      .then(
        async (respone: any) => {
          if (respone) {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            this.closeModal.emit(true);
          }
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
  }

  async fetchAutoChargeService() {
    this.disableAutoChargeButton = true;
    var employeeDetail = await this.sharedService.getEmployee(
      this.admittingConsultantId
    );
    var bedMasterDetail = await this.sharedService.fetchOdataBedData(
      "id eq " + this.bedMasterId,
      "*"
    );
    var doctorChargeService =
      employeeDetail?.employeeProfessionalDetail?.doctorChargeService;
    var bedChargeService = bedMasterDetail.value[0]?.bedChargeService;

    this.billAdjustmentService
      .getgetAutoChargeServiceDetails(this.facilityId)
      .then(async (response: any) => {
        if (
          !(response.length > 0) &&
          !doctorChargeService &&
          !bedChargeService
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "AddServices.NotAddedAutoChargeServices"
            )
          );
          return;
        }
        var mindate = new Date(this.minDate);
        mindate.setHours(0, 0, 0, 0);
        var maxDate = new Date(this.maxDate);
        maxDate.setHours(0, 0, 0, 0);
        let isPendingAutoChargeService: boolean = true;

        var dailyChargableService = response.filter(
          (x) => x.postingType == "DAILY"
        );
        var oneTimeChargableService = response.filter(
          (x) => x.postingType == "ONETIME"
        );
        var doctorChargebleService = [];

        if (doctorChargeService)
          doctorChargebleService.push({
            serviceId: doctorChargeService,
            qty: 1,
            postingType: "DAILY",
          });
        if (bedChargeService)
          dailyChargableService.push({
            serviceId: bedChargeService,
            qty: 1,
            postingType: "DAILY",
          });

        for (let index = 0; index < oneTimeChargableService.length; index++) {
          const oneTimeChargeService = oneTimeChargableService[index];
          const admissionDate = new Date(this.minDate).setHours(0, 0, 0, 0);
          var exist = this.preInvoiceData.filter((x) => {
            const recordDate = new Date(x["serviceOrdDt"]).setHours(0, 0, 0, 0);
            admissionDate;
            return (
              x["serviceId"] == oneTimeChargeService.serviceId &&
              recordDate === admissionDate
            );
          });

          if (!(exist.length > 0)) {
            isPendingAutoChargeService = false;
            await this.autoLoadServices(
              oneTimeChargeService.serviceId,
              oneTimeChargeService.qty,
              admissionDate
            );
          }
        }
        if (doctorChargeService) {
          this.doctorShareRewardMasterData =
            await this.DoctorShareRewardService.getDoctorDetailsBasedOnService(
              doctorChargeService,
              this.patientOrganizationId
            );
        }
        while (mindate <= maxDate) {
          for (let index = 0; index < dailyChargableService.length; index++) {
            const autoChargeService = dailyChargableService[index];

            var exist = this.preInvoiceData.filter((x) => {
              const recordDate = new Date(x["serviceOrdDt"]).setHours(
                0,
                0,
                0,
                0
              );
              const minDate = new Date(mindate).setHours(0, 0, 0, 0);
              return (
                x["serviceId"] == autoChargeService.serviceId &&
                recordDate === minDate
              );
            });

            if (!(exist.length > 0)) {
              isPendingAutoChargeService = false;
              await this.autoLoadServices(
                autoChargeService.serviceId,
                autoChargeService.qty,
                mindate
              );
            } else {
              let qty = 0;
              exist.forEach((x) => {
                qty += x["serviceItemQty"];
              });
              qty = autoChargeService.qty - qty;
              if (qty > 0) {
                isPendingAutoChargeService = false;
                await this.autoLoadServices(
                  autoChargeService.serviceId,
                  qty,
                  mindate
                );
              }
            }
          }
          for (let index = 0; index < doctorChargebleService.length; index++) {
            const autoChargeService = doctorChargebleService[index];

            var exist = this.preInvoiceData.filter((x) => {
              const recordDate = new Date(x["serviceOrdDt"]).setHours(
                0,
                0,
                0,
                0
              );
              const minDate = new Date(mindate).setHours(0, 0, 0, 0);
              return (
                x["serviceId"] == autoChargeService.serviceId &&
                recordDate === minDate
              );
            });

            if (!(exist.length > 0)) {
              isPendingAutoChargeService = false;
              await this.autoLoadServices(
                autoChargeService.serviceId,
                autoChargeService.qty,
                mindate,
                true
              );
            } else {
              let qty = 0;
              exist.forEach((x) => {
                qty += x["serviceItemQty"];
              });
              qty = autoChargeService.qty - qty;
              if (qty > 0) {
                isPendingAutoChargeService = false;
                await this.autoLoadServices(
                  autoChargeService.serviceId,
                  qty,
                  mindate,
                  true
                );
              }
            }
          }

          mindate.setDate(mindate.getDate() + 1);
        }

        if (isPendingAutoChargeService) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "AddServices.NotPendingAutoChargeService"
            )
          );
          return;
        }

        this.formValidationService.showSuccessToast(
          this.translationService.translate(
            "AddServices.AutoChargesServiceAdded"
          )
        );
      });
  }

  async autoLoadServices(
    serviceId,
    quantity,
    date,
    isAddDoctorShare?: boolean
  ) {
    let preInvoiceItem = new PreInvoiceModel();
    preInvoiceItem.serviceItemQty = quantity;

    var serviceResponse = await this.sharedService.getService(serviceId);
    if (serviceResponse != null && serviceResponse["serviceTariff"] != null) {
      var testPrice = serviceResponse["serviceTariff"].standardTariff;

      if (this.isTariff) {
        if (this.ratePlanServiceResponse) {
          let serviceAmount =
            this.ratePlanServiceResponse.organisationRatePlanDetails.find(
              (x) =>
                x.serviceId == serviceId && x.billClassId == this.bedClassId
            )?.defaultRate;
          if (!serviceAmount) {
            // this.formValidationService.showFailerToast(this.translationService.translate("AddServices.serviceNotAddedInRateTarrif"));
            //this.clearAllModels();
            if (
              !this.rateNotDefinedForAutoFetchServices.find(
                (x) => x.serviceId == serviceId
              )
            )
              this.rateNotDefinedForAutoFetchServices.push({
                serviceId: serviceId,
                serviceName: serviceResponse.displayName
                  ? serviceResponse.displayName.toString()
                  : serviceResponse.name.toString(),
              });
            return;
          }
          preInvoiceItem.serviceItemMrp = serviceAmount;
        } else {
          // this.formValidationService.showFailerToast(this.translationService.translate("AddServices.serviceNotAddedInRateTarrif"));
          if (
            !this.rateNotDefinedForAutoFetchServices.find(
              (x) => x.serviceId == serviceId
            )
          )
            this.rateNotDefinedForAutoFetchServices.push({
              serviceId: serviceId,
              serviceName: serviceResponse.displayName
                ? serviceResponse.displayName.toString()
                : serviceResponse.name.toString(),
            });
          //this.clearAllModels();
          return;
        }
      } else {
        preInvoiceItem.serviceItemMrp = testPrice;
      }
      // preInvoiceItem.serviceItemMrp = testPrice;
      preInvoiceItem.serviceItemAmt =
        preInvoiceItem.serviceItemMrp * preInvoiceItem.serviceItemQty;
      preInvoiceItem.serviceGrpId = serviceResponse.serviceGroupId;
      preInvoiceItem.serviceId = serviceResponse.id;
      preInvoiceItem.serviceName = serviceResponse.displayName
        ? serviceResponse.displayName.toString()
        : serviceResponse.name.toString();
      preInvoiceItem.investigationId = serviceId;
      preInvoiceItem.appointmentId = this.billAdjustmentItem.appointmentId;
      preInvoiceItem.patientId = this.billAdjustmentItem.patientId;
      if (this.billAdjustmentItem.visitTypeId === "INPATIENT") {
        preInvoiceItem.admissionId = this.billAdjustmentItem.appointmentId;
      }

      if (isAddDoctorShare) {
        preInvoiceItem.shrDocId = this.admittingConsultantId;
        let doctorDetails = this.doctorShareRewardMasterData
          ?.find((x) => x.doctorId == this.admittingConsultantId)
          ?.doctorShareRewardMasterDetails?.find(
            (a) =>
              a.classId == this.bedClassId &&
              a.serviceItemId == preInvoiceItem.serviceId
          );
        preInvoiceItem.docShrAppFlag = "YES";
        preInvoiceItem.docShrAmtPrcntFlag = doctorDetails.shareType;

        if (preInvoiceItem.docShrAmtPrcntFlag === "Percentage") {
          preInvoiceItem.docShrPrcnt = doctorDetails.value;
          preInvoiceItem.docShrAmt =
            (preInvoiceItem.serviceItemAmt * doctorDetails.value) / 100;
        } else {
          preInvoiceItem.docShrPrcnt = 0;
          preInvoiceItem.docShrAmt =
            preInvoiceItem.serviceItemQty * doctorDetails.value;
        }
      }

      var serviceTypeArray = JSON.parse(
        serviceResponse.serviceInformation.serviceIds
      );
      if (serviceTypeArray != null) {
        var isDefaultRendered = serviceTypeArray.filter(
          (x) => x.id.toString().toUpperCase() == "DEFAULTRENDERED"
        );
        preInvoiceItem.render = isDefaultRendered.length > 0 ? true : false;
      }

      preInvoiceItem.serviceOrdDt = moment(date).utcOffset(0, true).toDate();
      this.preInvoiceItems.push(preInvoiceItem);
      this.tableComponent.refresh();
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }
}
