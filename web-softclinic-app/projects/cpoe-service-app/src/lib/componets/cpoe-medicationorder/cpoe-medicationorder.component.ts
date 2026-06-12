import { Component, OnInit, ViewChild, AfterViewInit, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { OrdermasterModel, CommonMethod, CommonDropdownModel, FormValidationService, ResourceTranslationService, OrderdetailModel, TableComponent, TableActionColumn, Filter } from 'pck-general-components';
import { PatientorderdetailsComponent } from '../patientorder/patientorderdetails/patientorderdetails.component';
import { PatientConsultationSoapNotesModel } from '../../models/patient-consultation-soap-notes-model';
import { displayGridData, CommonDropdownWithCodeModel } from '../../models/ordermaster-model';
import { SharedService } from '../../services/shared.service';
import { PatientorderService } from '../../services/patientorder-service';
import { DoctorfavouriteService } from '../../services/doctorfavourite-service';
import { RejectedResponse } from 'pck-api';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { DatePipe, Location } from '@angular/common';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
  selector: 'cpoe-medicationorder',
  templateUrl: './cpoe-medicationorder.component.html',
  styleUrls: ['./cpoe-medicationorder.component.scss']
})
export class CpoeMedicationorderComponent implements OnInit, AfterViewInit {
  @ViewChild('patientorderdetail')
  public patientorderdetail: PatientorderdetailsComponent;

  // Pharmacy order keyboard navigation
  @ViewChild('medicineInput', { static: false })
  private medicineInputEl?: ElementRef<HTMLInputElement>;

  @ViewChild('signOrdersBtn', { static: false })
  private signOrdersBtnEl?: ElementRef<HTMLButtonElement>;

  @ViewChild('searchinstance', { static: false })
  private medicineTypeahead?: NgbTypeahead;

  @ViewChild('quantityInput', { static: false })
  private quantityInputEl?: ElementRef<HTMLInputElement>;

  @ViewChild('notesInput', { static: false })
  private notesInputEl?: ElementRef<HTMLInputElement>;

  // Lab order keyboard navigation (this is what `value=otherOrders` opens)
  @ViewChild('labInput', { static: false })
  private labInputEl?: ElementRef<HTMLInputElement>;

  @ViewChild('labAddBtn', { static: false })
  private labAddBtnEl?: ElementRef<HTMLButtonElement>;

  @ViewChild('signLabOrdersBtn', { static: false })
  private signLabOrdersBtnEl?: ElementRef<HTMLButtonElement>;

  @ViewChild('labSearchInstance', { static: false })
  private labTypeahead?: NgbTypeahead;

  pastOrdersData: any[] = [];
  labPastOrdersData: any[] = [];
  /** Requisition status list from lab API (general/enumsbytype/RequisitionStatus) for display. */
  requisitionStatusEnums: any[] = [];

  soapNoteData: PatientConsultationSoapNotesModel = new PatientConsultationSoapNotesModel();
  item: OrdermasterModel = new OrdermasterModel();
  patientOrderDetailsData: OrdermasterModel;
  inputModuleName: string = 'medication order';
  selectedTabIndex: number = 0;

  // Store patient display data separately
  patientDisplayName: string = '';
  patientDisplayCode: string = '';
  patientAgeGender: string = '';

  formGroup: FormGroup;
  drugList: CommonDropdownWithCodeModel[] = [];
  filterData: CommonDropdownWithCodeModel[] = [];
  favouriteData: CommonDropdownWithCodeModel;
  submitted = false;
  searchFailed = false;
  searching = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  tenantWiseItem: boolean = false;
  isStoreFound: boolean = false;
  tenantId: string;
  usertenantid: string;
  storeId: string = '';
  facilityId: string = '';
  Template: any;
  TemplateData: any;
  pendingMedicines: any[] = [];
  flagCount = 0;
  isSigningOrders = false;
  laboratoryData: any[] = [];

  // Past Orders properties
  departmentdata: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[] = [];
  prefixTypeData: any = [];
  StatusTypeData: any = [];
  VisitTypeData: any = [];
  timezoneData: any;
  configuarationData: any;

  // Filter properties
  requestNumberFilter: string = '';
  visitNumberFilter: string = '';

  /** Lab requisition print: show report in iframe on same page (no redirect / new tab). */
  labPrintUrl: string | null = null;
  showLabPrintModal = false;

  /** IPD lab report popup (DWB-style): ref populated for populateResultsTable. */
  private ipdLabReportWindow: Window | null = null;
  private readonly emptyGuid = '00000000-0000-0000-0000-000000000000';
  private readonly ipdLabFilePdfMap = new Map<string, { name: string; filePath: string; investigationName: string }>();
  private ipdInvestigationDisplayNameMap = new Map<string, string>();
  private ipdParameterDisplayNameMap = new Map<string, string>();
  private ipdUomDisplayNameMap = new Map<string, string>();

  /** Radiology report popup state (mirrors DWB soap-notes radiology print) */
  private ipdRadiologyReportWindow: Window | null = null;
  private radiologyPrintCityList: any[] = [];
  private radiologyPrintSpecialityData: any[] = [];
  private radiologyPrintFacilityData: any[] = [];
  private radiologyPrintPatientPatregi: any = null;
  private radiologyPrintHtmlString = '';
  private radiologyPrintFacilityRecord: any = null;
  private radiologyPrintSignatureDoctorUrl = '';

  toggleRow(row: any) {
    row.expanded = !row.expanded;
  }

  private convertUtcToIst(utcDateStr: string): Date {
    if (!utcDateStr) return null;
    // Ensure the string is treated as UTC by appending 'Z' if no timezone info
    let dateStr = utcDateStr;
    if (!dateStr.endsWith('Z') && !dateStr.includes('+') && !dateStr.includes('-', 10)) {
      dateStr += 'Z';
    }
    return new Date(dateStr);
  }

  constructor(
    private route: ActivatedRoute,
    private sharedService: SharedService,
    private patientorderService: PatientorderService,
    private commonMethod: CommonMethod,
    private formValidationService: FormValidationService,
    private translationService: ResourceTranslationService,
    private doctorfavouriteService: DoctorfavouriteService,
    private datepipe: DatePipe,
    private sanitizer: DomSanitizer,
    private location: Location
  ) { }

  goBack() {
    this.location.back();
  }

  ngOnInit() {
    this.initForm();

    // Get facilityId and tenantId from token at initialization
    this.tenantId = this.commonMethod.getTokenValue('TenantId');
    this.usertenantid = this.tenantId;

    // Preload laboratory list to populate lab id in otherDetail
    this.sharedService
      .getLaboratoryList("locationtypeId  eq 'LABORETORY'", "")
      .then((response: any) => {
        this.laboratoryData = response?.value || [];
      })
      .catch(() => {
        this.laboratoryData = [];
      });

    // Load storeId and facilityId from system settings
    const userId = this.commonMethod.getTokenValue('UserId');
    if (userId) {
      this.sharedService.getSystemSetting(userId).then((response) => {
        if (response) {
          this.storeId = response.storeId || '';
          this.facilityId = response.facilityId || '';
        }
      });
    }

    this.route.params.subscribe(params => {
      const appointmentId = params[0] || params['appointmentId'];
      const patientId = params[1] || params['patientId'];
      const crNo = params[2] || params['crNo'];
      const visitNumberId = params[3] || params['visitNumberId'];
      const isSummury = params[4] || params['isSummury'];
      const doctorId = params[5] || params['doctorId'];
      const visitTypeId = params[6] || params['visitTypeId'];
      const value = params[7] || params['value'];

      if (value === 'otherOrders') {
        this.selectedTabIndex = 1;
      }

      if (appointmentId && patientId) {
        this.loadPatientData(appointmentId, patientId, doctorId, visitTypeId, visitNumberId);
      }
    });

    this.loadPastOrdersData();
  }

  ngAfterViewInit() {
    setTimeout(() => {
      if (this.item.patientId) {
        this.loadPastOrders();
      }
    }, 500);
  }

  loadPastOrdersData() {
    Promise.all([
      this.sharedService.fetch_Enum_From_PatientService('Gender'),
      this.sharedService.fetch_Enum_From_BillingService('VisitTypeList'),
      this.sharedService.fetch_Enum_From_BillingService('StatusType'),
      this.sharedService.getprefix('', ''),
      this.sharedService.getDepartmentList('', ''),
      this.sharedService.getlocationList('', '')
    ]).then((responses: any) => {
      this.ganderdata = responses[0];
      this.VisitTypeData = responses[1];
      this.StatusTypeData = responses[2];
      this.prefixTypeData = responses[3].value;
      this.departmentdata = responses[4].value;
      this.clinicData = responses[5].value;
    });
  }

  // Lab Order properties
  labFormGroup: FormGroup;
  labSearching = false;
  labSearchFailed = false;
  labFilterData: any[] = [];
  pendingLabServices: any[] = [];
  labGrandTotal = 0;
  isSigningLabOrders = false;
  selectedLabService: any = null;
  // Prevent race between async rate calculation and clicking "Add"
  private labRateRequestId: number = 0;
  private latestLabRatePromise: Promise<number> | null = null;

