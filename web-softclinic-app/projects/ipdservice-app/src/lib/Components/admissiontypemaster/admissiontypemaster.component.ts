import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";

import { Router, ActivatedRoute } from "@angular/router";

import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
  MatSelectComponent,
  CommonMethod,
  SharedService as pckSharedService
} from "pck-general-components";

import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { admissionmasterModel } from "../../models/admissionmaster-Model";
import { SharedService } from "../../services/SharedService";
import { admissiontypemasterService } from "../../services/admissiontypemasterService";
import { RegexModel } from "pck-general-components";
@Component({
  selector: "ipd-admissiontypemaster",
  templateUrl: "./admissiontypemaster.component.html",
  styleUrls: ["./admissiontypemaster.component.scss"],
})
export class AdmissiontypemasterComponent implements OnInit {
  @ViewChild("LocationTypeList", { static: true })
  private LocationTypeListComponent: MatSelectComponent;
  @ViewChild("admissionlist", { static: true })
  private admissionlistComponent: MatSelectComponent;
  @ViewChild("currencylist", { static: true })
  private currencylistComponent: MatSelectComponent;
  LocationList: any = [];

  RegistrationTypeData: CommonDropdownModel[] = [];

  @ViewChild("facilitylist", { static: true })
  private facilitylistComponent: MatSelectComponent;
  BaseCurrencyTypeData: CommonDropdownModel[] = [];
  FacilityData: any = [];

