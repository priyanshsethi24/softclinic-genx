import { DatePipe } from "@angular/common";
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import { Router } from "@angular/router";
import { faFilter } from "@fortawesome/free-solid-svg-icons";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import jwt_decode from "jwt-decode";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  LabordersModel,
  MatSelectComponent,
  OrderdetailModel,
  OrdermasterModel,
  PreviewService,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, Subject, from, of } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
  catchError,
} from "rxjs/operators";

import { AppointmentdetailModel } from "../../../models/appointmentdetail-model";
import { ConsumableOrderModel } from "../../../models/consumable-order-model";
import { DoctorfavouriteModel } from "../../../models/doctorfavourite-model";
import { MedicationdetailsModel } from "../../../models/medicationdetails-model";
import {
  CommonDropdownWithCodeModel,
  displayGridData,
} from "../../../models/ordermaster-model";
import { DoctorfavouriteService } from "../../../services/doctorfavourite-service";
import { DurationmasterService } from "../../../services/durationmaster-service";
import { FrequencymasterService } from "../../../services/frequencymaster-service";
import { PatientConsultationSoapNotesService } from "../../../services/patient-consultation-soap-notes-service";
import { PatientorderService } from "../../../services/patientorder-service";
import { SharedService } from "../../../services/shared.service";
import { ConsumableOrderComponent } from "../consumable-order/consumable-order.component";
import { LabOrdersComponent } from "../lab-orders/lab-orders.component";
import { MedicationOrdersComponent } from "../medication-orders/medication-orders.component";
import { MedicineOrderTemplateComponent } from "../medicine-order-template/medicine-order-template.component";
import { PatientOrderHistoryComponent } from "../patient-order-history/patient-order-history.component";
import { PatientorderdetailsComponent } from "../patientorderdetails/patientorderdetails.component";
import { QuickorderComponent } from "../quickorder/quickorder.component";
import { PatientConsultationSoapNotesModel } from "../../../models/patient-consultation-soap-notes-model";
import { AppointmentDetailService } from "../../../services/appointment-detail-service";

@Component({
  selector: "cpoe-order-item-detail",
  templateUrl: "./order-item-detail.component.html",
  styleUrls: ["./order-item-detail.component.scss"],
})
export class OrderItemDetailComponent implements OnInit, OnChanges {
  faFilter = faFilter;
  @ViewChild("content", { static: true }) content: ElementRef;
  SearchfilterReference: NgbModalRef;

  @ViewChild("patientorderdetail")
  public patientorderdetail: PatientorderdetailsComponent;

  @ViewChild("patientorderhistory")
  public patientorderhistory: PatientOrderHistoryComponent;

  @ViewChild("patientquickorder")
  public patientquickorder: QuickorderComponent;

  @ViewChild("patientlaborder")
  public patientlaborder: LabOrdersComponent;

  @ViewChild("patientmedicationorder")
  public patientmedicationorder: MedicationOrdersComponent;

  @ViewChild("patientConsumableorder")
  public patientConsumableorder: ConsumableOrderComponent;

  @ViewChild("pateintOderDetailsdata")
  public pateintOderDetailsdata: PatientorderdetailsComponent;

  @ViewChild("listTableMedicineOrderTemplate", { static: true })
  public medicineOrderTemplateComponent: MedicineOrderTemplateComponent;

  @ViewChild("ModelOpen", { static: true }) modalContent: TemplateRef<any>;

  @ViewChild("ModelAdvice", { static: true }) ModelAdvice: TemplateRef<any>;

  @ViewChild("ModelContactOpen", { static: true })
  modalOpenContant: TemplateRef<any>;
  @ViewChild("rightPanelContainer")
  rightPanelContainer: ElementRef;

  laboratoryitem: LabordersModel = new LabordersModel();

  @Input() item: OrdermasterModel;
  @Input() submitted: boolean;
  @Input() formGroup: FormGroup;
  @Input() appointmentListDataByPatient: AppointmentdetailModel[];
  @Input() OrderDetailDisabled = true;
  @Input() visitNumberId: string = "";
  @Input() inputModuleName: string = "";
  @Input() soapNoteData: PatientConsultationSoapNotesModel;
  serviceData: any[] = [];

  @Output() orderTreeViewCount = new EventEmitter<any>();
  @Output() refreshOrderTree = new EventEmitter<any>();
  @Output() onCancelClick = new EventEmitter<any>();
  @Output() callBackGetOrderDetails = new EventEmitter<any>();
  @Output() closeModal = new EventEmitter<any>();

  childItem: displayGridData = new displayGridData();

  focus$ = new Subject<string>();
  click$ = new Subject<string>();

  patientOrderDetailsData: OrdermasterModel;
  patientOrderDetailsDataTreeView: OrdermasterModel;
  medicationModel: MedicationdetailsModel = new MedicationdetailsModel();
  laboratoryModel: LabordersModel = new LabordersModel();
  consumableModel: ConsumableOrderModel = new ConsumableOrderModel();

  druggenericList: CommonDropdownWithCodeModel[] = [];
  doctorfavouriteModel: DoctorfavouriteModel[] = [];
  medicationPrintData: MedicationdetailsModel[] = [];
  laboretoryPrintData: LabordersModel[] = [];
  consumablePrintData: ConsumableOrderModel[] = [];
  visitNumberData: CommonDropdownModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  filterData: CommonDropdownWithCodeModel[] = [];
  favouriteData: CommonDropdownWithCodeModel;
  laboratoryData: CommonDropdownModel[] = [];
  autoSuggestionData: CommonDropdownModel[] = [];
  categoryName: any;

  step = 0;
  flagCount = 0;
  usertenantid = this.common.getTokenValue("TenantId");
  itemTenantData: any;
  itemClass: string;

  public patientInfoDisabled: boolean = false;
  setAutoFavourite: boolean = true;
  IsEditRecord: boolean = false;
  OrderAmountDisabled = true;
  laborderHide: boolean = false;
  PreviewDisabled = true;
  disabledpatientinfo: boolean;
  medDisable: boolean = false;
  orderDisable: boolean = false;
  isGenericFilter: boolean = false;
  medicationorder: boolean = false;
  laborder: boolean = false;
  Consumableorder: boolean = false;
  searching = false;
  searchFailed = false;

  public medicationData: any;
  private timer: any;

  modalReference: any;
  previewTitle = "";
  openContant: any;
  closeResult: string;
  patientorderhistorylab: string;
  patientorder: string;
  Template: any;
  searchModule: string = "";
  TemplateData: any;
  routeofadministrationData: any;
  drugmoduleList: any;
  serviceId: any;
  testPrice: number = 0;
  frequencyData: any;
  durationData: any;
  facilityPrintRecord: any;
  OrderModuleId: string;
  OrdermoduleName: string;
  displaydata: any;
  itemNameDisplayData: string = "";
  QUICKORDERS: string;
  lableInputModule: string;
  labModuleList: any;
  consumableModuleList: any;
  drugformData: any;
  MEDICATION: string;
  isLabQuanityDisable: boolean = true;
  isDefaultRendered: boolean = false;
  drugformDataforSig: any;
  freetextSig: any;
  otherDetailList: any;
  isStoreFound: boolean = false;
  Data: any;
  labmoduleList: any;
  ConsumablemoduleList: any;
  DoctorFavoriteData: any;
  RoutineDisplayOnEdit: string = "";
  defaultMedicationTab: string;
  quickOrderTabIndex: number = 1;
  data: string;
  isViewEnable: boolean = false;
  IsamountAppear: boolean = false;
  isConfigLoaded: boolean = false;
  // raddiologyData = new RadiologyRequisitionModel();
  serviceList: any;
  isTariff: boolean = false;
  rateDetails: any;
  tenantWiseItem: boolean = false;
  tenantId: string;
  OrganisationData: any;
  selfOrgnisationData: any;
  organisationId: any;
  admissiondata: any;

  constructor(private patientorderService: PatientorderService,
    private frequencyservice: FrequencymasterService,
    private router: Router,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public sanitizer: DomSanitizer,
    private doctorfavouriteService: DoctorfavouriteService,
    private dureationservice: DurationmasterService,
    private sharedservice: SharedService,
    public modalService: NgbModal,
    public datepipe: DatePipe,
    public previewService: PreviewService,
    public common: CommonMethod,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    public appointmentDetailService: AppointmentDetailService) {
    this.sharedservice.orderDetailSave.subscribe((orderDetails: any) => {
      this.onSaveRecordFromQuicOrder(orderDetails);
    });

    this.sharedservice.selectTemplateOrder.subscribe((vlaue) => {
      const data = { item: vlaue };
      this.onSearchSelection(data);
    });
  }

  ngOnInit() {
    this.GetIsAmountAppear();
    if (
      this.item &&
      this.item != null &&
      this.item.orderdetails &&
      this.item.orderdetails != null &&
      this.item.orderdetails.length > 0
    ) {
      this.item.id = undefined;
      this.item.orderdetails = new Array<OrderdetailModel>();
    }
    this.tenantId = this.common.getTokenValue("TenantId");
    this.sharedservice
      .getBussinessAcctountDetailsByTenantId(this.tenantId)
      .then(async (res) => {
        if (res.tariffType.toLowerCase() == "tariff") {
          this.isTariff = true;
          // if(this.item.facilityId) {
          // this.sharedservice
          //   .getRetePlanByFacilityId(this.item.facilityId)
          //   .then((res) => {
          //     this.rateDetails = res;
          //   });
          // }
        }
        if (this.isTariff) {
          const orgData = await this.sharedservice.getorganizations("", "*");
          // this.OrganisationData = orgData.value;
          this.OrganisationData = orgData.value.filter(
            (org) => !org.baseRateOrganization
          );
          this.selfOrgnisationData = orgData.value.find(
            (org) => org.baseRateOrganization
          );
          if (this.soapNoteData.visitTypeId.toUpperCase() == "INPATIENT") {
            this.admissiondata =
              await this.sharedservice.getDirectAdmissionById(
                this.soapNoteData.appointmentId
              );
            const eligibilitydata = this.admissiondata.admissionEligibility;
            if (eligibilitydata) {
              eligibilitydata.forEach((x) => {
                this.organisationId = x.organisationId;
              });
            }
          }
          if (this.soapNoteData.visitTypeId.toUpperCase() == "OUTPATIENT") {
            const appointmentData =
              await this.appointmentDetailService.getAppointment(
                this.soapNoteData.appointmentId
              );
            this.organisationId =
              appointmentData.patienteligibilitydetailModel.organisationId;
          }
          if (
            this.organisationId == null ||
            this.organisationId == "" ||
            this.organisationId == undefined ||
            this.organisationId == "00000000-0000-0000-0000-000000000000"
          ) {
            this.organisationId = this.selfOrgnisationData.id;
          }
          this.getorganisationData();
        }

        this.tenantWiseItem =
          res != null && res.defaultItemFrom.toLowerCase() === "itemtenant";
      });
    this.patientConsultationSoapNotesService.isViewEnableForVisit.subscribe(
      (value) => {
        this.isViewEnable = value;
        if (value === null) {
          this.isViewEnable = false;
        } else {
          this.isViewEnable = value;
        }
      }
    );

    this.sharedservice
      .getTemplateData("", "id,modulename,templatename,templatedata")
      .then((response: any) => {
        this.Template = response;
      });
    // this.item.orderDate = new Date();
    // this.enableDesable();
    this.patientorder = this.translationService.translate(
      "PatientOrder.patientordernew"
    );
    this.patientorderhistorylab = this.translationService.translate(
      "PatientOrder.PatientOrderhistory"
    );
    this.QUICKORDERS = this.translationService.translate(
      "PatientOrder.QUICKORDERS"
    );

    const userId = this.common.getTokenValue("UserId");

    this.sharedservice.getUser(userId).then((res) => {
      if (this.inputModuleName === "medication order") {
        this.data = res.defaultMedicationTab.toLowerCase();
      }

      if (this.inputModuleName === "other order") {
        this.data = res.defaultTestTab.toLowerCase();
      }
      if (this.data === "template") {
        this.step = 1;
      } else {
        this.step = 0;
      }
    });

    this.sharedservice.getSystemSetting(userId).then((response) => {
      if (response) {
        if (response.storeId != null &&
          response.storeId != "00000000-0000-0000-0000-000000000000"
        ) {
          this.isStoreFound = true;
        } else {
          this.isStoreFound = false;
        }
      } else {
        this.isStoreFound = false;
      }
    });
    this.sharedservice.geConsultingDoctorList().then((response) => {
      this.consultingdoctorData = response;
    });

    this.sharedservice.getDrugGenericList("", "").then((response: any) => {
      this.druggenericList = response.value;
    });

    this.frequencyservice
      .fetchOdata("", "id,name,displayname,value,frequencySynonymName")
      .then((response: any) => {
        this.frequencyData = response.value;
      });

    this.dureationservice
      .fetchOdata("", "id,name,displayname,days")
      .then((response: any) => {
        this.durationData = response.value;
      });

    this.sharedservice
      .getLaboratoryList("locationtypeId  eq 'LABORETORY'", "")
      .then((response: any) => {
        this.laboratoryData = response.value;
      });

    this.sharedservice
      .getDrugFormList("", "id,name,displayName,OrderQuantityCalculation")
      .then((response: any) => {
        this.drugformDataforSig = response.value;
      });

    // // if (this.inputModuleName.toLowerCase() == "other order")
    // //   this.BindOtherItemFilterList();
    // // else if (this.inputModuleName.toLowerCase() == "medication order")
    // //   this.BindMedicationItemFilterList();
    // // else if (this.inputModuleName.toLowerCase() == "cpoe" || this.inputModuleName.toLowerCase() == "other order")
    // //   this.bindAllItemFilterList();

    if (this.inputModuleName.toLowerCase() == "other order") {
      this.laborder = true;
      this.medDisable = false;
      this.orderDisable = true;

      this.refreshPatientOrderHistoryView();
      this.refreshOrderDetailTable();
    } else if (this.inputModuleName.toLowerCase() == "medication order") {
      // this.BindMedicationItemFilterList();
      this.medicationorder = true;
      this.medDisable = true;
      this.orderDisable = false;
      this.refreshPatientOrderHistoryView();
      this.refreshOrderDetailTable();
    } else if (this.inputModuleName.toLowerCase() == "cpoe") {
      this.medicationorder = true;
      this.medDisable = true;
      this.orderDisable = true;
    }

    this.onSetFavouriteRecord();

    // if(this.isTariff && !this.item.organisationId && this.selfOrgnisationData) {
    //   this.item.organisationId = this.selfOrgnisationData.id;
    //   this.itemInvoice.organizationName = this.selfOrgnisationData.displayName;
    // }
  }

