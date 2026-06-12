import {
  Component,
  EventEmitter,
  HostListener,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonMethod,
  FormValidationService,
  MaskDateInputComponent,
  MatSelectComponent,
  ResourceTranslationService,
  CommonDropdownModel,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";
import { SharedService } from "../../../services/shared.service";
import { BaseRateplanModel } from "../../../models/baserateplan-model";
import { BaseRateplanService } from "../../../services/baserateplan-service";
import { ActivatedRoute, Router } from "@angular/router";
import moment from "moment";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { Observable, Subject } from "rxjs";
import { CommonDropdownWithModuleIdModel } from "../../../models/invoice-master";

@Component({
  selector: "acc-base-rate-tariffs",
  templateUrl: "./base-rate-tariffs-detail.component.html",
  styleUrls: ["./base-rate-tariffs-detail.component.scss"],
})
export class BaseRateTariffsComponent implements OnInit {
  @ViewChild("dateControlstartDate", { static: false })
  dateControlstartDate: MaskDateInputComponent;
  @ViewChild("dateControlendDate", { static: false })
  dateControlendDate: MaskDateInputComponent;
  @ViewChild("dateControlcreatedDate", { static: false })
  dateControlcreatedDate: MaskDateInputComponent;
  @ViewChild("facility", { static: true })
  public facilitySelect: MatSelectComponent;
  @ViewChild("currencytypeDDL", { static: true })
  public currencyComponent: MatSelectComponent;
  @Output() setClasstariffsData = new EventEmitter<any>();
  item: BaseRateplanModel;
  classTariffs: boolean;
  status: string;
  submitted: boolean;
  module: string = "BASERATEPLAN";
  selectedtabIndex: any = 0;
  searchCriteria: string;
  serviceDetails: string;
  AuditInformation: string;
  rateplanList: any;
  searchcriteriaformGroup: FormGroup;
  serviceDetailsformGroup: FormGroup;
  billingserviceDetailsformGroup: FormGroup;
  searching: boolean;
  servicesList: any;
  filter: string;
  filterId: any;
  searchFailed: boolean;
  filterValueData: CommonDropdownModel[];
  serviceName: any;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  setTariffsClass: boolean = false;
  filterby: string;
  priceFilter: string;
  BaseCurrencyTypeData: CommonDropdownModel[] = [];
  rateplandefinitionformGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    startDate: new FormControl(null),
    endDate: new FormControl(null),
    facility: new FormControl(null),
    createdDate: new FormControl(null),
    Status: new FormControl(null),
    filterby: new FormControl("", Validators.required),
    filtervalue: new FormControl("", Validators.required),
    currencyId: new FormControl(null),
  });

  constructor(
    public translationService: ResourceTranslationService,
    private baseRateplanService: BaseRateplanService,
    private formValidationService: FormValidationService,
    public commonmethod: CommonMethod,
    private sharedService: SharedService,
    private router: Router,
    public route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      let id = params["id"];
      if (id) {
        this.baseRateplanService.getBaseRate(id).then((res: any) => {
          this.item = res;
          if (res.baseRatePlanDetails != null) {
            this.item.baseRatePlanDetails = res.baseRatePlanDetails;
          }
        });
      } else {
        this.item = new BaseRateplanModel();
        this.item.status = "ACTIVE";
        this.item.code = "Auto generated";
      }
    });
    this.filterby = "ServiceWise";
    this.filter = "service";
    this.priceFilter = "allservices";
    this.sharedService.getfacilitylist("", "").then((response: any) => {
      this.facilitySelect.setDataSource(response.value);
    });
    this.sharedService.getfilterValuelist().then((response) => {
      this.filterValueData = response;
    });
    this.sharedService.getcurrencylist("", "").then((response: any) => {
      this.BaseCurrencyTypeData = response.value;
      this.currencyComponent.setDataSource(response.value);
    });
    this.searchCriteria = this.translationService.translate(
      "Insurance.SearchCriteriaPriceModificationPattern"
    );
    this.serviceDetails = this.translationService.translate(
      "Insurance.ServiceDetails"
    );
    this.AuditInformation = this.translationService.translate(
      "Insurance.RatePlanAuditInformation"
    );
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onbaseCurrencyIdSelection(event) {
    this.item.currencyId = event;
  }

  getBaseCurrency(facilityId) {
    this.sharedService
      .getfacilitylist(
        "id eq " + facilityId,
        "displayName,id,name,baseCurrencyid"
      )
      .then((response: any) => {
        if (this.BaseCurrencyTypeData && response.value[0]) {
          var getCurrency = this.BaseCurrencyTypeData.find(
            (x) => x.id === response.value[0].basecurrencyid
          );
          if (getCurrency) {
            this.item.currencyId = getCurrency.id;
          }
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

  radioChangeService(value) {
    this.baseRateplanService.baseRateServiceType.next(value);
  }

  onfilterChange(event) {
    this.filterby = event;
    if (event == "ServiceWise") {
      this.filter = "service";
    } else if (event == "ServiceGroupWise") {
      this.filter = "servicegroup";
    } else if ((event = "ServiceTypewise")) {
      this.filter = "servicetype";
    }
    // this.baseRateplanService.baseRateServiceType.next(this.filter);
  }

  BindServiceMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        // this.sharedService.investigationsearchOtherOrderData(term),
        this.sharedService.GetAllServiceSearch(term, this.filter),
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

  radioChange(val) {
    if (val === "standardtariffs") {
      this.setTariffsClass = false;
    } else if (val === "billingclasstariffs") {
      this.setTariffsClass = true;
    }

    this.setClasstariffsData.emit(this.setTariffsClass);
  }

  priceradioChange(val) {
    this.priceFilter = val;
  }

  onApply() {
    if (this.rateplandefinitionformGroup.valid) {
      this.classTariffs = this.setTariffsClass;
      const filterdata = {
        filterby: this.filter,
        filterValue: this.filterId,
        priceFilter: this.priceFilter,
      };
      this.baseRateplanService.baseRateServiceType.next(filterdata);
    }
  }

  saveBaseRatePlan() {
    this.rateplandefinitionformGroup.controls["Code"].setValue(this.item.code);
    this.rateplandefinitionformGroup.markAllAsTouched();
    this.submitted = true;
    if (this.rateplandefinitionformGroup.invalid) {
      return;
    }
    if (this.item.startDate > this.item.endDate) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.enddatevalidation")
      );
      return;
    }

    if (!this.item.facilityId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "showSuccessToast.RateplanFacilityValidate"
        )
      );
      return;
    }

    if (this.item.id) {
      this.baseRateplanService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.close();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(
            this.rateplandefinitionformGroup,
            rejected
          );
        }
      );
    } else {
      this.baseRateplanService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.close();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(
            this.rateplandefinitionformGroup,
            rejected
          );
        }
      );
    }
  }

  getrateplanlist() {
    return this.baseRateplanService.fetchOdata("", "*").then((res) => {
      return (this.rateplanList = res.value);
    });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "startDate") {
      this.item.startDate = moment(datevalue).utc(true);
    }
    if (fieldName === "endDate") {
      this.item.endDate = moment(datevalue).utc(true);
    }
  }

  onFacilityChangeHandler(filter) {
    this.item.currencyId = "00000000-0000-0000-0000-000000000000";
    if (
      (filter && filter == "00000000-0000-0000-0000-000000000000") ||
      !filter
    ) {
      this.rateplandefinitionformGroup.controls["facility"].setErrors({
        required: true,
      });
      this.rateplandefinitionformGroup.controls["currencyId"].setErrors({
        required: true,
      });
      this.rateplandefinitionformGroup.updateValueAndValidity();
      this.rateplandefinitionformGroup.markAllAsTouched();
    }
    this.getrateplanlist().then((res) => {
      const facilitycheck = res.find(
        (x) => x.facilityId === filter && x.status === "Active"
      );
      if (facilitycheck) {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "showSuccessToast.RateplanFacilityValidate"
          )
        );
      } else {
        this.item.facilityId = filter;
        this.getBaseCurrency(this.item.facilityId);
      }
    });
  }

  close() {
    this.router.navigate(["accounts/rate-tariffs"]);
  }

  cancle() {
    this.router.navigate(["accounts/rate-tariffs"]);
  }

  classwiseData(event) {
    this.classTariffs = event;
  }

  baseRatedetails(event) {
    this.item.baseRatePlanDetails = event;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.saveBaseRatePlan();
      return;
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.cancle();
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.cancle();
      return;
    }
  }
}