  @Input() item: admissionmasterModel;
  @Output() closeModal = new EventEmitter<any>();
  ptrn: RegexModel = new RegexModel();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    facilityid: new FormControl("", Validators.required),
    admissionVisitType: new FormControl(null),
    amount: new FormControl("", [Validators.pattern(this.ptrn.mobile)]),
    currency: new FormControl(null),
    Status: new FormControl(null),
  });
  admissionVisitType: CommonDropdownModel[] = [];
  currencydisable: boolean = false;
  currencyWord: string = "";
  currencyStr: string = "";
  submitted = false;
  module: string = "ADMISSION_TYPE";

  constructor(
    private admissionservice: admissiontypemasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private common: CommonMethod,
    private pckSharedservice: pckSharedService,
    private cdRef: ChangeDetectorRef,
  ) { }
  get f() {
    return this.formGroup.controls;
  }

  /** gc-mat-select displays fControl only; [selected] does not update the UI. */
  private patchAdmissionTypeFormFromItem(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const emptyGuid = "00000000-0000-0000-0000-000000000000";
    const orEmpty = (v: any) =>
      v != null && String(v) !== "" && String(v) !== emptyGuid ? v : "";

    const visit = this.item.admissionVisitType;
    const visitVal =
      visit == null ||
      visit === "" ||
      String(visit) === emptyGuid
        ? ""
        : visit;

    this.formGroup.patchValue(
      {
        facilityid: orEmpty(this.item.facilityid),
        currency: orEmpty(this.item.currency),
        admissionVisitType: visitVal || null,
        Name: this.item.name ?? "",
        amount:
          this.item.amount != null && this.item.amount !== ""
            ? String(this.item.amount)
            : "",
      },
      { emitEvent: false },
    );
    this.cdRef.detectChanges();
  }

  ngOnInit() {
    if (!this.item) {
      this.item = new admissionmasterModel();
      this.item.status = "ACTIVE";
    }

    this.sharedService
      .getcurrencylist("", "displayName,id,name,symbol")
      .then((response: any) => {
        this.BaseCurrencyTypeData = response.value;
        this.currencylistComponent.setDataSource(response.value);
        this.patchAdmissionTypeFormFromItem();
      });

    this.sharedService.getfacilitylist("", "").then((response) => {
      this.facilitylistComponent.setDataSource(response.value);
      this.FacilityData = response.value;
      this.patchAdmissionTypeFormFromItem();
    });

    this.admissionservice.fetch_Enum("Admissiontype").then((response) => {
      this.admissionlistComponent.setDataSource(response);
      this.patchAdmissionTypeFormFromItem();
    });

    var id = this.item.id;
    if (id) {
      this.admissionservice.getAdmissionMaster(id).then((responseLocation) => {
        this.item = responseLocation;
        this.patchAdmissionTypeFormFromItem();
        this.getBaseCurrency(this.item.facilityid);
        if (
          this.item.admissionVisitType === null ||
          this.item.admissionVisitType ===
          "00000000-0000-0000-0000-000000000000"
        ) {
          this.formGroup.updateValueAndValidity();
          this.admissionlistComponent.clear();
        }
        this.patchAdmissionTypeFormFromItem();
      });
    } else {
      this.item = new admissionmasterModel();
      this.item.status = "ACTIVE";
      const userId = this.common.getTokenValue("UserId");
      this.pckSharedservice
        .getSystemSetting(userId)
        .then(async (response) => {
          this.item.facilityid = response?.facilityId;
          this.onFacilitySelection(this.item.facilityid);
          this.patchAdmissionTypeFormFromItem();
        });
    }
    this.currencyStr = this.translationService.translate(
      "AdmissionType.Amount",
    );
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onadmissionvisittype(event) {
    this.item.admissionVisitType = event;
  }
  oncurrencySelection(event) {
    this.item.currency = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onamountChange(field) {
    this.currencydisable = true;
    this.item[field.text] = field.value;
  }

  onFacilitySelection(event) {
    this.item.facilityid = event;
    this.item.currency = "00000000-0000-0000-0000-000000000000";
    if ((event && event == "00000000-0000-0000-0000-000000000000") || !event) {
      this.formGroup.controls["facilityid"].setErrors({ required: true });
      this.formGroup.controls["currency"].setErrors({ required: true });
      this.formGroup.updateValueAndValidity();
      this.formGroup.markAllAsTouched();
    }
    if (this.item.facilityid) this.getBaseCurrency(this.item.facilityid);
  }

  getBaseCurrency(facilityid) {
    this.sharedService
      .getfacilitylist(
        "id eq " + facilityid,
        "displayName,id,name,baseCurrencyid",
      )
      .then((response: any) => {
        if (this.BaseCurrencyTypeData && response.value[0]) {
          var getCurrency: any;
          getCurrency = this.BaseCurrencyTypeData.find(
            (x) => x.id === response.value[0].basecurrencyid,
          );
          if (getCurrency) {
            this.item.currency = getCurrency.id;
            this.currencyWord =
              this.currencyStr + " (" + getCurrency.symbol + ")";
            const dpAmt = document.getElementById("dpAmt");
            const matLabel = dpAmt?.getElementsByTagName("mat-label")[0];
            if (matLabel) {
              matLabel.innerHTML = this.currencyWord;
            }
            this.patchAdmissionTypeFormFromItem();
          }
        }
      });
  }

  save(event?: any) {
    // Disable save button to prevent double-clicks
    const button = event ? (event.target || event.srcElement) : null;
    if (button) {
      (button as HTMLElement).setAttribute("disabled", "true");
    }
    this.formGroup.controls["Code"].setValue(this.item.code);
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      if (button) {
        (button as HTMLElement).removeAttribute("disabled");
      }
      return;
    }

    if (this.item.id) {
      this.admissionservice.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"),
          );

          this.backToList();
        },
        (rejected: RejectedResponse) => {
          if (button) {
            (button as HTMLElement).removeAttribute("disabled");
          }
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    } else {
      this.admissionservice.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg"),
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          if (button) {
            (button as HTMLElement).removeAttribute("disabled");
          }
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.code === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
    } else if (event.ctrlKey && event.code === "KeyS") {
      event.preventDefault();
      event.stopPropagation();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        this.formGroup.markAllAsTouched();
        this.formGroup.updateValueAndValidity();
        this.save();
      }, 50);
    }
  }
}