  async GetIsAmountAppear() {
    const response =
      await this.sharedservice.OutpatientConfigurationsfetchOdata(
        "facilityId eq " + this.item.facilityId + "",
        "*",
      );
    const config = response?.value.find(
      (x) => x.facilityId === this.item.facilityId,
    );
    this.IsamountAppear = config?.amountAppearInOtherOrder || false;
    this.isConfigLoaded = true;
  }

  ngOnChanges(changes: SimpleChanges) { }

  async getorganisationData() {
    if (this.organisationId) {
      const ratetariffId = await this.sharedservice.getOrganisationData(this.organisationId);
      // .then((res) => {
      if (ratetariffId?.organisationAgreementTariffsClaimPatternsDtls.length > 0) {
        const data = ratetariffId.organisationAgreementTariffsClaimPatternsDtls.find(
          (x) => x.organisationRatePlanId
        );
        if (data) {
          this.rateDetails = await this.sharedservice.getRatePlan(data.organisationRatePlanId);
        }
      }
    }
  }

  async getbaseRatebyService(serviceId: string) {
    if (this.rateDetails?.organisationRatePlanDetails.length > 0) {
      var found = this.rateDetails?.organisationRatePlanDetails.filter(
        (x) => x.serviceId === serviceId
      );
      if (found) {
        const classIds = found.map((x) => x.billClassId);
        const classData = await this.sharedservice.getclassByIds(classIds);
        let baseclass = null;

        if (classData && this.soapNoteData?.visitTypeId) {
          const visitType = this.soapNoteData.visitTypeId.toUpperCase();

          if (visitType === "INPATIENT") {
            baseclass = found.find(
              (x) => x.billClassId === this.admissiondata?.bedClassId
            );
          } else {
            const classId = classData?.id || classData[0]?.id;
            baseclass = found.find((x) => x.billClassId === classId);
          }

          if (baseclass?.defaultRate) {
            this.testPrice = baseclass.defaultRate;
          }
        }
        // })
      }
    }
  }

  BindMedicationItemFilterList() {
    this.sharedservice
      .getDrugMasterFilterList("", "InventoryId,Code,name")
      .then((response: any) => {
        const drugMaster = response.value;
        this.sharedservice
          .getDrugList("itemtype eq 'DRUGS' ", "id,code,name")
          .then((response: any) => {
            const drug = response.value;

            drug.forEach((element: CommonDropdownWithCodeModel) => {
              const mergeDrug = drugMaster.find(
                (x) => x.inventoryId === element.id
              );
              if (mergeDrug) {
                element.displayName = "Drugs";
                this.filterData.push(element);
              }
            });
          });

        this.sharedservice
          .getDrugList("itemtype eq 'IVFLUIDS' ", "id,code,name")
          .then((response: any) => {
            const ivFluid = response.value;
            ivFluid.forEach((element: CommonDropdownWithCodeModel) => {
              const mergeIVFluid = drugMaster.find(
                (x) => x.inventoryId === element.id
              );
              if (mergeIVFluid) {
                element.displayName = "IV Fluids";
                this.filterData.push(element);
              }
            });
          });
      });
  }

  formatter(value: any) {
    if (value == null || typeof value !== "object") {
      return value;
    }
    if (value.id == "ADDNEW") return "";
    const label =
      value.name ?? value.Name ?? value.displayName ?? value.DisplayName;
    return label != null && label !== "" ? label : value;
  }

  blur(event) {
    if (event.target.value == "") {
      document.getElementById("myDropdown_").classList.remove("show");
    }
  }

  filtersearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),

      tap(() => {
        this.filterData = [];
      }),
      switchMap((term) => {
        if (term === "" || term.toString().length < 3) {
          return of([]);
        }

        return from(
          this.BindMasterData(term).then(() => {
            this.searching = false;
            this.searchFailed = true;

            if (this.filterData.length > 0) {
              this.searchFailed = false;
              document.getElementById("myDropdown_").classList.remove("show");
            }
            if (this.inputModuleName.toLowerCase() == "medication order") {
              var buttonAdd = new CommonDropdownWithCodeModel();
              buttonAdd.code = "ADDNEW";
              buttonAdd.id = "ADDNEW";
              buttonAdd.displayName = "Add New +";
              buttonAdd.name = "Add New +";
              this.filterData.push(buttonAdd);
            } else if (this.inputModuleName.toLowerCase() == "other order") {
              var buttonAddOther = new CommonDropdownWithCodeModel();
              buttonAddOther.code = "ADDNEW";
              buttonAddOther.id = "ADDNEWADVICE";
              buttonAddOther.displayName = "Add New +";
              buttonAddOther.name = "Add New +";
              this.filterData.push(buttonAddOther);
            }
            document.getElementById("myDropdown_").classList.remove("show");
            return this.filterData;
          }),
        );
      }),
      catchError(() => of([])),
    );

  /**
   * Same idea as pharmacy POS: generic-linked drugs from pharmacy may not appear in
   * getItemTenant(name) — merge inventory rows with stock narrowed by those inventory ids.
   */
  private mergeMedicationStockFromGenericSearch(
    param: string,
    drugMaster: any,
    itemTenantData: any[],
  ): Promise<void> {
    const drugArr = Array.isArray(drugMaster) ? drugMaster : [];
    const ids = [
      ...new Set(
        drugArr
          .map((d: any) => d.inventoryId)
          .filter(
            (id: any) =>
              id &&
              String(id).toLowerCase() !==
              "00000000-0000-0000-0000-000000000000",
          ),
      ),
    ];
    const itemIdsCsv = ids.length ? ids.join(",") : "";
    return this.sharedservice
      .getStockSearch(param, itemIdsCsv)
      .catch(() => this.sharedservice.getStockSearch(param))
      .then((stockRes: any) => {
        const stockRows = this.normalizeMedicationStockRows(stockRes);
        const existingIds = new Set(this.filterData.map((x) => String(x.id)));
        for (const row of stockRows) {
          const idStr = String(row.id);
          if (!idStr || existingIds.has(idStr)) {
            continue;
          }
          const drugItem = drugArr.find(
            (d: any) => String(d.inventoryId) === idStr,
          );
          if (!drugItem) {
            continue;
          }
          const tenantItem = itemTenantData.find(
            (t: any) => String(t.itemId) === idStr,
          );
          const data = new CommonDropdownWithCodeModel();
          data.code = drugItem.code;
          const trade =
            tenantItem != null
              ? tenantItem.name
              : row.name || drugItem.name || drugItem.Name || "";
          data.name = this.medicationLabelWithGeneric(trade, drugItem);
          data.displayName = "Drugs";
          data.id = idStr;
          data.isFavourite = false;
          data.isDrug = true;
          if (tenantItem != null) {
            data.isColor =
              tenantItem.tenantId != "00000000-0000-0000-0000-000000000000";
          } else {
            data.isColor = true;
          }
          this.filterData.push(data);
          existingIds.add(idStr);
        }
      });
  }

  private normalizeMedicationStockRows(
    raw: any,
  ): { id: string; name: string }[] {
    if (raw == null) {
      return [];
    }
    const arr = Array.isArray(raw)
      ? raw
      : Array.isArray(raw.value)
        ? raw.value
        : Array.isArray(raw.body)
          ? raw.body
          : Array.isArray(raw.items)
            ? raw.items
            : Array.isArray(raw.data)
              ? raw.data
              : [];
    return arr
      .map((x: any) => ({
        id: String(x.id ?? x.Id ?? x.inventoryId ?? ""),
        name: this.formatStockQtyAsInteger(
          String(x.name ?? x.Name ?? x.displayName ?? x.DisplayName ?? ""),
        ),
      }))
      .filter((r) => r.id !== "");
  }

  /** Stock-qty in pharmacy labels arrives as decimal (e.g. "(10.00)"); display as whole number. */
  private formatStockQtyAsInteger(label: string): string {
    if (!label) {
      return label;
    }
    return label.replace(/\(\s*([\d.]+)\s*\)/g, (match, num) => {
      const parsed = parseFloat(num);
      return Number.isFinite(parsed) ? `(${Math.round(parsed)})` : match;
    });
  }

  /**
   * Pharmacy getDrugfilter returns Name like: "Trade ( Generic 500 mg, ... )".
   * Keep tenant/inventory trade name but append the same generic block for CPOE dropdowns.
   */
  private medicationLabelWithGeneric(
    tradeName: string,
    drugFromPharmacy: any,
  ): string {
    const base = String(tradeName ?? "").trim();
    const pharmacyName = String(
      drugFromPharmacy?.name ?? drugFromPharmacy?.Name ?? "",
    ).trim();
    let label: string;
    if (!pharmacyName) {
      label = base;
    } else {
      const idx = pharmacyName.indexOf(" (");
      if (idx >= 0) {
        const genericSuffix = pharmacyName.slice(idx);
        label = base ? base + genericSuffix : pharmacyName;
      } else {
        label = base || pharmacyName;
      }
    }
    return this.stripRedundantTrailingStockQtyParenthesis(label);
  }

  /**
   * Pharmacy/stock labels sometimes end with "(12345)" after "(Qty : 12345)".
   * Drop that trailing numeric parenthesis when it only repeats the qty value.
   */
  private stripRedundantTrailingStockQtyParenthesis(label: string): string {
    if (!label) {
      return label;
    }
    const qtyMatch = /\(\s*Qty\s*:\s*(\d+)\s*\)/i.exec(label);
    if (!qtyMatch) {
      return label;
    }
    const qtyValue = qtyMatch[1];
    return label
      .replace(new RegExp(`\\(\\s*${qtyValue}\\s*\\)\\s*$`), "")
      .replace(/\s+$/, "");
  }

  private BindMasterData(param): Promise<void> {
    this.searching = true;
    return new Promise((resolve, reject) => {
      let current = this;
      current.filterData = [];
      if (!current.filterData || current.filterData.length == 0) {
        if (this.inputModuleName.toLowerCase() == "cpoe") {
          Promise.all<CommonDropdownModel[]>([
            this.doctorfavouriteService.fetchOdata(
              "doctorId eq " +
              this.item.doctorId +
              " and " +
              "contains(tolower((itemName)), tolower('" +
              param +
              "'))",
              "itemName,itemRemarks,moduleId,moduleName,itemDetail",
              false
            ),
            this.sharedservice.getInvestigationList(
              "contains(tolower((name)),tolower('" + param + "'))",
              "id,Code,name,shortName"
            ),
            this.sharedservice.getDrugMasterFilterList(
              "contains(tolower((name)),tolower('" + param + "'))",
              "InventoryId,Code,name"
            ),
            this.sharedservice.getDrugList(
              "itemtype eq 'DRUGS' and " +
              "contains(tolower((name)),tolower('" +
              param +
              "'))",
              "id,code,name"
            ),
            this.sharedservice.getDrugList(
              "itemtype eq 'IVFLUIDS' and  " +
              "contains(tolower((name)),tolower('" +
              param +
              "'))",
              "id,code,name"
            ),
            this.sharedservice.getConsumableFilterList(
              "contains(tolower((name)),tolower('" +
              param +
              "'))" +
              " and(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')",
              ""
            ),
          ]).then(function (response: any) {
            const favItem = response[0];
            favItem.forEach((favElement: any) => {
              current.favouriteData = new CommonDropdownWithCodeModel();
              current.favouriteData.name =
                favElement.ItemName + " (" + favElement.ItemRemarks + ")";
              current.favouriteData.id = favElement.ModuleId;
              current.favouriteData.displayName = favElement.ModuleName;
              current.favouriteData.isFavourite = true;
              current.favouriteData.favouriteModel = JSON.parse(
                favElement.ItemDetail
              );
              current.filterData.push(current.favouriteData);
            });
            const lab = response[1].value;
            lab.forEach((labElement: CommonDropdownWithCodeModel) => {
              labElement.displayName = "laboratory";
              current.filterData.push(labElement);
            });
            // current.filterData = [...lab];

            const drugMaster = response[2].value;
            const drug = response[3].value;
            drug.forEach((element: CommonDropdownWithCodeModel) => {
              const mergeDrug = drugMaster.find(
                (x) => x.inventoryId === element.id
              );
              if (mergeDrug) {
                element.displayName = "Drugs";
                current.filterData.push(element);
              }
            });
            const ivFluid = response[4].value;
            ivFluid.forEach((element: CommonDropdownWithCodeModel) => {
              const mergeIVFluid = drugMaster.find(
                (x) => x.inventoryId === element.id
              );
              if (mergeIVFluid) {
                element.displayName = "IV Fluids";
                current.filterData.push(element);
              }
            });
            const consumable = response[5].value;
            consumable.forEach((element: CommonDropdownWithCodeModel) => {
              element.displayName = "Consumable";
              current.filterData.push(element);
            });
            resolve();
          });
        } else if (this.inputModuleName.toLowerCase() == "other order") {
          Promise.all<CommonDropdownModel[]>([
            //  this.doctorfavouriteService.DocFavouritesearchOtherOrderData(
            //   param,
            //   this.item.doctorId,
            //   "OtherOrder"
            // ),
            this.sharedservice.inventorysearchOtherOrderData(
              param,
              "OtherOrder"
            ),
            this.sharedservice.investigationsearchOtherOrderData(param),
            this.sharedservice.servicesearchOtherOrderData(param),
            this.sharedservice.getTenantMaster(
              "tenantId eq " + this.usertenantid,
              " id,name,displayName,itemId",
              false
            ),
          ]).then(function (response: any) {
            current.filterData = [];
            current.TemplateData = current.Template?.filter(
              (x) =>
                x.TemplateName.toLowerCase().includes(
                  param.toLowerCase().toString()
                ) && x.ModuleName == "other order"
            );
            current.TemplateData?.forEach((templateEmement: any) => {
              current.TemplateData = new CommonDropdownWithCodeModel();
              current.TemplateData.name = templateEmement.TemplateName;
              current.TemplateData.code = false;
              current.TemplateData.displayName = templateEmement.ModuleName;
              current.TemplateData.isFavourite = false;
              current.TemplateData.id = templateEmement.Id;
              current.filterData.push(current.TemplateData);
            });
            //  var itemTenantData = response[4].value;
            //             const favItem = response[0];
            //             favItem.forEach((favElement: any) => {
            //               current.favouriteData = new CommonDropdownWithCodeModel();
            //               current.favouriteData.name =
            //                 favElement.itemName + " (" + favElement.itemRemarks + ")";
            //               current.favouriteData.id = favElement.moduleId;
            //               current.favouriteData.displayName = favElement.moduleName;
            //               current.favouriteData.isFavourite = true;
            //               current.favouriteData.favouriteModel = JSON.parse(
            //                 favElement.itemDetail
            //               );
            //               if (favElement.tenantId != "00000000-0000-0000-0000-000000000000"
            //               ) {
            //                 current.favouriteData.isColor = true;
            //                 current.favouriteData.isDrug = true;
            //               }
            //               current.filterData.push(current.favouriteData);
            //             });


            const consumable = response[0];
            consumable.forEach((element: CommonDropdownWithCodeModel) => {
              element.displayName = "Consumable";
              current.filterData.push(element);
            });

            const lab = response[1];
            lab.forEach((element) => {
              var data = new CommonDropdownWithCodeModel();
              data.code = element.code;
              data.name = element.name;
              data.serviceGroupName = element.serviceGroupName;
              data.serviceTypeName = element.serviceTypeName;
              data.displayName = "laboratory";
              data.id = element.id;
              if (element.tenantId != "00000000-0000-0000-0000-000000000000") {
                data.isColor = true;
                data.isFav = true;
              }
              current.filterData.push(data);
            });

            const otherServices = response[2];

            otherServices.forEach((element) => {
              var found = lab.find((x) => x.serviceCode == element.id);
              if (found) {
                otherServices.splice(element, 1);
              }
            });
            otherServices.forEach((element: CommonDropdownWithCodeModel) => {
              element.displayName = "otherServices";
              current.filterData.push(element);
            });
            resolve();
          });
        } else if (this.inputModuleName.toLowerCase() == "medication order") {
          if (this.tenantWiseItem) {
            Promise.all<CommonDropdownModel[]>([
              this.doctorfavouriteService.fetchOdata(
                "startswith(tolower(itemName), '" +
                param +
                "')" +
                " and doctorId eq " +
                this.item.doctorId +
                " and tenantId eq " +
                this.tenantId +
                " and tolower(moduleName) eq 'drugs' or tolower(moduleName) eq 'iv fluids' ",
                "itemName,itemRemarks,moduleId,moduleName,itemDetail",
                false
              ),
              this.sharedservice.getDrugWithChild(
                param,
                false,
                this.isStoreFound
              ),
              this.sharedservice.getDrugList(
                "startswith(tolower(name), '" +
                param +
                "')" +
                " and itemtype eq 'IVFLUIDS' and tenantId eq " +
                this.tenantId,
                "id,code,name"
              ),
              // this.sharedservice.getTenantMaster(
              //   "tenantId eq " + this.usertenantid,
              //   " id,name,displayName,itemId",
              //   false
              // ),
              //this.sharedservice.getTenantMaster()
              this.sharedservice.getItemTenant(param),
            ]).then(function (response: any) {
              current.TemplateData = current.Template?.filter(
                (x) =>
                  x.TemplateName.toLowerCase().includes(
                    param.toLowerCase().toString()
                  ) && x.ModuleName != "other order"
              );
              current.TemplateData?.forEach((templateEmement: any) => {
                current.TemplateData = new CommonDropdownWithCodeModel();
                current.TemplateData.name = templateEmement.TemplateName;
                current.TemplateData.code = false;
                current.TemplateData.displayName = templateEmement.ModuleName;
                current.TemplateData.isFavourite = false;
                current.TemplateData.id = templateEmement.Id;
                // current.filterData.push(current.TemplateData);
              });

              var itemTenantData = response[3];
              const drugMaster = response[1];
              const favItem = response[0];
              // favItem.forEach((favElement: any) => {
              //   current.favouriteData = new CommonDropdownWithCodeModel();
              //   current.favouriteData.name =
              //     favElement.ItemName + " (" + favElement.ItemRemarks + ")";
              //   current.favouriteData.id = favElement.ModuleId;
              //   current.favouriteData.displayName = favElement.ModuleName;
              //   current.favouriteData.isFavourite = true;
              //   current.favouriteData.favouriteModel = JSON.parse(
              //     favElement.ItemDetail
              //   );

              //   const match = itemTenantData.some(
              //     (item) => item.itemId == favElement.ModuleId
              //   );
              //   if (match) {
              //     current.favouriteData.isColor = true;
              //     current.favouriteData.isFav = true;
              //   }
              //   if (current.favouriteData.name.toLowerCase().includes(param)) {
              //     current.filterData.push(current.favouriteData);
              //   }
              // });

              favItem.forEach((favElement: any) => {
                current.favouriteData = new CommonDropdownWithCodeModel();
                const tenantItem = itemTenantData.find(
                  (item) => item.itemId == favElement.ModuleId
                );

                const drugFromFav = drugMaster.find(
                  (element) => element.inventoryId == favElement.ModuleId
                );
                const trade = tenantItem
                  ? tenantItem.name
                  : favElement.ItemName + " (" + favElement.ItemRemarks + ")";
                current.favouriteData.name = drugFromFav
                  ? current.medicationLabelWithGeneric(trade, drugFromFav)
                  : trade;

                current.favouriteData.id = favElement.ModuleId;
                current.favouriteData.displayName = favElement.ModuleName;
                current.favouriteData.isFavourite = true;
                current.favouriteData.favouriteModel = JSON.parse(
                  favElement.ItemDetail
                );

                const match = itemTenantData.some(
                  (item) => item.itemId == favElement.ModuleId
                );
                if (match) {
                  current.favouriteData.isColor = true;
                  current.favouriteData.isFav = true;
                }
                if (current.favouriteData.name.toLowerCase().includes(param)) {
                  current.filterData.push(current.favouriteData);
                }
              });

              //const drug2 = response[1].filter(x => x.tenantId != "00000000-0000-0000-0000-000000000000")
              itemTenantData.forEach((tenantItem) => {
                // Skip if this item already exists as a favorite
                const existsAsFavorite = current.filterData.some(
                  (existing) =>
                    existing.id === tenantItem.itemId &&
                    existing.isFavourite === true
                );

                if (!existsAsFavorite) {
                  const drugItem = drugMaster.find(
                    (element) => element.inventoryId == tenantItem.itemId
                  );

                  if (drugItem) {
                    var data = new CommonDropdownWithCodeModel();
                    data.code = drugItem.code;
                    data.name = current.medicationLabelWithGeneric(
                      tenantItem.name,
                      drugItem,
                    );
                    data.displayName = "Drugs";
                    data.id = tenantItem.itemId;
                    data.isFavourite = false;
                    data.isColor = true;
                    data.isDrug = true;
                    current.filterData.push(data);
                  }
                }
              });

              // Remove duplicates by id
              current.filterData = current.filterData.filter(
                (item, index, self) =>
                  index === self.findIndex((t) => t.id === item.id)
              );

              const ivFluid = response[2].value;
              ivFluid.forEach((element: CommonDropdownWithCodeModel) => {
                const mergeIVFluid = drugMaster.find(
                  (x) => x.inventoryId === element.id
                );
                if (mergeIVFluid) {
                  element.displayName = "IV Fluids";
                  current.filterData.push(element);
                }
              });
              return current.mergeMedicationStockFromGenericSearch(
                param,
                response[1],
                itemTenantData,
              );
            })
              .then(() => resolve())
              .catch(() => resolve());
          } else {
            Promise.all<CommonDropdownModel[]>([
              this.doctorfavouriteService.fetchOdata(
                "startswith(tolower(itemName), '" +
                param +
                "')" +
                " and doctorId eq " +
                this.item.doctorId +
                " and tolower(moduleName) eq 'drugs' or tolower(moduleName) eq 'iv fluids' ",
                "itemName,itemRemarks,moduleId,moduleName,itemDetail",
                false
              ),
              this.sharedservice.getDrugWithChild(
                param,
                false,
                this.isStoreFound
              ),
              this.sharedservice.getDrugList(
                "startswith(tolower(name), '" +
                param +
                "')" +
                " and itemtype eq 'IVFLUIDS'",
                "id,code,name"
              ),
              this.sharedservice.getItemTenant(param),
              //this.sharedservice.getTenantMaster()
            ]).then(function (response: any) {
              current.TemplateData = current.Template?.filter(
                (x) =>
                  x.TemplateName.toLowerCase().includes(
                    param.toLowerCase().toString()
                  ) && x.ModuleName != "other order"
              );
              current.TemplateData?.forEach((templateEmement: any) => {
                current.TemplateData = new CommonDropdownWithCodeModel();
                current.TemplateData.name = templateEmement.TemplateName;
                current.TemplateData.code = false;
                current.TemplateData.displayName = templateEmement.ModuleName;
                current.TemplateData.isFavourite = false;
                current.TemplateData.id = templateEmement.Id;
                // current.filterData.push(current.TemplateData);
              });

              var itemTenantData = response[3];
              const drugMaster = response[1];
              const favItem = response[0];

              favItem.forEach((favElement: any) => {
                current.favouriteData = new CommonDropdownWithCodeModel();
                const tenantItem = itemTenantData.find(
                  (item) => item.itemId == favElement.ModuleId
                );

                const drugFromFav = drugMaster.find(
                  (element) => element.inventoryId == favElement.ModuleId
                );
                const trade = tenantItem
                  ? tenantItem.name
                  : favElement.ItemName + " (" + favElement.ItemRemarks + ")";
                current.favouriteData.name = drugFromFav
                  ? current.medicationLabelWithGeneric(trade, drugFromFav)
                  : trade;

                current.favouriteData.id = favElement.ModuleId;
                current.favouriteData.displayName = favElement.ModuleName;
                current.favouriteData.isFavourite = true;
                current.favouriteData.favouriteModel = JSON.parse(
                  favElement.ItemDetail
                );

                const match = itemTenantData.some(
                  (item) => item.itemId == favElement.ModuleId
                );
                if (match) {
                  current.favouriteData.isColor = true;
                  current.favouriteData.isFav = true;
                }
                if (current.favouriteData.name.toLowerCase().includes(param)) {
                  current.filterData.push(current.favouriteData);
                }
              });

              //const drug2 = response[1].filter(x => x.tenantId != "00000000-0000-0000-0000-000000000000")

              itemTenantData.forEach((tenantItem) => {
                const existsAsFavorite = current.filterData.some(
                  (existing) =>
                    existing.id === tenantItem.itemId &&
                    existing.isFavourite === true
                );

                if (!existsAsFavorite) {
                  const drugItem = drugMaster.find(
                    (element) => element.inventoryId == tenantItem.itemId
                  );

                  if (drugItem) {
                    var data = new CommonDropdownWithCodeModel();
                    data.code = drugItem.code;
                    data.name = current.medicationLabelWithGeneric(
                      tenantItem.name,
                      drugItem,
                    );
                    data.displayName = "Drugs";
                    data.id = tenantItem.itemId;
                    data.isFavourite = false;
                    data.isColor = tenantItem.tenantId != "00000000-0000-0000-0000-000000000000";
                    data.isDrug = true;
                    current.filterData.push(data);
                  }
                }
              });

              current.filterData = current.filterData.filter(
                (item, index, self) =>
                  index === self.findIndex((t) => t.id === item.id)
              );

              const ivFluid = response[2].value;
              ivFluid.forEach((element: CommonDropdownWithCodeModel) => {
                const mergeIVFluid = drugMaster.find(
                  (x) => x.inventoryId === element.id
                );
                if (mergeIVFluid) {
                  element.displayName = "IV Fluids";
                  current.filterData.push(element);
                }
              });
              return current.mergeMedicationStockFromGenericSearch(
                param,
                response[1],
                itemTenantData,
              );
            })
              .then(() => resolve())
              .catch(() => resolve());
          }
        }
      } else {
        resolve();
      }
    });
  }
  filterByValue(array, string) {
    return array.filter((o) =>
      Object.keys(o).some((k) =>
        o[k].toLowerCase().includes(string.toLowerCase())
      )
    );
  }

  public onselectFacilityId(id) {
    this.sharedservice.getFacility(id).then((response) => {
      this.facilityPrintRecord = response;
      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      this.facilityPrintRecord.username = decoded.idp;
      this.facilityPrintRecord.currentDate = this.datepipe.transform(
        new Date(),
        this.common.dateTimepipeFormat
      );
      this.facilityPrintRecord.facilityLogo = response.base64LogoString;

      var countryid = response.facilityAddress.country;
      var cityid = response.facilityAddress.city;
      var stateId = response.facilityAddress.state;
      this.sharedservice.getCountryList("", "").then((response: any) => {
        var country = response.value.find((x) => x.id === countryid);
        if (country) this.facilityPrintRecord.country = country.displayName;
      });
      this.sharedservice.getStateList("", "").then((response: any) => {
        var state = response.value.find((x) => x.id === stateId);
        if (state) this.facilityPrintRecord.state = state.displayName;
      });
      this.sharedservice
        .getStatetViseCityList("stateId eq " + stateId, "")
        .then((response: any) => {
          var city = response.value.find((x) => x.id === cityid);
          if (city) this.facilityPrintRecord.city = city.displayName;
        });

      if (
        this.facilityPrintRecord != null &&
        this.facilityPrintRecord.facilityLogo != null
      )
        this.facilityPrintRecord.facilityLogo =
          this.sanitizer.bypassSecurityTrustUrl(
            this.facilityPrintRecord.facilityLogo
          );
      console.log("facility record :" + this.facilityPrintRecord);
    });
  }

  public onDoctorchange(event) {
    this.item.doctorId = event;
    if (this.item.doctorId && this.item.visitNumberId && this.item.patientId) {
      var filter = new Filter();
      filter.page = 1;
      filter.perPage = 20;
      this.doctorfavouriteService
        .getDoctorFavourites(
          filter,
          "",
          this.item.doctorId,
          this.inputModuleName
        )
        .then((response: any) => {
          var totalcount = response.headers.get("totalcount");
          var moduleIds = response["body"]
            ? response["body"].map((x) => x.moduleId)
            : [];
          this.patientquickorder.getQuickData(
            moduleIds,
            response,
            this.inputModuleName,
            totalcount,
            filter.page
          );
        });

      /* --- commented by deeshit ----- this.doctorfavouriteService.getDoctorFavouriteItem(this.item.doctorId).then((response) => {
        if(this.patientquickorder) {
          var responseData;
          if (this.inputModuleName.toLowerCase() == "medication order") {
            responseData = response.filter(x => x.moduleName == "Drugs" || x.moduleName == "IV Fluids");
          } else if (this.inputModuleName.toLowerCase() == "other order") {
            responseData = response.filter(z => z.moduleName != "Drugs" && z.moduleName != "IV Fluids");
          }
          this.doctorfavouriteModel = responseData;
          var moduleIds = responseData ? responseData.map(x => x.moduleId) : [];

          this.bindMedicationData(moduleIds).then(() => {
            this.patientquickorder.drugmoduleList = this.drugmoduleList;
            this.patientquickorder.doctorfavouriteModel = responseData.slice().reverse();
            this.patientquickorder.bindQuickOrderData();

          })
        }
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });*/
    } else {
      this.doctorfavouriteModel = new Array<DoctorfavouriteModel>();
      if (this.patientquickorder) {
        this.patientquickorder.doctorfavouriteModel =
          new Array<DoctorfavouriteModel>();
        this.patientquickorder.bindQuickOrderData();
      }
    }
  }

  onInputChange(value: string) {
    if (!value || value.trim() === "") {
      this.clearSearchResults();
    }
  }

  clearSearchResults() {
    /*  this.item.filterSearchData = ""; */
    this.item = { ...this.item, filterSearchData: "" };
  }

  public async onSearchSelection(event) {
    this.RoutineDisplayOnEdit = "";
    this.setSelectedSearchText(event?.item);
    // this.sharedservice
    //   .getTenantMaster(
    //     "tenantId eq " + this.usertenantid + " and ItemId eq " + event.item.id,
    //     "id,name,displayName,itemId",
    //     false,
    //     "itemuomaccount"
    //   )
    this.sharedservice
      .getItemTenant(event)
      .then((response: any) => {
        let responseVal = response;
        responseVal.forEach((element: any) => {
          let catId = element.itemuomaccount.itemCategoryCode;
          if (catId) {
            this.sharedservice
              .itemCategoriesFetchOdatsa("id eq " + catId, "")
              .then((res) => {
                this.categoryName = res.value[0].name;
              });
          }
        });
      })
      .catch((error) => {
        console.error("Error in getTenantMaster:", error);
      });

    // Get Drug Class Name And Color Red
    this.sharedservice
      .getItemClassByItemId(event.item.id)
      .then((Drugclassresponse: any) => {
        if (Drugclassresponse) {
          this.itemClass = Drugclassresponse.name;
          this.medicationModel.itemClass = Drugclassresponse.name;

          if (Drugclassresponse.name == "General") {
            this.medicationModel.isGeneral = true;
          }
        }
      })
      .catch((error) => { });

    if (
      (event.item.displayName == "medication order" ||
        event.item.displayName == "Medication" ||
        event.item.displayName == "other order") &&
      this.item.orderdetails.length > 0
    ) {
      /*var result = await this.common.SwalWithOkCancel(this.translationService.translate("Medicationdetails.DoYouWantToClear"), this.translationService.translate("Swal.cancelButtonText"), this.translationService.translate("Swal.updateconfirmButtonText"));
      if(result === "ok") {
        this.item.filterSearchData = "";
      } else if(result === "cancel") {
        return;
      }*/
    }

    if (event.item.id == "ADDNEW") {
      this.openModel(this.modalContent);
      this.ChangeNumber();
      return;
    } else if (event.item.id == "ADDNEWADVICE") {
      this.openModelAdvice(this.ModelAdvice);
      this.ChangeNumber();
      return;
    }

    var modules = ["medication order", "other order", "Medication"];
    if (modules.includes(event.item.displayName)) {
      var foundData = this.Template?.find((x) => x.Id == event.item.id);
      var tempData = JSON.parse(foundData.TemplateData);

      var maxSrNo =
        this.patientorderdetail.Orderchildlist.length > 0
          ? Math.max.apply(
            Math,
            this.patientorderdetail.Orderchildlist.map(function (o) {
              return o.srNo;
            })
          )
          : 0;
      if (this.item.id && tempData) {
        var tempOrderData = tempData.orderdetails;

        if (tempOrderData.length > 0) {
          tempOrderData.forEach((element) => {
            var otherDetailData = JSON.parse(element.otherDetail);
            var curentdate = (this.medicationModel.startDateAndTime =
              new Date());
            otherDetailData.startDateAndTime = curentdate;
            var newJsonData = JSON.stringify(otherDetailData);
            element.otherDetail = newJsonData;
            maxSrNo = maxSrNo + 1;
            element.id = undefined;
            element.orderId = this.item.id;
            element.srNo = maxSrNo;
            this.item.orderdetails.push(element);
          });
        } else {
          tempData.orderdetails.forEach((element) => {
            maxSrNo = maxSrNo + 1;
            element.id = undefined;
            element.srNo = maxSrNo;
            element.orderId = this.item.id;
          });
          this.item.orderdetails = tempData.orderdetails;
          this.item.orderdetails.reverse;
        }

        if (
          this.item.patientConsultationSoapNotes == undefined ||
          this.item.patientConsultationSoapNotes == null
        ) {
          this.sharedservice.patienConsultationSoapNoteModel.subscribe(
            (modelData) => {
              this.item.patientConsultationSoapNotes = modelData;
            }
          );
        }
        this.patientorderService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.refreshOrderDetailTable();
        });
      } else if (tempData) {
        tempData.orderdetails.forEach((element) => {
          var otherDetailData = JSON.parse(element.otherDetail);
          var curentdate = (this.medicationModel.startDateAndTime = new Date());
          otherDetailData.startDateAndTime = curentdate;
          var newJsonData = JSON.stringify(otherDetailData);
          element.otherDetail = newJsonData;
          element.id = undefined;
          element.orderId = undefined;
        });
        this.item.orderdetails = tempData.orderdetails;
        this.item.orderStatus = "Pending";
        if (
          this.item.patientConsultationSoapNotes == undefined ||
          this.item.patientConsultationSoapNotes == null
        ) {
          this.sharedservice.patienConsultationSoapNoteModel.subscribe(
            (modelData) => {
              this.item.patientConsultationSoapNotes = modelData;
            }
          );
        }
        if (
          this.item.patientConsultationSoapNotes != undefined &&
          this.item.patientConsultationSoapNotes != null &&
          this.item.patientConsultationSoapNotes.id != undefined &&
          this.item.patientConsultationSoapNotes.id != null
        ) {
          this.item.patientConsultationSoapNotes.id = undefined;
        }
        this.patientorderService.create(this.item).then((response) => {
          this.item.id = response["id"];
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.refreshOrderDetailTable();
        });
      }
      return;
    }
    this.medicationorder = false;
    this.laborder = false;
    this.Consumableorder = false;
    this.OrderModuleId = event.item.id;
    this.OrdermoduleName = event.item.displayName;
    this.searchModule = event.item.displayName;
    this.medicationModel = new MedicationdetailsModel();
    this.laboratoryModel = new LabordersModel();
    this.consumableModel = new ConsumableOrderModel();
    this.laboratoryModel.priority = "ROUTINE";
    if (this.item.filterSearchData != null) {
      var data = this.item.filterSearchData.split(" (");
      this.laboratoryModel.serviceName = data[0];
    }
    this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
    this.medicationModel.priority = "ROUTINE";
    this.medicationModel.durationDays = 1;
    this.medicationModel.totalQuantity = 1;
    this.laboratoryModel.durationDays = 1;
    this.laboratoryModel.quantity = 1;

    this.isDefaultRendered = false;

    if (event.item.isFavourite) {
      if (event.item.displayName == "laboratory") {
        this.bindServicePrice(event).then(() => {
          event.item.favouriteModel.serviceName =
            this.laboratoryModel.serviceName;
          if (
            event.item.favouriteModel.serviceId == undefined ||
            event.item.favouriteModel.serviceId == null
          ) {
            if (this.serviceId != undefined && this.serviceId != null) {
              event.item.favouriteModel.serviceId = this.serviceId;
              this.serviceId = null;
            }
          }
          if (!event.item.favouriteModel.startDateAndTime)
            event.item.favouriteModel.startDateAndTime = new Date();

          this.laborder = true;
          this.laboratoryModel = Object.assign(
            new LabordersModel(),
            event.item.favouriteModel
          );
          this.patientlaborder.calcamt();
          this.patientlaborder.bindDropdown();
          this.focusFirstEditableField();
        });
      } else if (event.item.displayName == "Drugs" ||
        event.item.displayName == "IV Fluids"
      ) {
        this.bindMedicationPrice(event).then(() => {
          event.item.favouriteModel.serviceName =
            this.laboratoryModel.serviceName;
          if (event.item.favouriteModel) {
            var orderDate = this.datepipe.transform(new Date(), "yyyy-MM-dd");
            var orderTime = this.datepipe.transform(orderDate, "hh:mm");
            event.item.favouriteModel.startDateAndTime =
              orderDate + " " + orderTime;
          }
          this.medicationorder = true;
          this.medicationModel = Object.assign(
            new MedicationdetailsModel(),
            event.item.favouriteModel
          );
          this.medicationModel.displayMedication =
            "Detail for " + event.item.name;
          this.patientmedicationorder.buildInstructionTitle = event.item.name;
          this.sharedservice
            .getRouteOfAdministratorList("", "displayName,name,id")
            .then((response: any) => {
              this.routeofadministrationData = response.value;
            });
          setTimeout(() => {
            this.patientmedicationorder.setOrgetFreeTextSign();
            this.focusFirstEditableField();
          }, 0);
        });
      } else if (event.item.displayName == "Consumable") {
        this.bindConsumablePrice(event).then(() => {
          event.item.favouriteModel.serviceName =
            this.laboratoryModel.serviceName;
          this.Consumableorder = true;
          this.consumableModel = Object.assign(
            new ConsumableOrderModel(),
            event.item.favouriteModel
          );
          this.focusFirstEditableField();
        });
      } else if (event.item.displayName == "otherServices") {
        this.sharedservice.getService(event.item.id).then(async (response) => {
          var laboratoryModel = new LabordersModel();

          if (response != null && response["serviceTariff"] != null) {
            laboratoryModel.serviceGroupId = response.serviceGroupId;
            laboratoryModel.serviceId = response.id;
            laboratoryModel.serviceName = response.serviceName;
            laboratoryModel.quantity = 1;
            if (this.isTariff == true) {
              await this.getbaseRatebyService(laboratoryModel.serviceId);
              laboratoryModel.testPrice = this.testPrice;
            } else {
              laboratoryModel.testPrice =
                response["serviceTariff"].standardTariff;
            }
            this.laborder = true;
            this.laboratoryModel = laboratoryModel;
            this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
            this.laboratoryModel.serviceOrderDetails =
              "Detail for " + event.item.name;
            this.patientlaborder.calcamt();
            this.patientlaborder.bindDropdown();
          } else if (response != null) {
            laboratoryModel.testPrice = 0;
            laboratoryModel.serviceGroupId = response.serviceGroupId;
            laboratoryModel.quantity = 1;
            this.laborder = true;
            this.laboratoryModel = laboratoryModel;
            this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
            this.laboratoryModel.serviceOrderDetails =
              "Detail for " + event.item.name;
            this.patientlaborder.calcamt();
            this.patientlaborder.bindDropdown();
          }
          this.focusFirstEditableField();
        });
      }
    } else if (event.item.displayName == "laboratory") {
      this.laborder = true;
      this.laboratoryModel.serviceOrderDetails =
        "Detail for " + event.item.name;

      this.sharedservice
        .getlaboretoryPriceFromService(event.item.serviceCode)
        .then(async (response) => {
          if (response != null &&
            response["serviceTenantMaster"] != null &&
            response["serviceTenantMaster"]["serviceTariff"] != null
          ) {
            this.laboratoryModel.serviceGroupId = response.serviceGroupId;
            this.laboratoryModel.serviceId = response.id;
            this.laboratoryModel.serviceName = response.serviceName;
            this.laboratoryModel.durationDays = 1;
            this.laboratoryModel.quantity = 1;
            this.laboratoryModel.priority = "ROUTINE";
            this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
            if (this.isTariff == true) {
              await this.getbaseRatebyService(laboratoryModel.serviceId);
              this.laboratoryModel.testPrice = this.testPrice;
            } else {
              this.laboratoryModel.testPrice =
                response["serviceTenantMaster"]["serviceTariff"].standardTariff;
            }
            this.patientlaborder.calcamt();
            this.patientlaborder.bindDropdown();

            var serviceTypeArray = JSON.parse(
              response.serviceInformation.serviceIds
            );
            var isALLOWMULTIPLE = serviceTypeArray.filter(
              (x) => x.id.toString().toUpperCase() == "ALLOWMULTIPLE"
            );
            var isDefaultRendered = serviceTypeArray.filter(
              (x) => x.id.toString().toUpperCase() == "DEFAULTRENDERED"
            );
            this.isDefaultRendered =
              isDefaultRendered.length > 0 ? true : false;
            if (isALLOWMULTIPLE?.length <= 0) {
              this.isLabQuanityDisable = true;
            } else {
              this.isLabQuanityDisable = false;
            }
          } else {
            this.sharedservice
              .getServicelist(
                "id in(" + event.item.serviceCode + ")",
                "id,Code,name,displayName,ServiceGroupId",
                false
              )
              .then((serviceResponse) => {
                this.laboratoryModel.serviceGroupId =
                  serviceResponse.value[0].serviceGroupId;
                this.laboratoryModel.serviceId = serviceResponse.value[0].id;
                this.laboratoryModel.serviceName =
                  serviceResponse.value[0].serviceName;
                this.laboratoryModel.durationDays = 1;
                this.laboratoryModel.quantity = 1;
                this.laboratoryModel.priority = "ROUTINE";
              });
          }
        });
    } else if (event.item.displayName == "Drugs" ||
      event.item.displayName == "IV Fluids"
    ) {
      this.medicationorder = true;
      this.medicationModel.displayMedication = "Detail for " + event.item.name;
      this.patientmedicationorder.buildInstructionTitle = event.item.name;
      this.medicationModel.intakeUnit = 1;
      this.medicationModel.durationDays = 1;
      this.medicationModel.totalQuantity = 1;
      this.medicationModel.priority = "ROUTINE";
      this.medicationModel.startDateAndTime = new Date();

      this.patientmedicationorder.clearFreetext();

      this.sharedservice
        .getRouteOfAdministratorList("", "displayName,name,id")
        .then((response: any) => {
          this.routeofadministrationData = response.value?.sort(function (
            a,
            b
          ) {
            return a.name.localeCompare(b.name);
          });
          this.medicationModel.routeOfAdministration =
            this.routeofadministrationData[0].id;
        });

      this.sharedservice
        .getDurgChildRouteOfAdministratorList(event.item.id)
        .then((response: any) => {
          this.medicationModel.routeOfAdministration =
            response.drugRouteofAdministrations[0]?.routeOfAdministrationCode;
        });

      this.sharedservice
        .getMedicationPriceFromInventory(event.item.id, this.item.facilityId)
        .then((response) => {
          if (response != null) {
            this.medicationModel.unitPrice = response.sellingPrice;
            this.patientmedicationorder.calcamt();
            this.patientmedicationorder.buildInstructionTitle = event.item.name;
          }
        });

      this.sharedservice.getDrug(event.item.id).then((response) => {
        if (response != null) {
          this.medicationModel.drugForm = response.formCode;
          var orderQuantityCalculation =
            this.patientmedicationorder.drugformData.filter(
              (x) => x.id == response.formCode
            )[0]?.orderQuantityCalculation;
          // Free-text mode must keep Total Quantity editable; do not let async drug load override that.
          if (this.medicationModel.freeText) {
            this.patientmedicationorder.formGroup.controls[
              "TotalQuantity"
            ].enable();
          } else if (orderQuantityCalculation == true) {
            this.patientmedicationorder.formGroup.controls[
              "TotalQuantity"
            ].disable();
          } else {
            this.patientmedicationorder.formGroup.controls[
              "TotalQuantity"
            ].enable();
          }
          if (response["drugDetails"].length > 0) {
            var strengthparam = "";
            var genericparam = "";

            response["drugDetails"].forEach((element: any) => {
              let stengthtemp = strengthparam ? strengthparam + " / " : " ";
              strengthparam = stengthtemp + element.strength;

              let value = "";
              const genericName = this.druggenericList.find(
                (x) => x.id === element.genericCode
              );
              if (genericName) {
                value = genericName.displayName;
              }

              let generictemp = genericparam ? genericparam + " , " : " ";
              genericparam =
                generictemp + (value + " " + element.strength + " mg");
            });
            this.medicationModel.strengthWithuom = strengthparam;
            // this.medicationModel.displayMedication = this.medicationModel.displayMedication.replace(/[\])}[{(]/g, '') + "  " + strengthparam + "  ( " + genericparam + " )";
            this.patientmedicationorder.buildInstructionTitle =
              this.patientmedicationorder.buildInstructionTitle +
              "  " +
              strengthparam;
          }
        }
      });
    } else if (event.item.displayName == "Consumable") {
      this.Consumableorder = true;
      this.consumableModel.consumableDetails = "Detail for " + event.item.name;

      this.sharedservice
        .getMedicationPriceFromInventory(event.item.id, this.item.facilityId)
        .then((response) => {
          if (response != null) {
            this.consumableModel.unitPrice = response.sellingPrice;
            this.patientConsumableorder.calcamt();
          }
        });
      this.consumableModel.requiredQuantity = 1;
    } else if (event.item.displayName == "otherServices") {
      var laboratoryModel = new LabordersModel();
      this.sharedservice.getService(event.item.id).then(async (response) => {
        if (response.serviceInformation) {
          var serviceTypeArray = JSON.parse(
            response.serviceInformation?.serviceIds
          );
          var isDefaultRenderedData = serviceTypeArray.filter(
            (x) => x.id.toString().toUpperCase() == "DEFAULTRENDERED"
          );
          this.isDefaultRendered =
            isDefaultRenderedData.length > 0 ? true : false;
        }
        if (response != null && response["serviceTariff"] != null) {
          laboratoryModel.serviceGroupId = response.serviceGroupId;
          laboratoryModel.serviceId = response.id;
          laboratoryModel.serviceName = response.serviceName;
          laboratoryModel.quantity = 1;
          if (this.isTariff == true) {
            await this.getbaseRatebyService(laboratoryModel.serviceId);
            laboratoryModel.testPrice = this.testPrice;
          } else {
            laboratoryModel.testPrice =
              response["serviceTariff"].standardTariff;
          }
          this.laborder = true;
          this.laboratoryModel = laboratoryModel;
          this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
          this.laboratoryModel.serviceOrderDetails =
            "Detail for " + event.item.name;
          this.patientlaborder.calcamt();
          this.patientlaborder.bindDropdown();
        } else if (response != null) {
          laboratoryModel.testPrice = 0;
          laboratoryModel.serviceGroupId = event.item.serviceGroupId;
          laboratoryModel.quantity = 1;
          this.laborder = true;
          this.laboratoryModel = laboratoryModel;
          this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
          this.laboratoryModel.serviceOrderDetails =
            "Detail for " + event.item.name;
          this.patientlaborder.calcamt();
          this.patientlaborder.bindDropdown();
        }
        this.focusFirstEditableField();
      });
    }

    this.focusFirstEditableField();
  }

  private setSelectedSearchText(selectedItem: any) {
    const selectedName =
      selectedItem?.name || selectedItem?.displayName || selectedItem?.serviceName || "";
    this.item.filterSearchData = selectedName;
    this.formGroup?.get("SearchFilter")?.setValue(selectedName, {
      emitEvent: false,
    });
  }

  private focusFirstEditableField() {
    setTimeout(() => {
      const panelRoot: HTMLElement =
        this.rightPanelContainer?.nativeElement || document;
      const editableSelector =
        "input:not([type='hidden']):not([disabled]), textarea:not([disabled]), select:not([disabled]), [contenteditable='true']";
      const editableElements = panelRoot.querySelectorAll(
        editableSelector
      ) as NodeListOf<HTMLElement>;
      const target = editableElements?.length ? editableElements[0] : null;
      target?.focus();
    }, 0);
  }

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result} `;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)} `;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason} `;
    }
  }

  public onSearchfilterSelect(content) {
    this.SearchfilterReference = this.modalService.open(content, {
      size: "lg",
    });
    this.SearchfilterReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { }
    );
  }

  refreshPatientOrderHistoryView() {
    this.searchModule = "";
    this.item.filterSearchData = null;
    if (this.item.visitNumberId && this.item.patientId) {
      this.patientorderService
        .getOrderByPatientId(this.item.patientId)
        .then((response) => {
          if (response.length > 0) {
            this.patientorderhistory.childHistorydata =
              new Array<OrdermasterModel>();

            this.patientorderhistory.BindMasterData();
            this.patientorderhistory.patienthistorydata = response;
            this.patientorderhistory.Radiobutton = "AllVisitsOrders";
            this.patientorderhistory.CreateDataSourse();
          }
          // this.appointmentListDataByPatient = this.patientInfoComponent.appointmentListDataByPatient;
          this.patientorderhistory.visitNumberData = [];
          this.visitNumberData = [];
          this.appointmentListDataByPatient.forEach(
            (element: AppointmentdetailModel) => {
              let data = {} as CommonDropdownModel;
              data.id = element.code;
              data.displayName = element.code;
              this.visitNumberData.push(data);
              this.patientorderhistory.visitNumberData.push(data);
            }
          );

          if (this.visitNumberData.length == 1) {
            this.item.visitNumberId = this.visitNumberData[0].id;
            this.previewTitle =
              this.previewTitle +
              " , " +
              this.item.visitTypeId +
              " , " +
              this.item.visitNumberId +
              " )";
            this.OrderDetailDisabled = false;
          }
        });
    }
  }

  bindOrderByPatientIdVisitNumber() {
    if (this.item.visitNumberId && this.item.patientId) {
      this.patientorderService
        .getOrderByPatientIdVisitNumber(
          this.item.patientId,
          this.item.appointmentId,
          "Pending"
        )
        .then((response) => {
          this.item.orderdetails = new Array<OrderdetailModel>();
          if (response) {
            this.patientorderdetail.Orderchildlist =
              new Array<displayGridData>();
            //  this.item.orderdetails = new Array<OrderdetailModel>();

            //   this.item.id = response[0].id;
            //this.item.doctorId = response[0].doctorId;
            //s  this.item.orderAmount = response[0].orderAmount;
            this.patientOrderDetailsData = response;
            this.patientorderdetail.patientOrderDetailsData = response;
            this.patientorderdetail.tableComponent.refresh();

            this.refreshOrderTree.emit();
          } else {
            this.item.id = undefined;
            //this.item.doctorId = response[0].doctorId;
            this.item.orderAmount = null;
            this.patientorderdetail.Orderchildlist =
              new Array<displayGridData>();
            this.patientorderdetail.patientOrderDetailsData =
              new OrdermasterModel();
            this.patientorderdetail.tableComponent.refresh();
            this.medicationPrintData = new Array<MedicationdetailsModel>();
            this.laboretoryPrintData = new Array<LabordersModel>();
            this.consumablePrintData = new Array<ConsumableOrderModel>();
          }
        });
    }
  }

  editRecord(row: displayGridData) {
    this.OrderModuleId = row.moduleId;
    this.OrdermoduleName = row.mainmoduleName;
    this.medicationorder = false;
    this.laborder = false;
    this.Consumableorder = false;
    this.IsEditRecord = true;

    this.childItem = row;
    this.searchModule = this.childItem.mainmoduleName;

    if (this.childItem.mainmoduleName == "Drugs" ||
      this.childItem.mainmoduleName == "IV Fluids"
    ) {
      this.medicationModel = JSON.parse(this.childItem.otherDetail);
      this.patientmedicationorder.buildInstructionTitle = row.moduleName;
      this.medicationorder = true;
      //this.sharedservice.getDurgChildRouteOfAdministratorList(row.moduleId).then((response: any) => {
      // var RoutsAdminiIds = response.drugRouteofAdministrations.map(x => x.routeOfAdministrationCode);
      this.sharedservice
        .getRouteOfAdministratorList("", "displayName,name,id")
        .then((response: any) => {
          this.routeofadministrationData = response.value;
        });
      //});
    } else if (this.childItem.mainmoduleName == "laboratory") {
      this.laborder = true;

      if (this.childItem.moduleName) {
        this.RoutineDisplayOnEdit = this.childItem.moduleName;
      }

      this.laboratoryModel = JSON.parse(this.childItem.otherDetail);
    } else if (this.childItem.mainmoduleName == "Consumable") {
      this.Consumableorder = true;
      this.consumableModel = JSON.parse(this.childItem.otherDetail);
    }
  }

  deleteRecord(row: displayGridData) {
    var Itemindex = null;
    if (row.id) {
      Itemindex = this.item.orderdetails.findIndex(function (o) {
        return o.id === row.id;
      });
      if (Itemindex !== -1) {
        this.item.orderdetails.splice(Itemindex, 1);
        this.onDeleteRecordByModule(row);
      }

      var ItemPreviousindex =
        this.patientorderdetail.patientOrderDetailsData.orderdetails.findIndex(function (o) {
          return o.id === row.id;
        }
        );

      if (ItemPreviousindex !== -1) {
        this.patientorderdetail.patientOrderDetailsData.orderdetails.splice(
          ItemPreviousindex,
          1
        );
        this.item.orderdetails = this.item.orderdetails.filter(
          (item) => !(item.id != null && item.id != "" && item.id != undefined)
        );
        this.patientorderdetail.Orderchildlist =
          this.patientorderdetail.Orderchildlist.filter(
            (item) =>
              !(item.id != null && item.id != "" && item.id != undefined)
          );
        this.patientorderdetail.tableComponent.refresh();

        if (row.mainmoduleName == "laboratory") {
          let labData = {} as LabordersModel;
          labData = JSON.parse(row.otherDetail);
          this.item.orderAmount = this.item.orderAmount - labData.totalPrice;
        } else if (row.mainmoduleName == "Drugs" ||
          row.mainmoduleName == "IV Fluids"
        ) {
          let mediData = {} as MedicationdetailsModel;
          mediData = JSON.parse(row.otherDetail);
          this.item.orderAmount = this.item.orderAmount - mediData.amount;
        } else if (row.mainmoduleName == "Consumable") {
          let consData = {} as ConsumableOrderModel;
          consData = JSON.parse(row.otherDetail);
          this.item.orderAmount = this.item.orderAmount - consData.amountPrice;
        }
      }
    } else {
      var index = this.patientorderdetail.Orderchildlist.findIndex(function (
        o
      ) {
        return o.deleteflag === row.deleteflag;
      });

      if (index !== -1) {
        this.patientorderdetail.Orderchildlist.splice(index, 1);
        this.patientorderdetail.tableComponent.refresh();

        if (row.mainmoduleName == "laboratory") {
          let labData = {} as LabordersModel;
          labData = JSON.parse(row.otherDetail);
          this.item.orderAmount = this.item.orderAmount - labData.totalPrice;
        } else if (row.mainmoduleName == "Drugs" ||
          row.mainmoduleName == "IV Fluids"
        ) {
          let mediData = {} as MedicationdetailsModel;
          mediData = JSON.parse(row.otherDetail);
          this.item.orderAmount = this.item.orderAmount - mediData.amount;
        } else if (row.mainmoduleName == "Consumable") {
          let consData = {} as ConsumableOrderModel;
          consData = JSON.parse(row.otherDetail);
          this.item.orderAmount = this.item.orderAmount - consData.amountPrice;
        }

        var itemModelIndex = this.item.orderdetails.findIndex(function (o) {
          return o.deleteflag === row.deleteflag;
        });
        if (itemModelIndex !== -1) {
          this.item.orderdetails.splice(itemModelIndex, 1);
        }
      }
    }
    this.clearModelRecord();
  }

  clearModelRecord() {
    this.hideShow();
    // this.medicationorder = true;
    // this.laborder = false;
    // this.Consumableorder = false;

    this.medicationModel = new MedicationdetailsModel();
    this.laboratoryModel = new LabordersModel();
    this.consumableModel = new ConsumableOrderModel();

    this.patientmedicationorder.submitted = false;
    this.patientlaborder.submitted = false;
    this.patientConsumableorder.submitted = false;
    this.IsEditRecord = false;
    this.item.filterSearchData = "";
    this.patientmedicationorder.resetFromGP();
    setTimeout(() => {
      this.medicationModel.startDateAndTime = new Date();
      this.laboratoryModel.priority = "ROUTINE";
      this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
      this.medicationModel.priority = "ROUTINE";
      this.laboratoryModel.durationDays = 1;
      this.laboratoryModel.quantity = 1;
      this.medicationModel.durationDays = 1;
      this.medicationModel.totalQuantity = 1;
    }, 5);
  }

  hideShow() {
    this.medicationorder = false;
    this.laborder = false;
    this.Consumableorder = false;
    if (this.inputModuleName.toLowerCase() == "other order") {
      this.laborder = true;
    } else if (this.inputModuleName.toLowerCase() == "medication order") {
      this.medicationorder = true;
    } else if (this.inputModuleName.toLowerCase() == "cpoe") {
      this.medicationorder = true;
    }
  }

  onCloseSelect() {
    this.router.navigate(["dashboard"]);
  }
  async onSaveRecordByModule(event: OrderdetailModel,
    isFavourite: boolean = false,
    editmode?
  ) {
    //this.patientmedicationorder.markAsUntouched();

    //if (event.moduleName !== "Drugs")
    // if(editmode) {
    //   event.iseditmode = true;
    // }
    this.clearModelRecord();
    let IsAvailable = null;
    /// save dublicate record
    if (event.iseditmode == false) {
      if (!event.iseditmode && event.moduleName == "laboratory")
        IsAvailable = this.patientorderdetail.Orderchildlist.find(
          (x) => x.moduleId === event.moduleId
        );
      else if (event.moduleName == "Drugs" || event.moduleName == "IV Fluids") {
        IsAvailable = this.patientorderdetail.Orderchildlist.find(
          (x) => x.moduleId === event.moduleId
        );
        if (IsAvailable) {
          var exist = JSON.parse(IsAvailable?.otherDetail);
          var enter = JSON.parse(event.otherDetail);
          if (exist.startDateAndTime != enter.startDateAndTime)
            IsAvailable = null;
        }
      }
    }

    var maxSrNo =
      this.patientorderdetail.Orderchildlist.length > 0
        ? Math.max.apply(
          Math,
          this.patientorderdetail.Orderchildlist.map(function (o) {
            return o.srNo;
          })
        )
        : 0;

    if (IsAvailable == null) {
      if (editmode) {
        event.iseditmode = false;
      }
      if (!event.iseditmode) {
        event.deleteflag = this.flagCount++;
        let orderdetailModel = {} as OrderdetailModel;
        orderdetailModel.moduleName = event.moduleName;
        orderdetailModel.moduleId = event.moduleId;
        orderdetailModel.otherDetail = event.otherDetail;
        orderdetailModel.taperingDose = event.taperingDose;
        orderdetailModel.deleteflag = event.deleteflag;
        orderdetailModel.srNo = maxSrNo + 1;
        orderdetailModel.isDefaultRendered = event.isDefaultRendered;
        this.item.orderdetails.push(orderdetailModel);

        let displayGridData = {} as displayGridData;
        displayGridData.moduleId = event.moduleId;
        displayGridData.mainmoduleName = event.moduleName;
        displayGridData.otherDetail = event.otherDetail;
        displayGridData.orderStatus = "Pending";
        displayGridData.deleteflag = event.deleteflag;
        displayGridData.doctorId = this.item.doctorId;
        if (event.moduleName == "Drugs" || event.moduleName == "IV Fluids") {
          let medicationordermodel = {} as MedicationdetailsModel;
          medicationordermodel = JSON.parse(event.otherDetail);

          displayGridData.detail = medicationordermodel.freeTextSig;
          this.item.orderAmount =
            this.item.orderAmount > 0
              ? this.item.orderAmount + medicationordermodel.amount
              : medicationordermodel.amount;
          var moduleIds = this.item.orderdetails
            ? this.item.orderdetails.map((x) => x.moduleId)
            : "00000000-0000-0000-0000-000000000000";
          await this.bindMedicationData(moduleIds); //.then(() => {
          const drugName = this.drugmoduleList.find(
            (x) => x.id === event.moduleId
          );
          if (drugName) {
            displayGridData.moduleName = drugName.name;
          }
          //})
        } else if (event.moduleName == "laboratory") {
          let labmodel = {} as LabordersModel;
          labmodel = JSON.parse(event.otherDetail);
          displayGridData.detail = labmodel.serviceOrderDetails;
          this.item.orderAmount =
            this.item.orderAmount > 0
              ? this.item.orderAmount + labmodel.totalPrice
              : labmodel.totalPrice;
          var moduleIdsLab = this.item.orderdetails
            ? this.item.orderdetails.map((x) => x.moduleId)
            : "00000000-0000-0000-0000-000000000000";
          await this.bindInvestigationData(moduleIdsLab); //.then(() => {
          const labName = this.labModuleList.find(
            (x) => x.id === event.moduleId
          );
          if (labName) {
            displayGridData.moduleName = labName.name;
            labmodel.LaboretoryName = displayGridData.moduleName;
          }
          //});
        } else if (event.moduleName == "Consumable") {
          let consumablemodel = {} as ConsumableOrderModel;
          consumablemodel = JSON.parse(event.otherDetail);
          displayGridData.detail = "";
          this.item.orderAmount =
            this.item.orderAmount > 0
              ? this.item.orderAmount + consumablemodel.amountPrice
              : consumablemodel.amountPrice;
          var moduleIdsConsumable = this.item.orderdetails
            ? this.item.orderdetails.map((x) => x.moduleId)
            : "00000000-0000-0000-0000-000000000000";
          await this.bindItemData(moduleIdsConsumable); //.then(() => {
          const consumableName = this.consumableModuleList.find(
            (x) => x.id === event.moduleId
          );
          if (consumableName) {
            displayGridData.moduleName = consumableName.name;
            consumablemodel.ConsumableName = displayGridData.moduleName;
          }
          //});
        }
        // this.patientorderdetail.patientOrderDetailsData = new OrdermasterModel();
        // this.patientorderdetail.Orderchildlist.push(displayGridData);
        // this.patientorderdetail.tableComponent.totalCount = this.patientorderdetail.Orderchildlist.length;
        // this.patientorderdetail.tableComponent.refresh();
        this.searchModule = "";
        this.item.filterSearchData = "";
        if (editmode) {
          isFavourite = false;
        }
        if (!isFavourite) {
          if (this.item.visitNumberId && this.item.patientId) {
            this.patientorderService
              .getOrderByPatientIdVisitNumber(
                this.item.patientId,
                this.item.appointmentId,
                ""
              )
              .then((response: any) => {
                if (
                  !response ||
                  response.orderStatus.toLowerCase() != "Signed".toLowerCase()
                ) {
                  this.saveFavItem(displayGridData);
                }
              });
          } else this.saveFavItem(displayGridData);
        }
      } else {
        let existingRec = this.item.orderdetails.find(
          (x) => x.moduleId === event.moduleId
        );
        existingRec.moduleName = event.moduleName;
        existingRec.moduleId = event.moduleId;
        existingRec.otherDetail = event.otherDetail;
        existingRec.taperingDose = event.taperingDose;
        existingRec.deleteflag = event.deleteflag;

        let existingOrderRec = this.patientorderdetail.Orderchildlist.find(
          (x) => x.moduleId === event.moduleId
        );

        existingOrderRec.moduleId = event.moduleId;
        existingOrderRec.mainmoduleName = event.moduleName;
        existingOrderRec.otherDetail = event.otherDetail;
        existingOrderRec.orderStatus = "Pending";
        existingOrderRec.deleteflag = event.deleteflag;
        if (event.moduleName == "Drugs" || event.moduleName == "IV Fluids") {
          let medicationordermodel = {} as MedicationdetailsModel;
          medicationordermodel = JSON.parse(event.otherDetail);

          existingOrderRec.detail = medicationordermodel.freeTextSig;
          this.item.orderAmount =
            this.item.orderAmount > 0
              ? this.item.orderAmount + medicationordermodel.amount
              : medicationordermodel.amount;

          const drugName = this.patientorderdetail.drugmoduleList.find(
            (x) => x.id === event.moduleId
          );
          if (drugName) {
            existingOrderRec.moduleName = drugName.name;
          }
        } else if (event.moduleName == "laboratory") {
          let labmodel = {} as LabordersModel;
          labmodel = JSON.parse(event.otherDetail);
          existingOrderRec.detail = labmodel.serviceOrderDetails;
          this.item.orderAmount =
            this.item.orderAmount > 0
              ? this.item.orderAmount + labmodel.totalPrice
              : labmodel.totalPrice;

          const drugName = this.patientorderdetail.labmoduleList.find(
            (x) => x.id === event.moduleId
          );
          if (drugName) {
            existingOrderRec.moduleName = drugName.name;
          }
          labmodel.LaboretoryName = existingOrderRec.moduleName;
        } else if (event.moduleName == "Consumable") {
          let consumablemodel = {} as ConsumableOrderModel;
          consumablemodel = JSON.parse(event.otherDetail);
          existingOrderRec.detail = "";
          this.item.orderAmount =
            this.item.orderAmount > 0
              ? this.item.orderAmount + consumablemodel.amountPrice
              : consumablemodel.amountPrice;

          const drugName = this.patientorderdetail.ConsumablemoduleList.find(
            (x) => x.id === event.moduleId
          );
          if (drugName) {
            existingOrderRec.moduleName = drugName.name;
          }
          consumablemodel.ConsumableName = existingOrderRec.moduleName;
        }
        //this.patientorderdetail.tableComponent.refresh();
        this.searchModule = "";
        this.item.filterSearchData = "";
      }
      this.onAddRecordByModuleSelect();
    } else {
      this.hideShow();
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "PatientOrder.OrderItemAddedValidation"
        )
      );
      setTimeout(() => {
        this.item.filterSearchData = "";
      }, 10);
      //this.formGroup.controls["SearchFilter"].setValue([]);
      return;
    }
  }

  onSaveRecordFromQuicOrder(event: OrderdetailModel) {
    this.clearModelRecord();
    let IsAvailable = null;
    IsAvailable = this.patientorderdetail.Orderchildlist.find(
      (x) => x.moduleId === event.moduleId
    );
    var maxSrNo =
      this.patientorderdetail.Orderchildlist.length > 0
        ? Math.max.apply(
          Math,
          this.patientorderdetail.Orderchildlist.map(function (o) {
            return o.srNo;
          })
        )
        : 0;
    setTimeout(() => {
      if (IsAvailable == null) {
        var isAvailableItem = this.item?.orderdetails?.find(
          (x) => x.moduleId === event.moduleId
        );
        if (isAvailableItem) {
          return;
        }

        maxSrNo = maxSrNo + 1;
        event.deleteflag = this.flagCount++;
        let orderdetailModel = new OrderdetailModel();
        orderdetailModel.moduleName = event.moduleName;
        orderdetailModel.moduleId = event.moduleId;
        orderdetailModel.otherDetail = event.otherDetail;
        orderdetailModel.taperingDose = event.taperingDose;
        orderdetailModel.deleteflag = event.deleteflag;
        orderdetailModel.srNo = maxSrNo;
        this.item.orderdetails.push(orderdetailModel);

        let displayGridData = {} as displayGridData;
        displayGridData.moduleId = event.moduleId;
        displayGridData.mainmoduleName = event.moduleName;
        displayGridData.otherDetail = event.otherDetail;
        displayGridData.orderStatus = "Pending";
        displayGridData.deleteflag = event.deleteflag;
        displayGridData.doctorId = this.item.doctorId;

        if (event.moduleName == "Drugs" || event.moduleName == "IV Fluids") {
          let medicationordermodel = {} as MedicationdetailsModel;
          medicationordermodel = JSON.parse(event.otherDetail);
          displayGridData.detail = medicationordermodel.freeTextSig;
          this.item.orderAmount =
            this.item.orderAmount > 0
              ? this.item.orderAmount + medicationordermodel.amount
              : medicationordermodel.amount;
          const drugName = this.patientorderdetail.drugmoduleList.find(
            (x) => x.id === event.moduleId
          );
          if (drugName) {
            displayGridData.moduleName = drugName.name;
          }

          medicationordermodel.frequency = this.frequencyData.find(
            (x) => x.id === medicationordermodel.frequency
          )
            ? this.frequencyData.find(
              (x) => x.id === medicationordermodel.frequency
            ).frequencySynonymName
            : "";
          medicationordermodel.duration = this.durationData.find(
            (x) => x.id === medicationordermodel.duration
          )
            ? this.durationData.find(
              (x) => x.id === medicationordermodel.duration
            ).name
            : "";
          medicationordermodel.MedicationName = displayGridData.moduleName;
        } else if (event.moduleName == "laboratory") {
          let labmodel = {} as LabordersModel;
          labmodel = JSON.parse(event.otherDetail);
          displayGridData.detail = labmodel.specialInstruction;
          this.item.orderAmount =
            this.item.orderAmount > 0
              ? this.item.orderAmount + labmodel.totalPrice
              : labmodel.totalPrice;
          const drugName = this.patientorderdetail.labmoduleList.find(
            (x) => x.id === event.moduleId
          );
          if (drugName) {
            displayGridData.moduleName = drugName.name;
          }
          labmodel.LaboretoryName = displayGridData.moduleName;
        } else if (event.moduleName == "Consumable") {
          let consumablemodel = {} as ConsumableOrderModel;
          consumablemodel = JSON.parse(event.otherDetail);
          displayGridData.detail = "";
          this.item.orderAmount =
            this.item.orderAmount > 0
              ? this.item.orderAmount + consumablemodel.amountPrice
              : consumablemodel.amountPrice;

          const drugName = this.patientorderdetail.ConsumablemoduleList.find(
            (x) => x.id === event.moduleId
          );
          if (drugName) {
            displayGridData.moduleName = drugName.name;
          }
          consumablemodel.ConsumableName = displayGridData.moduleName;
        }
        this.patientorderdetail.patientOrderDetailsData =
          new OrdermasterModel();
        //here we save
        // var data = this.item.orderdetails.filter(x => x.id = event.moduleId)[0]
        this.onAddRecordByModuleSelect(1500);
        // this.onSaveRecordByModule(event, true);
        //this.patientorderdetail.Orderchildlist.push(displayGridData);
        //this.patientorderdetail.tableComponent.refresh();
        this.searchModule = "";
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "PatientOrder.OrderItemAddedValidation"
          )
        );
      }
    }, 200);
  }

  findduplicatedto(objDocfav): Promise<void> {
    this.searching = true;
    return new Promise((resolve, reject) => {
      this.doctorfavouriteService.getDoctorDuplicate(objDocfav).then(
        (response) => {
          resolve();
        },
        (rejected: RejectedResponse) => { }
      );
    });
  }

  saveFavItem(row: displayGridData) {
    let objDocfav = new DoctorfavouriteModel();
    objDocfav.doctorId = row.doctorId;
    objDocfav.moduleId = row.moduleId;
    objDocfav.itemDetail = row.otherDetail;
    objDocfav.moduleName = row.mainmoduleName;
    objDocfav.itemRemarks = row.detail;
    objDocfav.itemName = row.moduleName;
    ///this.findduplicatedto(objDocfav).then(() => {
    this.doctorfavouriteService.create(objDocfav).then(
      (response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("PatientOrder.SetAsDoctorFavourite")
        );
        this.onSetFavouriteRecord();
      },
      (rejected: RejectedResponse) => { }
    );
    //  });

    this.laboratoryModel.priority = "ROUTINE";
    this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
    this.medicationModel.priority = "ROUTINE";
    this.medicationModel.durationDays = 1;
    this.medicationModel.totalQuantity = 1;
    this.laboratoryModel.durationDays = 1;
    this.laboratoryModel.quantity = 1;
  }

  bindPrintPreviousRecord(event: OrdermasterModel) {
    this.medicationPrintData = new Array<MedicationdetailsModel>();
    this.laboretoryPrintData = new Array<LabordersModel>();
    this.consumablePrintData = new Array<ConsumableOrderModel>();

    for (let child = 0; child < event.orderdetails.length; child++) {
      const childelement = event.orderdetails[child];
      if (childelement.moduleName == "laboratory") {
        let labordermodel = {} as LabordersModel;
        labordermodel = JSON.parse(childelement.otherDetail);
        event.detail = labordermodel.specialInstruction;
        const labName = this.patientorderdetail.labmoduleList.find(
          (x) => x.id === childelement.moduleId
        );
        if (labName) {
          event.moduleName = labName.name;
        }

        labordermodel.LaboretoryName = event.moduleName;
        this.laboretoryPrintData.push(labordermodel);
      } else if (childelement.moduleName == "Drugs" ||
        childelement.moduleName == "IV Fluids"
      ) {
        let medicationordermodel = {} as MedicationdetailsModel;
        medicationordermodel = JSON.parse(childelement.otherDetail);
        event.detail = medicationordermodel.specialInstructions;
        const drugName = this.patientorderdetail.drugmoduleList.find(
          (x) => x.id === childelement.moduleId
        );
        if (drugName) {
          event.moduleName = drugName.name;
        }

        medicationordermodel.frequency = this.frequencyData.find(
          (x) => x.id === medicationordermodel.frequency
        )
          ? this.frequencyData.find(
            (x) => x.id === medicationordermodel.frequency
          ).frequencySynonymName
          : "";
        medicationordermodel.duration = this.durationData.find(
          (x) => x.id === medicationordermodel.duration
        )
          ? this.durationData.find(
            (x) => x.id === medicationordermodel.duration
          ).name
          : "";
        medicationordermodel.MedicationName = event.moduleName;
        this.medicationPrintData.push(medicationordermodel);
      } else if (childelement.moduleName == "Consumable") {
        let consumableOrdermodel = {} as ConsumableOrderModel;
        consumableOrdermodel = JSON.parse(childelement.otherDetail);

        event.detail = null;
        const consumableName =
          this.patientorderdetail.ConsumablemoduleList.find(
            (x) => x.id === childelement.moduleId
          );
        if (consumableName) {
          event.moduleName = consumableName.name;
        }

        consumableOrdermodel.ConsumableName = event.moduleName;
        this.consumablePrintData.push(consumableOrdermodel);
      }
    }
  }

  refreshOrderDetailTable() {
    if (this.item.visitNumberId && this.item.patientId) {
      this.patientorderService
        .getOrderByPatientIdVisitNumber(
          this.item.patientId,
          this.item.appointmentId,
          "Pending"
        )
        .then((response) => {
          if (response) {
            this.patientorderdetail.Orderchildlist =
              new Array<displayGridData>();
            this.item = response;
            // this.item.orderdetails = new Array<OrderdetailModel>();
            if (response) {
              this.callBackGetOrderDetails.emit(this.item);
            }
            this.patientorderdetail.patientOrderDetailsData =
              new OrdermasterModel();
            this.patientorderdetail.patientOrderDetailsData = response;
          } else {
            this.patientorderdetail.patientOrderDetailsData =
              new OrdermasterModel();
          }
          this.patientorderdetail.tableComponent.refresh();
        });
    }
  }

  onSetFavouriteRecord() {
    this.onDoctorchange(this.item.doctorId);
  }

  getpatientcode(patid) {
    this.sharedservice.getPatientregistration(patid).then((response) => {
      this.item.patientcode = response.code;
    });
  }

  bindPatientOrderDetails() {
    if (this.item.visitNumberId && this.item.patientId) {
      this.patientorderService
        .getOrderByPatientIdVisitNumber(
          this.item.patientId,
          this.item.appointmentId,
          "Pending"
        )
        .then((response) => {
          this.patientOrderDetailsData = new OrdermasterModel();
          if (response) {
            this.patientOrderDetailsData = response;
            //this.item.id = response[0].id;
            // this.item = response;
          }
          /*--- For selected Pateint Data get base on visit numbar ---*/
          this.refreshOrderDetailTable();
          this.refreshSignOrdersView();
        });
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  CheckMainFGValidation(event: any) {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }
  }

  onCancelSelect(event) {
    if (event) {
      this.onSignSaveSelect();
    }
    this.clearModelRecord();
    this.onCancelClick.emit("patientOrder");
  }
  private async onSignSaveSelect() {
    let orders;
    if (this.item.patientId && this.item.visitNumberId) {
      this.item.status = "ACTIVE";
      this.item.orderStatus = "Signed";
      this.item.orderDate = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      this.item.orderTime = this.datepipe.transform(
        this.item.orderDate,
        "hh:mm"
      );

      if (this.item.orderdetails.length > 0) {
        if (this.item.id) {
          this.sharedservice.patienConsultationSoapNoteModel.subscribe(
            (modelData) => {
              this.item.patientConsultationSoapNotes = modelData;
            }
          );
          this.patientorderService.update(this.item).then(
            (response) => {
              //   this.item.id = response["id"];
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg")
              );
              //this.item.patientConsultationSoapNoteSeqId = response.patientConsultationSoapNoteSeqId;
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected
              );
            }
          );
        } else {
          this.sharedservice.patienConsultationSoapNoteModel.subscribe(
            (modelData) => {
              this.item.patientConsultationSoapNotes = modelData;
            }
          );
          if (
            this.item.patientConsultationSoapNotes != undefined &&
            this.item.patientConsultationSoapNotes != null &&
            this.item.patientConsultationSoapNotes.id != undefined &&
            this.item.patientConsultationSoapNotes.id != null
          ) {
            this.item.patientConsultationSoapNotes.id = undefined;
          }
          this.patientorderService.create(this.item).then(
            async (response) => {
              //   this.item.id = response["id"];
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg")
              );
              //this.item.patientConsultationSoapNoteSeqId = response.patientConsultationSoapNoteSeqId;
              this.item.orderdetails = new Array<OrderdetailModel>();
              this.PreviewDisabled = false;
              this.patientInfoDisabled = true;
              this.laboratoryModel.priority = "ROUTINE";
              this.laboratoryModel.laboratory = this.laboratoryData[0]?.id;
              this.medicationModel.priority = "ROUTINE";
              this.medicationModel.durationDays = 1;
              this.medicationModel.totalQuantity = 1;
              this.laboratoryModel.durationDays = 1;
              this.laboratoryModel.quantity = 1;

              /* signe record in Order Detail table refresh */
              this.refreshOrderDetailTable();
              //after sign and save table record will not available in grid.
              this.patientorderdetail.patientOrderDetailsData =
                new OrdermasterModel();
              this.patientorderdetail.Orderchildlist =
                new Array<displayGridData>();
              this.patientorderdetail.tableComponent.refresh();
              // if(this.item.orderdetails.length > 0) {
              //   let raddiologyData = new RadiologyRequisitionModel();
              //   raddiologyData.crNo = this.item.patientId;
              //   raddiologyData.doctorId = this.item.doctorId;
              //   raddiologyData.facilityId = this.item.facilityId;
              //   this.item.orderdetails.forEach((ele) => {
              //     orders = JSON.parse(ele.otherDetail);
              //     this.serviceData.push(orders);
              //   });
              //   if(this.serviceData.length > 0) {
              //     for(let ser of this.serviceData) {
              //       raddiologyData.serviceId = ser.serviceId;
              //       raddiologyData.sericeGroupId = ser.serviceGroupId;
              //       var investigation = await this.sharedservice.getInvestigationList("serviceCode eq " + ser.serviceId, "");
              //       if(investigation.value.length > 0) {
              //         investigation.value.forEach((invest) => {
              //           raddiologyData.name = invest.name;
              //           raddiologyData.investigationId = invest.id;
              //         });
              //       }
              //       this.serviceList = await this.sharedservice.getService(ser.serviceGroupId);
              //       if(this.serviceList.name === "Radiology") {
              //         raddiologyData.radiologyStatus = "Requested";

              //         var data = await this.sharedservice.createRadiology(raddiologyData);
              //       }
              //     }
              //   }
              // }
              this.clearModelRecord();
              //refresh patient order history table
              this.refreshPatientOrderHistoryView();
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected
              );
            }
          );
        }
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("PatientOrder.OrderItemValidation")
        );
      }
    }
  }

  /*--   Add Record By Module wise -- */
  onAddRecordByModuleSelect(isQuick?: any) {
    if (!isQuick) {
      isQuick = 1;
    }
    setTimeout(() => {
      if (this.item.patientId && this.item.visitNumberId) {
        this.item.status = "ACTIVE";
        this.item.orderStatus = "Pending";
        this.item.orderDate = this.datepipe.transform(new Date(), "yyyy-MM-dd");
        this.item.orderTime = this.datepipe.transform(
          this.item.orderDate,
          "hh:mm"
        );
        if (this.item.orderdetails.length > 0) {
          if (this.item.id) {
            this.item.orderdetails.forEach((element: OrderdetailModel) => {
              element.orderId = this.item.id;
            });
            this.sharedservice.patienConsultationSoapNoteModel.subscribe(
              (modelData) => {
                this.item.patientConsultationSoapNotes = modelData;
              }
            );
            this.patientorderService.update(this.item).then((response) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.UpdateMsg")
              );
              //this.item.patientConsultationSoapNoteSeqId = response.patientConsultationSoapNoteSeqId;
              this.item.orderdetails = new Array<OrderdetailModel>();
              this.PreviewDisabled = false;
              this.patientInfoDisabled = true;

              //no need to bind signed record in table.
              this.refreshOrderDetailTable();
              //after sign and save table record will not available in grid.
              // this.patientorderdetail.patientOrderDetailsData = new Array<OrdermasterModel>();
              // this.patientorderdetail.Orderchildlist = new Array<displayGridData>();
              // this.patientorderdetail.tableComponent.refresh();

              this.clearModelRecord();

              //refresh patient order history table
              // this.refreshPatientOrderHistoryView();
            });
          } else {
            this.sharedservice.patienConsultationSoapNoteModel.subscribe(
              (modelData) => {
                this.item.patientConsultationSoapNotes = modelData;
              }
            );
            if (
              this.item.patientConsultationSoapNotes != undefined &&
              this.item.patientConsultationSoapNotes != null &&
              this.item.patientConsultationSoapNotes.id != undefined &&
              this.item.patientConsultationSoapNotes.id != null
            ) {
              this.item.patientConsultationSoapNotes.id = undefined;
            }
            this.patientorderService.create(this.item).then(
              (response) => {
                //   this.item.id = response["id"];
                this.formValidationService.showSuccessToast(
                  this.translationService.translate("Common.SaveMsg")
                );
                //this.item.patientConsultationSoapNoteSeqId = response.patientConsultationSoapNoteSeqId;
                this.item.orderdetails = new Array<OrderdetailModel>();
                this.PreviewDisabled = false;
                this.patientInfoDisabled = true;

                //no need to bind signed record in table.
                this.refreshOrderDetailTable();
                //after sign and save table record will not available in grid.
                // this.patientorderdetail.patientOrderDetailsData = new OrdermasterModel();
                // this.patientorderdetail.Orderchildlist = new Array<displayGridData>();
                // this.patientorderdetail.tableComponent.refresh();

                this.clearModelRecord();

                //refresh patient order history table
                this.refreshPatientOrderHistoryView();
              },
              (rejected: RejectedResponse) => {
                if (rejected.errors[0].field != "PatientId")
                  this.formValidationService.BindServerErrors(
                    this.formGroup,
                    rejected
                  );
                if (rejected.errors[0].field == "PatientId") {
                  this.formValidationService.showFailerToast(
                    this.translationService.translate(
                      "PatientOrder.PatientOrderSubmit"
                    )
                  );
                }
              }
            );
          }
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "PatientOrder.OrderItemValidation"
            )
          );
        }
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "PatientOrder.PatientRequiredValidation"
          )
        );
      }
    }, isQuick);
  }
  Modalpopup() {
    this.openContant = this.common.OpenNgbModal(
      this.modalOpenContant,
      false,
      true,
      null,
      "lg order-Detail-popup-section",
      "modal-fullscreen appointment-custom"
    );
    // this.refreshOrderDetailTablePopup();
    this.openContant.result.then(
      () => { },
      (resolve) => { }
    );
  }
  openContact(ModelContactOpen) {
    // this.item = new OrdermasterModel();
    if (this.inputModuleName.toLowerCase() == "medication order") {
      this.lableInputModule = this.translationService.translate(
        "SubMenu.MedicationTemplate"
      );
    } else if (this.inputModuleName.toLowerCase() == "other order") {
      this.lableInputModule = this.translationService.translate(
        "Medicationdetails.OtherOrderTemplate"
      );
    }
    this.Modalpopup();
  }
  /* Delete record into grid and update in data base Order details */
  onDeleteRecordByModule(row) {
    this.item.orderdetails.forEach((element: OrderdetailModel) => {
      element.orderId = this.item.id;
    });
    this.patientorderService.update(this.item).then((response) => {
      this.item.orderdetails = new Array<OrderdetailModel>();
      this.refreshOrderDetailTable();
      this.clearModelRecord();
      this.deletePreinoiceByAppointmentInvestigationId(
        this.item.appointmentId,
        row.moduleId
      );
    });
  }

  refreshSignOrdersView() {
    if (this.item.visitNumberId && this.item.patientId) {
      this.patientorderService
        .getOrderByPatientIdVisitNumber(
          this.item.patientId,
          this.item.appointmentId,
          "Signed"
        )
        .then((response) => {
          if (response) {
            /*For sign order tree view count */
            this.patientOrderDetailsDataTreeView = response;
            this.orderTreeViewCount.emit(this.patientOrderDetailsDataTreeView);
            this.refreshOrderTree.emit();
          }
        });
    }
  }

  public openModel(ModelOpen) {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      ""
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  openfunctionmpdel(ModelOpen) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReasonModel(reason)}`;
      }
    );
  }

  public openModelAdvice(ModelAdvice) {
    this.modalReference = this.common.OpenNgbModal(
      this.ModelAdvice,
      false,
      true,
      null,
      "lg",
      ""
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  openfunctionmpdelAdvice(ModelAdvice) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReasonModel(reason)}`;
      }
    );
  }

  private getDismissReasonModel(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  onClose(event) {
    if (event) {
      const data = {
        item: {
          name: event.displayNameGen,
          id: event.inventoryId,
          displayName: event.itemType,
        },
      };

      this.item.filterSearchData = event.displayNameGen;

      this.onSearchSelection(data);
      this.medicationorder = true;
      this.modalReference.close();
    } else {
      this.modalReference.close();
    }
  }

  onCloseAdvicePopUp(event) {
    if (event) {
      const dataAdvice = {
        item: {
          name: event.serviceName,
          id: event.investigationId,
          displayName: event.moduleName,
        },
      };
      this.item.filterSearchData = event.serviceName;
      this.onSearchSelection(dataAdvice);
      this.modalReference.close();
    } else {
      this.item.filterSearchData = "";
    }
    this.modalReference.close();
  }

  onCloseContent() {
    this.openContant.close();
  }
  onBackClick() {
    this.openContant.close();
    this.backToList();
  }
  backToList() {
    this.closeModal.emit();
  }
  // enableDesable() {
  //   if (this.inputModuleName.toLowerCase() == "other order") {
  //     this.laborderHide = true;
  //   } else {
  //     this.laborderHide = false;
  //   }
  // }
  bindMedicationData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getDrugList(
          "id in(" + moduleIds + ")",
          "id,name,displayName"
        ),
      ]).then(function (response: any) {
        current.drugmoduleList = response[0].value;
        resolve();
      });
    });
  }

  savetemplate(event) { }

  onIsGenericFilter() {
    this.isGenericFilter = !this.isGenericFilter;
  }

  refreshOrderDetailTablePopup() {
    if (this.item.visitNumberId && this.item.patientId) {
      this.patientorderService
        .getOrderByPatientIdVisitNumber(
          this.item.patientId,
          this.item.appointmentId,
          "Pending"
        )
        .then((response) => {
          if (response) {
            this.pateintOderDetailsdata.Orderchildlist =
              new Array<displayGridData>();
            // this.item = response;
            // this.item.orderdetails = new Array<OrderdetailModel>();
            // if(response) {
            //   this.callBackGetOrderDetails.emit(this.item);
            // }
            this.pateintOderDetailsdata.patientOrderDetailsData =
              new OrdermasterModel();
            this.pateintOderDetailsdata.patientOrderDetailsData = response;
          } else {
            this.pateintOderDetailsdata.patientOrderDetailsData =
              new OrdermasterModel();
          }
          this.pateintOderDetailsdata.tableComponent.refresh();
        });
    }
  }

  bindServicePrice(event): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice.getinvestigation(event.item.id).then((res) => {
        this.serviceId = res.serviceCode;
        this.sharedservice
          .getService(this.serviceId)
          .then(async (serviceResponse) => {
            if (serviceResponse != null &&
              serviceResponse["serviceTariff"] != null
            ) {
              if (this.isTariff == true) {
                await this.getbaseRatebyService(this.serviceId);
              } else {
                this.testPrice =
                  serviceResponse["serviceTariff"].standardTariff;
              }
              if (event.item.favouriteModel === undefined) {
                event.item.favouriteModel = new LabordersModel();
                if (event.item.favouriteModel.frequency === null ||
                  event.item.favouriteModel.frequency === undefined
                ) {
                  this.patientlaborder.onClearValidators();
                  this.patientlaborder.formGroup.reset();
                  this.patientlaborder.formGroup.updateValueAndValidity();
                  event.item.favouriteModel.testPrice = this.testPrice;
                  event.item.favouriteModel.durationDays =
                    this.laboratoryModel.durationDays;
                  event.item.favouriteModel.laboratory =
                    this.laboratoryModel.laboratory;
                  event.item.favouriteModel.priority =
                    this.laboratoryModel.priority;
                  event.item.favouriteModel.quantity =
                    this.laboratoryModel.quantity;
                  event.item.favouriteModel.serviceId = this.serviceId;
                  event.item.favouriteModel.serviceGroupId =
                    serviceResponse.serviceGroupId;
                  event.item.favouriteModel.serviceOrderDetails =
                    this.laboratoryModel.priority;
                  event.item.favouriteModel.frequency =
                    this.frequencyData[0].displayName;
                  event.item.favouriteModel.totalPrice =
                    event.item.favouriteModel.quantity *
                    event.item.favouriteModel.testPrice;
                }
              } else {
                event.item.favouriteModel.testPrice = this.testPrice;
                event.item.favouriteModel.totalPrice =
                  event.item.favouriteModel.quantity *
                  event.item.favouriteModel.testPrice;
              }
              resolve();
            } else {
              resolve();
            }
          });
      });
    });
  }

  bindConsumablePrice(event): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice.getItem(event.item.id).then((itemres) => {
        if (itemres != null && itemres["itemfacility"].length > 0) {
          this.testPrice = itemres["itemfacility"][0].sellingPrice;
          event.item.favouriteModel.unitPrice = this.testPrice;
          event.item.favouriteModel.amountPrice =
            event.item.favouriteModel.requiredQuantity *
            event.item.favouriteModel.unitPrice;
          resolve();
        } else {
          resolve();
        }
      });
    });
  }

  bindMedicationPrice(event): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice.getItem(event.item.id).then((itemres) => {
        if (itemres != null && itemres["itemfacility"].length > 0) {
          this.testPrice = itemres["itemfacility"][0].sellingPrice;
          event.item.favouriteModel.unitPrice = this.testPrice;
          event.item.favouriteModel.amount =
            event.item.favouriteModel.totalQuantity *
            event.item.favouriteModel.unitPrice;
          resolve();
        } else {
          resolve();
        }
      });
    });
  }

  ChangeNumber() {
    var sectionid = this.item.filterSearchData;
    if (sectionid != undefined) {
      this.itemNameDisplayData = this.item.filterSearchData;
    }
  }

  bindInvestigationData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationList(
          "id in(" + moduleIds + ")",
          "id,name,displayName"
        ),
      ]).then(function (response: any) {
        current.labModuleList = response[0].value;
        resolve();
      });
    });
  }

  bindItemData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getConsumableFilterList(
          "id in(" + moduleIds + ")",
          "id,name,displayName"
        ),
      ]).then(function (response: any) {
        current.consumableModuleList = response[0].value;
        resolve();
      });
    });
  }
  keyupFunc(e: any) {
    // if there is already a timer running... then stop it
    if (this.timer) {
      clearTimeout(this.timer);
    }
    // trigger the search action after 400 millis
    this.timer = setTimeout(this.filtersearch, 1000, e.target.value);
  }

  onfocus(event) {
    if (this.inputModuleName == "medication order") {
      var filter = new Filter();
      filter.page = 1;
      filter.perPage = 100;
      this.doctorfavouriteService
        .getDoctorFavourites(
          filter,
          "",
          this.item.doctorId,
          this.inputModuleName
        )
        .then((response: any) => {
          var medicationSuggestion =
            this.patientConsultationSoapNotesService.aiSugessionAllData?.find(
              (x) => x.name == "Medications"
            ).suggestion;
          this.autoSuggestionData = [];
          medicationSuggestion?.forEach((element) => {
            var doctorfavItem = response.body.find(
              (x) => x.moduleId == element.id
            );
            if (doctorfavItem) {
              var item = new CommonDropdownModel();
              var data = doctorfavItem.itemDetail;
              var jsondata = JSON.parse(data);
              var drugForm = this.drugformDataforSig.find(
                (x) => x.id == jsondata.drugForm
              ).displayName;
              var frequency = this.frequencyData?.find(
                (x) => x.id == jsondata.frequency
              ).frequencySynonymName;
              var intakeUnit = jsondata.intakeUnit;
              item.displayName =
                element.displayName +
                " ( " +
                intakeUnit +
                "" +
                " " +
                drugForm +
                " " +
                frequency +
                ")";
              item.id = element.id;
              this.autoSuggestionData.push(item);
            }
          });
        });
      setTimeout(() => {
        document.getElementById("myDropdown_").classList.toggle("show");
      }, 200);
    } else if (this.inputModuleName == "other order") {
      // var filter = new Filter();
      // filter.page = 1;
      // filter.perPage = 100;
      // this.doctorfavouriteService
      //   .getDoctorFavourites(
      //     filter,
      //     "",
      //     this.item.doctorId,
      //     this.inputModuleName
      //   )
      //   .then((response: any) => {
      //     var medicationSuggestion =
      //       this.patientConsultationSoapNotesService.aiSugessionAllData?.find(
      //         (x) => x.name == "Advice"
      //       ).suggestion;
      //     this.autoSuggestionData = [];
      //     medicationSuggestion?.forEach((element) => {
      //       var doctorfavItem = response.body.find(
      //         (x) => x.moduleId == element.id
      //       );
      //       if (doctorfavItem) {
      //         var item = new CommonDropdownModel();
      //         item.displayName = element.displayName;
      //         item.id = element.id;
      //         this.autoSuggestionData.push(item);
      //       }
      //     });
      //   });
      this.autoSuggestionData = [];
      setTimeout(() => {
        document.getElementById("myDropdown_").classList.toggle("show");
      }, 200);
    }
  }

  onselectvalue(event) {
    if (this.inputModuleName == "medication order") {
      this.item.filterSearchData = event.displayName;
      this.doctorfavouriteService
        .fetchOdata(
          "doctorId eq " + this.item.doctorId + " and moduleId eq " + event.id,
          "itemName,itemRemarks,moduleId,moduleName,itemDetail,CreatedAt"
        )
        .then((response: any) => {
          if (response) {
            response = response.sort(
              (a, b) =>
                new Date(b.CreatedAt).getTime() -
                new Date(a.CreatedAt).getTime()
            );
            let orderdetailModel = {} as OrderdetailModel;
            this.testPrice = 0;
            orderdetailModel.moduleName = response[0].ModuleName;
            orderdetailModel.moduleId = response[0].ModuleId;
            orderdetailModel.otherDetail = response[0].ItemName;

            if (response[0].ModuleName == "Drugs") {
              let medicationordermodel = {} as MedicationdetailsModel;
              medicationordermodel = JSON.parse(response[0].ItemDetail);
              var date = (medicationordermodel.startDateAndTime = new Date());
              medicationordermodel.startDateAndTime = date;
              medicationordermodel.unitPrice = this.testPrice;
              medicationordermodel.amount =
                medicationordermodel.totalQuantity *
                medicationordermodel.unitPrice;
              orderdetailModel.otherDetail =
                JSON.stringify(medicationordermodel);
              this.onSaveRecordFromQuicOrder(orderdetailModel);
            }
          }
        });
      setTimeout(() => {
        document.getElementById("myDropdown_").classList.remove("show");
      }, 500);
    } else if (this.inputModuleName == "other order") {
      this.item.filterSearchData = event.displayName;
      this.doctorfavouriteService
        .fetchOdata(
          "doctorId eq " + this.item.doctorId + " and moduleId eq " + event.id,
          "itemName,itemRemarks,moduleId,moduleName,itemDetail,CreatedAt"
        )
        .then((response: any) => {
          if (response) {
            response = response.sort(
              (a, b) =>
                new Date(b.CreatedAt).getTime() -
                new Date(a.CreatedAt).getTime()
            );
            let orderdetailModel = {} as OrderdetailModel;
            this.testPrice = 0;
            orderdetailModel.moduleName = response[0].ModuleName;
            orderdetailModel.moduleId = response[0].ModuleId;
            orderdetailModel.otherDetail = response[0].ItemName;
            if (response[0].ModuleName == "laboratory") {
              let medicationordermodel = {} as LabordersModel;
              medicationordermodel = JSON.parse(response[0].ItemDetail);
              var date = (medicationordermodel.startDateAndTime = new Date());
              medicationordermodel.startDateAndTime = date;
              medicationordermodel.frequency = medicationordermodel.frequency;
              medicationordermodel.priority = "ROUTINE";
              medicationordermodel.durationDays = 1;
              medicationordermodel.durationDays = 1;
              medicationordermodel.laboratory = this.laboratoryData[0]?.id;
              orderdetailModel.otherDetail =
                JSON.stringify(medicationordermodel);
              this.onSaveRecordFromQuicOrder(orderdetailModel);
            }
          }
        });
      setTimeout(() => {
        document.getElementById("myDropdown_").classList.remove("show");
      }, 500);
    }
  }

  deletePreinoiceByAppointmentInvestigationId(appointmentId, investigationId) {
    this.sharedservice
      .deletePreinvoiceByAppointmentInvestigation(
        appointmentId,
        investigationId
      )
      .then((response) => { });
  }

  patientConsultationSoapNoteSeqId(): any {
    return (
      this.item?.patientConsultationSoapNoteSeqId ??
      "00000000-0000-0000-0000-000000000000"
    );
  }
}