  initForm() {
    this.formGroup = new FormGroup({
      medicine: new FormControl(''),
      quantity: new FormControl('', [Validators.required, Validators.min(1)]),
      notes: new FormControl('')
    });
    this.labFormGroup = new FormGroup({
      labService: new FormControl(''),
      labRate: new FormControl(0)
    });
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  onInputChange(value: string) {
    console.log("value", value);

    if (!value || value.trim() === "") {
      this.clearSearchResults();
    }
  }

  clearSearchResults() {
    /*  this.item.filterSearchData = ""; */
    this.item = { ...this.item, filterSearchData: "" };
  }

  filtersearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.filterData = [];
      }),
      switchMap((term) =>
        term === '' || term.toString().length < 3
          ? []
          : this.BindMasterData(term).then(() => {
            this.searchFailed = false;
            this.searching = false;
            return this.filterData;
          })
      )
    );

  // private bindDrugData(term: string): Promise<void> {
  //   return new Promise((resolve) => {
  //     this.drugList = [];
  //     Promise.all([
  //       this.sharedService.getDrugWithChild(term, false, true),
  //       this.sharedService.getDrugList(
  //         "startswith(tolower(name), '" + term + "') and itemtype eq 'IVFLUIDS' and Status eq 'ACTIVE'",
  //         "id,code,name"
  //       ),
  //       this.sharedService.getItemTenant(term)
  //     ]).then((responses: any) => {
  //       const drugMaster = responses[0] || [];
  //       const ivFluid = responses[1]?.value || [];
  //       const itemTenant = responses[2] || [];

  //       console.log("DATA Drug", itemTenant);


  //       // Add drugs from getDrugWithChild
  //       itemTenant.forEach((element: any) => {
  //         const drug = new CommonDropdownWithCodeModel();
  //         drug.id = element.inventoryId;
  //         drug.code = element.code;
  //         drug.name = element.name;
  //         drug.displayName = 'Drugs';
  //         this.drugList.push(drug);
  //       });

  //       // Add IV Fluids
  //       ivFluid.forEach((element: any) => {
  //         const mergeIVFluid = drugMaster.find((x) => x.inventoryId === element.id);
  //         if (mergeIVFluid) {
  //           const iv = new CommonDropdownWithCodeModel();
  //           iv.id = element.id;
  //           iv.code = element.code;
  //           iv.name = element.name;
  //           iv.displayName = 'IV Fluids';
  //           this.drugList.push(iv);
  //         }
  //       });

  //       // Add items from itmefilter API (itemTenant)
  //       drugMaster.forEach((element: any) => {
  //         // Check if not already added from drugMaster
  //         const existsInList = this.drugList.find((x) => x.id === element.itemId);
  //         console.log("added data", existsInList);

  //         if (!existsInList) {
  //           const drugItem = itemTenant.find((d) => d.inventoryId === element.itemId);
  //           if (drugItem) {
  //             const item = new CommonDropdownWithCodeModel();
  //             item.id = element.itemId;
  //             item.code = drugItem.code;
  //             item.name = element.name;
  //             item.displayName = 'Drugs';
  //             this.drugList.push(item);
  //           }
  //         }
  //       });

  //       resolve();
  //     });
  //   });
  // }

  /** Pharmacy getDrugfilter may return one row or wrapped payloads — always an array. */
  private normalizeDrugWithChildResults(raw: any): any[] {
    if (raw == null) {
      return [];
    }
    if (Array.isArray(raw)) {
      return raw;
    }
    if (Array.isArray(raw.value)) {
      return raw.value;
    }
    if (Array.isArray(raw.body)) {
      return raw.body;
    }
    if (raw.inventoryId != null || raw.InventoryId != null) {
      return [raw];
    }
    return [];
  }

  private drugInventoryId(d: any): string | null {
    const v = d?.inventoryId ?? d?.InventoryId;
    if (
      v == null ||
      String(v).toLowerCase() === "00000000-0000-0000-0000-000000000000"
    ) {
      return null;
    }
    return String(v);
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
        id: String(
          x.id ?? x.Id ?? x.inventoryId ?? x.InventoryId ?? "",
        ),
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
   * Generic-linked drugs may not appear in getItemTenant(name) — merge stock rows
   * narrowed by pharmacy drug inventory ids (same as order-item-detail / pharmacy POS).
   */
  private mergeMedicationStockFromGenericSearch(
    param: string,
    drugMaster: any,
    itemTenantData: any[],
  ): Promise<void> {
    const drugArr = this.normalizeDrugWithChildResults(drugMaster);
    const ids = [
      ...new Set(
        drugArr
          .map((d: any) => this.drugInventoryId(d))
          .filter((id): id is string => id != null && id !== ""),
      ),
    ];
    const itemIdsCsv = ids.length ? ids.join(",") : "";
    return this.sharedService
      .getStockSearch(param, itemIdsCsv)
      .catch(() => this.sharedService.getStockSearch(param))
      .then((stockRes: any) => {
        const stockRows = this.normalizeMedicationStockRows(stockRes);
        const existingIds = new Set(this.filterData.map((x) => String(x.id)));
        for (const row of stockRows) {
          const idStr = String(row.id);
          if (!idStr || existingIds.has(idStr)) {
            continue;
          }
          const drugItem = drugArr.find(
            (d: any) => this.drugInventoryId(d) === idStr,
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

  /**
   * Pharmacy getDrugfilter returns Name like: "Trade ( Generic 500 mg, ... )".
   * Keep tenant/inventory trade name but append the same generic block for dropdowns.
   */
  private medicationLabelWithGeneric(
    tradeName: string,
    drugFromPharmacy: any,
  ): string {
    const base = String(tradeName ?? "").trim();
    const pharmacyName = String(
      drugFromPharmacy?.name ?? drugFromPharmacy?.Name ?? "",
    ).trim();
    if (!pharmacyName) {
      return base;
    }
    const idx = pharmacyName.indexOf(" (");
    if (idx >= 0) {
      const genericSuffix = pharmacyName.slice(idx);
      return base ? base + genericSuffix : pharmacyName;
    }
    return base || pharmacyName;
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
            this.sharedService.getInvestigationList(
              "contains(tolower((name)),tolower('" + param + "'))",
              "id,Code,name,shortName"
            ),
            this.sharedService.getDrugMasterFilterList(
              "contains(tolower((name)),tolower('" + param + "'))",
              "InventoryId,Code,name"
            ),
            this.sharedService.getDrugList(
              "itemtype eq 'DRUGS' and " +
              "contains(tolower((name)),tolower('" +
              param +
              "'))",
              "id,code,name"
            ),
            this.sharedService.getDrugList(
              "itemtype eq 'IVFLUIDS' and  " +
              "contains(tolower((name)),tolower('" +
              param +
              "'))",
              "id,code,name"
            ),
            this.sharedService.getConsumableFilterList(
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
            this.doctorfavouriteService.DocFavouritesearchOtherOrderData(
              param,
              this.item.doctorId,
              "OtherOrder"
            ),
            this.sharedService.inventorysearchOtherOrderData(
              param,
              "OtherOrder"
            ),
            this.sharedService.investigationsearchOtherOrderData(param),
            this.sharedService.servicesearchOtherOrderData(param),
            this.sharedService.getTenantMaster(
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

            var itemTenantData = response[4].value;
            const favItem = response[0];
            favItem.forEach((favElement: any) => {
              current.favouriteData = new CommonDropdownWithCodeModel();
              current.favouriteData.name =
                favElement.itemName + " (" + favElement.itemRemarks + ")";
              current.favouriteData.id = favElement.moduleId;
              current.favouriteData.displayName = favElement.moduleName;
              current.favouriteData.isFavourite = true;
              current.favouriteData.favouriteModel = JSON.parse(
                favElement.itemDetail
              );
              if (favElement.tenantId != "00000000-0000-0000-0000-000000000000"
              ) {
                current.favouriteData.isColor = true;
                current.favouriteData.isDrug = true;
              }
              current.filterData.push(current.favouriteData);
            });

            const consumable = response[1];
            consumable.forEach((element: CommonDropdownWithCodeModel) => {
              element.displayName = "Consumable";
              current.filterData.push(element);
            });

            const lab = response[2];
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

            const otherServices = response[3];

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
              this.sharedService.getDrugWithChild(
                param,
                false,
                this.isStoreFound
              ),
              this.sharedService.getDrugList(
                "startswith(tolower(name), '" +
                param +
                "')" +
                " and itemtype eq 'IVFLUIDS' and tenantId eq " +
                this.tenantId,
                "id,code,name"
              ),
              // this.sharedService.getTenantMaster(
              //   "tenantId eq " + this.usertenantid,
              //   " id,name,displayName,itemId",
              //   false
              // ),
              //this.sharedService.getTenantMaster()
              this.sharedService.getItemTenant(param, this.storeId, this.facilityId),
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
              const drugMaster = current.normalizeDrugWithChildResults(
                response[1],
              );
              const favItem = response[0];

              favItem.forEach((favElement: any) => {
                current.favouriteData = new CommonDropdownWithCodeModel();
                const tenantItem = itemTenantData.find(
                  (item) => item.itemId == favElement.ModuleId
                );

                const drugFromFav = drugMaster.find(
                  (element) =>
                    current.drugInventoryId(element) ===
                    String(favElement.ModuleId),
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

              itemTenantData.forEach((tenantItem) => {
                // Skip if this item already exists as a favorite
                const existsAsFavorite = current.filterData.some(
                  (existing) =>
                    existing.id === tenantItem.itemId &&
                    existing.isFavourite === true
                );

                if (!existsAsFavorite) {
                  const drugItem = drugMaster.find(
                    (element) =>
                      current.drugInventoryId(element) ===
                      String(tenantItem.itemId),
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
                  (x) =>
                    current.drugInventoryId(x) === String(element.id),
                );
                if (mergeIVFluid) {
                  element.displayName = "IV Fluids";
                  current.filterData.push(element);
                }
              });
              return current
                .mergeMedicationStockFromGenericSearch(
                  param,
                  drugMaster,
                  itemTenantData,
                )
                .then(() => {
                  current.filterData.sort((a, b) => {
                    const aNameLower = a.name.toLowerCase();
                    const bNameLower = b.name.toLowerCase();
                    const searchLower = param.toLowerCase();

                    const aExact = aNameLower === searchLower ? 0 : 1;
                    const bExact = bNameLower === searchLower ? 0 : 1;
                    if (aExact !== bExact) return aExact - bExact;

                    const aStarts = aNameLower.startsWith(searchLower) ? 0 : 1;
                    const bStarts = bNameLower.startsWith(searchLower) ? 0 : 1;
                    if (aStarts !== bStarts) return aStarts - bStarts;

                    return aNameLower.localeCompare(bNameLower);
                  });
                });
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
              this.sharedService.getDrugWithChild(
                param,
                false,
                this.isStoreFound
              ),
              this.sharedService.getDrugList(
                "startswith(tolower(name), '" +
                param +
                "')" +
                " and itemtype eq 'IVFLUIDS'",
                "id,code,name"
              ),
              this.sharedService.getItemTenant(param, this.storeId, this.facilityId),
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
              const drugMaster = current.normalizeDrugWithChildResults(
                response[1],
              );
              const favItem = response[0];

              favItem.forEach((favElement: any) => {
                current.favouriteData = new CommonDropdownWithCodeModel();
                const tenantItem = itemTenantData.find(
                  (item) => item.itemId == favElement.ModuleId
                );

                const drugFromFav = drugMaster.find(
                  (element) =>
                    current.drugInventoryId(element) ===
                    String(favElement.ModuleId),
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

              itemTenantData.forEach((tenantItem) => {
                const existsAsFavorite = current.filterData.some(
                  (existing) =>
                    existing.id === tenantItem.itemId &&
                    existing.isFavourite === true
                );

                if (!existsAsFavorite) {
                  const drugItem = drugMaster.find(
                    (element) =>
                      current.drugInventoryId(element) ===
                      String(tenantItem.itemId),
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
                    data.isColor =
                      tenantItem.tenantId !=
                      "00000000-0000-0000-0000-000000000000";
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
                  (x) =>
                    current.drugInventoryId(x) === String(element.id),
                );
                if (mergeIVFluid) {
                  element.displayName = "IV Fluids";
                  current.filterData.push(element);
                }
              });
              return current
                .mergeMedicationStockFromGenericSearch(
                  param,
                  drugMaster,
                  itemTenantData,
                )
                .then(() => {
                  current.filterData.sort((a, b) => {
                    const aNameLower = a.name.toLowerCase();
                    const bNameLower = b.name.toLowerCase();
                    const searchLower = param.toLowerCase();

                    const aExact = aNameLower === searchLower ? 0 : 1;
                    const bExact = bNameLower === searchLower ? 0 : 1;
                    if (aExact !== bExact) return aExact - bExact;

                    const aStarts = aNameLower.startsWith(searchLower) ? 0 : 1;
                    const bStarts = bNameLower.startsWith(searchLower) ? 0 : 1;
                    if (aStarts !== bStarts) return aStarts - bStarts;

                    return aNameLower.localeCompare(bNameLower);
                  });
                });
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

  onMedicineSelect(event) {
    if (event && event.item) {
      // Store the selected medicine item in the form control
      this.formGroup.patchValue({
        medicine: event.item
      });
      // UX: If selection happened via Enter on typeahead, move to next field immediately
      this.focusQuantityInput();
    }
  }




  loadPatientData(appointmentId: string, patientId: string, doctorId: string, visitTypeId: string, visitNumberId: string) {
    this.sharedService.getPatientregistration(patientId).then(patient => {

      this.soapNoteData.patientId = patientId;
      this.soapNoteData.appointmentId = appointmentId;
      this.soapNoteData.doctorId = doctorId;
      this.soapNoteData.visitTypeId = visitTypeId;
      this.soapNoteData.visitNumberId = visitNumberId;
      this.soapNoteData.firstName = patient['patregi'].firstName;
      this.soapNoteData.middleName = patient['patregi'].middleName;
      this.soapNoteData.lastName = patient['patregi'].lastName;
      this.soapNoteData.dob = patient['patregi'].dob;
      this.soapNoteData.gender = patient['patregi'].gender;
      this.soapNoteData.mobileNo = patient['patientContactDetail'].mobileNo;
      this.soapNoteData.facilityId = patient.facilityId || this.commonMethod.getTokenValue('FacilityId');

      // Create new object reference to trigger change detection
      this.item = Object.assign({}, this.item, {
        patientId: patientId,
        appointmentId: appointmentId,
        doctorId: doctorId,
        visitTypeId: visitTypeId,
        visitNumberId: visitNumberId,
        orderFrom: 'REQUEST',
        entryFrom: 'SOFTCLINICGENX',
        facilityId: patient.facilityId || this.commonMethod.getTokenValue('FacilityId'),
        tenantId: this.tenantId,
        firstName: patient['patregi'].firstName,
        middleName: patient['patregi'].middleName,
        lastName: patient['patregi'].lastName,
        dob: patient['patregi'].dob,
        gender: patient['patregi'].gender,
        mobileNo: patient['patientContactDetail'].mobileNo,
        organisationId: patient.organisationId,
        organizationName: patient.organizationName
      });

      // Store display data separately
      this.patientDisplayName = (patient['patregi'].firstName + ' ' + (patient['patregi'].middleName || '') + ' ' + (patient['patregi'].lastName || '')).trim();
      this.patientDisplayCode = patient['patregi'].code;
      this.patientAgeGender = this.commonMethod.CalculateAgeGender(patient['patregi'].dob, patient['patregi'].gender, true);

      this.loadOrderDetails();

      // Load past orders for the selected patient
      console.log('Patient data loaded, scheduling past orders load');
      setTimeout(() => {
        this.loadPastOrders();
      }, 1000);
    });
  }

  loadOrderDetails() {
    this.patientorderService.getOrderByPatientIdVisitNumber(
      this.item.patientId,
      this.item.appointmentId,
      'Pending'
    ).then(response => {
      if (response) {
        const existingFacilityId = this.item.facilityId;
        const existingTenantId = this.item.tenantId;
        const existingOrderFrom = this.item.orderFrom;
        const existingEntryFrom = this.item.entryFrom;
        const existingPatientData = Object.assign({}, this.item);

        this.patientOrderDetailsData = response;

        if (response.id) {
          // Create new object reference to trigger change detection
          this.item = Object.assign({}, response, existingPatientData, {
            facilityId: response.facilityId || existingFacilityId,
            tenantId: response.tenantId || existingTenantId,
            orderFrom: response.orderFrom || existingOrderFrom,
            entryFrom: response.entryFrom || existingEntryFrom
          });
        }

        if (this.patientorderdetail) {
          this.patientorderdetail.tableComponent?.refresh();
        }
      }
    });
  }

  editRecord(row: displayGridData) {
    if (this.patientorderdetail) {
      this.patientorderdetail.redirectToEdit(row);
    }
  }

  deleteRecord(row: displayGridData) {
    if (this.patientorderdetail) {
      this.patientorderdetail.deleteItem(row);
    }
  }

  onSetFavouriteRecord() {
    if (this.patientorderdetail) {
      this.patientorderdetail.tableComponent?.refresh();
    }
  }

  addMedicine() {
    this.submitted = true;
    this.formGroup.markAllAsTouched();

    const medicine = this.formGroup.value.medicine;
    const quantity = this.formGroup.value.quantity;

    if (!medicine || !medicine.id || !quantity || quantity < 1) {
      this.formValidationService.showFailerToast('Please select medicine and enter quantity');
      return;
    }

    const pendingMedicine = {
      id: medicine.id,
      name: medicine.name,
      quantity: quantity,
      notes: this.formGroup.value.notes || '',
      moduleName: medicine.displayName || 'Drugs'
    };

    this.pendingMedicines.push(pendingMedicine);
    this.formGroup.reset();
    this.submitted = false;
  }

  addMedicineAndRefocus(): void {
    const before = this.pendingMedicines.length;
    this.addMedicine();
    if (this.pendingMedicines.length > before) {
      this.focusMedicineInput();
    }
  }

  onPharmacyEnter(event: KeyboardEvent): void {
    // If typeahead popup is open, allow Enter to select a suggestion.
    if (this.medicineTypeahead?.isPopupOpen?.()) {
      return;
    }

    const active = document.activeElement as HTMLElement | null;
    const medicineEl = this.medicineInputEl?.nativeElement ?? null;
    const qtyEl = this.quantityInputEl?.nativeElement ?? null;
    const notesEl = this.notesInputEl?.nativeElement ?? null;

    // Sequential "Enter" behavior: Medicine -> Quantity -> Notes -> Add
    if (active && medicineEl && active === medicineEl) {
      event.preventDefault();
      this.focusQuantityInput();
      return;
    }
    if (active && qtyEl && active === qtyEl) {
      event.preventDefault();
      this.focusNotesInput();
      return;
    }
    if (active && notesEl && active === notesEl) {
      event.preventDefault();
      this.addMedicineAndRefocus();
      return;
    }

    event.preventDefault();
    this.addMedicineAndRefocus();
  }

  onAddButtonTab(event: KeyboardEvent): void {
    if ((event as any)?.shiftKey) {
      return;
    }
    event.preventDefault();
    this.signOrdersBtnEl?.nativeElement?.focus();
  }

  private focusMedicineInput(): void {
    setTimeout(() => {
      const el = this.medicineInputEl?.nativeElement;
      if (!el) return;
      el.focus();
      // Make re-entry faster for keyboard users.
      try {
        el.select?.();
      } catch {
        // ignore
      }
    }, 0);
  }

  private focusQuantityInput(): void {
    setTimeout(() => {
      const el = this.quantityInputEl?.nativeElement;
      if (!el) return;
      el.focus();
      try {
        el.select?.();
      } catch {
        // ignore
      }
    }, 0);
  }

  private focusNotesInput(): void {
    setTimeout(() => {
      const el = this.notesInputEl?.nativeElement;
      if (!el) return;
      el.focus();
      try {
        el.select?.();
      } catch {
        // ignore
      }
    }, 0);
  }

  async addLabServiceAndRefocus(): Promise<void> {
    const before = this.pendingLabServices.length;
    await this.addLabService();
    if (this.pendingLabServices.length > before) {
      this.focusLabInput();
    }
  }

  onLabEnter(event: KeyboardEvent): void {
    // If typeahead popup is open, allow Enter to select a suggestion.
    if (this.labTypeahead?.isPopupOpen?.()) {
      return;
    }
    const active = document.activeElement as HTMLElement | null;
    const labEl = this.labInputEl?.nativeElement ?? null;
    if (active && labEl && active === labEl) {
      event.preventDefault();
      this.focusLabAddButton();
      return;
    }
    event.preventDefault();
    void this.addLabServiceAndRefocus();
  }

  onLabAddButtonTab(event: KeyboardEvent): void {
    if ((event as any)?.shiftKey) {
      return;
    }
    event.preventDefault();
    this.signLabOrdersBtnEl?.nativeElement?.focus();
  }

  private focusLabInput(): void {
    setTimeout(() => {
      const el = this.labInputEl?.nativeElement;
      if (!el) return;
      el.focus();
      try {
        el.select?.();
      } catch {
        // ignore
      }
    }, 0);
  }

  private focusLabAddButton(): void {
    setTimeout(() => {
      this.labAddBtnEl?.nativeElement?.focus();
    }, 0);
  }

  removeMedicine(index: number) {
    this.pendingMedicines.splice(index, 1);
  }

  editMedicine(index: number) {
    const medicine = this.pendingMedicines[index];
    this.formGroup.patchValue({
      medicine: { id: medicine.id, name: medicine.name, displayName: medicine.moduleName },
      quantity: medicine.quantity,
      notes: medicine.notes
    });
    this.pendingMedicines.splice(index, 1);
  }

  printOrders() {
    if (this.pendingMedicines.length === 0) {
      this.formValidationService.showFailerToast('No medicines to print');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    const currentDate = new Date();
    const formattedDate = this.datepipe.transform(currentDate, 'dd/MM/yyyy');
    const formattedTime = this.datepipe.transform(currentDate, 'hh:mm a');

    let medicineRows = '';
    this.pendingMedicines.forEach((med, index) => {
      medicineRows += `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${index + 1}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${med.name}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${med.quantity}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${med.notes || '-'}</td>
        </tr>
      `;
    });

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Medication Order - ${this.patientDisplayName}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #000;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #4267B2;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            color: #4267B2;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            font-size: 14px;
            color: #666;
          }
          .section {
            margin-bottom: 20px;
          }
          .section-title {
            font-weight: bold;
            font-size: 16px;
            color: #4267B2;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 10px;
          }
          .info-row {
            display: flex;
            margin-bottom: 8px;
          }
          .info-label {
            font-weight: bold;
            width: 150px;
            color: #333;
          }
          .info-value {
            color: #666;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          th {
            background-color: #4267B2;
            color: white;
            padding: 10px;
            text-align: left;
            border: 1px solid #ddd;
          }
          td {
            padding: 8px;
            border: 1px solid #ddd;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
          }
          .signature {
            margin-top: 60px;
            text-align: right;
          }
          .signature-line {
            border-top: 1px solid #000;
            width: 200px;
            margin-left: auto;
            margin-top: 50px;
          }
          .print-btn {
            background-color: #4267B2;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            margin-bottom: 20px;
          }
          .print-btn:hover {
            background-color: #5578C7;
          }
        </style>
      </head>
      <body>
        <button class="print-btn no-print" onclick="window.print()">Print</button>
        
        <div class="header">
          <h1>MEDICATION ORDER</h1>
          <p>Date: ${formattedDate} | Time: ${formattedTime}</p>
        </div>

        <div class="section">
          <div class="section-title">Patient Information</div>
          <div class="info-row">
            <div class="info-label">Patient Name:</div>
            <div class="info-value">${this.patientDisplayName || this.item.firstName + ' ' + (this.item.middleName || '') + ' ' + (this.item.lastName || '')}</div>
          </div>
          <div class="info-row">
            <div class="info-label">CR Number:</div>
            <div class="info-value">${this.patientDisplayCode || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Age/Gender:</div>
            <div class="info-value">${this.patientAgeGender || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Visit Number:</div>
            <div class="info-value">${this.item.visitNumberId || '-'}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Prescribed Medications</div>
          <table>
            <thead>
              <tr>
                <th style="width: 50px;">S.No</th>
                <th>Medicine Name</th>
                <th style="width: 100px; text-align: center;">Quantity</th>
                <th>Instructions</th>
              </tr>
            </thead>
            <tbody>
              ${medicineRows}
            </tbody>
          </table>
        </div>

        <div class="footer">
        
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  }

  signOrders() {
    if (this.isSigningOrders) return;
    if (this.pendingMedicines.length === 0) {
      this.formValidationService.showFailerToast('Please add at least one medicine');
      return;
    }
    this.isSigningOrders = true;

    setTimeout(() => {
      if (!this.item.patientId || !this.item.visitNumberId) {
        this.formValidationService.showFailerToast('Patient information is required');
        return;
      }

      // CRITICAL: Ensure facilityId is set from patient data or token
      if (!this.item.facilityId || this.item.facilityId === '00000000-0000-0000-0000-000000000000') {
        this.item.facilityId = this.soapNoteData.facilityId || this.commonMethod.getTokenValue('FacilityId');
      }
      if (!this.item.tenantId || this.item.tenantId === '00000000-0000-0000-0000-000000000000') {
        this.item.tenantId = this.tenantId;
      }
      if (!this.item.orderFrom) {
        this.item.orderFrom = 'REQUEST';
      }
      if (!this.item.entryFrom) {
        this.item.entryFrom = 'SOFTCLINICGENX';
      }

      this.item.status = 'ACTIVE';
      this.item.orderStatus = 'Signed';
      this.item.orderDate = this.datepipe.transform(new Date(), 'yyyy-MM-dd');
      this.item.orderTime = this.datepipe.transform(this.item.orderDate, 'hh:mm');

      // Get soapNotes from shared service (like order-item-detail)
      this.sharedService.patienConsultationSoapNoteModel.subscribe((modelData) => {
        if (modelData) {
          this.item.patientConsultationSoapNotes = modelData;
        }
      });
      if (!this.item.patientConsultationSoapNotes) {
        this.soapNoteData.isGenerateNewRoundNote = false;
        this.soapNoteData.isSigned = false;
        this.soapNoteData.serialized = false;
        this.item.patientConsultationSoapNotes = this.soapNoteData;
      }
      // Ensure all string fields are not null
      const mSoap = this.item.patientConsultationSoapNotes;
      mSoap.patientId = mSoap.patientId || this.item.patientId;
      mSoap.doctorId = mSoap.doctorId || this.item.doctorId;
      mSoap.facilityId = mSoap.facilityId || this.item.facilityId;
      mSoap.appointmentId = mSoap.appointmentId || this.item.appointmentId;
      mSoap.visitTypeId = mSoap.visitTypeId || this.item.visitTypeId || '';
      mSoap.visitNumberId = mSoap.visitNumberId || this.item.visitNumberId || '';
      mSoap.firstName = mSoap.firstName || this.item.firstName || '';
      mSoap.middleName = mSoap.middleName || this.item.middleName || '';
      mSoap.lastName = mSoap.lastName || this.item.lastName || '';
      mSoap.gender = mSoap.gender || this.item.gender || '';
      mSoap.mobileNo = mSoap.mobileNo || this.item.mobileNo || '';
      mSoap.address = mSoap.address || '';
      mSoap.displayCode = mSoap.displayCode || this.patientDisplayCode || '';
      mSoap.doctorName = mSoap.doctorName || '';
      mSoap.age = mSoap.age || '';
      mSoap.emailId = mSoap.emailId || '';

      mSoap.CrNo = mSoap.CrNo || this.patientDisplayCode || '';
      mSoap.motherCrNo = mSoap.motherCrNo || '';
      mSoap.imagePath = mSoap.imagePath || '';
      mSoap.templateId = mSoap.templateId || undefined;
      mSoap.soapNoteType = mSoap.soapNoteType || '';
      mSoap.statusDisplay = mSoap.statusDisplay || '';
      (mSoap as any).portletsIds = (mSoap as any).portletsIds || '';
      (mSoap as any).portletDetails = (mSoap as any).portletDetails || [];
      if (mSoap.id) mSoap.id = undefined;

      if (!this.item.orderdetails) {
        this.item.orderdetails = [];
      }

      this.pendingMedicines.forEach(med => {
        const orderDetail = new OrderdetailModel();
        orderDetail.moduleId = med.id;
        orderDetail.moduleName = med.moduleName;
        orderDetail.deleteflag = this.flagCount++;
        orderDetail.iseditmode = false;

        const medicationDetail = {
          freeTextSig: med.notes || '',
          totalQuantity: med.quantity,
          startDateAndTime: new Date(),
          specialInstructions: med.notes || ''
        };

        orderDetail.otherDetail = JSON.stringify(medicationDetail);
        this.item.orderdetails.push(orderDetail);
      });

      if (this.item.orderdetails.length > 0) {
        if (this.item.id) {
          this.item.orderdetails.forEach((element: OrderdetailModel) => {
            element.orderId = this.item.id;
          });
          this.patientorderService.update(this.item).then(
            () => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate('Common.UpdateMsg')
              );
              this.item.orderdetails = [];
              this.pendingMedicines = [];
              this.isSigningOrders = false;
              this.loadOrderDetails();
              setTimeout(() => { this.loadPastOrders(); }, 2000);
            },
            (rejected: RejectedResponse) => {
              this.isSigningOrders = false;
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            }
          );
        } else {
          this.patientorderService.create(this.item).then(
            (response) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate('Common.SaveMsg')
              );
              this.item.orderdetails = [];
              this.pendingMedicines = [];
              this.isSigningOrders = false;
              this.loadOrderDetails();
              setTimeout(() => { this.loadPastOrders(); }, 2000);
            },
            (rejected: RejectedResponse) => {
              this.isSigningOrders = false;
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            }
          );
        }
      }
    }, 1);
  }

  get f() {
    return this.formGroup.controls;
  }

  onTabChange(event: any) {
    // Tab change handler
  }

  // ===== Lab Order Methods =====

  labFormatter = (value: any) => value.name ? value.name : value;

  getDetailServiceTypeName(d: any): string {
    debugger
    const name = d?.serviceGroupName;
    if (name) return String(name).trim();
    return '';
  }

  private async enrichLabDetailServiceGroupNames(labRows: any[]): Promise<void> {
    const missingRows: Array<{ dtl: any }> = [];
    (labRows || []).forEach((row: any) => {
      (row.requisitionorderEntryDtl || []).forEach((dtl: any) => {
        if (!dtl.serviceGroupName && dtl.serviceGroupId && dtl.serviceGroupId !== this.emptyGuid) {
          missingRows.push({ dtl });
        }
      });
    });
    if (!missingRows.length) return;

    try {
      const data = await this.sharedService.getServicesList("type eq 'servicegroup'", '');
      const nameMap = new Map<string, string>();
      (data?.value || []).forEach((sg: any) => {
        if (sg?.id) {
          nameMap.set(String(sg.id).toLowerCase(), sg.displayName || sg.name || '');
        }
      });
      missingRows.forEach(({ dtl }) => {
        const name = nameMap.get(String(dtl.serviceGroupId).toLowerCase());
        if (name) dtl.serviceGroupName = name;
      });
    } catch {
      /* optional enrichment — non-blocking */
    }
  }

  getLabRequisitionStatusText(status: any): string {
    if (status == null) return '';
    const raw = String(status).trim();
    if (!raw) return '';
    const norm = (s: string) => s.toUpperCase().replace(/\s+/g, '').replace(/[_-]/g, '');
    const key = norm(raw);
    if (this.requisitionStatusEnums && this.requisitionStatusEnums.length) {
      const found = this.requisitionStatusEnums.find(
        (e: any) => norm(String(e.id || e.name || e.code || '')) === key
      );
      if (found) return (found.displayName ?? found.name ?? found.id ?? raw) as string;
    }
    const map: Record<string, string> = {
      SAMPLERECEIVED: 'Sample Received', RECEIVED: 'Sample Received',
      SAMPLECOLLECTED: 'Sample Collected', COLLECTED: 'Sample Collected',
      // lab-requisitions treats SAMPLEACCEPTED like "Sample Received"
      SAMPLEACCEPTED: 'Sample Received', ACCEPTED: 'Sample Received',
      PARTIALSAMPLERECEIVED: 'Partial Sample Received',
      PARTIALSAMPLEACCEPTED: 'Sample Collected',
      RESULTENTERED: 'Result Entered', ENTERED: 'Result Entered',
      RESULTCERTIFIED: 'Result Certified', CERTIFIED: 'Result Certified',
      PRINTED: 'Printed', RESULTPRINTED: 'Printed',
      SIGNED: 'Signed', PENDING: 'Pending', ORDERED: 'Ordered'
    };
    return map[key] || raw;
  }

  getLabRequisitionRowColor(status: any): string {
    if (!status) return '';
    const key = String(status).toUpperCase().replace(/\s+/g, '').replace(/[_-]/g, '');
    const map: Record<string, string> = {
      PRINTED: 'resultprinted', RESULTPRINTED: 'resultprinted',
      RESULTCERTIFIED: 'resultcertified', CERTIFIED: 'resultcertified',
      RESULTENTERED: 'resultentered', ENTERED: 'resultentered',
      SAMPLEACCEPTED: 'samplereceived', PARTIALSAMPLEACCEPTED: 'samplereceived',
      SAMPLERECEIVED: 'samplereceived', ACCEPTED: 'samplereceived',
      SAMPLECOLLECTED: 'samplecollected', COLLECTED: 'samplecollected'
    };
    return map[key] || '';
  }

  private isDefaultDateTime(value: any): boolean {
    if (!value) return true;
    const raw = String(value).trim();
    return raw === '' || raw === '0001-01-01T00:00:00' || raw === '0001-01-01T00:00:00.0000000';
  }

  private combineOrderDateTime(orderDate: any, orderTime: any): Date | null {
    if (!orderDate) return null;
    try {
      const d = new Date(orderDate);
      if (orderTime) {
        const parts = String(orderTime).split(':');
        if (parts.length >= 2) {
          d.setHours(Number(parts[0]) || 0, Number(parts[1]) || 0, parts.length >= 3 ? Number(parts[2]) || 0 : 0, 0);
        }
      }
      return d;
    } catch {
      return new Date(orderDate);
    }
  }

  jsEncode(param: string): string {
    return param != null ? encodeURIComponent(param) : '';
  }

  private resolveRequisitionSampleStatus(req: any): string {
    const direct = req?.reqStatus ?? req?.requisitionStatus ?? req?.status;
    if (direct) return String(direct);
    const dtl = req?.requisitionorderEntryDtl ?? req?.requisitionOrderEntryDtl ?? [];
    const statuses = Array.isArray(dtl) ? dtl.map((x: any) => x?.requisitionStatus ?? x?.reqStatus).filter(Boolean) : [];
    const has = (s: string) => statuses.some((x: any) => String(x).toUpperCase() === s);
    if (has('PRINTED')) return 'PRINTED';
    if (has('RESULTCERTIFIED')) return 'RESULTCERTIFIED';
    if (has('RESULTENTERED')) return 'RESULTENTERED';
    if (has('SAMPLEACCEPTED')) return 'SAMPLEACCEPTED';
    if (has('SAMPLECOLLECTED')) return 'SAMPLECOLLECTED';
    if (has('SAMPLERECEIVED')) return 'SAMPLERECEIVED';
    return '';
  }

  labFilterSearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => { this.labFilterData = []; }),
      switchMap((term) =>
        !term || term.length < 3 ? [] :
          this.bindLabData(term).then(() => {
            this.labSearchFailed = false;
            this.labSearching = false;
            return this.labFilterData;
          })
      )
    );

  private bindLabData(term: string): Promise<void> {
    this.labSearching = true;
    return new Promise((resolve) => {
      this.sharedService.investigationsearchOtherOrderData(term).then((response: any) => {
        this.labFilterData = (response || []).map((item: any) => ({
          id: item.id, name: item.name, code: item.code,
          serviceCode: item.serviceCode, serviceGroupName: item.serviceGroupName,
          serviceGroupId: item.serviceGroupId
        }));
        resolve();
      }).catch(() => { this.labSearchFailed = true; resolve(); });
    });
  }

  /**
   * Resolve lab rate for a service (same logic as order-item-detail / bill adjustment):
   * - If tenant tariffType is not 'tariff', use standardTariff (self rate).
   * - If tariff: get patient organisationId (INPATIENT from admission, OUTPATIENT from appointment).
   *   If self-pay (baseRateOrganization) or no organisation, use standardTariff.
   *   Else get organisation rate plan and match by serviceId + bill class; fallback to standardTariff.
   */
  private async getLabRateForService(item: { id: string; serviceCode?: string }): Promise<number> {
    const toNumber = (v: any): number => {
      const n = Number(v);
      return Number.isFinite(n) ? n : 0;
    };
    const pick = (...vals: any[]): any => vals.find((v) => v !== undefined && v !== null);
    const readStandardTariff = (svc: any): number => {
      if (!svc) return 0;
      // Handle different casing/shape variations seen across APIs
      const std =
        pick(
          svc?.serviceTenantMaster?.serviceTariff?.standardTariff,
          svc?.serviceTenantMaster?.serviceTariff?.standardtariff,
          svc?.serviceTenantMaster?.serviceTariff?.StandardTariff,
          svc?.serviceTariff?.standardTariff,
          svc?.serviceTariff?.standardtariff,
          svc?.serviceTariff?.StandardTariff,
          svc?.serviceTenantMaster?.serviceTariff?.standardTariff,
          svc?.serviceTenantMaster?.serviceTariff?.standardtariff
        );
      return toNumber(std);
    };
    const fallbackToStandard = async (
      svc: any,
      serviceId: string | null,
      serviceCode: string | null
    ): Promise<number> => {
      const fromSvc = readStandardTariff(svc);
      if (fromSvc > 0) return fromSvc;

      // NEVER use svc.price for self-pay; it can reflect organisation/tenant pricing.
      // If standard tariff is missing in getbycode response, fetch service master and use its standardTariff.
      const tryIds = [serviceId, serviceCode].filter(Boolean) as string[];
      for (const id of tryIds) {
        try {
          const s = await this.sharedService.getService(id);
          const std = readStandardTariff(s);
          if (std > 0) return std;
        } catch { }
      }
      return 0;
    };

    let serviceCode = item.serviceCode;
    if (!serviceCode && item.id) {
      try {
        const inv = await this.sharedService.getinvestigation(item.id);
        serviceCode = inv?.serviceCode ?? item.id;
      } catch {
        serviceCode = item.id;
      }
    }
    if (!serviceCode) return 0;

    // IMPORTANT: Bill-adjustment uses `getService(serviceId)` and reads `serviceTariff.standardTariff`.
    // For lab search items, `serviceCode` is the Service Master id. Use that as the primary source of standard tariff.
    let svcResponse: any = null;
    try {
      svcResponse = await this.sharedService.getlaboretoryPriceFromService(serviceCode);
    } catch {
      svcResponse = null;
    }

    const serviceIdForPlan = svcResponse?.id ?? item.serviceCode ?? item.id;
    // Prefer service master standardTariff (same as billing adjustment).
    let standardTariff = 0;
    try {
      const svcMaster = await this.sharedService.getService(serviceIdForPlan);
      standardTariff = readStandardTariff(svcMaster);
    } catch {
      standardTariff = 0;
    }
    if (!standardTariff || standardTariff <= 0) {
      standardTariff = await fallbackToStandard(svcResponse, serviceIdForPlan, serviceCode);
    }

    const tenantId = this.tenantId || this.usertenantid;
    if (!tenantId) return standardTariff;

    // ACLType rule: only ADVANCED tenants should use organisation/insured pricing logic.
    const aclType = (this.commonMethod.getTokenValue('ACLType') || '').toString().toUpperCase();
    if (aclType !== 'ADVANCED') {
      return standardTariff;
    }

    let businessAccount: any;
    try {
      businessAccount = await this.sharedService.getBussinessAcctountDetailsByTenantId(tenantId);
    } catch {
      return standardTariff;
    }
    if (businessAccount?.tariffType?.toLowerCase() !== 'tariff') return standardTariff;

    let orgList: any[] = [];
    try {
      const orgRes = await this.sharedService.getorganizations('', '*');
      orgList = orgRes?.value ?? orgRes ?? [];
    } catch {
      return standardTariff;
    }
    const selfOrg = Array.isArray(orgList) ? orgList.find((o: any) => o.baseRateOrganization) : null;
    const visitType = (this.soapNoteData?.visitTypeId || (this.item as any)?.visitTypeId || '').toString().toUpperCase();
    let organisationId: string | null = null;
    let sponsorType: string | null = null;
    let admissiondata: any = null;

    if (visitType === 'INPATIENT' && this.item?.appointmentId) {
      try {
        admissiondata = await this.sharedService.getDirectAdmissionById(this.item.appointmentId);
        const elig = admissiondata?.admissionEligibility;
        if (elig && elig.length) {
          organisationId = elig[0]?.organisationId ?? null;
          sponsorType = elig[0]?.sponsorType ?? null;
        }
      } catch { }
    } else if (this.item?.appointmentId) {
      try {
        const appt = await this.sharedService.getAppointment(this.item.appointmentId);
        organisationId = appt?.patienteligibilitydetailModel?.organisationId ?? null;
        sponsorType = appt?.patienteligibilitydetailModel?.sponsorType ?? null;
      } catch { }
    }

    // Billing-adjustment behavior:
    // - In tariff mode, if patient organisationId is missing/empty, it falls back to baseRateOrganization
    // - Then always tries to pick rateplan defaultRate (even for "self" patients)
    const isEmptyGuid = (v: any) =>
      !v || v === '00000000-0000-0000-0000-000000000000';

    if (isEmptyGuid(organisationId)) {
      organisationId = selfOrg?.id ?? null;
    }
    if (!organisationId) return standardTariff;

    let orgData: any;
    try {
      orgData = await this.sharedService.getOrganisationData(organisationId);
    } catch {
      return standardTariff;
    }
    const planDtl = orgData?.organisationAgreementTariffsClaimPatternsDtls?.find((x: any) => x.organisationRatePlanId);
    if (!planDtl?.organisationRatePlanId) return standardTariff;

    let rateDetails: any;
    try {
      rateDetails = await this.sharedService.getRatePlan(planDtl.organisationRatePlanId);
    } catch {
      return standardTariff;
    }
    const details = rateDetails?.organisationRatePlanDetails ?? [];
    const facilityId = this.item?.facilityId ?? this.soapNoteData?.facilityId ?? null;
    const found = details.filter(
      (x: any) =>
        x.serviceId === serviceIdForPlan &&
        (!facilityId || !x.facilityId || x.facilityId === facilityId)
    );
    if (!found.length) return standardTariff;

    const classIds = found.map((x: any) => x.billClassId).filter(Boolean);
    let classData: any = null;
    try {
      if (classIds.length) classData = await this.sharedService.getclassByIds(classIds);
    } catch { }
    let baseclass: any = null;
    if (visitType === 'INPATIENT') {
      baseclass = found.find((x: any) => x.billClassId === admissiondata?.bedClassId);
    } else {
      const classId = classData?.id ?? classData?.[0]?.id;
      baseclass = found.find((x: any) => x.billClassId === classId);
    }
    return (baseclass?.defaultRate != null ? Number(baseclass.defaultRate) : standardTariff) as number;
  }

  onLabServiceSelect(event: any) {
    if (!event || !event.item) return;
    const item = event.item;
    this.selectedLabService = item;
    if (item.serviceCode) this.selectedLabService.serviceCode = item.serviceCode;

    // Prevent race between async rate calculation and clicking "Add"
    const requestId = ++this.labRateRequestId;
    this.latestLabRatePromise = this.getLabRateForService({ id: item.id, serviceCode: item.serviceCode });

    this.latestLabRatePromise
      .then((rate) => {
        if (requestId !== this.labRateRequestId) return; // stale response
        const value = rate != null && !Number.isNaN(rate) ? rate : 0;
        this.labFormGroup.patchValue({ labRate: value });
        // UX: after selecting via Enter, move to Add button immediately
        this.focusLabAddButton();
      })
      .catch(() => {
        if (requestId !== this.labRateRequestId) return; // stale response
        this.labFormGroup.patchValue({ labRate: 0 });
        this.focusLabAddButton();
      });
  }

  async addLabService() {
    if (!this.selectedLabService || !this.selectedLabService.id) {
      this.formValidationService.showFailerToast('Please select a lab service');
      return;
    }

    // Always compute from the selected service to avoid stale labRate.
    const selected = this.selectedLabService;
    const pendingPromise =
      this.latestLabRatePromise ||
      this.getLabRateForService({ id: selected.id, serviceCode: selected.serviceCode });

    const computedRate = await pendingPromise.catch(() => 0);
    const rate = computedRate != null && !Number.isNaN(computedRate) ? computedRate : 0;

    // Resolve serviceGroupId: prefer value from search response, else fetch from service master
    let serviceGroupId = selected.serviceGroupId || null;
    if (!serviceGroupId && selected.serviceCode) {
      try {
        const svc = await this.sharedService.getService(selected.serviceCode);
        serviceGroupId = svc?.serviceGroupId || null;
      } catch { }
    }
    if (!serviceGroupId && selected.id) {
      try {
        const inv = await this.sharedService.getinvestigation(selected.id);
        if (inv?.serviceCode) {
          const svc = await this.sharedService.getService(inv.serviceCode);
          serviceGroupId = svc?.serviceGroupId || null;
        }
      } catch { }
    }

    this.pendingLabServices.push({
      id: selected.id, name: selected.name,
      code: selected.code, serviceCode: selected.serviceCode,
      serviceGroupId: serviceGroupId,
      rate: rate, total: rate
    });
    this.labGrandTotal = this.pendingLabServices.reduce((sum, s) => sum + s.total, 0);
    this.labFormGroup.reset({ labRate: 0 });
    this.selectedLabService = null;
    this.latestLabRatePromise = null;
  }

  editLabService(index: number) {
    const svc = this.pendingLabServices[index];
    this.selectedLabService = { id: svc.id, name: svc.name, code: svc.code, serviceCode: svc.serviceCode };
    this.labFormGroup.patchValue({ labService: { id: svc.id, name: svc.name }, labRate: svc.rate });
    this.pendingLabServices.splice(index, 1);
    this.labGrandTotal = this.pendingLabServices.reduce((sum, s) => sum + s.total, 0);
  }

  removeLabService(index: number) {
    this.pendingLabServices.splice(index, 1);
    this.labGrandTotal = this.pendingLabServices.reduce((sum, s) => sum + s.total, 0);
  }

  printPendingLabOrders() {
    if (this.pendingLabServices.length === 0) {
      this.formValidationService.showFailerToast('No lab services to print');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    const currentDate = new Date();
    const formattedDate = this.datepipe.transform(currentDate, 'dd/MM/yyyy');
    const formattedTime = this.datepipe.transform(currentDate, 'hh:mm a');

    let labRows = '';
    this.pendingLabServices.forEach((lab, index) => {
      labRows += `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${index + 1}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${lab.name}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">${(lab.rate || 0).toFixed(2)}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">${(lab.total || 0).toFixed(2)}</td>
        </tr>`;
    });
    labRows += `
      <tr style="font-weight: bold; background: #f5f5f5;">
        <td colspan="3" style="padding: 8px; border: 1px solid #ddd; text-align: right;">Grand Total</td>
        <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">${this.labGrandTotal.toFixed(2)}</td>
      </tr>`;

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Lab Order - ${this.patientDisplayName}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #000;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #4267B2;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            color: #4267B2;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            font-size: 14px;
            color: #666;
          }
          .section {
            margin-bottom: 20px;
          }
          .section-title {
            font-weight: bold;
            font-size: 16px;
            color: #4267B2;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 10px;
          }
          .info-row {
            display: flex;
            margin-bottom: 8px;
          }
          .info-label {
            font-weight: bold;
            width: 150px;
            color: #333;
          }
          .info-value {
            color: #666;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          th {
            background-color: #4267B2;
            color: white;
            padding: 10px;
            text-align: left;
            border: 1px solid #ddd;
          }
          td {
            padding: 8px;
            border: 1px solid #ddd;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
          }
          .print-btn {
            background-color: #4267B2;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            margin-bottom: 20px;
          }
          .print-btn:hover {
            background-color: #5578C7;
          }
        </style>
      </head>
      <body>
        <button class="print-btn no-print" onclick="window.print()">Print</button>

        <div class="header">
          <h1>LAB ORDER</h1>
          <p>Date: ${formattedDate} | Time: ${formattedTime}</p>
        </div>

        <div class="section">
          <div class="section-title">Patient Information</div>
          <div class="info-row">
            <div class="info-label">Patient Name:</div>
            <div class="info-value">${this.patientDisplayName || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">CR Number:</div>
            <div class="info-value">${this.patientDisplayCode || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Age/Gender:</div>
            <div class="info-value">${this.patientAgeGender || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Visit Number:</div>
            <div class="info-value">${this.item.visitNumberId || '-'}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Lab Services</div>
          <table>
            <thead>
              <tr>
                <th style="width: 50px;">S.No</th>
                <th>Service Name</th>
                <th style="width: 100px; text-align: right;">Rate</th>
                <th style="width: 100px; text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${labRows}
            </tbody>
          </table>
        </div>

        <div class="footer"></div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  }

  signLabOrders() {
    if (this.isSigningLabOrders) return;
    if (this.pendingLabServices.length === 0) {
      this.formValidationService.showFailerToast('Please add at least one lab service');
      return;
    }
    if (!this.item.patientId || !this.item.appointmentId) {
      this.formValidationService.showFailerToast('Patient and appointment information is required');
      return;
    }
    this.isSigningLabOrders = true;

    const visitNumberId = this.item.visitNumberId || this.soapNoteData?.visitNumberId || '';
    if (!visitNumberId || !visitNumberId.trim()) {
      this.formValidationService.showFailerToast('Visit number is required to sign lab orders');
      return;
    }

    const now = new Date();
    const facilityId =
      this.item.facilityId && this.item.facilityId !== '00000000-0000-0000-0000-000000000000'
        ? this.item.facilityId
        : (this.soapNoteData.facilityId || this.commonMethod.getTokenValue('FacilityId'));
    const tenantIdVal =
      this.item.tenantId && this.item.tenantId !== '00000000-0000-0000-0000-000000000000'
        ? this.item.tenantId
        : this.tenantId;
    const doctorId = this.item.doctorId || this.soapNoteData?.doctorId;
    const visitTypeId = this.item.visitTypeId || this.soapNoteData?.visitTypeId || '';
    const labId = this.laboratoryData?.[0]?.id || null;
    const isInpatient = String(visitTypeId).toUpperCase() === 'INPATIENT';
    // IMPORTANT: Server error shows GenerateCodeFailedException inside PatientConsultationSoapNotesService when
    // IsGenerateNewRoundNote = true. To avoid server-side code generation failure, do NOT request a new round note
    // during lab signing. Instead, rely on existing round note linkage when available.
    const sharedSoap =
      (this.sharedService as any)?.patienConsultationSoapNoteModel?.value || null;
    const baseSoap = sharedSoap || this.soapNoteData || (this.item as any)?.patientConsultationSoapNotes || {};
    const existingRoundNo =
      baseSoap?.roundNo ?? baseSoap?.RoundNo ?? (baseSoap as any)?.RoundNO ?? null;

    // Build a minimal, serializable payload aligned with the successful lab order payload structure.
    const soapPayload: any = {
      patientId: this.item.patientId,
      appointmentId: this.item.appointmentId,
      doctorId: doctorId,
      facilityId: facilityId,
      visitTypeId: visitTypeId,
      visitNumberId: visitNumberId,
      // Prefer the current shared soap note (contains roundNo/serialized/etc)
      firstName: baseSoap?.firstName || this.item.firstName || '',
      middleName: baseSoap?.middleName || this.item.middleName || '',
      lastName: baseSoap?.lastName || this.item.lastName || '',
      dob: baseSoap?.dob || this.item.dob || null,
      gender: baseSoap?.gender || this.item.gender || '',
      mobileNo: baseSoap?.mobileNo || this.item.mobileNo || '',
      statusDisplay: baseSoap?.statusDisplay || '',
      // Avoid generating new round note on server (prevents GenerateCodeFailedException)
      isGenerateNewRoundNote: false,
      isSigned: false,
      // If inpatient and we have an existing round number, mark serialized so server can link it.
      serialized: isInpatient && !!existingRoundNo ? true : false,
      roundNo: existingRoundNo,
      portletDetails: Array.isArray((baseSoap as any)?.portletDetails) ? (baseSoap as any).portletDetails : [],
    };

    // Remove any existing id so backend doesn't treat this as a new soap-note create
    if (soapPayload.id) delete soapPayload.id;

    const deptId =
      (baseSoap as any)?.departmentId ||
      (this.item as any)?.departmentId ||
      null;
    const clinicId =
      (baseSoap as any)?.clinicId ||
      (this.item as any)?.clinicId ||
      null;
    const createdBy = this.commonMethod.getTokenValue('UserId') || null;

    // Send payload matching backend OrderMasterDto field names/types (PascalCase + EntryFrom enum).
    const orderModel: any = {
      PatientId: this.item.patientId,
      AppointmentId: this.item.appointmentId,
      DoctorId: doctorId,
      FacilityId: facilityId,
      TenantId: tenantIdVal,
      DepartmentId: deptId,
      ClinicId: clinicId,
      CreatedBy: createdBy,
      CreatedAt: now.toISOString(),
      Status: 'ACTIVE',
      OrderStatus: 'Signed',
      OrderFrom: 'REQUEST',
      EntryFrom: 'SOFTCLINICGENX',
      OrderDate: now.toISOString(),
      OrderTime: this.datepipe.transform(now, 'HH:mm:ss'),
      OrderAmount: this.pendingLabServices.reduce((sum, s) => sum + (Number(s.total) || 0), 0),
      visitTypeId: visitTypeId,
      visitNumberId: visitNumberId,
      UpdateBillStatusFlag: false,
      // IMPORTANT: Inpatient lab signing currently fails inside PreInvoiceSaveQuery (server null 'input').
      // Skip pre-invoice insert for CPOE lab signing to allow order creation/signing to succeed.
      SkipPreInvoiceInsertData: false,
      PatientConsultationSoapNotes: soapPayload,
      orderdetails: this.pendingLabServices.map((lab) => {
        const serviceId = lab.serviceCode || lab.id;
        return {
          ModuleId: lab.id,
          ModuleName: 'laboratory',
          IsEditMode: false,
          IsDefaultRendered: false,
          OtherDetail: JSON.stringify({
            priority: 'ROUTINE',
            quantity: 1,
            frequency: '0-0-1',
            serviceId: serviceId,
            serviceGroupId: lab.serviceGroupId || null,
            serviceGroupName: lab.serviceGroupName || null,
            testPrice: lab.rate,
            laboratory: labId,
            totalPrice: lab.total,
            serviceName: lab.name,
            durationDays: 1,
            startDateAndTime: now.toISOString(),
            serviceOrderDetails: 'ROUTINE',
          }),
        };
      }),
    };

    // Deep-clean payload to remove UI-only fields (SafeUrl imagePath objects) anywhere in object tree.
    const cleanPayload = JSON.parse(
      JSON.stringify(orderModel, (key, value) => {
        if (key === 'imagePath' || key === 'changingThisBreaksApplicationSecurity') return undefined;
        return value;
      })
    );

    this.patientorderService.create(cleanPayload).then(
      () => {
        this.formValidationService.showSuccessToast('Lab orders signed successfully');
        this.createLabRequisitionEntry();
        this.pendingLabServices = [];
        this.labGrandTotal = 0;
        this.isSigningLabOrders = false;
        setTimeout(() => this.loadLabPastOrdersData(), 2000);
      },
      (rejected: RejectedResponse) => {
        this.isSigningLabOrders = false;
        this.formValidationService.BindServerErrors(this.labFormGroup, rejected);
        const err = rejected as any;
        const msg =
          err?.error?.message ??
          err?.message ??
          (typeof err?.error === 'string' ? err.error : null) ??
          (rejected?.errors?.length ? rejected.errors[0] : null);
        if (msg) this.formValidationService.showFailerToast(msg);
      }
    );
  }

  private createLabRequisitionEntry() {
    const userId = this.commonMethod.getTokenValue('UserId');
    const reqDtl = this.pendingLabServices.map(lab => ({
      investigationId: lab.id, investigationName: lab.name,
      price: lab.rate, net: lab.total, quantity: 1, discount: 0, tax: 0
    }));
    const payload = {
      facilityId: this.item.facilityId, departmentId: null,
      clinicId: null, patientId: this.item.patientId,
      doctorId: this.item.doctorId, visitTypeId: this.item.visitTypeId,
      appointmentId: this.item.appointmentId, visitNumberId: this.item.visitNumberId,
      requisitionorderEntryDtl: reqDtl,
      entryForm: 'CPOE', requestFrom: 'CPOE',
      createdBy: userId, modifiedBy: userId
    };
    console.log('Creating lab requisition entry with payload:', JSON.stringify(payload));
    this.sharedService.createRequisitionEntry(payload).then((res) => {
      console.log('Lab requisition entry created successfully:', res);
    }).catch(err => console.error('Error creating lab requisition entry:', err));
  }

  async printLabRequisition(row: any) {
    const opened = await this.openLabRequisitionReportModal(row);
    if (!opened) {
      return;
    }
    debugger
    const requisitionId = row?.requisitionId;
    try {
      const requisitionDateStr = row.requisitionEntryDate instanceof Date
        ? this.datepipe.transform(row.requisitionEntryDate, 'yyyy-MM-ddTHH:mm:ss', 'UTC')
        : row.requisitionEntryDate != null ? String(row.requisitionEntryDate) : '';
      await this.sharedService.sendRequisitionStatus({
        patientId: row.patientId,
        facilityId: row.facilityId,
        requisitionDate: requisitionDateStr,
        requisitionentryId: requisitionId,
        sampleNumber: row.sampleNumber || '',
        reqStatus: 'PRINTED'
      });
    } catch {
      // Status update failed; print view may still have opened
    }
  }

  /** Builds report URL and shows the inline modal. Returns false if required ids are missing. */
  private async openLabRequisitionReportModal(row: any): Promise<boolean> {
    const requisitionId = row?.requisitionId;
    if (!requisitionId || !row?.patientId || !row?.facilityId) {
      this.formValidationService.showFailerToast('No requisition entry found for this order');
      return false;
    }
    const tenantForReport = this.usertenantid || this.tenantId;
    if (!tenantForReport) {
      return false;
    }
    let moduleIdEnc: string;
    let reportIdEnc: string;
    let tenantIdEnc: string;
    try {
      const qrresponse = await this.sharedService.getEncodeDatareportdata('lab', requisitionId, tenantForReport, 'false');
      const qr = qrresponse?.body ?? qrresponse;
      const reportIdVal = (qr && (qr.reportId ?? qr.ReportId)) ?? requisitionId;
      const moduleIdVal = (qr && (qr.moduleId ?? qr.ModuleId)) ?? 'lab';
      const tenantIdVal = (qr && (qr.tenantId ?? qr.TenantId)) ?? tenantForReport;
      moduleIdEnc = this.jsEncode(String(moduleIdVal));
      reportIdEnc = this.jsEncode(String(reportIdVal));
      tenantIdEnc = this.jsEncode(String(tenantIdVal));
    } catch {
      moduleIdEnc = this.jsEncode('lab');
      reportIdEnc = this.jsEncode(String(requisitionId));
      tenantIdEnc = this.jsEncode(String(tenantForReport));
    }
    const url = location.origin.toString() + '/reportviewer/mainreport/' + moduleIdEnc + '/' + reportIdEnc + '/' + tenantIdEnc;
    this.labPrintUrl = url;
    this.showLabPrintModal = true;
    return true;
  }

  get labPrintUrlSafe(): SafeResourceUrl | null {
    return this.labPrintUrl ? this.sanitizer.bypassSecurityTrustResourceUrl(this.labPrintUrl) : null;
  }

  closeLabPrintModal(): void {
    this.showLabPrintModal = false;
    this.labPrintUrl = null;
  }

  /** Open lab print URL in new tab (use when iframe is blank due to frame restrictions). */
  openLabPrintInNewTab(): void {
    if (this.labPrintUrl) {
      window.open(this.labPrintUrl, '_blank', 'noopener,noreferrer');
    }
  }

  /**
   * IPD: open DWB-style lab report window for one investigation line (Past Lab Orders → Lab Order Details → Report).
   * Section 2: getInvestigationResultList when order-line id matches lab result rows; otherwise
   * GET /resultentry/{requisitionId} (same as Result Entry UI) and filter to the clicked line.
   * Section 3 = patient file manager PDFs.
   */
  async openIpdLabReportWindow(parentRow: any, detailRow: any, event?: Event): Promise<void> {
    if (event) {
      event.stopPropagation();
    }
    const requisitionId = parentRow?.requisitionId != null ? String(parentRow.requisitionId).trim() : '';
    const investigationId = detailRow?.investigationId != null ? String(detailRow.investigationId).trim() : '';
    const investigationName = (detailRow?.investigationName || '').trim() || 'Investigation';
    const patientId = (parentRow?.patientId || this.item?.patientId || '').trim();

    if (!requisitionId) {
      this.formValidationService.showFailerToast('No requisition entry found for this order');
      return;
    }
    if (!investigationId || investigationId === this.emptyGuid) {
      this.formValidationService.showFailerToast('Investigation is not linked for this line item');
      return;
    }

    SwalLoaderUtility.showLoader();
    try {
      const resultsPromise = this.sharedService
        .getInvestigationResultList([investigationId], requisitionId)
        .catch((e) => {
          console.error('openIpdLabReportWindow getInvestigationResultList', e);
          return [];
        });

      const filesPromise =
        patientId && patientId !== this.emptyGuid
          ? this.sharedService
            .getfilemanagers(new Filter(1, 500, '', 'asc'), patientId)
            .then((res) => this.normalizeIpdListResponse(res?.body))
            .catch((e) => {
              console.error('openIpdLabReportWindow getfilemanagers', e);
              return [];
            })
          : Promise.resolve([]);

      const [rawResults, rawFiles] = await Promise.all([resultsPromise, filesPromise]);
      let results = this.normalizeIpdListResponse(rawResults);
      if (results.length) {
        const narrowed = this.filterIpdResultRowsForDetailLine(results, detailRow, investigationName);
        results = narrowed.length ? narrowed : results;
      }

      if (!results.length) {
        // Avoid GET /resultentry/{id} (enrichment can 500 on beta). Use patient-scoped list + requisition filter instead.
        results = await this.fetchIpdResultRowsViaPatientResultEntryList(
          patientId,
          requisitionId,
          detailRow,
          investigationName,
        );
      }

      await this.bindIpdInvestigationDisplayNames(results);

      const pdfFiles = (rawFiles || []).filter(
        (f: any) =>
          f?.fileType === 'PDF File' ||
          (typeof f?.name === 'string' && f.name.toLowerCase().endsWith('.pdf')),
      );
      const invMap = new Map<string, string>();
      invMap.set(investigationId, investigationName);
      const pdfSectionHtml = this.buildIpdPdfDocumentsSectionHtml(pdfFiles, {
        byInvestigationId: invMap,
        fallbackName: investigationName,
      });

      if (this.ipdLabReportWindow && !this.ipdLabReportWindow.closed) {
        try {
          this.ipdLabReportWindow.close();
        } catch {
          /* ignore */
        }
      }

      const win = window.open('', '_blank', 'width=960,height=720');
      if (!win) {
        this.formValidationService.showFailerToast('Unable to open lab report window. Allow pop-ups and try again.');
        return;
      }
      this.ipdLabReportWindow = win;

      const patientTitle = `${this.patientDisplayName || this.item?.firstName || ''} ${this.item?.lastName || ''}`.trim();
      const safeInvTitle = this.escapeHtmlForLabWindow(investigationName);
      const testGroupRow = `
          <tr class="even-row">
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; text-align: center;">1</td>
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${safeInvTitle}</td>
          </tr>`;

      (win as any).populateResultsTable = (rows: any[], title: string) => {
        const bodyEl = win.document.getElementById('resultsTableBody');
        const sectionTitle = win.document.querySelector('#ipdInvestigationResultsSection .section-title');
        if (sectionTitle) {
          sectionTitle.textContent = title || 'Investigation Results';
        }
        if (!bodyEl) {
          return;
        }
        if (!rows || rows.length === 0) {
          bodyEl.innerHTML =
            '<tr class="even-row"><td colspan="7" style="padding: 20px; text-align: center; color: #666; font-style: italic;">No result records</td></tr>';
          return;
        }
        let html = '';
        rows.forEach((item: any, index: number) => {
          console.log("Data:---------------------------------", item)
          const rowClass = index % 2 === 0 ? 'even-row' : 'odd-row';
          const esc = (v: any) =>
            String(v ?? '')
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;');
          html += `
                <tr class="${rowClass}">
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${index + 1}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${esc(item.profileName)}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${esc(item.investigationName)}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${esc(item.parameterName)}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${esc(item.sampleNo)}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${esc(item.resultValue)}</td>
                  <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${esc(item.uomName)}</td>
                </tr>`;
        });
        bodyEl.innerHTML = html;
      };

      // Fetch PDF with parent-window credentials, create a same-origin blob URL, open in new tab.
      // window.open(blobUrl) from the parent realm bypasses Content-Disposition: attachment
      // and opens inline in Chrome's built-in PDF viewer.
      (win as any).__viewPdfLocal = async (fileId: string) => {
        const meta = this.ipdLabFilePdfMap.get(String(fileId));
        if (!meta?.filePath) return;
        try {
          const raw = this.unwrapFileManagerFilePath(meta.filePath);
          if (!raw) return;
          let blobUrl: string;
          if (raw.startsWith('data:')) {
            const fetchRes = await fetch(raw);
            const pdfBlob = new Blob([await fetchRes.arrayBuffer()], { type: 'application/pdf' });
            blobUrl = URL.createObjectURL(pdfBlob);
          } else {
            const url = this.resolveFilePathToAbsoluteUrl(raw);
            const res = await fetch(url, { credentials: 'include', mode: 'cors' });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const pdfBlob = new Blob([await res.arrayBuffer()], { type: 'application/pdf' });
            blobUrl = URL.createObjectURL(pdfBlob);
          }
          // Open from parent-window context — blob URLs are same-origin here, Chrome renders inline
          window.open(blobUrl, '_blank');
          setTimeout(() => URL.revokeObjectURL(blobUrl), 120000);
        } catch (e) {
          console.error('__viewPdfLocal', e);
          win.alert('Could not open PDF. Please use the Download button instead.');
        }
      };

      const htmlDoc = this.buildIpdLabReportDocumentHtml({
        title: `Lab Report - ${patientTitle}`,
        testGroupRows: testGroupRow,
        pdfSectionHtml,
      });
      win.document.open();
      win.document.write(htmlDoc);
      win.document.close();

      const mapped = this.mapInvestigationResultsForIpdPrint(results, investigationName);
      (win as any).populateResultsTable(mapped, investigationName);
    } catch (err) {
      console.error('openIpdLabReportWindow', err);
      this.formValidationService.showFailerToast('Failed to load lab report');
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  private normalizeIpdListResponse(raw: any): any[] {
    if (Array.isArray(raw)) {
      return raw;
    }
    if (raw?.value && Array.isArray(raw.value)) {
      return raw.value;
    }
    return [];
  }

  /**
   * Drops synthetic profile-only rows the lab API adds to GET /resultentry/{id} payloads.
   */
  /**
   * Lab `GET /resultentry?patientId=...` (ResultEntryQuery) returns rows for all requisitions in range — no per-row
   * investigation enrichment that crashes on beta. Filter to this requisition + clicked line.
   */
  private async fetchIpdResultRowsViaPatientResultEntryList(
    patientId: string,
    requisitionId: string,
    detailRow: any,
    investigationName: string,
  ): Promise<any[]> {
    if (!patientId || patientId === this.emptyGuid) {
      return [];
    }
    const to = new Date();
    const from = new Date();
    from.setMonth(from.getMonth() - 9);
    const fromStr = from.toISOString().slice(0, 10);
    const toStr = to.toISOString().slice(0, 10);
    try {
      const raw = await this.sharedService.getResultEntry(
        new Filter(1, 3000, '', 'asc'),
        patientId,
        false,
        'ALL',
        fromStr,
        toStr,
      );
      const rows = this.normalizeIpdListResponse(raw);
      const normReq = String(requisitionId).trim().toLowerCase();
      const byReq = rows.filter((r: any) => {
        const rid = r?.requisitionEntryId ?? r?.requisitionentryId ?? r?.RequisitionEntryId;
        return rid != null && String(rid).trim().toLowerCase() === normReq;
      });
      if (!byReq.length) {
        return [];
      }
      const narrowed = this.filterIpdResultRowsForDetailLine(byReq, detailRow, investigationName);
      return narrowed.length ? narrowed : byReq;
    } catch (e) {
      console.error('fetchIpdResultRowsViaPatientResultEntryList', e);
      return [];
    }
  }

  /**
   * Keeps result rows for the clicked order line. Order otherDetail often stores a billing/service id
   * that does not match ResultEntry.InvestigationId; then we match profile / investigation display name.
   */
  private filterIpdResultRowsForDetailLine(
    allRows: any[],
    detailRow: any,
    investigationName: string,
  ): any[] {
    if (!allRows?.length) {
      return [];
    }
    const inv = String(detailRow?.investigationId || '').trim().toLowerCase();
    const name = String(investigationName || '').trim().toLowerCase();
    const emptyGuidLc = this.emptyGuid.toLowerCase();
    const detailSampleNo = String(detailRow?.sampleNo || detailRow?.sampleNumber || '').trim();

    // 1. Sample number match — most precise; mirrors how lab-result-entry filters by x.code == sampleNumber
    if (detailSampleNo) {
      const bySample = allRows.filter((r) => {
        const s = String(r.sampleNo || r.sampleNumber || '').trim();
        return s && s === detailSampleNo;
      });
      if (bySample.length) return bySample;
    }

    // 2. Strict match on investigationId only
    if (inv) {
      const byId = allRows.filter((r) => {
        const id = String(r.investigationId || r.InvestigationId || '').trim().toLowerCase();
        return id && id !== emptyGuidLc && id === inv;
      });
      if (byId.length) return byId;
    }

    // 3. Investigation display-name match — before profileName to avoid false positives
    //    when a profile name coincidentally matches a sibling investigation on the same requisition.
    if (name) {
      const byInvName = allRows.filter((r) => {
        const n = String(r.investigation?.displayName || r.investigation?.name || '').trim().toLowerCase();
        return n && (n === name || n.includes(name) || name.includes(n));
      });
      if (byInvName.length) return byInvName;
    }

    // 4. Broad ID match: profileId / packageId / parameterId (for true panel/profile-type orders)
    if (inv) {
      const byBroad = allRows.filter((r) => {
        const ids = [r.profileId, r.ProfileId, r.packageId, r.PackageId, r.parameterId, r.ParameterId]
          .filter((x) => x != null && String(x).trim() !== '')
          .map((x) => String(x).trim().toLowerCase())
          .filter((x) => x !== emptyGuidLc);
        return ids.includes(inv);
      });
      if (byBroad.length) return byBroad;
    }

    // 5. Profile name — last resort (handles panel orders where sub-tests share only profileName)
    if (name) {
      const byProfile = allRows.filter((r) => {
        const pn = String(r.profileName || '').trim().toLowerCase();
        return pn && (pn === name || pn.includes(name) || name.includes(pn));
      });
      if (byProfile.length) return byProfile;
    }

    return [];
  }

  private escapeHtmlForLabWindow(text: string | number | undefined | null): string {
    const s = text == null ? '' : String(text);
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  private async bindIpdInvestigationDisplayNames(results: any[]): Promise<void> {
    this.ipdInvestigationDisplayNameMap.clear();
    this.ipdParameterDisplayNameMap.clear();
    this.ipdUomDisplayNameMap.clear();

    const invIds = Array.from(
      new Set(
        (results || [])
          .map((x) => x?.investigationId)
          .filter((id: any) => !!id && String(id) !== this.emptyGuid)
          .map((id: any) => String(id)),
      ),
    );

    const paramIds = Array.from(
      new Set(
        (results || [])
          .map((x) => x?.parameterId)
          .filter((id: any) => !!id && String(id) !== this.emptyGuid)
          .map((id: any) => String(id)),
      ),
    );

    const fetchInvNames = async (ids: string[], map: Map<string, string>) => {
      if (!ids.length) return;
      try {
        const data = await this.sharedService.fetchOdatainvestigationtenants(
          `id in (${ids.join(',')})`,
          'id,name',
          true,
          [],
        );
        (data?.value || []).forEach((inv: any) => {
          if (inv?.id) map.set(String(inv.id), inv.name || '');
        });
      } catch {
        /* optional enrichment */
      }
    };

    const fetchUomNames = async () => {
      try {
        const data = await this.sharedService.getPreparationTimeUOMList("uomTypeId eq 'LABORATORYUOM'", '');
        (data?.value || []).forEach((uom: any) => {
          if (uom?.id) this.ipdUomDisplayNameMap.set(String(uom.id), uom.name || uom.displayName || '');
        });
      } catch {
        /* optional enrichment */
      }
    };

    await Promise.all([
      fetchInvNames(invIds, this.ipdInvestigationDisplayNameMap),
      fetchInvNames(paramIds, this.ipdParameterDisplayNameMap),
      fetchUomNames(),
    ]);
  }

  private mapInvestigationResultsForIpdPrint(results: any[], selectedInvestigationName: string): any[] {
    return (results || []).map((item) => {
      const hasParameterId = !!item.parameterId && item.parameterId !== this.emptyGuid;
      const mappedInvName =
        this.ipdInvestigationDisplayNameMap.get(String(item.investigationId || '')) || '';
      const childInvestigationName =
        mappedInvName ||
        item.investigationName ||
        item.investigation?.displayName ||
        item.investigation?.name ||
        '';
      const profileName =
        item.profileName ||
        item.profile?.displayName ||
        item.profile?.name ||
        selectedInvestigationName;
      const investigationName = childInvestigationName || selectedInvestigationName;
      const parameterName = hasParameterId
        ? this.ipdParameterDisplayNameMap.get(String(item.parameterId || '')) || item.parameterName || item.investigation?.displayName || item.investigation?.name || ''
        : '';

      return {
        profileName,
        investigationName,
        parameterName,
        sampleNo: item.sampleNo || item.sampleNumber || '',
        resultValue: this.getIpdLabResultDisplay(item),
        uomName: this.getIpdLabUomDisplay(item),
      };
    });
  }

  private getIpdLabResultDisplay(item: any): string {
    if (item?.resultType === 'CODEDELEMENT' && item.result) {
      const codedElements = item.investigation?.resultEntryConfigurationDetail?.resultEntryCodedElement;
      if (codedElements && Array.isArray(codedElements)) {
        const selectedElement = codedElements.find(
          (el: any) => el.codedElement === item.result || el.id === item.result,
        );
        if (selectedElement) {
          return selectedElement.displayName || selectedElement.name || String(item.result);
        }
      }
    }
    if (item?.result != null && item.result !== '') {
      return String(item.result);
    }
    return '';
  }

  private getIpdLabUomDisplay(item: any): string {
    if (item?.uomName) {
      return String(item.uomName);
    }
    if (item?.uom && item.uom !== this.emptyGuid) {
      const fromMap = this.ipdUomDisplayNameMap.get(String(item.uom));
      if (fromMap) return fromMap;
    }
    const configDetail = item?.investigation?.resultEntryConfigurationDetail;
    if (configDetail?.uomName) {
      return String(configDetail.uomName);
    }
    if (configDetail?.uom && typeof configDetail.uom === 'string' && configDetail.uom !== this.emptyGuid) {
      const fromMapConfig = this.ipdUomDisplayNameMap.get(configDetail.uom);
      if (fromMapConfig) return fromMapConfig;
    }
    if (item?.uom && item.uom !== this.emptyGuid) {
      const u = item.uom;
      if (typeof u === 'object') {
        return u.displayName || u.name || '';
      }
    }
    return '';
  }

  private buildIpdPdfDocumentsSectionHtml(
    pdfFiles: any[],
    investigationLookup?: {
      byInvestigationId: Map<string, string>;
      fallbackName?: string;
    },
  ): string {
    const pdfRows = this.buildIpdLabFileManagerPdfRows(pdfFiles, investigationLookup);
    if (!pdfRows) {
      return '';
    }
    return `
        <div class="section" style="margin-top: 20px;">
          <div class="section-title">PDF documents</div>
          <p class="hint no-print">Patient file manager — PDF documents. Use <strong>View</strong> to open in a new tab, or <strong>Download</strong> to save.</p>
          <table class="test-group-table">
            <thead>
              <tr>
                <th class="test-group-header" style="width: 56px;">Sr.No</th>
                <th class="test-group-header">Investigation Name</th>
                <th class="test-group-header">File name</th>
              </tr>
            </thead>
            <tbody>
              ${pdfRows}
            </tbody>
          </table>
        </div>`;
  }

  private buildIpdLabFileManagerPdfRows(
    pdfFiles: any[],
    investigationLookup?: {
      byInvestigationId: Map<string, string>;
      fallbackName?: string;
    },
  ): string | null {
    this.ipdLabFilePdfMap.clear();
    for (const f of pdfFiles) {
      const id = f?.id != null ? String(f.id) : '';
      if (!id || !f?.filePath) {
        continue;
      }
      const invIdRaw = f?.investigationId ?? f?.referenceInvestigationId ?? f?.investigation?.id;
      const invId = invIdRaw != null ? String(invIdRaw) : '';
      let investigationName = (
        f?.investigationName ??
        f?.investigation?.name ??
        f?.investigation?.displayName ??
        ''
      ).trim();
      if (!investigationName && invId && investigationLookup?.byInvestigationId) {
        investigationName = investigationLookup.byInvestigationId.get(invId) || '';
      }
      if (!investigationName && f?.description) {
        investigationName = String(f.description).trim();
      }
      if (!investigationName && investigationLookup?.fallbackName) {
        investigationName = investigationLookup.fallbackName;
      }
      this.ipdLabFilePdfMap.set(id, {
        name: f.name || 'Document',
        filePath: f.filePath,
        investigationName,
      });
    }

    if (this.ipdLabFilePdfMap.size === 0) {
      return null;
    }

    (window as any).__cpoeMedLabFilePdfDownload = (fileId: string) => {
      void this.downloadIpdLabFileManagerPdf(fileId);
    };
    (window as any).__cpoeMedLabFilePdfView = (fileId: string, targetWin?: Window | null) => {
      void this.viewIpdLabFileManagerPdf(fileId, targetWin);
    };

    const viewLabel = this.escapeHtmlForLabWindow(
      this.translationService.translate('Common.View') || 'View',
    );

    let pdfRows = '';
    let rowIndex = 0;
    this.ipdLabFilePdfMap.forEach((meta, fileId) => {
      const rowClass = rowIndex % 2 === 0 ? 'even-row' : 'odd-row';
      const safeName = this.escapeHtmlForLabWindow(meta.name);
      const safeInv = this.escapeHtmlForLabWindow(meta.investigationName || '');
      pdfRows += `
          <tr class="${rowClass}">
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd; text-align: center;">${rowIndex + 1}</td>
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">${safeInv}</td>
            <td style="padding: 4px 8px; border-bottom: 1px solid #ddd;">
              <div class="file-row-inner">
                <span class="file-name-text">${safeName}</span>
                <span class="file-row-actions no-print">
                  <button type="button" class="row-action-btn row-action-view" title="${viewLabel}"
                    onclick="if(window.__viewPdfLocal){window.__viewPdfLocal('${fileId}');}">${viewLabel}</button>
                  <button type="button" class="row-action-btn row-action-dl" title="Download"
                    onclick="if (window.opener && window.opener['__cpoeMedLabFilePdfDownload']) { window.opener['__cpoeMedLabFilePdfDownload']('${fileId}'); }">Download</button>
                </span>
              </div>
            </td>
          </tr>
        `;
      rowIndex++;
    });
    return pdfRows;
  }

  private unwrapFileManagerFilePath(raw: any): string {
    if (raw == null) {
      return '';
    }
    if (typeof raw === 'string') {
      return raw;
    }
    const inner = raw?.changingThisBreaksApplicationSecurity;
    if (typeof inner === 'string') {
      return inner;
    }
    return String(raw);
  }

  private resolveFilePathToAbsoluteUrl(path: string): string {
    const p = path.trim();
    if (!p) {
      return '';
    }
    if (/^https?:\/\//i.test(p)) {
      return p;
    }
    if (p.startsWith('//')) {
      return `${window.location.protocol}${p}`;
    }
    if (p.startsWith('/')) {
      return `${window.location.origin}${p}`;
    }
    return p;
  }

  private async getPdfDisplayObjectUrlForIpd(filePath: any): Promise<string | null> {
    const raw = this.unwrapFileManagerFilePath(filePath);
    if (!raw) {
      return null;
    }
    try {
      if (raw.startsWith('data:')) {
        const comma = raw.indexOf(',');
        if (comma < 0) {
          return null;
        }
        const header = raw.slice(0, comma);
        const data = raw.slice(comma + 1);
        const isBase64 = /;base64/i.test(header);
        const mimeMatch = header.match(/data:([^;,]+)/);
        const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
        let blob: Blob;
        if (isBase64) {
          const binary = atob(data);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
          }
          blob = new Blob([bytes], { type: mime });
        } else {
          blob = new Blob([decodeURIComponent(data)], { type: mime });
        }
        return URL.createObjectURL(blob);
      }
      const url = this.resolveFilePathToAbsoluteUrl(raw);
      const res = await fetch(url, { credentials: 'include', mode: 'cors' });
      if (!res.ok) {
        return null;
      }
      const blob = await res.blob();
      const type = blob.type || '';
      const pdfBlob =
        type.includes('pdf') || type === 'application/octet-stream'
          ? new Blob([await blob.arrayBuffer()], { type: 'application/pdf' })
          : blob;
      return URL.createObjectURL(pdfBlob);
    } catch (e) {
      console.error('getPdfDisplayObjectUrlForIpd', e);
      return null;
    }
  }

  async downloadIpdLabFileManagerPdf(fileId: string): Promise<void> {
    const meta = this.ipdLabFilePdfMap.get(String(fileId));
    if (!meta?.filePath) {
      this.formValidationService.showFailerToast('File not found');
      return;
    }
    const raw = this.unwrapFileManagerFilePath(meta.filePath);
    const baseName = meta.name || 'document.pdf';
    const safeDownloadName = /\.pdf$/i.test(baseName) ? baseName : `${baseName}.pdf`;

    SwalLoaderUtility.showLoader();
    let objectUrl: string | null = null;
    try {
      if (raw.startsWith('data:')) {
        const link = document.createElement('a');
        link.href = raw;
        link.download = safeDownloadName;
        link.click();
        return;
      }
      objectUrl = await this.getPdfDisplayObjectUrlForIpd(meta.filePath);
      if (!objectUrl) {
        this.formValidationService.showFailerToast('Could not download file');
        return;
      }
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = safeDownloadName;
      link.click();
      setTimeout(() => {
        if (objectUrl) {
          URL.revokeObjectURL(objectUrl);
        }
      }, 1500);
    } catch (e) {
      console.error('downloadIpdLabFileManagerPdf', e);
      this.formValidationService.showFailerToast('Download failed');
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  async viewIpdLabFileManagerPdf(fileId: string, targetWin?: Window | null): Promise<void> {
    const meta = this.ipdLabFilePdfMap.get(String(fileId));
    if (!meta?.filePath) {
      this.formValidationService.showFailerToast('File not found');
      if (targetWin && !targetWin.closed) targetWin.close();
      return;
    }
    SwalLoaderUtility.showLoader();
    let objectUrl: string | null = null;
    try {
      objectUrl = await this.getPdfDisplayObjectUrlForIpd(meta.filePath);
      if (!objectUrl) {
        this.formValidationService.showFailerToast('Could not open file');
        if (targetWin && !targetWin.closed) targetWin.close();
        return;
      }
      if (targetWin && !targetWin.closed) {
        const safeTitle = (meta.name || 'Document').replace(/[<>"&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', '&': '&amp;' }[c] ?? c));
        targetWin.document.open();
        targetWin.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${safeTitle}</title><style>*{margin:0;padding:0;}html,body{width:100%;height:100%;overflow:hidden;}</style></head><body><embed src="${objectUrl}" type="application/pdf" style="width:100%;height:100vh;" /></body></html>`);
        targetWin.document.close();
      } else {
        window.open(objectUrl, '_blank');
      }
      setTimeout(() => {
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      }, 120000);
    } catch (e) {
      console.error('viewIpdLabFileManagerPdf', e);
      this.formValidationService.showFailerToast('Could not open file');
      if (targetWin && !targetWin.closed) targetWin.close();
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  private buildIpdLabReportDocumentHtml(parts: {
    title: string;
    testGroupRows: string;
    pdfSectionHtml: string;
  }): string {
    const safeTitle = this.escapeHtmlForLabWindow(parts.title);
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>${safeTitle}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #000;
          }
          .section { margin-bottom: 20px; }
          .section-title {
            font-weight: bold;
            font-size: 16px;
            color: #4267B2;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 10px;
          }
          .test-group-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
            border: 1px solid #ddd;
          }
          .test-group-header {
            background-color: #4267B2;
            color: white;
            padding: 8px;
            text-align: left;
            font-weight: bold;
          }
          .even-row { background-color: #f9f9f9; }
          .odd-row { background-color: #ffffff; }
          .print-btn {
            background-color: #4267B2;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            margin-bottom: 20px;
          }
          .print-btn:hover { background-color: #5578C7; }
          .hint {
            color: #555;
            font-size: 13px;
            margin-bottom: 16px;
          }
          .file-row-inner {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            flex-wrap: wrap;
          }
          .file-name-text {
            flex: 1;
            min-width: 120px;
            word-break: break-word;
          }
          .file-row-actions {
            display: flex;
            gap: 6px;
            flex-shrink: 0;
          }
          .row-action-btn {
            font-size: 12px;
            padding: 4px 10px;
            border-radius: 4px;
            border: 1px solid #4267B2;
            background: #fff;
            color: #4267B2;
            cursor: pointer;
            font-family: Arial, sans-serif;
          }
          .row-action-btn:hover { background: #e3f2fd; }
          .row-action-dl {
            border-color: #5a6268;
            color: #444;
          }
          .row-action-dl:hover { background: #eee; }
          .row-action-view {
            border-color: #4267B2;
            color: #4267B2;
          }
        </style>
      </head>
      <body>
        <button class="print-btn no-print" onclick="window.print()">Print</button>

        <div class="section">
          <div class="section-title">Test Group Name</div>
          <table class="test-group-table">
            <thead>
              <tr>
                <th class="test-group-header">Sr.No</th>
                <th class="test-group-header">Investigation Name</th>
              </tr>
            </thead>
            <tbody>
              ${parts.testGroupRows}
            </tbody>
          </table>
        </div>

        <div class="section" id="ipdInvestigationResultsSection" style="margin-top: 20px;">
          <div class="section-title">Investigation Results</div>
          <table class="test-group-table" id="resultsTable">
            <thead>
              <tr>
                <th class="test-group-header">Sr.No</th>
                <th class="test-group-header">Profile</th>
                <th class="test-group-header">Investigation</th>
                <th class="test-group-header">Parameter</th>
                <th class="test-group-header">SampleNo</th>
                <th class="test-group-header">Result</th>
                <th class="test-group-header">Uom</th>
              </tr>
            </thead>
            <tbody id="resultsTableBody">
              <tr class="even-row">
                <td colspan="7" style="padding: 20px; text-align: center; color: #666; font-style: italic;">No result records</td>
              </tr>
            </tbody>
          </table>
        </div>

        ${parts.pdfSectionHtml}
      </body>
      </html>`;
  }

  /** Print a single lab order row with all expanded details (summary + line items). */
  // printLabOrderRowDetails(row: any): void {
  //   if (!row) {
  //     this.formValidationService.showFailerToast('No order to print');
  //     return;
  //   }
  //   const fmtNum = (n: any) => (n != null && n !== '') ? Number(n).toFixed(2) : '-';
  //   const fmtDate = (d: any) => d ? (this.datepipe.transform(d, 'dd-MMM-yyyy HH:mm') || '-') : '-';
  //   const statusText = this.getLabRequisitionStatusText(row.sampleStatus || row.requisitionStatus || row.status);
  //   let detailHtml = `
  //     <div class="lab-order-print-block" style="margin-bottom: 1.2em;">
  //       <table class="lab-order-summary" style="width: 100%; border-collapse: collapse; margin-bottom: 0.5em; font-size: 12px;">
  //         <tr><td style="padding: 2px 8px 2px 0; width: 100px;"><strong>CR No</strong></td><td>${(row.crNumber ?? '-')}</td></tr>
  //         <tr><td style="padding: 2px 8px 2px 0;"><strong>Visit No</strong></td><td>${(row.visitNumberId ?? '-')}</td></tr>
  //         <tr><td style="padding: 2px 8px 2px 0;"><strong>Investigation</strong></td><td>${(row.investigation ?? '-')}</td></tr>
  //         <tr><td style="padding: 2px 8px 2px 0;"><strong>Requested On</strong></td><td>${fmtDate(row.requisitionEntryDate)}</td></tr>
  //         <tr><td style="padding: 2px 8px 2px 0;"><strong>Prescribed By</strong></td><td>${(row.prescribedBy ?? '-')}</td></tr>
  //         <tr><td style="padding: 2px 8px 2px 0;"><strong>Prepared By</strong></td><td>${(row.preparedBy ?? '-')}</td></tr>
  //         <tr><td style="padding: 2px 8px 2px 0;"><strong>Sample No</strong></td><td>${(row.sampleNumber ?? '-')}</td></tr>
  //         <tr><td style="padding: 2px 8px 2px 0;"><strong>Status</strong></td><td>${statusText}</td></tr>
  //       </table>
  //       <div style="font-weight: bold; margin: 0.4em 0 0.2em 0;">Lab Order Details</div>
  //       <table class="lab-order-details" style="width: 100%; border-collapse: collapse; font-size: 12px;">
  //         <thead><tr style="background: #e0e0e0;">
  //           <th style="text-align: left; padding: 4px 8px; border: 1px solid #ccc;">Investigation</th>
  //           <th style="text-align: center; padding: 4px 8px; border: 1px solid #ccc; width: 90px;">Price</th>
  //           <th style="text-align: center; padding: 4px 8px; border: 1px solid #ccc; width: 90px;">Net</th>
  //           <th style="text-align: left; padding: 4px 8px; border: 1px solid #ccc;">Status</th>
  //         </tr></thead>
  //         <tbody>`;
  //   const dtl = row.requisitionorderEntryDtl || row.requisitionOrderEntryDtl || [];
  //   if (Array.isArray(dtl) && dtl.length) {
  //     dtl.forEach((d: any) => {
  //       const dStatus = this.getLabRequisitionStatusText(d.requisitionStatus || d.reqStatus);
  //       detailHtml += `<tr>
  //         <td style="padding: 4px 8px; border: 1px solid #ccc;">${(d.investigationName ?? '-')}</td>
  //         <td style="text-align: center; padding: 4px 8px; border: 1px solid #ccc;">${fmtNum(d.price)}</td>
  //         <td style="text-align: center; padding: 4px 8px; border: 1px solid #ccc;">${fmtNum(d.net)}</td>
  //         <td style="padding: 4px 8px; border: 1px solid #ccc;">${dStatus}</td>
  //       </tr>`;
  //     });
  //     detailHtml += `<tr style="font-weight: bold;">
  //       <td style="padding: 4px 8px; border: 1px solid #ccc; text-align: right;">Total</td>
  //       <td style="padding: 4px 8px; border: 1px solid #ccc;"></td>
  //       <td style="text-align: center; padding: 4px 8px; border: 1px solid #ccc;">${fmtNum(row.totalAmount)}</td>
  //       <td style="padding: 4px 8px; border: 1px solid #ccc;"></td>
  //     </tr>`;
  //   } else {
  //     detailHtml += `<tr><td colspan="4" style="padding: 8px; border: 1px solid #ccc; text-align: center;">No lab order details available</td></tr>`;
  //   }
  //   detailHtml += `</tbody></table></div>`;
  //   const title = 'Lab Order Details';
  //   const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
  //     <style>body{ font-family: Arial, sans-serif; padding: 12px; }</style>
  //     </head><body><h2 style="margin-top: 0;">${title}</h2>${detailHtml}</body></html>`;
  //   const win = window.open('', '_blank');
  //   if (win) {
  //     win.document.write(html);
  //     win.document.close();
  //     win.focus();
  //     setTimeout(() => { win.print(); win.close(); }, 250);
  //   } else {
  //     this.formValidationService.showFailerToast('Popup blocked. Please allow popups to print.');
  //   }
  // }

  printLabOrderRowDetails(row: any): void {
    if (!row) {
      this.formValidationService.showFailerToast('No order to print');
      return;
    }

    const fmtNum = (n: any) => n != null && n !== '' ? Number(n).toFixed(2) : '-';
    const statusText = this.getLabRequisitionStatusText(row.sampleStatus || row.requisitionStatus || row.status);
    const dtl = row.requisitionorderEntryDtl || row.requisitionOrderEntryDtl || [];
    const requestDate = row.requisitionEntryDate ? (this.datepipe.transform(row.requisitionEntryDate, 'dd/MM/yyyy') || '-') : '-';
    const requestTime = row.requisitionEntryDate ? (this.datepipe.transform(row.requisitionEntryDate, 'hh:mm a') || '-') : '-';

    let labRows = '';
    if (Array.isArray(dtl) && dtl.length) {
      dtl.forEach((d: any, index: number) => {
        const dStatus = this.getLabRequisitionStatusText(d.requisitionStatus || d.reqStatus);
        labRows += `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;">${index + 1}</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${d.investigationName ?? '-'}</td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">${fmtNum(d.price)}</td>
            <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">${fmtNum(d.net)}</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${dStatus}</td>
          </tr>`;
      });
      labRows += `
        <tr style="font-weight: bold; background: #f5f5f5;">
          <td colspan="3" style="padding: 8px; border: 1px solid #ddd; text-align: right;">Grand Total</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: right;">${fmtNum(row.totalAmount)}</td>
          <td style="padding: 8px; border: 1px solid #ddd;"></td>
        </tr>`;
    } else {
      labRows = `<tr><td colspan="5" style="padding: 8px; border: 1px solid #ddd; text-align: center;">No lab order details available</td></tr>`;
    }

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Lab Order - ${this.patientDisplayName || ''}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #000;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #4267B2;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            color: #4267B2;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            font-size: 14px;
            color: #666;
          }
          .section {
            margin-bottom: 20px;
          }
          .section-title {
            font-weight: bold;
            font-size: 16px;
            color: #4267B2;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 10px;
          }
          .info-row {
            display: flex;
            margin-bottom: 8px;
          }
          .info-label {
            font-weight: bold;
            width: 150px;
            color: #333;
          }
          .info-value {
            color: #666;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          th {
            background-color: #4267B2;
            color: white;
            padding: 10px;
            text-align: left;
            border: 1px solid #ddd;
          }
          td {
            padding: 8px;
            border: 1px solid #ddd;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
          }
          .print-btn {
            background-color: #4267B2;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            margin-bottom: 20px;
          }
          .print-btn:hover {
            background-color: #5578C7;
          }
        </style>
      </head>
      <body>
        <button class="print-btn no-print" onclick="window.print()">Print</button>

        <div class="header">
          <h1>LAB ORDER</h1>
          <p>Date: ${requestDate} | Time: ${requestTime}</p>
        </div>

        <div class="section">
          <div class="section-title">Patient Information</div>
          <div class="info-row">
            <div class="info-label">Patient Name:</div>
            <div class="info-value">${this.patientDisplayName || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">CR Number:</div>
            <div class="info-value">${row.crNumber || this.patientDisplayCode || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Age/Gender:</div>
            <div class="info-value">${this.patientAgeGender || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Visit Number:</div>
            <div class="info-value">${row.visitNumberId || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Prescribed By:</div>
            <div class="info-value">${row.prescribedBy || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Status:</div>
            <div class="info-value">${statusText || '-'}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Lab Services</div>
          <table>
            <thead>
              <tr>
                <th style="width: 50px;">S.No</th>
                <th>Investigation</th>
                <th style="width: 100px; text-align: right;">Price</th>
                <th style="width: 100px; text-align: right;">Net</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${labRows}
            </tbody>
          </table>
        </div>

        <div class="footer"></div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  }

  private loadLabPastOrdersData() {
    this.labPastOrdersData = [];
    if (!this.item.patientId || !this.item.appointmentId) return;

    const ensureRequisitionStatusEnums = async () => {
      if (this.requisitionStatusEnums.length) return;
      try {
        const list = await this.sharedService.getRequisitionStatusEnums();
        this.requisitionStatusEnums = Array.isArray(list) ? list : [];
      } catch { this.requisitionStatusEnums = []; }
    };

    this.patientorderService
      .getOrderByPatientIdVisitNumberMultiOrder(this.item.patientId, this.item.appointmentId)
      .then(async (orders: any[]) => {
        await ensureRequisitionStatusEnums();
        if (!orders || !orders.length) {
          this.labPastOrdersData = [];
          return;
        }
        let doctorData: any[] = [];
        let userData: any[] = [];
        try {
          const createdByIds = [...new Set(orders.map((o: any) => o.createdBy).filter(Boolean))];
          const [docRes, userRes] = await Promise.all([
            this.sharedService.geConsultingDoctorList().catch(() => []),
            createdByIds.length ? this.sharedService.getUserDetailsByIds(createdByIds).catch(() => []) : Promise.resolve([])
          ]);
          doctorData = docRes || [];
          userData = userRes || [];
        } catch {
          doctorData = [];
          userData = [];
        }

        const labRows: any[] = [];
        orders.forEach((ordermaster: any) => {
          if (!ordermaster?.orderdetails?.length) return;
          const labDetails = ordermaster.orderdetails.filter((d: any) => d.moduleName && d.moduleName.toLowerCase() === 'laboratory');
          if (!labDetails.length) return;

          const doctor = doctorData.find((x: any) => x.id === ordermaster.doctorId || x.employeeId === ordermaster.doctorId);
          const prescribedBy = doctor?.displayName || doctor?.name || '';
          const user = userData.find((u: any) => u.id === ordermaster.createdBy) || null;
          const preparedBy = user?.name || user?.displayName || '';

          const combinedRequestedOn = this.combineOrderDateTime(ordermaster.orderDate, ordermaster.orderTime);
          const hasCollection = !this.isDefaultDateTime(ordermaster.collectionDatetime) || !this.isDefaultDateTime(ordermaster.sampleCollectionDate);
          // Default should not show "Signed" for lab history; show lab pending until requisitionstatus arrives.
          const headerStatusCode = hasCollection ? 'SAMPLECOLLECTED' : 'PENDING';

          const requisitionorderEntryDtl = labDetails.map((d: any) => {
            let detail: any = {};
            try { detail = d.otherDetail ? JSON.parse(d.otherDetail) : {}; } catch { detail = {}; }
            return {
              // Used to match grouped-by-code requisitionorderEntryDtl[].investigationId
              investigationId:
                detail.serviceId ||
                detail.investigationId ||
                detail.serviceCode ||
                null,
              investigationName: detail.serviceName || '',
              price: detail.testPrice || 0,
              net: detail.totalPrice || 0,
              requisitionStatus: headerStatusCode,
              serviceGroupId: detail.serviceGroupId || null,
              serviceGroupName: detail.serviceGroupName || null,
            };
          });
          const totalAmount = requisitionorderEntryDtl.reduce((sum: number, x: any) => sum + (Number(x.net) || 0), 0);
          const rowColor = this.getLabRequisitionRowColor(headerStatusCode);

          labRows.push({
            patientId: ordermaster.patientId,
            appointmentId: ordermaster.appointmentId,
            facilityId: ordermaster.facilityId || this.facilityId || this.item.facilityId,
            crNumber: ordermaster.code,
            visitNumberId: ordermaster.visitNumberId,
            investigation: requisitionorderEntryDtl.map((x: any) => x.investigationName).join(', '),
            requisitionEntryDate: combinedRequestedOn || ordermaster.orderDate,
            prescribedBy,
            preparedBy,
            sampleNumber: '',
            requisitionStatus: headerStatusCode,
            requisitionorderEntryDtl,
            totalAmount,
            rowColor,
            sampleStatus: headerStatusCode,
            requisitionId:
              ordermaster?.requisitionId ??
              ordermaster?.RequisitionId ??
              ordermaster?.requisitionEntryId ??
              ordermaster?.requisitionentryId ??
              null,
            expanded: false
          });
        });

        try {
          // grouped-by-code sometimes returns [] if dates are empty, so provide a safe range.
          const orderDateTimes = orders
            .map((o: any) => o?.orderDate)
            .filter(Boolean)
            .map((d: any) => new Date(d).getTime())
            .filter((t: any) => Number.isFinite(t));
          // Month-to-date range: from start of current month to today
          const fromObj = new Date();
          fromObj.setDate(1);
          fromObj.setHours(0, 0, 0, 0);
          const toObj = new Date();

          const fid = this.facilityId || this.item.facilityId || '';
          // grouped-by-code must receive the same patientId as lab-service requisitionstatus.
          // Use patientId from the fetched orders (not from this.item), because this.item can differ.
          const effectivePatientId = orders?.[0]?.patientId ?? this.item.patientId;
          const fromStr = fromObj.toISOString();
          const toStr = toObj.toISOString();

          const reqResponse: any = await this.sharedService.getRequisitionEntryGroupedByCode(
            effectivePatientId,
            fid,
            '',
            fromStr,
            toStr,
            '',
            '',
            '',
            1,
            500
          );

          const reqBody = reqResponse?.body ?? reqResponse;
          const reqList: any[] = Array.isArray(reqBody)
            ? reqBody
            : Array.isArray(reqResponse?.value)
              ? reqResponse.value
              : [];

          const norm = (v: any) => String(v ?? '').trim().toLowerCase();
          const rowTime = (r: any) => {
            const v = r?.requisitionEntryDate ?? r?.requisitionEntryDateTime ?? r?.orderDate ?? '';
            if (v instanceof Date) return v.getTime();
            const t = Date.parse(String(v));
            return Number.isFinite(t) ? t : 0;
          };
          const reqTime = (c: any) => {
            const cv = c?.requisitionEntryDate ?? c?.createdAt ?? c?.createdAtDisplay ?? '';
            if (cv instanceof Date) return cv.getTime();
            const t = Date.parse(String(cv));
            return Number.isFinite(t) ? t : 0;
          };

          // Which rows are eligible to receive a given requisition (match criteria).
          const rowMatchesRequisition = (r: any, req: any, byRequisitionIdOnly = false) => {
            if (req?.id && r.requisitionId && norm(r.requisitionId) === norm(req.id)) return true;
            if (byRequisitionIdOnly) return false;
            if (req?.crNumber && r.crNumber && norm(req.crNumber) === norm(r.crNumber)) return true;
            if (req?.visitNumberId && r.visitNumberId && norm(req.visitNumberId) === norm(r.visitNumberId)) return true;
            if (req?.appointmentId && r.appointmentId && norm(req.appointmentId) === norm(r.appointmentId)) return true;
            return false;
          };

          // Assign each requisition to at most one row (1:1) so one requisition's status is not applied to all rows.
          const assignedRowIndices = new Set<number>();
          const assignMatchToRow = (r: any, match: any) => {
            r.sampleNumber = match.dtlSampleNumber ?? match.sampleNumber ?? r.sampleNumber;
            r.requisitionId = match.id ?? r.requisitionId;
            const dtl = match?.requisitionorderEntryDtl ?? [];
            const detailStatuses: string[] = Array.isArray(dtl)
              ? dtl
                .map((x: any) => x?.requisitionStatus ?? x?.reqStatus ?? x?.requisitionstatus)
                .filter(Boolean)
                .map((s: any) => String(s).trim().toUpperCase())
              : [];
            const has = (s: string) => detailStatuses.includes(s);
            let chosen = '';
            if (has('PRINTED') || has('RESULTPRINTED')) chosen = 'PRINTED';
            else if (has('RESULTCERTIFIED')) chosen = 'RESULTCERTIFIED';
            else if (has('RESULTENTERED')) chosen = 'RESULTENTERED';
            else if (has('PARTIALSAMPLEACCEPTED')) chosen = 'PARTIALSAMPLEACCEPTED';
            else if (has('SAMPLEACCEPTED') || has('SAMPLERECEIVED') || has('ACCEPTED')) chosen = 'SAMPLEACCEPTED';
            else if (has('SAMPLECOLLECTED') || has('COLLECTED')) chosen = 'SAMPLECOLLECTED';
            else chosen = detailStatuses[0] || r.sampleStatus;
            r.sampleStatus = chosen;
            r.requisitionStatus = chosen;
            r.rowColor = this.getLabRequisitionRowColor(chosen) || r.rowColor;
            r.displayStatusCode = chosen;
            if (Array.isArray(r.requisitionorderEntryDtl) && Array.isArray(dtl)) {
              r.requisitionorderEntryDtl = r.requisitionorderEntryDtl.map((d: any, idx: number) => {
                const invId = d?.investigationId;
                const dPrice = d?.price != null ? Number(d.price) : null;
                const foundByInv = invId
                  ? dtl.find((x: any) => x?.investigationId && norm(x.investigationId) === norm(invId))
                  : null;
                const foundByPrice =
                  !foundByInv && dPrice != null
                    ? dtl.find((x: any) => (x?.price != null ? Number(x.price) : null) === dPrice)
                    : null;
                const found = foundByInv || foundByPrice;
                if (!found) {
                  const byIndex = dtl[idx];
                  const stByIndex = byIndex?.requisitionStatus ?? byIndex?.reqStatus;
                  const codeByIndex = byIndex?.code ?? byIndex?.sampleNo ?? byIndex?.sampleNumber ?? null;
                  return {
                    ...d,
                    requisitionStatus: stByIndex ? String(stByIndex).trim().toUpperCase() : d.requisitionStatus,
                    ...(codeByIndex != null ? { sampleNo: String(codeByIndex) } : {}),
                  };
                }
                const st = found?.requisitionStatus ?? found?.reqStatus;
                const sampleCode = found?.code ?? found?.sampleNo ?? found?.sampleNumber ?? null;
                return {
                  ...d,
                  requisitionStatus: st ? String(st).trim().toUpperCase() : d.requisitionStatus,
                  ...(sampleCode != null ? { sampleNo: String(sampleCode) } : {}),
                };
              });
            }
          };

          // First pass: rows that already have requisitionId from backend — assign by id match only (1:1).
          reqList.forEach((req: any) => {
            if (!req?.id) return;
            const reqId = norm(req.id);
            let bestIdx = -1;
            let bestDiff = Number.POSITIVE_INFINITY;
            labRows.forEach((r: any, idx: number) => {
              if (assignedRowIndices.has(idx)) return;
              if (!rowMatchesRequisition(r, req, true)) return; // only requisitionId match
              const diff = Math.abs(rowTime(r) - reqTime(req));
              if (diff < bestDiff) {
                bestDiff = diff;
                bestIdx = idx;
              }
            });
            if (bestIdx >= 0) {
              assignedRowIndices.add(bestIdx);
              assignMatchToRow(labRows[bestIdx], req);
            }
          });

          // Second pass: for each requisition not yet assigned, assign to the single best-matching row (by crNumber, then visit/appointment, closest date).
          reqList.forEach((req: any) => {
            if (!req?.id) return;
            const reqId = norm(req.id);
            const alreadyAssigned = labRows.some((r: any, idx: number) => assignedRowIndices.has(idx) && norm(r.requisitionId) === reqId);
            if (alreadyAssigned) return;
            let bestIdx = -1;
            let bestDiff = Number.POSITIVE_INFINITY;
            labRows.forEach((r: any, idx: number) => {
              if (assignedRowIndices.has(idx)) return;
              if (!rowMatchesRequisition(r, req)) return;
              const diff = Math.abs(rowTime(r) - reqTime(req));
              if (diff < bestDiff) {
                bestDiff = diff;
                bestIdx = idx;
              }
            });
            if (bestIdx >= 0) {
              assignedRowIndices.add(bestIdx);
              assignMatchToRow(labRows[bestIdx], req);
            }
          });

          const uniqueReqIds = [
            ...new Set(labRows.map((r: any) => r.requisitionId).filter(Boolean).map((id: any) => String(id).trim()))
          ] as string[];

          if (uniqueReqIds.length > 0) {
            const statusRes: any = await this.sharedService.getRequisitionStatus(uniqueReqIds);
            const statusList: any[] =
              (Array.isArray(statusRes?.value) ? statusRes.value : null) ??
              (Array.isArray(statusRes?.body?.value) ? statusRes.body.value : null) ??
              (Array.isArray(statusRes?.body) ? statusRes.body : null) ??
              (Array.isArray(statusRes) ? statusRes : []) ??
              [];

            // OData returns multiple reqStatus rows per requisitionentryId.
            // To avoid showing the "first" status, pick the latest by timestamp.
            const toTs = (x: any): number => {
              const s = x?.lastModifiedAt ?? x?.createdAt ?? x?.requisitionDate ?? '';
              const t = Date.parse(String(s));
              return Number.isFinite(t) ? t : 0;
            };

            const latestByReq = new Map<string, { status: string; ts: number }>();
            statusList.forEach((x: any) => {
              const id = norm(
                x?.requisitionentryId ?? x?.RequisitionEntryId ?? x?.requisitionEntryId
              );
              if (!id) return;
              const st = String(x?.reqStatus ?? x?.ReqStatus ?? x?.reqstatus ?? '')
                .trim()
                .toUpperCase();
              if (!st) return;
              const ts = toTs(x);
              const prev = latestByReq.get(id);
              if (!prev || ts >= prev.ts) {
                latestByReq.set(id, { status: st, ts });
              }
            });

            labRows.forEach((r: any) => {
              if (!r.requisitionId) return;
              const key = norm(r.requisitionId);
              const latest = latestByReq.get(key);
              if (!latest?.status) return;
              const chosen = latest.status;
              r.sampleStatus = chosen;
              r.requisitionStatus = chosen;
              r.rowColor = this.getLabRequisitionRowColor(chosen) || r.rowColor;
              r.displayStatusCode = chosen;
            });
          }
        } catch {
          // fallback to ordermaster-only view
        }

        // Batch-enrich serviceGroupName for detail rows that have serviceGroupId but no name
        await this.enrichLabDetailServiceGroupNames(labRows);

        this.labPastOrdersData = labRows;
      })
      .catch(() => { this.labPastOrdersData = []; });
  }





  public actionColumns: TableActionColumn[] = [
    {
      icon: 'visibility',
      title: 'Common.View',
      click: (row: any) => {
        this.viewPastOrder(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => true
    }
  ];

  viewPastOrder(row: any) {
    console.log('View past order:', row);
  }

  printPastOrder(row: any) {
    if (!row.orderDetails || row.orderDetails.length === 0) {
      this.formValidationService.showFailerToast('No medicine details available to print');
      return;
    }

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    const formattedDate = row.RequestDate || '-';
    const formattedTime = row.RequestTime || '-';

    let medicineRows = '';
    row.orderDetails.forEach((detail, index) => {
      medicineRows += `
        <tr>
          <td style="padding: 8px; border: 1px solid #ddd;">${index + 1}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${detail.medicineName}</td>
          <td style="padding: 8px; border: 1px solid #ddd; text-align: center;">${detail.quantity}</td>
          <td style="padding: 8px; border: 1px solid #ddd;">${detail.instructions || '-'}</td>
        </tr>
      `;
    });

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Medication Order - ${row.name || ''}</title>
        <style>
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #000;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #4267B2;
            padding-bottom: 15px;
            margin-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            color: #4267B2;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            font-size: 14px;
            color: #666;
          }
          .section {
            margin-bottom: 20px;
          }
          .section-title {
            font-weight: bold;
            font-size: 16px;
            color: #4267B2;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
            margin-bottom: 10px;
          }
          .info-row {
            display: flex;
            margin-bottom: 8px;
          }
          .info-label {
            font-weight: bold;
            width: 150px;
            color: #333;
          }
          .info-value {
            color: #666;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          th {
            background-color: #4267B2;
            color: white;
            padding: 10px;
            text-align: left;
            border: 1px solid #ddd;
          }
          td {
            padding: 8px;
            border: 1px solid #ddd;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
          }
          .print-btn {
            background-color: #4267B2;
            color: white;
            padding: 10px 20px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            margin-bottom: 20px;
          }
          .print-btn:hover {
            background-color: #5578C7;
          }
        </style>
      </head>
      <body>
        <button class="print-btn no-print" onclick="window.print()">Print</button>

        <div class="header">
          <h1>MEDICATION ORDER</h1>
          <p>Date: ${formattedDate} | Time: ${formattedTime}</p>
          <p>Request No: ${row.RequestNumber || '-'}</p>
        </div>

        <div class="section">
          <div class="section-title">Patient Information</div>
          <div class="info-row">
            <div class="info-label">Patient Name:</div>
            <div class="info-value">${row.name || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">CR Number:</div>
            <div class="info-value">${row.CrNo || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Consultant:</div>
            <div class="info-value">${row.consultantName || '-'}</div>
          </div>
          <div class="info-row">
            <div class="info-label">Status:</div>
            <div class="info-value">${row.statusType || '-'}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Prescribed Medications</div>
          <table>
            <thead>
              <tr>
                <th style="width: 50px;">S.No</th>
                <th>Medicine Name</th>
                <th style="width: 100px; text-align: center;">Quantity</th>
                <th>Instructions</th>
              </tr>
            </thead>
            <tbody>
              ${medicineRows}
            </tbody>
          </table>
        </div>

        <div class="footer"></div>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  }

  loadPastOrders() {
    if (!this.item.patientId || this.item.patientId === '00000000-0000-0000-0000-000000000000') {
      this.pastOrdersData = [];
      this.labPastOrdersData = [];
      return;
    }

    const filter = new Filter();

    this.processPastOrdersData(filter).then((response: any) => {
      const all = response.body || [];
      this.pastOrdersData = this.item.appointmentId
        ? all.filter((o: any) => o.appointmentId === this.item.appointmentId)
        : all;
      console.log('Past orders loaded:', this.pastOrdersData.length);
    }).catch((error) => {
      console.error('Error loading past orders:', error);
      this.pastOrdersData = [];
    });

    this.loadLabPastOrdersData();
  }

  private processPastOrdersData(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      // Only load data if patient is selected
      if (!this.item.patientId || this.item.patientId === '00000000-0000-0000-0000-000000000000') {
        console.log('No patient selected for past orders');
        resolve({ body: [], totalCount: 0 });
        return;
      }

      console.log('Loading past orders for patient:', this.item.patientId);

      const fromDate = new Date();
      fromDate.setMonth(fromDate.getMonth() - 3);
      const toDate = new Date();

      console.log('Date range:', fromDate.toDateString(), 'to', toDate.toDateString());

      this.sharedService.getPharmacyDispEntryList(
        filter,
        '',
        this.item.patientId,
        this.item.facilityId || '',
        '',
        '',
        '',
        '',
        '',
        fromDate.toDateString(),
        toDate.toDateString(),
        '',
        'pending'
      ).then((responseVisitList: any) => {
        console.log('Pharmacy dispense list response:', responseVisitList);

        if (!responseVisitList || !responseVisitList.body || responseVisitList.body.length === 0) {
          console.log('No past orders found');
          resolve({ body: [], totalCount: 0 });
          return;
        }

        console.log('Found', responseVisitList.body.length, 'past orders');

        // Extract IDs for batch API calls
        const appids = responseVisitList.body.map((x) => x.appointmentId);
        const appointmentPatientList = responseVisitList.body.filter(
          (item, i, arr) => arr.findIndex((t) => t.patientId === item.patientId) === i
        );
        const patientids = appointmentPatientList.map((k) => k.patientId);
        const uniqueCreatedByIds = [...new Set(responseVisitList.body.map((x: any) => x.createdBy as string).filter((id: string) => id))] as string[];
        const dispids = responseVisitList.body.map((x) => x.id);
        const orderids: string[] = responseVisitList.body.map((x: any) => x.orderId as string);

        console.log('Fetching related data for:', {
          appids: appids.length,
          patientids: patientids.length,
          uniqueCreatedByIds: uniqueCreatedByIds.length,
          orderids: orderids.length,
          orderidsArray: orderids
        });

        // Fetch all related data with error handling
        Promise.all([
          this.sharedService.getVisitByAppointmentIds(appids).catch(() => []),
          this.sharedService.geConsultingDoctorList().catch(() => []),
          this.sharedService.getAdmissionByAppointmentIds(appids).catch(() => []),
          this.sharedService.getLocationListExpan('locationtypeId eq \'WARD\'', 'id,name,displayName', false, 'locationHierarchy').catch(() => ({ value: [] })),
          this.sharedService.getLocationList('locationtypeId eq \'ROOM\'', '').catch(() => ({ value: [] })),
          this.sharedService.fetchOdataBedData('', '').catch(() => ({ value: [] })),
          this.sharedService.getPatientListDist(patientids).catch(() => []),
          this.sharedService.getReferralss('', 'name,displayName,id,referredBy').catch(() => ({ value: [] })),
          this.sharedService.getUserDetailsByIds(uniqueCreatedByIds).catch(() => []),
          this.sharedService.getPharmacyBillingList(appids).catch(() => []),
          this.sharedService.getDispensDetailsByIds(appids).catch(() => []),
          this.sharedService.getPharmacyByPatientData(patientids).catch(() => []),
          this.sharedService.getOrderDetailsBasedOnId(orderids).catch(() => []),
          this.sharedService.getbyPatientIds(patientids).catch(() => [])
        ]).then((responses: any) => {
          const visitEntryData = responses[0];
          const doctorData = responses[1];
          const directionData = responses[2];
          const wardData = responses[3].value;
          const roomData = responses[4].value;
          const bedData = responses[5].value;
          const patientList = responses[6];
          const referralsData = responses[7].value;
          const userPrepbyData = responses[8];
          const pharmacyBillData = responses[9];
          const pharmacyRequisitionData = responses[10];
          const pharmacyBillPatientData = responses[11];
          const orderMasterData = responses[12];
          const walkinpatientData = responses[13];

          console.log('Related data fetched successfully:', {
            visitEntryData: visitEntryData?.length || 0,
            doctorData: doctorData?.length || 0,
            directionData: directionData?.length || 0,
            wardData: wardData?.length || 0,
            patientList: patientList?.length || 0,
            orderMasterData: orderMasterData?.length || 0,
            pharmacyBillData: pharmacyBillData?.length || 0
          });

          console.log('Processing', responseVisitList.body.length, 'orders');

          // Process each element
          responseVisitList.body.forEach((element) => {
            console.log('Processing element:', element.id, 'orderId:', element.orderId);

            // Process order data - use code for Request Number
            const order = orderMasterData?.find((x) => x.id == element.orderId);
            console.log('Found order:', order);
            if (order) {
              element.RequestNumber = order.code;
              element.RequestDateTime = order.createdAt;
              if (order.createdAt) {
                const istDate = this.convertUtcToIst(order.createdAt);
                element.RequestDate = this.datepipe.transform(istDate, this.commonMethod.datepipeFormat, '+0530') || order.createdAt.split('T')[0];
                element.RequestTime = this.datepipe.transform(istDate, 'HH:mm:ss', '+0530') || '';
              }
              if (order.visitTypeId) {
                element.visitTypeId = order.visitTypeId;
              }
              // Get created by name from user details
              if (order.createdBy) {
                const createdByUser = userPrepbyData?.find((x) => x.id === order.createdBy);
                element.createdByName = createdByUser?.name || createdByUser?.displayName || '-';
              } else {
                element.createdByName = '-';
              }
            } else {
              element.RequestNumber = element.code || '';
              element.RequestDateTime = element.createdAt;
              if (element.createdAt) {
                const istDate = this.convertUtcToIst(element.createdAt);
                element.RequestDate = this.datepipe.transform(istDate, this.commonMethod.datepipeFormat, '+0530') || element.createdAt.split('T')[0];
                element.RequestTime = this.datepipe.transform(istDate, 'HH:mm:ss', '+0530') || '';
              }
              element.createdByName = '-';
            }

            // Process visit data
            const visit = visitEntryData?.find((x) => x.refId == element.appointmentId);
            console.log('Found visit for appointment', element.appointmentId, ':', visit);
            if (visit) {
              element.visitNumber = visit.visitNumberId;
              element.departmentId = this.departmentdata.find((x) => x.id == visit.departmentId)?.displayName || '';
              element.clinicId = this.clinicData.find((x) => x.id == visit.clinicId)?.displayName || '';
              element.visitType = this.VisitTypeData.find((x) => x.id.toLowerCase() == visit.visitType.toLowerCase())?.displayName || visit.visitType || '';
              element.visitTypeId = visit.visitType;

              // Handle INPATIENT specific data
              if (visit.visitType == 'INPATIENT') {
                const direction = directionData.find((x) => x.id == visit.refId);
                if (direction) {
                  const wardinfo = wardData.find((x) => x.id === direction.wardId);
                  if (wardinfo) {
                    element.departmentId = wardinfo.displayName;
                  }
                  let location = '';
                  const roomInfo = roomData.find((x) => x.id === direction.roomId);
                  if (roomInfo && roomInfo.displayName) {
                    location = roomInfo.displayName;
                  }
                  const bedinfo = bedData.find((x) => x.id === direction.bedId);
                  if (bedinfo) {
                    location += ' ' + bedinfo.displayName;
                  }
                  element.clinicId = location;
                }
              }
            } else {
              // Fallback if visit not found - use order data for ward mapping
              element.visitNumber = element.visitNumberId || '';
              element.visitType = element.visitTypeId || 'IPD';
            }

            // Try to get ward name from createdBy user's depart array if not already set
            if (!element.departmentId || element.departmentId.includes('0000')) {
              console.log('Element needs ward resolution:', {
                elementId: element.id,
                currentDepartmentId: element.departmentId,
                createdBy: element.createdBy
              });

              const userDetail = userPrepbyData?.find((x) => x.userid == element.createdBy || x.id == element.createdBy);
              console.log('User detail found:', userDetail);

              if (userDetail) {
                console.log('User depart array:', userDetail.depart);

                if (userDetail.depart && userDetail.depart.length > 0) {
                  // Find ward assignment from user's depart array
                  const wardAssignment = userDetail.depart.find((d) => d.locationTypeId === 'Ward');
                  console.log('Ward assignment found:', wardAssignment);

                  if (wardAssignment && wardAssignment.departmentId) {
                    console.log('Looking for ward with ID:', wardAssignment.departmentId);
                    console.log('Available wards:', wardData);

                    const wardinfo = wardData.find((x) => x.id === wardAssignment.departmentId);
                    console.log('Ward info found:', wardinfo);

                    if (wardinfo) {
                      element.departmentId = wardinfo.displayName;
                      console.log('Set departmentId to:', element.departmentId);
                    } else {
                      console.log('No matching ward found in wardData');
                    }
                  } else {
                    console.log('Ward assignment missing departmentId');
                  }
                } else {
                  console.log('User has no depart array or it is empty');
                }
              } else {
                console.log('User not found in userPrepbyData');
              }
            }

            element.appointmentDate = this.datepipe.transform(element.createdAt, this.commonMethod.datepipeFormat);

            // Process billing data
            const invPharmaData = pharmacyBillData.find((x) => x.appointmentId == element.appointmentId);
            if (invPharmaData) {
              const found = pharmacyBillPatientData.find((x) => x.visitTypeId == 'PHARMACY' && x.id == invPharmaData.invoiceId);
              if (found) {
                element.inoviceCode = found.code;
                element.statusType = 'Invoiced';
                element.invoiceId = found.id;
              } else {
                element.statusType = 'Pending for Invoice';
              }
            } else {
              element.statusType = 'Pending for Invoice';
            }

            // Process patient data
            if (element.dispenseType == 'WalkIn') {
              const walkinpatient = walkinpatientData.find((x) => x.id == element.patientId);
              if (walkinpatient) {
                const prifix = this.prefixTypeData.find((x) => x.id === walkinpatient.patientprefixId);
                const prifixname = prifix ? prifix.name : '';
                const displayName = walkinpatient.firstName + ' ' + (walkinpatient.middleName ? walkinpatient.middleName + ' ' : '') + (walkinpatient.lastName || '');
                element.name = prifixname + ' ' + displayName;
                element.CrNo = walkinpatient.code;
                const gandar = this.ganderdata.find((y) => y.id === walkinpatient.gender);
                if (gandar) {
                  element.ageCalculation = this.commonMethod.CalculateAgeGender(walkinpatient.dob, gandar.displayName);
                }
              }
            } else {
              const patientData = patientList.find((x) => x.id == element.patientId);
              if (patientData) {
                const prifix = this.prefixTypeData.find((x) => x.id === patientData.patregi.patientprefixId);
                const prifixname = prifix ? prifix.name : '';
                element.name = prifixname + ' ' + patientData.patregi.displayName;
                element.CrNo = patientData.patregi.code;

                const StatusType = this.StatusTypeData.find((x) => x.id === element.statusType);
                if (StatusType) {
                  element.statusType = StatusType.displayName;
                }

                const gandar = this.ganderdata.find((y) => y.id === patientData.patregi.gender);
                if (gandar) {
                  element.ageCalculation = this.commonMethod.CalculateAgeGender(patientData.patregi.dob, gandar.displayName);
                }

                // Process consultant name
                if (element.visitTypeId?.toLowerCase() === 'outpatient') {
                  const doctorref = referralsData.find((x) => x.id == element.doctorId) || doctorData.find((x) => x.id == element.doctorId);
                  if (doctorref) {
                    element.consultantName = doctorref.displayName;
                  }
                } else {
                  const doctorref = doctorData.find((x) => x.id == element.doctorId);
                  if (doctorref) {
                    element.consultantName = doctorref.displayName;
                  }
                }

                const doctor = userPrepbyData.find((x) => x.id == element.createdBy);
                if (doctor) {
                  element.doctorName = doctor.name;
                }
              }
            }
          });

          // Sort by RequestDateTime descending
          responseVisitList.body.sort((a, b) => {
            const dateA = a.RequestDateTime ? new Date(a.RequestDateTime) : new Date(0);
            const dateB = b.RequestDateTime ? new Date(b.RequestDateTime) : new Date(0);
            return dateB.getTime() - dateA.getTime();
          });

          // Fetch order details for all orders
          const orderIds = responseVisitList.body.map(x => x.orderId).filter(id => id);
          if (orderIds.length > 0) {
            this.sharedService.getOrderDetailsBasedOnId(orderIds).then((orders: any[]) => {
              console.log('Order details fetched:', orders);

              // Collect all unique medicine IDs from all orders
              const allMedicineIds = new Set<string>();
              orders?.forEach(order => {
                if (order && order.orderdetails && order.orderdetails.length > 0) {
                  order.orderdetails.forEach((detail) => {
                    if (detail.moduleId) {
                      allMedicineIds.add(detail.moduleId);
                    }
                  });
                }
              });

              const medicineIdsArray = Array.from(allMedicineIds);
              console.log('Fetching medicine names for IDs:', medicineIdsArray);

              // Fetch medicine names if we have IDs
              if (medicineIdsArray.length > 0) {
                const medicineIdsFilter = medicineIdsArray.map(id => `'${id}'`).join(',');
                this.sharedService.getDrugList(
                  `Id in (${medicineIdsFilter}) and Status eq 'ACTIVE'`,
                  '*'
                ).then((medicineResponse: any) => {
                  console.log('Medicine data fetched:', medicineResponse);
                  const medicineData = medicineResponse?.value || [];

                  // Create a map of medicine ID to medicine name
                  const medicineMap = new Map();
                  medicineData.forEach(med => {
                    medicineMap.set(med.id, med.displayName || med.name);
                  });

                  // Map order details to each row
                  responseVisitList.body.forEach(element => {
                    element.expanded = false;
                    element.orderDetails = [];

                    const order = orders?.find(o => o.id === element.orderId);
                    if (order && order.orderdetails && order.orderdetails.length > 0) {
                      // Parse order details into structured data
                      const summaryParts = [];
                      order.orderdetails.forEach((detail, index) => {
                        let medicineInfo: any = {};
                        if (detail.otherDetail) {
                          try {
                            medicineInfo = JSON.parse(detail.otherDetail);
                          } catch (e) {
                            console.error('Error parsing otherDetail:', e);
                          }
                        }

                        // Get medicine name from the map using moduleId
                        const medicineName = medicineMap.get(detail.moduleId) || medicineInfo.displayMedication || medicineInfo.serviceName || 'N/A';
                        const quantity = medicineInfo.totalQuantity || 'N/A';
                        const instructions = medicineInfo.freeTextSig || medicineInfo.specialInstructions || '';

                        element.orderDetails.push({ medicineName, quantity, instructions });
                        summaryParts.push(`${index + 1}. ${medicineName} (Qty: ${quantity})${instructions ? ' - ' + instructions : ''}`);
                      });
                      element.orderDetailsSummary = summaryParts.join(' | ');
                    } else {
                      element.orderDetailsSummary = 'No order details available';
                    }
                  });

                  console.log('Processed past orders with medicine names:', responseVisitList.body);
                  console.log('Returning', responseVisitList.body.length, 'orders');
                  resolve(responseVisitList);
                }).catch(error => {
                  console.error('Error fetching medicine names:', error);
                  // Still resolve with data even if medicine names fail
                  responseVisitList.body.forEach(element => {
                    element.expanded = false;
                    element.orderDetails = [];

                    const order = orders?.find(o => o.id === element.orderId);
                    if (order && order.orderdetails && order.orderdetails.length > 0) {
                      order.orderdetails.forEach((detail, index) => {
                        let medicineInfo: any = {};
                        if (detail.otherDetail) {
                          try {
                            medicineInfo = JSON.parse(detail.otherDetail);
                          } catch (e) {
                            console.error('Error parsing otherDetail:', e);
                          }
                        }
                        const medicineName = medicineInfo.displayMedication || medicineInfo.serviceName || 'N/A';
                        const quantity = medicineInfo.totalQuantity || 'N/A';
                        const instructions = medicineInfo.freeTextSig || medicineInfo.specialInstructions || '';
                        element.orderDetails.push({ medicineName, quantity, instructions });
                      });
                    }
                    element.orderDetailsSummary = 'Medicine details available';
                  });
                  resolve(responseVisitList);
                });
              } else {
                // No medicine IDs found
                responseVisitList.body.forEach(element => {
                  element.expanded = false;
                  element.orderDetails = [];
                  element.orderDetailsSummary = 'No order details available';
                });
                resolve(responseVisitList);
              }
            }).catch(error => {
              console.error('Error fetching order details:', error);
              // Still resolve with data even if order details fail
              responseVisitList.body.forEach(element => {
                element.expanded = false;
                element.orderDetails = [];
                element.orderDetailsSummary = 'Unable to load order details';
              });
              resolve(responseVisitList);
            });
          } else {
            console.log('No order IDs found');
            responseVisitList.body.forEach(element => {
              element.expanded = false;
              element.orderDetails = [];
              element.orderDetailsSummary = 'No order details available';
            });
            resolve(responseVisitList);
          }
        }).catch((error) => {
          console.error('Error fetching related data:', error);
          reject(error);
        });
      }).catch((error) => {
        console.error('Error fetching pharmacy dispense list:', error);
        reject(error);
      });
    });
  }

  // ─── Radiology Report ──────────────────────────────────────────────────────

  async openIpdRadiologyReportWindow(parentRow: any, detailRow: any, event?: Event): Promise<void> {
    if (event) event.stopPropagation();

    const patientId = (parentRow?.patientId || this.item?.patientId || '').trim();
    if (!patientId || patientId === this.emptyGuid) {
      this.formValidationService.showFailerToast('Patient information is missing');
      return;
    }

    SwalLoaderUtility.showLoader();
    try {
      const radiologyRes = await this.sharedService.getRadiologyRequisitionsByPatientId(patientId);
      let list = this.normalizeRadiologyApiList(radiologyRes);

      if (list.length === 0) {
        this.formValidationService.showFailerToast('Radiology data not found for this patient');
        return;
      }

      // Narrow to the specific investigation clicked
      const invId = (detailRow?.investigationId || '').trim();
      const invName = (detailRow?.investigationName || '').trim().toLowerCase();
      if (invId && invId !== this.emptyGuid) {
        const byId = list.filter((x: any) => this.sameGuid(x?.investigationId, invId));
        if (byId.length > 0) {
          list = byId;
        } else if (invName) {
          const byName = list.filter((x: any) =>
            String(x?.name || x?.investigationName || '').toLowerCase().includes(invName) ||
            invName.includes(String(x?.name || x?.investigationName || '').toLowerCase())
          );
          if (byName.length > 0) list = byName;
        }
      }

      if (list.length === 0) {
        this.formValidationService.showFailerToast('Radiology data not found for this investigation');
        return;
      }

      await this.openRadiologyRequisitionModal(list);
    } catch (err) {
      console.error('openIpdRadiologyReportWindow', err);
      this.formValidationService.showFailerToast('Radiology data not found');
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  private async openRadiologyRequisitionModal(radiologyList: any[]): Promise<void> {
    const allIds: string[] = (radiologyList || [])
      .map((x: any) => x?.id ?? x?.Id)
      .filter((id: any) => !!id)
      .map((id: any) => String(id));

    (window as any).__cpoeRadiologyView = (reqId: string) => {
      void this.openRadiologyReportViewWindow(reqId);
    };
    (window as any).__cpoeRadiologyPrint = (reqId: string, preOpened?: Window | null) => {
      void this.printRadiologyReportByRequisitionId(reqId, preOpened);
    };
    (window as any).__cpoeRadiologyPrintAll = (preOpened?: Window | null) => {
      if (allIds.length > 0) void this.printRadiologyReportsByRequisitionIds(allIds, preOpened);
    };

    if (this.ipdRadiologyReportWindow && !this.ipdRadiologyReportWindow.closed) {
      try { this.ipdRadiologyReportWindow.close(); } catch { /* ignore */ }
    }
    const win = window.open('', '_blank', 'width=820,height=560');
    if (!win) {
      this.formValidationService.showFailerToast('Unable to open window. Allow pop-ups and try again.');
      return;
    }
    this.ipdRadiologyReportWindow = win;

    const investigationMap = new Map<string, string>();
    const invIds = radiologyList.map((x: any) => x?.investigationId).filter(Boolean);
    if (invIds.length) {
      try {
        const invData = await this.sharedService.fetchOdatainvestigationtenants(
          `id in (${invIds.join(',')})`, 'id,name', true, []
        );
        (invData?.value || []).forEach((inv: any) => {
          if (inv?.id) investigationMap.set(String(inv.id), inv.name || inv.displayName || '');
        });
      } catch { /* non-blocking */ }
    }

    const patientName = `${this.item?.firstName || ''} ${this.item?.lastName || ''}`.trim();
    const formattedDate = this.datepipe.transform(new Date(), 'dd/MM/yyyy') || '';
    const formattedTime = this.datepipe.transform(new Date(), 'hh:mm a') || '';

    let rows = '';
    radiologyList.forEach((item: any, index: number) => {
      const reqId = item?.id ?? item?.Id;
      if (!reqId) return;
      const invName = investigationMap.get(item.investigationId) || item.name || item.investigationName || 'N/A';
      const rowClass = index % 2 === 0 ? 'even-row' : 'odd-row';
      rows += `
        <tr class="${rowClass}">
          <td style="padding:4px 8px;border-bottom:1px solid #ddd;text-align:center;">${index + 1}</td>
          <td style="padding:4px 8px;border-bottom:1px solid #ddd;">${invName}</td>
          <td style="padding:4px 8px;border-bottom:1px solid #ddd;white-space:nowrap;" class="no-print">
            <button class="row-action-btn row-action-view"
              onclick="event.stopPropagation();openRadiologyView('${reqId}');">View</button>
            <button class="row-action-btn row-action-print"
              onclick="event.stopPropagation();openRadiologyPrint('${reqId}');">Print</button>
          </td>
        </tr>`;
    });
    if (!rows) {
      rows = '<tr><td colspan="3" style="padding:8px;text-align:center;">No radiology studies found</td></tr>';
    }

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>Radiology Report - ${patientName}</title>
<style>
body{font-family:Arial,sans-serif;padding:20px;color:#000;}
.header{text-align:center;border-bottom:2px solid #4267B2;padding-bottom:15px;margin-bottom:20px;}
.header h1{margin:0;color:#4267B2;font-size:22px;}
.header p{margin:5px 0;font-size:13px;color:#666;}
.section-title{font-weight:bold;font-size:15px;color:#4267B2;border-bottom:1px solid #ddd;padding-bottom:5px;margin-bottom:10px;}
.hint{color:#555;font-size:12px;margin-bottom:12px;}
table{width:100%;border-collapse:collapse;border:1px solid #ddd;}
th{background:#4267B2;color:#fff;padding:8px;text-align:left;font-weight:bold;}
.even-row{background:#f9f9f9;} .odd-row{background:#fff;}
.even-row:hover,.odd-row:hover{background:#e3f2fd;}
.print-btn{background:#4267B2;color:#fff;padding:8px 18px;border:none;border-radius:4px;cursor:pointer;font-size:13px;margin-bottom:12px;margin-right:6px;}
.print-btn:hover{background:#5578C7;}
.print-btn-sec{background:#5a6268;} .print-btn-sec:hover{background:#6c757d;}
.row-action-btn{font-size:12px;padding:3px 10px;border-radius:4px;border:1px solid #4267B2;background:#fff;color:#4267B2;cursor:pointer;margin-right:5px;}
.row-action-btn:hover{background:#e3f2fd;}
.row-action-print{border-color:#5a6268;color:#444;} .row-action-print:hover{background:#eee;}
@media print{.no-print{display:none;}}
</style>
<script>
function openRadiologyView(reqId){
  if(window.opener&&window.opener['__cpoeRadiologyView']){
    window.opener['__cpoeRadiologyView'](reqId);
    try{window.close();}catch(e){}
  }
}
function openRadiologyPrint(reqId){
  var pw=window.open('','_blank');
  if(!pw){alert('Please allow pop-ups to print.');return;}
  try{pw.document.open();pw.document.write('<!DOCTYPE html><html><head><title>Loading</title></head><body>Preparing…</body></html>');pw.document.close();}catch(e){}
  if(window.opener&&window.opener['__cpoeRadiologyPrint']){
    window.opener['__cpoeRadiologyPrint'](reqId,pw);
    try{window.close();}catch(e){}
  } else{try{pw.close();}catch(e){}}
}
</script>
</head><body>
<button class="print-btn no-print" onclick="window.print()">Print</button>
<button class="print-btn print-btn-sec no-print" onclick="(function(){var pw=window.open('','_blank');if(!pw){alert('Allow pop-ups.');return;}try{pw.document.open();pw.document.write('<!DOCTYPE html><html><head><title>Loading</title></head><body>Preparing…</body></html>');pw.document.close();}catch(e){}if(window.opener&&window.opener['__cpoeRadiologyPrintAll']){window.opener['__cpoeRadiologyPrintAll'](pw);}else{pw.close();}})();">Print all studies</button>
<div class="header"><h1>Radiology Report</h1><p>Date: ${formattedDate} | Time: ${formattedTime}</p></div>
<div class="section-title">Radiology Studies</div>
 <p class="hint no-print">Click <strong>View</strong> to open the full report. Use <strong>Print</strong> to print a single study or <strong>Print all studies</strong> to merge all.</p>
<table>
  <thead><tr>
    <th style="width:56px;">Sr.No</th>
    <th>Investigation Name</th>
    <th class="no-print" style="width:170px;">Actions</th>
  </tr></thead>
  <tbody>${rows}</tbody>
</table>
</body></html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  private async openRadiologyReportViewWindow(requisitionId: string): Promise<void> {
    SwalLoaderUtility.showLoader();
    try {
      await this.bindRadiologyPrintMasterData();
      const row = await this.populateRadiologyLabPrintStateForRequisitionId(requisitionId);
      const html = this.wrapRadiologyLabPrintDocuments([this.buildRadiologyLabPrintBodyInnerHtml(row)]);
      const win = window.open('', '_blank', 'width=960,height=720');
      if (!win) {
        this.formValidationService.showFailerToast('Unable to open window. Allow pop-ups and try again.');
        return;
      }
      win.document.open();
      win.document.write(html);
      win.document.close();
    } catch (e) {
      console.error('openRadiologyReportViewWindow', e);
      this.formValidationService.showFailerToast('Radiology report data not found');
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  private async printRadiologyReportByRequisitionId(requisitionId: string, preOpenedWindow?: Window | null): Promise<void> {
    SwalLoaderUtility.showLoader();
    try {
      await this.bindRadiologyPrintMasterData();
      const row = await this.populateRadiologyLabPrintStateForRequisitionId(requisitionId);
      this.printRadiologyReportLabStyle(row, preOpenedWindow);
    } catch (e) {
      if (preOpenedWindow && !preOpenedWindow.closed) try { preOpenedWindow.close(); } catch { /* ignore */ }
      console.error('printRadiologyReportByRequisitionId', e);
      this.formValidationService.showFailerToast('Radiology report data not found');
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  private async printRadiologyReportsByRequisitionIds(requisitionIds: string[], preOpenedWindow?: Window | null): Promise<void> {
    if (!requisitionIds?.length) return;
    SwalLoaderUtility.showLoader();
    try {
      await this.bindRadiologyPrintMasterData();
      const fragments: string[] = [];
      for (const rid of requisitionIds) {
        try {
          const row = await this.populateRadiologyLabPrintStateForRequisitionId(rid);
          if (row) fragments.push(this.buildRadiologyLabPrintBodyInnerHtml(row));
        } catch (e) {
          console.error('printRadiologyReportsByRequisitionIds', rid, e);
        }
      }
      if (!fragments.length) {
        if (preOpenedWindow && !preOpenedWindow.closed) try { preOpenedWindow.close(); } catch { /* ignore */ }
        this.formValidationService.showFailerToast('Radiology report data not found');
        return;
      }
      this.openRadiologyLabStylePrintFromHtml(this.wrapRadiologyLabPrintDocuments(fragments), preOpenedWindow);
    } catch (e) {
      if (preOpenedWindow && !preOpenedWindow.closed) try { preOpenedWindow.close(); } catch { /* ignore */ }
      console.error('printRadiologyReportsByRequisitionIds', e);
      this.formValidationService.showFailerToast('Radiology report data not found');
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  private printRadiologyReportLabStyle(row: any, targetWindow?: Window | null): void {
    const html = this.wrapRadiologyLabPrintDocuments([this.buildRadiologyLabPrintBodyInnerHtml(row)]);
    this.openRadiologyLabStylePrintFromHtml(html, targetWindow);
  }

  private openRadiologyLabStylePrintFromHtml(printHtml: string, targetWindow?: Window | null): void {
    const pw = targetWindow ?? window.open('', '_blank');
    if (!pw || pw.closed) {
      this.formValidationService.showFailerToast('Unable to open print window. Allow pop-ups and try again.');
      return;
    }
    pw.document.open();
    pw.document.write(printHtml);
    pw.document.close();
    const trigger = () => setTimeout(() => { try { pw.focus(); pw.print(); pw.close(); } catch { /* ignore */ } }, 500);
    if (pw.document.readyState === 'complete') trigger();
    else pw.onload = trigger;
  }

  private wrapRadiologyLabPrintDocuments(bodyFragments: string[]): string {
    const sheets = bodyFragments.map((inner) => `<div class="radiology-report-sheet">${inner}</div>`).join('');
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Radiology Report</title>
<style>${this.getRadiologyLabPrintCss()}</style></head><body>${sheets}</body></html>`;
  }

  private getRadiologyLabPrintCss(): string {
    return `
@page{size:A4;margin:10mm 10mm 30mm 10mm;}
body{font-family:'Open Sans',Arial,sans-serif;font-size:12pt;line-height:1.4;margin:0;padding:15px;color:#333;}
.radiology-report-sheet{page-break-after:always;break-after:page;}
.radiology-report-sheet:last-of-type{page-break-after:auto;break-after:auto;}
.print-header{margin-bottom:10px;}
.patient-info{margin-bottom:15px;border:1px solid #ddd;padding:5px 7px;}
.patient-details-table{width:100%;font-size:12px;border-collapse:collapse;}
.patient-details-table td{padding:4px 6px;vertical-align:top;}
.patient-details-table .label{font-weight:bold;width:12%;white-space:nowrap;}
.patient-details-table .colon{width:2%;text-align:center;}
.patient-details-table .value{width:30%;padding-left:10px;}
.service-title{text-align:center;margin:8px 0;font-weight:bold;}
.report-content{width:100%;margin-top:10px;}
.report-end{text-align:center;margin:20px 0;font-weight:bold;}
.signature-section{margin-top:30px;display:flex;justify-content:space-between;align-items:flex-end;}
.signature-img{width:150px;height:50px;}
.doctor-info{text-align:right;font-size:11pt;}
.printpage-footer{text-align:center;font-size:10pt;padding-top:4px;border-top:1px solid #ddd;margin-top:20px;}
.footer-img{width:100%;height:60px;margin-top:4px;}
p,h1,h2,h3,h4,h5,h6,table,pre{page-break-inside:avoid;break-inside:avoid;}`;
  }

  private buildRadiologyLabPrintBodyInnerHtml(row: any): string {
    const safeHtml = this.cleanHtmlRadiology(this.radiologyPrintHtmlString || '');
    const facilityLogoSrc = this.radiologyPrintFacilityRecord?.base64LogoString || '';
    const letterHeadSrc = this.radiologyPrintFacilityRecord?.base64LetterHead || '';
    const footerHeadSrc = this.radiologyPrintFacilityRecord?.base64FooterHead || '';

    const headerHtml = letterHeadSrc
      ? `<img src="${letterHeadSrc}" style="width:100%;height:90px;" />`
      : facilityLogoSrc
        ? `<div style="display:flex;align-items:flex-start;margin-bottom:5px;">
             <img src="${facilityLogoSrc}" style="width:150px;height:100px;margin-right:20px;" />
             <div style="text-align:right;flex:1;">
               <h3 style="margin:0;font-size:16pt;font-weight:bold;">${row.facility2 || ''}</h3>
               <p style="margin:2px 0;font-size:12pt;">${row.address1 || ''}</p>
               <p style="margin:2px 0;font-size:12pt;">${row.address2 || ''}</p>
               <p style="margin:2px 0;font-size:12pt;">${row.city2 || ''}</p>
             </div>
           </div>`
        : '';

    const p = this.radiologyPrintPatientPatregi;
    const patientName = `${p?.firstName || ''} ${p?.middleName || ''} ${p?.lastName || ''}`.trim();

    return `
<div class="print-header">${headerHtml}</div>
<div class="patient-info">
  <table class="patient-details-table">
    <tr>
      <td class="label"><strong>Patient Name</strong></td><td class="colon">:</td>
      <td class="value">${patientName}</td>
      <td class="label"><strong>Registration on</strong></td><td class="colon">:</td>
      <td class="value">${row.registrationOn || ''}</td>
    </tr>
    <tr>
      <td class="label"><strong>Age/Gender</strong></td><td class="colon">:</td>
      <td class="value">${row.age || ''}</td>
      <td class="label"><strong>Approved on</strong></td><td class="colon">:</td>
      <td class="value">${row.approvedOn || ''}</td>
    </tr>
    <tr>
      <td class="label"><strong>Requisition ID</strong></td><td class="colon">:</td>
      <td class="value">${row.visitNumberId || ''}</td>
      <td class="label"><strong>Printed on</strong></td><td class="colon">:</td>
      <td class="value">${row.curDate || ''}</td>
    </tr>
    <tr>
      <td class="label"><strong>Referred By</strong></td><td class="colon">:</td>
      <td class="value">${row.doctorName || ''}</td>
      <td colspan="3"></td>
    </tr>
  </table>
</div>
<div class="service-title"><h4>${row.service || ''}</h4></div>
<div class="report-content">${safeHtml}</div>
<div class="report-end"><p>---------- End Of Report ----------</p></div>
${row.doctorName ? `<div class="signature-section">
  ${this.radiologyPrintSignatureDoctorUrl ? `<div><img src="${this.radiologyPrintSignatureDoctorUrl}" class="signature-img" /></div>` : ''}
  <div class="doctor-info">
    <strong>${row.doctorName || ''}</strong><br>
    ${row.doctorDegree ? `<span>${row.doctorDegree}</span><br>` : ''}
    ${row.specialityName ? `<span>(${row.specialityName})</span>` : ''}
  </div>
</div>` : ''}
<div class="printpage-footer">
  ${footerHeadSrc ? `<img src="${footerHeadSrc}" class="footer-img" />` : ''}
</div>`;
  }

  private async bindRadiologyPrintMasterData(): Promise<void> {
    const [citiesRes, specRes, facilitiesRes] = await Promise.all([
      this.sharedService.getStatetViseCityList('', '').catch(() => null),
      this.sharedService.fetctOdataspecialityData('', '').catch(() => null),
      this.sharedService.fetchFacilityListWithAddressExpand().catch(() => null),
    ]);
    this.radiologyPrintCityList = (citiesRes as any)?.value ?? [];
    this.radiologyPrintSpecialityData = (specRes as any)?.value ?? (Array.isArray(specRes) ? specRes : []);
    this.radiologyPrintFacilityData = (facilitiesRes as any)?.value ?? [];
  }

  private async populateRadiologyLabPrintStateForRequisitionId(requisitionId: string): Promise<any> {
    const responseRadiology = await this.sharedService.getRadiologyRequisitionById(requisitionId);
    const row: any = { ...responseRadiology };

    const employeeId = this.commonMethod.getTokenValue('EmployeeId') || this.commonMethod.getTokenValue('UserId') || '';
    if (employeeId && employeeId !== this.emptyGuid) {
      const referredByList = await this.sharedService.getEmployeeWithPrefixListForRadiologyPrint().catch(() => []);
      const match = (referredByList || []).find((x: any) => x.id === employeeId);
      row.printBy = match?.displayName || '';
    }

    const patientRes = await this.sharedService.getPatientregistration(row.crNo).catch(() => null);
    this.radiologyPrintPatientPatregi = (patientRes as any)?.patregi ?? patientRes ?? {};
    const dob = this.radiologyPrintPatientPatregi?.dob;
    const gender = this.radiologyPrintPatientPatregi?.gender;
    row.age = dob ? this.commonMethod.CalculateAgeGender(dob, gender) : '';

    this.radiologyPrintHtmlString = responseRadiology.resultData || '';
    row.service = responseRadiology.name || '';
    const dtFormat = 'dd/MM/yyyy hh:mm a';
    row.approvedOn = responseRadiology.certifyDateTime ? this.datepipe.transform(new Date(responseRadiology.certifyDateTime), dtFormat) : '';
    row.registrationOn = responseRadiology.entryDateTime ? this.datepipe.transform(new Date(responseRadiology.entryDateTime), dtFormat) : '';
    row.curDate = this.datepipe.transform(new Date(), dtFormat);
    row.visitNumberId = responseRadiology.code || '';

    if (responseRadiology.doctorId) {
      const doctor = await this.sharedService.getEmployee(responseRadiology.doctorId).catch(() => null);
      row.doctorName = (doctor as any)?.name || '';
      row.registration = (doctor as any)?.code || '';
    } else {
      row.doctorName = '';
    }

    if (employeeId && employeeId !== this.emptyGuid) {
      const emp = await this.sharedService.getEmployee(employeeId).catch(() => null);
      if (emp) {
        const epd = (emp as any)?.employeeProfessionalDetail;
        if (epd) {
          if (epd.specialityId && epd.specialityId !== this.emptyGuid && this.radiologyPrintSpecialityData?.length) {
            const sp = this.radiologyPrintSpecialityData.find((x: any) => x.id === epd.specialityId);
            row.specialityName = sp?.displayName || '';
          }
          const eduDetails = (emp as any)?.employeeEducationDetail;
          if (Array.isArray(eduDetails) && eduDetails.length) {
            row.doctorDegree = eduDetails.map((e: any) => e.degree).filter(Boolean).join(', ');
          }
        }
        this.radiologyPrintSignatureDoctorUrl = '';
        const biometrics = (emp as any)?.employeeBiometrics;
        if (Array.isArray(biometrics)) {
          const sig = biometrics.find((x: any) => x.biometricsType === 'SIGNATURE');
          if (sig?.filePath) {
            try {
              const parsed = JSON.parse(sig.filePath);
              if (parsed?.ImagePath) this.radiologyPrintSignatureDoctorUrl = parsed.ImagePath;
            } catch { /* ignore */ }
          }
        }
      }
    }

    const fac = this.radiologyPrintFacilityData.find((x: any) => x.id === row.facilityId);
    if (fac?.facilityAddress) {
      row.facility2 = fac.displayName;
      row.address1 = fac.facilityAddress.addressLine1 || '';
      row.address2 = fac.facilityAddress.addressLine2 || '';
      const city = this.radiologyPrintCityList.find((x: any) => x.id === fac.facilityAddress.city);
      row.city2 = city ? `${city.displayName}, ${fac.facilityAddress.zipcode || ''}, ${fac.facilityAddress.emailId || ''}` : '';
    }

    const facilityRecord = await this.sharedService.getFacility(row.facilityId).catch(() => null);
    this.radiologyPrintFacilityRecord = facilityRecord;

    return row;
  }

  private normalizeRadiologyApiList(res: any): any[] {
    if (!res || res.status === 204 || res.body == null) return [];
    const raw = res.body as any;
    if (Array.isArray(raw)) return raw;
    if (raw?.value && Array.isArray(raw.value)) return raw.value;
    if (raw && typeof raw === 'object') return [raw];
    return [];
  }

  private cleanHtmlRadiology(html: string): string {
    let s = html || '';
    s = s.replace(/class="MsoNormal"/g, '');
    s = s.replace(/<o:p>.*?<\/o:p>/g, '');
    s = s.replace(/mso-[^:;">]+:[^;"]+;?/g, '');
    s = s.replace(/<p[^>]*><br><\/p>/g, '');
    s = s.replace(/<div><br><\/div>/g, '');
    s = s.replace(/margin-left:[^;"]+;/g, 'margin-left:0;');
    s = s.replace(/text-indent:[^;"]+;/g, '');
    s = s.replace(/font-family:[^;"]+;/g, 'font-family:Arial;');
    s = s.replace(/font-size:[^;"]+;/g, 'font-size:12pt;');
    return s;
  }

  private sameGuid(a: unknown, b: unknown): boolean {
    if (a == null || b == null) return false;
    return String(a).toLowerCase() === String(b).toLowerCase();
  }
}
