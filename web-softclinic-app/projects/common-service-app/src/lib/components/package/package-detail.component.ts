import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  FormValidationService,
  InlineEditableTableComponent,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
  merge,
} from "rxjs/operators";
import {
  DoctorDetail,
  ItemTypes,
  PackageItems,
  PackageModel,
  packageServices,
  serviceGroups,
} from "../../models/package-model";
import { PackageService } from "../../services/package-service";
import { SharedService } from "../../services/shared.service";
import { UOMMasterService } from "../../services/uom-master-service";

@Component({
  selector: "cmn-package-detail",
  templateUrl: "./package-detail.component.html",
  styleUrls: ["./package-detail.component.css"],
})
export class PackageDetailComponent implements OnInit {
  @Output() closeModal = new EventEmitter<any>();
  @Input() item: PackageModel = new PackageModel();
  selectedPackageName: string = "";
  @ViewChild("packageType", { static: true })
  private packageTypeMatSelect: MatSelectComponent;
  @ViewChild("applicableVisitType", { static: true })
  private applicableVisitTypeMatSelect: MatSelectComponent;
  @ViewChild("uomDuration", { static: true })
  private uomDurationMatSelect: MatSelectComponent;
  @ViewChild("packageCategory", { static: true })
  private packageCategoryMatSelect: MatSelectComponent;
  @ViewChild("packageCurrency", { static: true })
  private packageCurrencyMatSelect: MatSelectComponent;
  @ViewChild("actualCurrency", { static: true })
  private actualCurrencyMatSelect: MatSelectComponent;
  @ViewChild("packageDiscountCurrency", { static: true })
  private packageDiscountCurrencyMatSelect: MatSelectComponent;
  @ViewChild("serviceTotalCurrency", { static: true })
  private serviceTotalCurrencyMatSelect: MatSelectComponent;
  @ViewChild("drugTotalCurrency", { static: true })
  private drugTotalCurrencyMatSelect: MatSelectComponent;
  @ViewChild("consumableTotalCurrency", { static: true })
  private consumableTotalCurrencyMatSelect: MatSelectComponent;
  @ViewChild("DoctorDetail", { static: true })
  public DoctorDetail: InlineEditableTableComponent;
  @ViewChild("AgreementTariff", { static: true })
  public AgreementTariffData: MatSelectComponent;
  formGroup: FormGroup;
  packageDetails: string;
  BillingClassDetails: string;
  IncExcDetails: string;
  AuditInfo: string;
  submitted = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean = false;
  searchFailed: boolean = false;
  isEnableName: boolean = false;
  ApplicableVisitTypeData: CommonDropdownModel[] = [];
  packageTypeData: CommonDropdownModel[] = [];
  packageCetagoryData: CommonDropdownModel[] = [];
  doctorData: CommonDropdownModel[] = [];
  orgRatePlans: CommonDropdownModel[] = [];
  bedClassData: CommonDropdownModel[] = [];
  orgRatePlan: any;
  selectedProfitLossServiceName: string = "";
  // selectedProfitLossMedicinesConsumablesName: string = "";
  itemData: any;

  serviceTabName: string;
  itemTabName: string;

  constructor(
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public sharedService: SharedService,
    private router: Router,
    private route: ActivatedRoute,
    private packageService: PackageService,
    private uomMasterService: UOMMasterService,
  ) {}

