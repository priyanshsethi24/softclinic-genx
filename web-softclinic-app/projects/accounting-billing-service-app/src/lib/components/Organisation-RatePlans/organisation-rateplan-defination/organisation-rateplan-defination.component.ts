import { Component, EventEmitter, HostListener, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, CsvExportService, Filter, FormValidationService, MaskDateInputComponent, MatSelectComponent, ResourceTranslationService, TableColumn } from 'pck-general-components';
// import { RatePlanDefinitionModel, RateplanDetails } from '../../../models/reteplan-definition-model';
// import { RatePlanService } from '../../../services/rateplan.service';
import { RejectedResponse } from 'pck-api';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedService } from '../../../services/shared.service';
import moment from 'moment';
// import { StandardServicedetailsComponent } from './standard-servicedetails/standard-servicedetails.component';
import { OrganisationRatePlanService } from '../../../services/organisation-rateplan-service';
import { OrganisationRatePlanDefinitionModel, OrganisationRatePlanDetails } from '../../../models/organisation-rateplan-definition-model';
import { OrganisationStandardServiceDetailsComponent } from './organisation-standard-service-details/organisation-standard-service-details.component';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { CommonDropdownWithModuleIdModel } from '../../../models/invoice-master';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'acc-organisation-rateplan-defination',
  templateUrl: './organisation-rateplan-defination.component.html',
  styleUrls: ['./organisation-rateplan-defination.component.scss']
})
export class OrganisationRateplanDefinationComponent implements OnInit {

  @ViewChild('dateControlstartDate', { static: false }) dateControlstartDate: MaskDateInputComponent;
  @ViewChild('dateControlendDate', { static: false }) dateControlendDate: MaskDateInputComponent;
  @ViewChild('dateControlcreatedDate', { static: false }) dateControlcreatedDate: MaskDateInputComponent;
  @ViewChild("facility", { static: true }) public facilitySelect: MatSelectComponent;
  @ViewChild(OrganisationStandardServiceDetailsComponent) orgstandardServiceDetailsComponent;
  @Output() setClasstariffsData = new EventEmitter<any>();
  @ViewChild("currencytypeDDL", { static: true }) public currencyComponent: MatSelectComponent;
  @ViewChild("serviceDetailComponent", { static: true })
  serviceDetailComponent: OrganisationStandardServiceDetailsComponent;

  selectedtabIndex: any = 0;
  searchCriteria: string;
  serviceDetails: string;
  setTariffsClass: boolean = false;
  searchdata: any = [];
  selectedFilter: string;
  priceFilter: string;
  filterby: string;
  filterValueData: CommonDropdownModel[];
  filter: string;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  serviceName: any;
  filterId: any;
  searching: boolean;
  servicesList: any;
  searchFailed: boolean;
  classTariffs: boolean;
  rateplanList: any;
  userId: any;
  facilityId: any;
  BaseCurrencyTypeData: CommonDropdownModel[] = [];
  baseRatePlanData: CommonDropdownModel[] = [];
  // billingclasstariffs: boolean;

  AuditInformation: string;
  itemRatePlan: OrganisationRatePlanDefinitionModel;
  searchcriteriaformGroup: FormGroup;
  serviceDetailsformGroup: FormGroup;
  BillingClassDetailsformGroup: FormGroup;
  setclasstariffs: boolean;
  submitted: boolean;
  module: string = "ORGANISATIONRATEPLAN";
  modalReference: NgbModalRef;
  filterdata: any;
  disabledDiv: boolean = false;
  disablebtn: boolean = true;
  exportcsvData: any;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  rateplandefinitionformGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl('', Validators.required),
    startDate: new FormControl(null),
    endDate: new FormControl(null),
    facility: new FormControl(null),
    createdDate: new FormControl(null),
    Status: new FormControl(null),
    filterby: new FormControl('', Validators.required),
    filtervalue: new FormControl('', Validators.required),
    currencyId: new FormControl(null),
    tariffsName: new FormControl(null)

  });

  constructor(public translationService: ResourceTranslationService,
    public organisationRatePlanService: OrganisationRatePlanService,
    private formValidationService: FormValidationService,
    private router: Router,
    private route: ActivatedRoute,
    public sharedService: SharedService,
    public common: CommonMethod,
    private csvexportservice: CsvExportService,) {
  }

  async ngOnInit(): Promise<void> {
    this.userId = this.common.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);
      if (response) {
        this.facilityId = response?.facilityId;
      }
    }

    this.searchCriteria = this.translationService.translate("Insurance.SearchCriteriaPriceModificationPattern");
    this.serviceDetails = this.translationService.translate("Insurance.ServiceDetails");
    this.AuditInformation = this.translationService.translate("Insurance.RatePlanAuditInformation");
    this.route.params.subscribe(async (params) => {
      let id = params["id"];
      if (id) {
        await this.organisationRatePlanService.getRatePlan(id).then((res: any) => {
          this.itemRatePlan = res;
          this.itemRatePlan.organisationRatePlanDetails = res.organisationRatePlanDetails;
        });
        if (!this.itemRatePlan?.facilityId || this.itemRatePlan?.facilityId == '00000000-0000-0000-0000-000000000000') {
          this.itemRatePlan.facilityId = this.facilityId;
        }
        this.patchRatePlanDefinitionSelectsFromItem();
      }
      else {
        this.itemRatePlan = new OrganisationRatePlanDefinitionModel();
        this.itemRatePlan.organisationRatePlanDetails = new Array<OrganisationRatePlanDetails>()
        this.itemRatePlan.status = "Active";
        this.itemRatePlan.code = "Auto generated";
        this.itemRatePlan.baseRefTariffId = '00000000-0000-0000-0000-000000000000';
        this.itemRatePlan.facilityId = this.facilityId;
        this.patchRatePlanDefinitionSelectsFromItem();
      }
    });
    this.filterby = 'ServiceWise';
    this.filter = 'service';
    this.priceFilter = 'allservices';
    this.sharedService.getfacilitylist("", "").then((response: any) => {
      this.facilitySelect.setDataSource(response.value);
      this.patchRatePlanDefinitionSelectsFromItem();
    });
    this.sharedService.getfilterValuelist().then((response) => {
      this.filterValueData = response;
    });
    this.sharedService.getcurrencylist("", "").then((response: any) => {
      this.BaseCurrencyTypeData = response.value;
      this.currencyComponent.setDataSource(response.value);
      this.patchRatePlanDefinitionSelectsFromItem();
    });
    this.sharedService.getBaseRatePlan("", "").then((response: any) => {
      this.baseRatePlanData = response.value;
    });
  }

  /** gc-mat-select uses `fControl`; sync facility, currency, and filter dropdowns with `itemRatePlan` / defaults. */
  private patchRatePlanDefinitionSelectsFromItem(): void {
    if (!this.itemRatePlan || !this.rateplandefinitionformGroup) {
      return;
    }
    const z = "00000000-0000-0000-0000-000000000000";
    const fid =
      this.itemRatePlan.facilityId && this.itemRatePlan.facilityId !== z
        ? this.itemRatePlan.facilityId
        : null;
    const cid =
      this.itemRatePlan.currencyId && this.itemRatePlan.currencyId !== z
        ? this.itemRatePlan.currencyId
        : null;
    this.rateplandefinitionformGroup.patchValue(
      {
        facility: fid,
        currencyId: cid,
        filterby: this.filterby || "ServiceWise",
      },
      { emitEvent: false },
    );
  }

  onStatusChange(status) {
    this.itemRatePlan.status = status;
  }

  onCodeChange(code) {
    this.itemRatePlan.code = code;
  }

  onTextValueChange(field) {
    this.itemRatePlan[field.text] = field.value;
  }
  getrateplanlist() {
    return this.organisationRatePlanService.fetchOdata("", "*").then((res) => {
      return this.rateplanList = res.value;
    })
  }

  OnModalClose(event) {
    this.modalReference.close("");
    this.serviceDetailComponent.itemRatePlan = new OrganisationRatePlanDefinitionModel();
    this.serviceDetailComponent.itemRatePlan = this.itemRatePlan;
    this.serviceDetailComponent.fetchingData = false;
    this.serviceDetailComponent.prepareDataSource();
  }

  onFacilityChangeHandler(filter) {
    this.itemRatePlan.currencyId = "00000000-0000-0000-0000-000000000000";
    if ((filter && filter == "00000000-0000-0000-0000-000000000000") || !filter) {
      this.rateplandefinitionformGroup.controls["facility"].setErrors({ 'required': true });
      this.rateplandefinitionformGroup.controls["currencyId"].setErrors({ 'required': true });
      this.rateplandefinitionformGroup.updateValueAndValidity();
      this.rateplandefinitionformGroup.markAllAsTouched();
    }

    this.getrateplanlist().then((res) => {
      // const facilitycheck = res.find(x => x.facilityId === filter && x.status === 'Active');
      // if(facilitycheck) {
      //   this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.RateplanFacilityValidate"));
      // } else {
      this.itemRatePlan.facilityId = filter;
      this.getBaseCurrency(this.itemRatePlan.facilityId);
      // }
    })
  }

  onTariffSelect(event) {
    this.setclasstariffs = event
  }

  getServiceDetails(event) {
    this.itemRatePlan.organisationRatePlanDetails = event;
  }
  onbaseCurrencyIdSelection(event) {
    this.itemRatePlan.currencyId = event;
  }
  getBaseCurrency(facilityId) {
    this.sharedService.getfacilitylist("id eq " + facilityId, "displayName,id,name,baseCurrencyid").then((response: any) => {
      if (this.BaseCurrencyTypeData && response.value[0]) {
        var getCurrency = this.BaseCurrencyTypeData.find(x => x.id === response.value[0].basecurrencyid);
        if (getCurrency) {
          this.itemRatePlan.currencyId = getCurrency.id;
        }
        this.patchRatePlanDefinitionSelectsFromItem();
      }
    });
  }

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

  formatter(value: any) {
    if (value.name) return value.name;
  }

  public onInvestigationchange(event) {
    this.filterId = event.item.id;
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = 20;
    await this.getExportCSVdata(filter);
  }

  async getExportCSVdata(filter: Filter) {
    await this.organisationRatePlanService.getratetariffdetails(filter, this.itemRatePlan.id).then((response: any) => {
      this.exportcsvData = response;
      this.csvexportservice.exportFileData(this.infodetailColumns, this.exportcsvData, "", "RateplanDetails");
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Insurance.ratePlanName",
      name: "ratePlanName",
      orderBy: "ratePlanName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Department.Facility",
      name: "facilityName",
      orderBy: "facilityName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Service.ServiceName",
      name: "serviceName",
      orderBy: "serviceName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Service.ServiceGroup",
      name: "serviceGroup",
      orderBy: "serviceGroup",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DoctorShareReward.ClassName",
      name: "className",
      orderBy: "className",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Insurance.MinimumRate",
      name: "minimumRate",
      orderBy: "minimumRate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Insurance.MaximumRate",
      name: "maximumRate",
      orderBy: "maximumRate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Insurance.DefaultRate",
      name: "defaultRate",
      orderBy: "defaultRate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];


  onfilterChange(event) {
    this.filterby = event;
    if (event == 'ServiceWise') {
      this.filter = 'service'
    }
    else if (event == 'ServiceGroupWise') {
      this.filter = 'servicegroup'
    }
    else if (event = 'ServiceTypewise') {
      this.filter = 'servicetype'
    }
  }

  BindServiceMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        // this.sharedService.investigationsearchOtherOrderData(term),
        this.sharedService.GetAllServiceSearch(term, this.filter)
      ]).then((response: any) => {
        current.servicesList = [];
        const otherServices = response[0];
        otherServices.forEach((element: CommonDropdownWithModuleIdModel) => {
          element.displayName = "otherServices";
          element.moduleId = element.id;
          current.servicesList.push(element);
        });
        resolve();
      });
    });
  }


  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.rateplandefinitionformGroup.controls['Code'].setValue(this.itemRatePlan.code);
    this.rateplandefinitionformGroup.markAllAsTouched();
    this.submitted = true;
    let validationFailed = false;
    this.itemRatePlan.organisationRatePlanDetails.forEach((row) => {
      if (row.minimumRate && row.maximumRate) {
        if (Number(row.minimumRate) > Number(row.maximumRate)) {
          this.formValidationService.showFailerToast(this.translationService.translate('Insurance.MaxRateValidation'));
          validationFailed = true;
          (button as HTMLElement).removeAttribute('disabled');
          return;
        }
        else if (row.defaultRate && ((Number(row.defaultRate) < Number(row.minimumRate)) || (Number(row.defaultRate) > Number(row.maximumRate)))) {
          this.formValidationService.showFailerToast(this.translationService.translate('Insurance.RatePlanValidation'));
          validationFailed = true;
          (button as HTMLElement).removeAttribute('disabled');
          return;
        }
      }
    });
    if (validationFailed) {
      this.disablebtn = true;
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.rateplandefinitionformGroup.invalid) {
      this.disablebtn = true;
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    else if (this.itemRatePlan.effectiveStartDate > this.itemRatePlan.endDate) {
      this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.enddatevalidation"));
      this.disablebtn = true;
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    else if (!this.itemRatePlan.facilityId) {
      this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.RateplanFacilityValidate"));
      this.disablebtn = true;
      return
    }

    //  else if(this.itemRatePlan.organisationRatePlanDetails.find(x => x.minimumRate))
    else {
      this.disablebtn = false;
    }

    if (this.itemRatePlan.id) {
      this.organisationRatePlanService.update(this.itemRatePlan).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.rateplandefinitionformGroup, rejected);
        }
      );

    } else {
      this.organisationRatePlanService.create(this.itemRatePlan).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.rateplandefinitionformGroup, rejected);
        }
      );
    }

  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'startDate') {
      this.itemRatePlan.effectiveStartDate = moment(datevalue).utc(true);
    }

    if (fieldName === 'endDate') {
      this.itemRatePlan.endDate = moment(datevalue).utc(true);
      if (this.itemRatePlan.effectiveStartDate > this.itemRatePlan.endDate) {
        this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.enddatevalidation"));
      }
    }
  }

  cancel() {
    this.backToList();
  }

  backToList() {
    this.router.navigate(["accounts/organisation-rateplan-list"]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.save();
      return;
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.cancel();
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.cancel();
      return;
    }
  }
  priceradioChange(val) {
    this.priceFilter = val
  }
  onBaseRatePlanChange(id) {
    this.itemRatePlan.baseRefTariffId = id;
  }

  radioChange(val) {
    if (val === "standardtariffs") {
      this.setTariffsClass = false;

    } else if (val === "billingclasstariffs") {
      this.setTariffsClass = true;
    }

    this.setClasstariffsData.emit(this.setTariffsClass)
  }


  onApply() {
    if (this.rateplandefinitionformGroup.valid) {
      this.setclasstariffs = this.setTariffsClass;
      this.filterdata = { filterby: this.filter, filterValue: this.filterId, priceFilter: this.priceFilter }
      this.organisationRatePlanService.organisationBaseRateServiceType.next(this.filterdata);
      this.modalReference = this.common.OpenNgbModal(this.modalContent, false, true, null, 'lg');
      this.disabledDiv = true;
      this.disablebtn = false;
    }
  }
}