  ngOnInit(): void {
    this.Bindformgroup();
    this.BindMaster();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.isEnableName = true;
        this.packageService.getPackage(id).then((response) => {
          this.item = response;
          this.selectedPackageName = this.item.name;
          this.syncPackageFormSelectsFromItem();
          if (
            this.item.profitLossServiceId &&
            this.item.profitLossServiceId !== "" &&
            this.item.profitLossServiceId !==
              "00000000-0000-0000-0000-000000000000"
          ) {
            this.sharedService
              .getservicesGroup("id eq " + this.item.profitLossServiceId, "")
              .then((res) => {
                if (res.value && res.value.length > 0) {
                  this.selectedProfitLossServiceName = res.value[0].displayName;
                }
              });
          }
        });
      } else {
        this.AssignBlankModel();
      }
    });

    this.packageDetails = this.translationService.translate(
      "Package.PackageDetails",
    );
    this.BillingClassDetails = this.translationService.translate(
      "Package.BillingClassDetails",
    );
    this.IncExcDetails = this.translationService.translate(
      "Package.InclusionAndExclusion",
    );
    this.AuditInfo = this.translationService.translate(
      "Package.AuditInformation",
    );

    this.serviceTabName =
      this.translationService.translate("AuditLog.services");
    this.itemTabName = this.translationService.translate("Package.ItemName");
  }

  AssignBlankModel() {
    this.item = new PackageModel();
    this.item.status = "ACTIVE";
    this.item.serviceGroups = new Array<serviceGroups>();
    this.item.packageServices = new Array<packageServices>();
    this.item.itemTypes = new Array<ItemTypes>();
    this.item.packageItems = new Array<PackageItems>();
  }

  Bindformgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(null),
      Name: new FormControl("", Validators.required),
      Status: new FormControl(),
      PackageType: new FormControl(null),
      IsTerminable: new FormControl(null),
      ApplicableVisitType: new FormControl(null),
      Duration: new FormControl(null),
      UomDuration: new FormControl(null),
      PackageCategory: new FormControl(null),
      PackagePrice: new FormControl({ value: "", disabled: false }, null),
      PackageCurrency: new FormControl({ value: "", disabled: true }, null),
      ActualPrice: new FormControl({ value: "", disabled: true }, null),
      ActualCurrency: new FormControl({ value: "", disabled: true }, null),
      PackageDiscountPrice: new FormControl(
        { value: "", disabled: true },
        null,
      ),
      PackageDiscountCurrency: new FormControl(
        { value: "", disabled: true },
        null,
      ),
      EffectiveStartDate: new FormControl(null),
      IsTakeHomeMedication: new FormControl(null),
      ServiceTotalPrice: new FormControl({ value: "", disabled: true }, null),
      ServiceTotalCurrency: new FormControl(
        { value: "", disabled: true },
        null,
      ),
      DrugTotalPrice: new FormControl({ value: "", disabled: true }, null),
      DrugTotalCurrency: new FormControl({ value: "", disabled: true }, null),
      ConsumableTotalPrice: new FormControl(
        { value: "", disabled: true },
        null,
      ),
      ConsumableTotalCurrency: new FormControl(
        { value: "", disabled: true },
        null,
      ),
      IsNumberVisitType: new FormControl(null),
      NumberOfVisit: new FormControl(null),
      IsOpdVisitType: new FormControl(null),
      NumberOfOpdVisit: new FormControl(null),
      IsIpdVisitType: new FormControl(null),
      NumberOfIpdVisit: new FormControl(null),
      IsSpecificDoctorPackage: new FormControl(null),
      DoctorList: new FormControl(null),
      RatePlan: new FormControl(null),
      BedClass: new FormControl(null),
      ProfitLossService: new FormControl("", Validators.required),
      // ProfitLossMedicinesConsumables: new FormControl("", Validators.required)
    });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onPackageNamechange(event) {
    this.item.serviceId = event.item.id;
    this.item.code = event.item.code;
    this.item.name = event.item.displayName;
    this.selectedPackageName = event.displayName;
  }

  onProfitLossServiceChange(event) {
    this.item.profitLossServiceId = event.item.id;
    this.selectedProfitLossServiceName = event.displayName;
  }

  // onProfitLossMedicinesConsumablesChange(event) {
  //   this.item.profitLossMedicinesAndConsumablesId = event.item.id;
  //   this.selectedProfitLossMedicinesConsumablesName = event.displayName;
  // }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  public additem() {
    let item = new DoctorDetail();
    item.doctorId = undefined;
    this.DoctorDetail.addItem(item);
  }

  searchPackageService = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => (this.searching = true)),
      switchMap((term) =>
        this.sharedService.searchPackageServices(term, "name", "name", "").pipe(
          tap(() => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          }),
        ),
      ),
      tap(() => (this.searching = false)),
    );

  searchService = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => (this.searching = true)),
      switchMap((term) =>
        this.sharedService.search(term, "name", "name", "").pipe(
          tap(() => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          }),
        ),
      ),
      tap(() => (this.searching = false)),
    );

  // searchMedicinesConsumables = (text$: Observable<string>) =>
  //   text$.pipe(
  //     debounceTime(500),
  //     distinctUntilChanged(),
  //     tap(() => {
  //       this.searching = true;
  //     }),
  //     switchMap(term => term === '' ? [] :
  //       new Promise((resolve, reject) => {
  //         this.BindMasterDataItems(term)
  //           .then(() => {
  //             resolve(this.itemData);
  //             return this.itemData;
  //           });
  //       })
  //     ), catchError(() => {
  //       //this.searchFailed = true;
  //       this.searching = false;
  //       return [];
  //     })
  //   );

  // private BindMasterDataItems(term): Promise<void> {
  //   return new Promise((resolve, reject) => {
  //     let current = this;
  //     Promise.all<any>([
  //       this.sharedService.getDrugList("contains(tolower(name),tolower('" + term + "'))", "id,name,displayName")
  //     ]).then(function (response) {
  //       current.itemData = response[0].value;
  //       resolve();
  //     });
  //   });
  // }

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
    if (this.formGroup.invalid) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    }
    this.item.doctorDetail = this.DoctorDetail?.dataSource.data;
    if (this.item.id) {
      this.packageService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"),
          );
          this.onBackToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    } else {
      this.packageService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg"),
          );
          this.onBackToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    }
  }

  onSelection(event, field) {
    this.item[field] = event;

    if (field === "ratePlanId") {
      this.sharedService
        .getOrganizationRatePlanById(this.item.ratePlanId)
        .then((response) => {
          this.orgRatePlan = response;
        });
      this.item.bedClassId = null;
      this.item.packagePrice = null;
    }

    if (field === "bedClassId") {
      const matchedDetail = this.orgRatePlan.organisationRatePlanDetails.find(
        (x) =>
          x.billClassId === this.item.bedClassId &&
          x.serviceId === this.item.serviceId,
      );
      this.item.packagePrice = matchedDetail ? matchedDetail.defaultRate : 0;
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onApplicableVisitTypeSelection(event) {}

  onBackToList() {
    this.router.navigate(["generalmaster/packages"]);
  }

  private BindMaster(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getApplicableVisitType("", ""),
        this.sharedService.fetchPackageMasterOData("", ""),
        this.packageService.fetch_Enum("PackageCategory"),
        this.sharedService.getBaseCurrencyList("", ""),
        this.sharedService.getUOMList(
          "uomTypeId eq 'DURATIONPERIOD'",
          "id,name,displayName",
          true,
        ),
        this.sharedService.getdoctor(),
        this.sharedService.getRatePlans("", ""),
      ]).then(function (response) {
        current.ApplicableVisitTypeData = response[0].value;
        current.packageTypeData = response[1];
        current.packageCetagoryData = response[2];
        current.packageCetagoryData = response[3];
        current.doctorData = response[5];
        current.orgRatePlans = response[6].value;

        current.applicableVisitTypeMatSelect?.setDataSource(response[0].value);
        current.packageTypeMatSelect?.setDataSource(response[1].value);
        current.packageCategoryMatSelect?.setDataSource(response[2]);
        current.actualCurrencyMatSelect?.setDataSource(response[3].value);
        current.packageCurrencyMatSelect?.setDataSource(response[3].value);
        current.drugTotalCurrencyMatSelect?.setDataSource(response[3].value);
        current.serviceTotalCurrencyMatSelect?.setDataSource(response[3].value);
        current.packageDiscountCurrencyMatSelect?.setDataSource(
          response[3].value,
        );
        current.consumableTotalCurrencyMatSelect?.setDataSource(
          response[3].value,
        );
        current.uomDurationMatSelect?.setDataSource(response[4].value);
        current.syncPackageFormSelectsFromItem();
        resolve();
      });
    });
  }

  /** gc-mat-select uses `fControl`; align reactive form with `item` after load or master bind. */
  private syncPackageFormSelectsFromItem(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const z = "00000000-0000-0000-0000-000000000000";
    const idOrNull = (v: string | null | undefined) =>
      v && v !== z ? v : null;
    this.formGroup.patchValue(
      {
        PackageType: idOrNull(this.item.packageType),
        ApplicableVisitType: idOrNull(this.item.applicableVisitType),
        UomDuration: idOrNull(this.item.uomDuration),
        PackageCategory: idOrNull(this.item.packageCategory),
        PackageCurrency: idOrNull(this.item.packageCurrency),
        ActualCurrency: idOrNull(this.item.actualCurrency),
        PackageDiscountCurrency: idOrNull(this.item.packageDiscountCurrency),
        ServiceTotalCurrency: idOrNull(this.item.serviceTotalCurrency),
        DrugTotalCurrency: idOrNull(this.item.drugTotalCurrency),
        ConsumableTotalCurrency: idOrNull(this.item.consumableTotalCurrency),
        RatePlan: idOrNull(this.item.ratePlanId),
        BedClass: idOrNull(this.item.bedClassId),
        ProfitLossService:
          this.item.profitLossServiceId && this.item.profitLossServiceId !== z
            ? this.item.profitLossServiceId
            : "",
      },
      { emitEvent: false },
    );
  }

  getDoctorName(id: string) {
    if (id === undefined) {
      return;
    } else {
      var docname;
      if (this.doctorData.length > 0) {
        docname = this.doctorData.find((x) => x.id === id)
          ? this.doctorData.find((x) => x.id === id).displayName
          : "";
      }
      return docname;
    }
  }

  BedClassSelection(bedClassData: CommonDropdownModel[]) {
    this.bedClassData = bedClassData;
  }
}
