import {
  Component,
  ElementRef,
  Input,
  OnInit,
  Output,
  ViewChild,
  EventEmitter,
  SimpleChanges,
  ChangeDetectorRef,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  NgbModal,
  ModalDismissReasons,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  MaskDateInputComponent,
  OrdermasterModel,
  OrderdetailModel,
} from "pck-general-components";
import { MedicationdetailsModel } from "../../../models/medicationdetails-model";
import { TaperingDetailsModel } from "../../../models/tapering-details-model";
import { PatientorderService } from "../../../services/patientorder-service";
import { DirectionmasterService } from "../../../services/directionmaster-service";
import { SharedService } from "../../../services/shared.service";
import { formatDate } from "@angular/common";
import * as momentImported from "moment";
import { FollowUpModel } from "../../../models/follow-up-model";
import { FollowUpService } from "../../../services/follow-up-service";
import { PatientConsultationSoapNotesService } from "../../../services/patient-consultation-soap-notes-service";

const moment: any = (momentImported as any).default ?? (momentImported as any);

@Component({
  selector: "cpoe-medication-orders",
  templateUrl: "./medication-orders.component.html",
  styleUrls: ["./medication-orders.component.scss"],
})
export class MedicationOrdersComponent implements OnInit {
  @ViewChild("drugform", { static: false })
  public drugformtComponent!: MatSelectComponent;
  @ViewChild("store", { static: false })
  public storeComponent!: MatSelectComponent;
  @ViewChild("dosage", { static: false })
  public dosageComponent!: MatSelectComponent;
  @ViewChild("content", { static: true }) content!: ElementRef;
  @ViewChild("FreeTextcontent", { static: true }) freeTextcontent!: ElementRef;
  @ViewChild("dateControlStartDateTime", { static: false })
  public dateControltoDate!: MaskDateInputComponent;

  @Input()
  data: OrdermasterModel = new OrdermasterModel();
  @Input()
  item: MedicationdetailsModel = new MedicationdetailsModel();
  @Input() OrderdetailModal = new OrderdetailModel();
  @Output() onSaveRecord = new EventEmitter<any>();
  @Output() onCancelRecord = new EventEmitter<any>();

  @Input() mainFG!: FormGroup;
  @Input() mainsubmitted!: boolean;
  @Input() categoryName: any;
  @Output() mainFGValidate = new EventEmitter<any>();
  @Input() frequencyData: any;
  @Input() durationData: any;
  @Input() OrderModuleId!: string;
  @Input() OrdermoduleName!: string;
  @Input() IsEditRecord: boolean = false;
  @Input() inputModuleName: string = "";
  @Input() routeOfAdministrationData: any;

  Taperingitem: TaperingDetailsModel = new TaperingDetailsModel();
  TaperingTitle = "";

  taperingmodalReference!: NgbModalRef;
  freetextgmodalReference!: NgbModalRef;
  intakeUnitData: CommonDropdownModel[] = [];
  directionsData: CommonDropdownModel[] = [];
  prnData: CommonDropdownModel[] = [];
  // storeData: CommonDropdownModel[] = [];
  priorityData: CommonDropdownModel[] = [];
  unitData: CommonDropdownModel[] = [];
  routeData: CommonDropdownModel[] = [];
  DosageData: CommonDropdownModel[];
  drugformData: any = [];
  buildInstructionTitle: string = "";

  formGroup: FormGroup;
  submitted = false;
  NoOfRefillDisabled = true;

  closeResult: string;

  unit: string = "";
  route: string = "";
  frequency: string = "";
  direction: string = "";
  duration: string = "";
  Configure: string = "";
  dosage: string = "";
  freeTextRequire: boolean = true;

  unitItem: any;
  routeItem: any;
  frequencyItem: any;
  durationItem: any;
  directionItem: any;
  modalReference: any;
  dosageItem: any;

  laborderHide: boolean = false;
  orderQuantityCalculation: boolean = false;
  IsFreeTextAllow: boolean = false;
  isViewEnable: boolean = false;
  isSequentialFormEnabled: boolean = false;
  /** Current sequential layout state (initialized from config; user may toggle via UI). */
  isSequentialMode: boolean = false;

  /** Cached DURATIONPERIOD UOM list (aligned with follow-up portlet / SharedService.getUOMList). */
  private durationPeriodUomCache: CommonDropdownModel[] | null = null;

  /** Hidden/disabled when free-text mode is on (same list as checkbox toggle). */
  private readonly freeTextStructuredControlNames: string[] = [
    "DrugForm",
    "StrengthWithuom",
    "RouteOfAdministration",
    "IntakeUnit",
    "Frequency",
    "Directions",
    "Duration",
    "DurationDays",
    "StartDateTime",
  ];

  /** Subset that uses Validators.required in structured (non–free-text) mode. */
  private readonly structuredMedicationRequiredFields: string[] = [
    "DrugForm",
    "IntakeUnit",
    "Frequency",
    "Duration",
    "DurationDays",
    "StartDateTime",
  ];

  constructor(
    public translationService: ResourceTranslationService,
    private patientorderService: PatientorderService,
    private directionmasterService: DirectionmasterService,
    public modalService: NgbModal,
    private formValidationService: FormValidationService,
    private sharedservice: SharedService,
    private cdr: ChangeDetectorRef,
    private patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    private followUpService: FollowUpService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["data"]) {
      const current = changes["data"].currentValue;
      if (current?.filterSearchData === "") {
        this.clearSearchResults(); // your method to clear UI
      }
      // Reload Sequential Form config when facility changes
      const facilityId = current?.facilityId || '';
      if (facilityId && changes["data"].previousValue?.facilityId !== facilityId) {
        this.loadSequentialFormConfig(facilityId);
      }
    }
    if (changes["item"] && this.DosageData?.length) {
      this.normalizeDosageFromLegacyEnumId();
    }
    if (changes["item"] && this.formGroup) {
      this.syncFreeTextModeFromItem();
    }
    if (
      changes["categoryName"] &&
      changes["categoryName"].previousValue !==
      changes["categoryName"].currentValue
    ) {
      this.handleCategoryName(changes["categoryName"].currentValue);
    }
  }

  handleCategoryName(categoryName: string): void {
    if (categoryName !== "Drug" && categoryName !== "Drugs") {
      this.item.freeText = true;
      this.freeTextRequire = false;
      this.formGroup.get("FreeTextSIG")?.setValidators(null);
    } else {
      this.item.freeText = false;
      this.freeTextRequire = true;
      this.formGroup.get("FreeTextSIG")?.setValidators([Validators.required]);
    }
    this.syncFreeTextModeFromItem();
  }

  clearSearchResults() {
    this.item.freeText = false;
    this.freeTextRequire = true;
    this.formGroup.get("FreeTextSIG")?.setValidators([Validators.required]);
    this.syncFreeTextModeFromItem();
  }

  /** Older orders stored Dosage enum id; map to display label for the textbox. */
  private normalizeDosageFromLegacyEnumId(): void {
    if (!this.item?.dosage || !this.DosageData?.length || !this.formGroup) {
      return;
    }
    const raw = String(this.item.dosage).trim();
    if (!raw) return;
    const match = this.DosageData.find((x) => x.id === raw);
    if (match) {
      const label = (match.displayName || raw).trim();
      this.item.dosage = label;
      this.formGroup.get("Dosage")?.setValue(label, { emitEvent: false });
    }
    // DO NOT reset isSequentialMode here — it is controlled by Application Configuration
  }

  private loadSequentialFormConfig(facilityId: string): void {
    this.sharedservice.getApplicationConfiguration(facilityId).then((config: any) => {
      if (config) {
        this.isSequentialFormEnabled = config.isSequentialForm === true;
        this.isSequentialMode = this.isSequentialFormEnabled;
        if (this.isSequentialFormEnabled) {
          setTimeout(() => { this.ensureSequentialDefaults(); }, 0);
        }
      }
    }).catch(() => {
      this.isSequentialFormEnabled = false;
      this.isSequentialMode = false;
    });
  }

  onSequentialModeChange() {
    this.isSequentialMode = !this.isSequentialMode;
    // Keep existing behavior intact; sequential mode is just an alternate layout.
    // When switching on, ensure Free Text build stays consistent with current values.
    if (this.isSequentialMode) {
      setTimeout(() => {
        this.ensureSequentialDefaults();
        this.setOrgetFreeTextSign();
      }, 0);
    }
  }

  private ensureSequentialDefaults() {
    // Sequential form hides some required controls; ensure defaults so save() works.
    if (!this.item.intakeUnit) this.item.intakeUnit = 1;
    if (!this.item.durationDays) this.item.durationDays = 1;
    if (!this.item.totalQuantity) this.item.totalQuantity = 1;
    if (!this.item.priority) this.item.priority = "ROUTINE";
    if (!this.item.startDateAndTime) this.item.startDateAndTime = new Date();

    const startDateValue =
      typeof this.item.startDateAndTime === "string"
        ? this.item.startDateAndTime
        : formatDate(this.item.startDateAndTime, "dd-MM-yyyy", "en");

    this.formGroup?.patchValue(
      {
        IntakeUnit: this.item.intakeUnit,
        DurationDays: this.item.durationDays,
        TotalQuantity: this.item.totalQuantity,
        Priority: this.item.priority,
        StartDateTime: startDateValue,
        DrugForm: this.item.drugForm ?? this.formGroup.get("DrugForm")?.value,
        RouteOfAdministration:
          this.item.routeOfAdministration ??
          this.formGroup.get("RouteOfAdministration")?.value,
        StrengthWithuom: this.item.strengthWithuom,
        Frequency: this.item.frequency,
        Duration: this.item.duration,
        Directions: this.item.directions,
      },
      { emitEvent: false }
    );
  }

  ngAfterViewChecked() {
    this.cdr.detectChanges();
  }

  ngOnInit() {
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

    // Load Sequential Form setting from Application Configuration
    // facilityId may not be set yet at ngOnInit; also load via ngOnChanges when data arrives
    const facilityId = this.data?.facilityId || '';
    if (facilityId) {
      this.loadSequentialFormConfig(facilityId);
    }

    this.setFormGroup();
    this.syncFreeTextModeFromItem();
    this.Configure = this.translationService.translate("DWB.Configure");

    this.sharedservice
      .getDrugFormList("", "id,name,displayName,OrderQuantityCalculation")
      .then((response: any) => {
        this.drugformData = response.value;
        if (this.drugformtComponent != undefined) {
          this.drugformtComponent.setDataSource(response.value);
        }
      });

    this.directionmasterService.fetchOdata("", "").then((response: any) => {
      this.directionsData = response.value;
    });

    this.patientorderService.fetch_Enum("Uom").then((response) => {
      response.forEach((element) => {
        element.id = element.id.replace("A", "");
        element.displayName = element.displayName.replace("A", "");
      });
      this.unitData = response;
    });

    this.patientorderService.fetch_Enum("Priority").then((response) => {
      this.priorityData = response;
      this.priorityData.forEach((element) => {
        element.name = element.displayName;
      });
      this.item.priority = "ROUTINE";
    });

    this.patientorderService.fetch_Enum("Prn").then((response) => {
      this.prnData = response;
    });

    this.patientorderService.fetch_Enum("Dosage").then((response) => {
      this.DosageData = response;
      if (this.dosageComponent != undefined) {
        this.dosageComponent.setDataSource(response);
      }
    });

    this.sharedservice
      .getStoreList("locationtypeId  eq 'STORE'", "")
      .then((response: any) => {
        this.storeComponent.setDataSource(response.value);
      });
    this.item.startDateAndTime = new Date();
    // this.dateControltoDate.setDate(new Date());

    if (this.data.dob || this.data.motherCrNo || this.data.firstName) {
      var timeDiff = Math.abs(Date.now() - new Date(this.data.dob).getTime());
      var age = +Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) + " years";
      var crNumber = this.data.motherCrNo
        ? this.data.motherCrNo
        : this.data.motherCrNo["name"];
      this.TaperingTitle =
        this.data.firstName +
        " . " +
        age +
        " ." +
        this.data.gender +
        " ( " +
        crNumber +
        " , " +
        this.data.visitTypeId +
        " , " +
        this.data.visitNumberId +
        " )";
    }
  }

  setFormGroup() {
    this.formGroup = new FormGroup({
      FreeTextSIG: new FormControl("", Validators.required),
      StrengthWithuom: new FormControl(""),
      RouteOfAdministration: new FormControl(null),
      IntakeUnit: new FormControl("", Validators.required),
      DrugForm: new FormControl("", Validators.required),
      Frequency: new FormControl("", Validators.required),
      Duration: new FormControl("", Validators.required),
      Directions: new FormControl(null),
      DurationDays: new FormControl("", Validators.required),
      Priority: new FormControl("", Validators.required),
      Dosage: new FormControl(""),
      TotalQuantity: new FormControl("", Validators.required),
      UnitPrice: new FormControl(null),
      NoOfRefill: new FormControl(null),
      PRN: new FormControl(null),
      // Store: new FormControl("", Validators.required),
      Store: new FormControl(null),
      AvailableStockQuantity: new FormControl(null),
      AmountPrice: new FormControl(null),
      SpecialInstruction: new FormControl(null),
      StartDateTime: new FormControl("", Validators.required),
    });
  }

  /** Sync disable/enable, validators, and Free Text SIG rules from `item.freeText`. */
  private syncFreeTextModeFromItem(): void {
    if (!this.formGroup) {
      return;
    }
    const isFreeTextMode = !!this.item?.freeText;

    this.freeTextStructuredControlNames.forEach((field) => {
      const control = this.formGroup.get(field);
      if (!control) return;
      if (isFreeTextMode) {
        control.disable({ emitEvent: false });
      } else {
        control.enable({ emitEvent: false });
      }
    });

    if (isFreeTextMode) {
      this.formGroup.get("TotalQuantity")?.enable({ emitEvent: false });
    } else {
      this.formGroup.get("TotalQuantity")?.disable({ emitEvent: false });
    }
    this.formGroup.get("Dosage")?.clearValidators();
    this.formGroup.get("Dosage")?.updateValueAndValidity({ emitEvent: false });
    this.applyStructuredFieldValidatorsForMedicationMode(isFreeTextMode);
    this.validateFreeText();
  }

  get f() {
    return this.formGroup.controls;
  }

  onRefillChange(item) {
    this.item.refill = !item.refill;
    this.NoOfRefillDisabled = true;
    this.formGroup.get("NoOfRefill").clearValidators();
    if (this.item.refill == true) {
      this.formGroup.get("NoOfRefill").setValidators([Validators.required]);
      this.NoOfRefillDisabled = false;
    }
    this.formGroup.get("NoOfRefill").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  onInsuranceCoverageChange(item) {
    this.item.insuranceCoverage = !item.insuranceCoverage;
  }

  onPreAuthorizationChange(item) {
    this.item.preAuthorizationRequired = !item.preAuthorizationRequired;
  }

  onTotalPriceChange(item) {
    this.data.orderAmount =
      this.data.orderAmount > 0
        ? this.data.orderAmount + item.amount
        : item.amount;
  }

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  public onTaperingDoseSelect(content) {
    this.taperingmodalReference = this.modalService.open(content, {
      size: "lg",
    });
    this.taperingmodalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { }
    );
  }

  onFreeTextSIGSelect(FreeTextcontent) {
    if (this.item.displayMedication) {
      if (this.IsEditRecord) this.setOrgetFreeTextSign();
      if (this.item.freeText == true) {
        this.item.freeTextSig = FreeTextcontent;
      }
      this.freetextgmodalReference = this.modalService.open(FreeTextcontent, {
        size: "xl",
        windowClass: "windowsize",
      });
      this.freetextgmodalReference.result.then(
        () => {
          console.log("When user closes");
        },
        () => { }
      );
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "Medicationdetails.OrderItemReqValidation"
        )
      );
    }
  }

  onCancelFreetext() {
    this.freetextgmodalReference.close();
  }

  onIntakeUnitChange() {
    if (this.item.drugForm == undefined) {
      this.item.drugForm == null;
    } else {
      if (this.item.freeText == false) {
        this.orderQuantityCalculation = this.drugformData.find(
          (x) => x.id === this.item.drugForm
        ).orderQuantityCalculation;
        if (this.orderQuantityCalculation) {
          if (this.item.frequency) {
            var freq = this.frequencyData.find(
              (x) => x.id === this.item.frequency
            ).value;
            // this.item.totalQuantity = freq * this.item.durationDays * this.item.intakeUnit;
            this.item.totalQuantity = this.calculateTotalQuantity(
              this.item.intakeUnit,
              this.frequency,
              this.duration,
              this.item.durationDays
            );
          } else {
            this.item.totalQuantity =
              this.item.durationDays * this.item.intakeUnit;
          }
        } else {
          this.item.totalQuantity = this.calculateTotalQuantity(
            this.item.intakeUnit,
            this.frequency,
            this.duration,
            this.item.durationDays
          );
        }
      }
    }
    this.calcamt();
    this.setOrgetFreeTextSign();
  }

  calcamt() {
    this.item.amount = this.item.totalQuantity * this.item.unitPrice;
  }

  onUpdateFreetext(event: any) {
    this.clearFreetext();
    if (event.unit != undefined) {
      this.unit = this.unitData.find((x) => x.id === event.unit.id).displayName
        ? " " + this.unitData.find((x) => x.id === event.unit.id).displayName
        : "";
      // this.item.intakeUnit = parseInt(this.unit);
      if (Number.isInteger(this.unit)) {
        this.item.intakeUnit = parseInt(this.unit.toString(), 10);
      } else {
        this.item.intakeUnit = parseFloat(this.unit.toString());
      }
    } else {
      this.item.intakeUnit = null;
    }
    if (this.item.intakeUnit === null || this.item.intakeUnit === 0) {
      this.isFloat(this.unit);
    }
    if (event.route != undefined) {
      this.route = this.routeOfAdministrationData.find(
        (x) => x.id === event.route.id
      ).displayName
        ? this.routeOfAdministrationData.find((x) => x.id === event.route.id)
          .displayName + " "
        : "";
      this.item.routeOfAdministration = event.route.id;
    }
    if (event.frequency != undefined) {
      this.frequency = this.frequencyData.find(
        (x) => x.id === event.frequency.id
      ).frequencySynonymName
        ? this.frequencyData.find((x) => x.id === event.frequency.id)
          .frequencySynonymName + " "
        : "";
      this.item.frequency = event.frequency.id;
    }
    if (event.duration != undefined) {
      this.duration = this.durationData.find((x) => x.id === event.duration.id)
        ?.displayName
        ? this.durationData.find((x) => x.id === event.duration.id)?.displayName
        : "";
      var dur;
      dur = this.duration;
      this.item.duration = event.duration.id;
      this.item.durationDays = this.durationData.find(
        (x) => x.id === event.duration.id
      )?.days
        ? this.durationData.find((x) => x.id === event.duration.id).days
        : "";

      if (this.duration.includes("Doses")) {
        let dosePerDay = 0;

        // If frequency is in "x-x-x" format (e.g., "1-0-1")
        if (this.frequency.includes("-")) {
          dosePerDay = this.frequency
            .split("-")
            .map(Number)
            .reduce((sum, val) => sum + val, 0);
        }

        // Extract numeric value from duration (e.g., "2 Doses" → 2)
        const numericDuration = parseInt(this.duration.replace(/\D/g, ""), 10);

        // Prevent division by zero and calculate duration in days
        this.item.durationDays =
          !isNaN(numericDuration) && dosePerDay > 0
            ? numericDuration / dosePerDay
            : 0;
      } else {
        // Use predefined duration in days from durationData
        const selectedDuration = this.durationData.find(
          (x) => x.id === event.duration.id
        );
        this.item.durationDays = selectedDuration?.days ?? "";
      }
    }
    if (event.direction != undefined) {
      this.direction = this.directionsData.find(
        (x) => x.id === event.direction.id
      ).displayName
        ? this.directionsData.find((x) => x.id === event.direction.id)
          .displayName + " "
        : "";
      this.item.directions = event.direction.id;
    }

    if (event.dosage != undefined) {
      this.dosage = this.DosageData.find((x) => x.id === event.dosage.id)
        .displayName
        ? " " +
        this.DosageData.find((x) => x.id === event.dosage.id).displayName
        : "";
      this.item.dosage = this.dosage;
    }
    var drugform = this.drugformData.find((x) => x.id === this.item.drugForm)
      ?.displayName
      ? this.drugformData.find((x) => x.id === this.item.drugForm)?.displayName
      : "";
    this.item.freeTextSig =
      this.unit +
      // " " +
      // this.dosage +
      " " +
      drugform +
      " " +
      this.route +
      " " +
      this.frequency +
      " " +
      this.direction +
      " for " +
      this.duration;
    this.freetextgmodalReference.close();
    this.onIntakeUnitChange();
  }
  clearFreetext() {
    this.unit = "";
    this.route = "";
    this.frequency = "";
    this.direction = "";
    this.duration = "";
    this.unitItem = null;
    this.directionItem = null;
    this.frequencyItem = null;
    this.durationItem = null;
    this.routeItem = null;
  }

  /** True when item category is drug medication (default when category not loaded yet). */
  private isDrugCategory(): boolean {
    const n = this.categoryName;
    if (n === undefined || n === null || n === "") {
      return true;
    }
    return n === "Drug" || n === "Drugs";
  }

  /**
   * When free-text mode is on, structured fields are hidden/disabled; required validators
   * must be cleared so the form can become valid. When off, restore structured validators.
   */
  private applyStructuredFieldValidatorsForMedicationMode(
    isFreeTextMode: boolean
  ): void {
    if (!this.formGroup) {
      return;
    }
    for (const key of this.structuredMedicationRequiredFields) {
      const c = this.formGroup.get(key);
      if (!c) {
        continue;
      }
      if (isFreeTextMode) {
        c.clearValidators();
        c.setErrors(null);
        c.markAsUntouched();
        c.updateValueAndValidity({ emitEvent: false });
      } else {
        c.setValidators([Validators.required]);
        c.updateValueAndValidity({ emitEvent: false });
      }
    }
    const priorityCtrl = this.formGroup.get("Priority");
    if (this.isDrugCategory()) {
      if (priorityCtrl) {
        if (isFreeTextMode) {
          priorityCtrl.clearValidators();
          priorityCtrl.setErrors(null);
          priorityCtrl.markAsUntouched();
          const p = this.item.priority || "ROUTINE";
          priorityCtrl.patchValue(p, { emitEvent: false });
          this.item.priority = p;
          priorityCtrl.updateValueAndValidity({ emitEvent: false });
        } else {
          priorityCtrl.setValidators([Validators.required]);
          priorityCtrl.updateValueAndValidity({ emitEvent: false });
        }
      }
    } else if (priorityCtrl) {
      priorityCtrl.setValidators([Validators.required]);
      priorityCtrl.updateValueAndValidity({ emitEvent: false });
    }
    this.formGroup.updateValueAndValidity({ emitEvent: false });
  }

  /** Re-sync free-text state before Add (child controls may re-apply validators). */
  private ensureDrugFreeTextFormBeforeSave(): void {
    if (!this.formGroup || !this.item.freeText || !this.isDrugCategory()) {
      return;
    }
    this.syncFreeTextModeFromItem();
  }

  /** True when Free Text SIG is non-empty and Total Quantity is acceptable for drug free-text Add. */
  private isDrugFreeTextEntryValid(): boolean {
    if (!this.formGroup) {
      return false;
    }
    const sigCtrl = this.formGroup.get("FreeTextSIG");
    const sigVal = (sigCtrl?.value ?? this.item?.freeTextSig ?? "")
      .toString()
      .trim();
    if (!sigVal) {
      return false;
    }
    const tqCtrl = this.formGroup.get("TotalQuantity");
    if (!tqCtrl) {
      return false;
    }
    const raw = tqCtrl.value;
    let emptyQty =
      raw === null ||
      raw === undefined ||
      (typeof raw === "string" && raw.trim() === "");
    // Async drug load can leave the control disabled with an empty value while item.totalQuantity is set.
    if (emptyQty && tqCtrl.disabled) {
      const itv = this.item?.totalQuantity;
      emptyQty =
        itv === null ||
        itv === undefined ||
        (typeof itv === "string" && String(itv).trim() === "");
    }
    if (emptyQty) {
      return false;
    }
    if (tqCtrl.enabled && tqCtrl.invalid) {
      return false;
    }
    if (sigCtrl?.enabled && sigCtrl.invalid) {
      return false;
    }
    return true;
  }

  validateFreeText() {
    if (this.item.freeText) {
      if (!this.isDrugCategory()) {
        this.formGroup?.updateValueAndValidity({ emitEvent: false });
        return;
      }
      this.freeTextRequire = true;
      this.formGroup.get("FreeTextSIG")?.setValidators([Validators.required]);
      this.formGroup.get("FreeTextSIG")?.updateValueAndValidity({
        emitEvent: false,
      });
      this.formGroup.updateValueAndValidity({ emitEvent: false });
      return;
    }
    if (
      this.item.drugForm &&
      this.item.routeOfAdministration &&
      this.item.frequency &&
      this.item.directions &&
      this.item.duration
    ) {
      this.freeTextRequire = false;
      this.formGroup.get("FreeTextSIG").setValidators(null);
    } else {
      this.formGroup.get("FreeTextSIG").setValidators([Validators.required]);
      this.freeTextRequire = true;
    }
    this.formGroup.updateValueAndValidity();
  }

  save(arg1: any = false, arg2: boolean = false) {
    const isSignAndClose = typeof arg1 === "boolean" ? arg1 : arg2;
    const clickEvent =
      typeof arg1 === "boolean" ? (globalThis as any).event : arg1;

    const button = clickEvent?.target || clickEvent?.srcElement;
    if (this.item.displayMedication) {
      if (this.isSequentialMode && !this.item.freeText) {
        this.ensureSequentialDefaults();
      }
      if (this.item.freeText && this.isDrugCategory()) {
        this.ensureDrugFreeTextFormBeforeSave();
      }
      this.formGroup.markAllAsTouched();
      if (!this.item.freeText) {
        this.IsValidDate(this.item.startDateAndTime, "StartDateTime");
      }
      this.mainsubmitted = true;
      if (this.item.freeText && this.isDrugCategory()) {
        if (!this.isDrugFreeTextEntryValid()) {
          (button as HTMLElement | undefined)?.removeAttribute("disabled");
          return;
        }
      } else if (this.formGroup.invalid) {
        (button as HTMLElement | undefined)?.removeAttribute("disabled");
        return;
      }
      this.submitted = true;
      if (this.item.displayMedication) {
        var orderdetail = new OrderdetailModel();
        orderdetail.taperingDose = JSON.stringify(this.Taperingitem);
        orderdetail.otherDetail = JSON.stringify(this.item);
        orderdetail.moduleId = this.OrderModuleId;
        orderdetail.moduleName = this.OrdermoduleName;
        orderdetail.iseditmode = this.IsEditRecord;

        this.onSaveRecord.emit(orderdetail);
        void this.syncFollowUpFromMedicationSave();
        if (isSignAndClose) {
          setTimeout(() => {
            this.onCancelRecord.emit(true);
          }, 4000);
        }
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "Medicationdetails.OrderItemReqValidation"
          )
        );
      }
    } else {
      if (isSignAndClose) {
        this.onCancelRecord.emit(true);
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "Medicationdetails.OrderItemReqValidation"
          )
        );
      }
    }
  }

  onCancel() {
    this.formGroup.markAsUntouched();
    this.onCancelRecord.emit(false);
  }

  selectrouteOfAdministration(event) {
    this.item.routeOfAdministration = event;
    this.validateFreeText();
    this.route = this.routeOfAdministrationData.find(
      (x) => x.id === this.item.routeOfAdministration
    ).displayName;
    this.setOrgetFreeTextSign();
  }

  selectdrugForm(event) {
    this.item.drugForm = event;
    this.validateFreeText();
    this.orderQuantityCalculation = this.drugformData.find(
      (x) => x.id === this.item.drugForm
    ).orderQuantityCalculation;
    if (this.item.freeText) {
      this.formGroup.controls["TotalQuantity"].enable();
    } else if (this.orderQuantityCalculation == true) {
      this.formGroup.controls["TotalQuantity"].disable();
    } else {
      this.formGroup.controls["TotalQuantity"].enable();
    }
  }

  selectfrequency(event) {
    this.item.frequency = event;
    this.validateFreeText();
    this.frequency = this.frequencyData.find(
      (x) => x.id === this.item.frequency
    ).frequencySynonymName;
    var value = this.frequencyData.find(
      (x) => x.id === this.item.frequency
    ).value;
    this.item.totalQuantity =
      value * this.item.durationDays * this.item.intakeUnit;
    this.onIntakeUnitChange();
  }

  selectduration(event) {
    this.item.duration = event;
    this.validateFreeText();
    // this.duration = this.durationData.find(x => x.id === this.item.duration).displayName;
    // this.item.durationDays = this.durationData.find(x => x.id === event).days;
    if (event != undefined) {
      this.duration = this.durationData.find((x) => x.id === event)?.displayName
        ? this.durationData.find((x) => x.id === event)?.displayName
        : "";
      var dur;
      dur = this.duration;
      this.item.duration = event;
      this.item.durationDays = this.durationData.find((x) => x.id === event)
        ?.days
        ? this.durationData.find((x) => x.id === event).days
        : "";

      if (this.duration.includes("Doses")) {
        let dosePerDay = 0;

        // If frequency is in "x-x-x" format (e.g., "1-0-1")
        if (this.frequency.includes("-")) {
          dosePerDay = this.frequency
            .split("-")
            .map(Number)
            .reduce((sum, val) => sum + val, 0);
        }

        // Extract numeric value from duration (e.g., "2 Doses" → 2)
        const numericDuration = parseInt(this.duration.replace(/\D/g, ""), 10);

        // Prevent division by zero and calculate duration in days
        this.item.durationDays =
          !isNaN(numericDuration) && dosePerDay > 0
            ? numericDuration / dosePerDay
            : 0;
      } else {
        // Use predefined duration in days from durationData
        const selectedDuration = this.durationData.find((x) => x.id === event);
        this.item.durationDays = selectedDuration?.days ?? "";
      }
    }
    this.onIntakeUnitChange();
  }

  selectstore(event) {
    this.item.store = event;
  }

  selectdirections(event) {
    this.item.directions = event;
    this.validateFreeText();
    if (this.item.directions)
      this.direction = this.directionsData.find(
        (x) => x.id === this.item.directions
      ).displayName;
    this.onIntakeUnitChange();
  }

  selectpriority(event) {
    this.item.priority = event;
  }

  selectprn(event) {
    this.item.prn = event;
  }

  selectdosage(event) {
    this.item.dosage = event;
    this.dosage =
      this.DosageData.find((x) => x.id === event)?.displayName || "";
    this.setOrgetFreeTextSign();
  }
  ////01-02-21////
  focusOutFunction(event, fcName) {
    if (event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }

  IsValidDate(inputDate, fcName) {
    var date = Date.parse(inputDate);
    if (isNaN(date)) {
      this.formGroup.controls[fcName].setErrors({ incorrect: true });
    } else {
      if (new Date(inputDate).getFullYear().toString().length != 4) {
        this.formGroup.controls[fcName].setErrors({ incorrect: true });
      } else {
        this.formGroup.controls[fcName].setErrors(null);
      }
    }
  }
  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      // invalid character, prevent input
      event.preventDefault();
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "startDateAndTime")
      this.item.startDateAndTime = datevalue;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field.text == "totalQuantity") {
      this.item.totalQuantity = field.value;
    } else {
      this.item[field.text] = field.value;
    }

    this.onIntakeUnitChange();
    this.keyPressNumericWithCharacters(field);
  }

  keyPressNumericWithCharacters(event) {
    var inp = String.fromCharCode(event.keyCode);
    if (/[0-9-./]/.test(inp)) {
      return true;
    } else {
      event.preventDefault();
      return false;
    }
  }

  roundTo(num: number, places: number) {
    const factor = 10 ** places;
    return Math.round(num * factor) / factor;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  resetFromGP() {
    // this.formGroup.reset();
    this.formGroup.reset({
      StartDateTime: formatDate(new Date(), "dd-MM-yyyy", "en"),
    });
  }

  setOrgetFreeTextSign() {
    if (this.item.intakeUnit) {
      this.unitItem = this.unitData.find(
        (x) => x.displayName.trim() === this.item.intakeUnit.toString()
      );
      this.unit = this.unitItem.displayName ? this.unitItem.displayName : "";
      this.unit = this.item.intakeUnit;
    }
    if (this.item.routeOfAdministration) {
      if (this.routeOfAdministrationData)
        this.routeItem = this.routeOfAdministrationData.find(
          (x) => x.id === this.item.routeOfAdministration
        );
      if (this.routeItem)
        this.route = this.routeItem.displayName
          ? this.routeItem.displayName
          : "";
    }
    if (this.item.frequency) {
      this.frequencyItem = this.frequencyData.find(
        (x) => x.id === this.item.frequency
      );
      this.frequency = this.frequencyItem.frequencySynonymName
        ? this.frequencyItem.frequencySynonymName
        : "";
    }
    if (this.item.duration) {
      this.durationItem = this.durationData.find(
        (x) => x.id === this.item.duration
      );
      this.duration = this.durationItem.displayName
        ? this.durationItem.displayName
        : "";
    }
    if (this.item.directions) {
      this.directionItem = this.directionsData.find(
        (x) => x.id === this.item.directions
      );
      this.direction = this.directionItem.displayName
        ? this.directionItem.displayName
        : "";
    }

    if (this.item.dosage) {
      this.dosageItem = this.DosageData.find(
        (x) =>
          x.displayName.toLowerCase().trim() ===
          this.item.dosage.toLowerCase().trim()
      );
      this.dosage = this.dosageItem.id ? this.dosageItem.id : "";
      this.item.dosage = this.dosage;
    }

    var drugform = this.drugformData.find((x) => x.id === this.item.drugForm)
      ? this.drugformData.find((x) => x.id === this.item.drugForm).displayName
      : "";

    if (!this.item.freeText) {
      this.item.freeTextSig =
        this.unit +
        " " +
        // this.dosage +
        // " " +
        drugform +
        " " +
        this.route +
        " " +
        this.frequency +
        " " +
        this.direction +
        " for " +
        this.duration;
    }

    if (this.item.freeText == false) {
      this.item.totalQuantity = this.calculateTotalQuantity(
        this.item.intakeUnit,
        this.frequency,
        this.duration,
        this.item.durationDays
      );
    }
  }

  onFreeTextCheckboxChange(item) {
    this.item.freeText = !item.freeText;
    this.syncFreeTextModeFromItem();
  }

  public isFloat(value: any): boolean {
    // Convert the value to a number (if it's a string)
    const numericValue = Number(value);

    // Check if the conversion resulted in a valid number
    if (isNaN(numericValue)) {
      return false;
    }

    // Check if the number has a decimal part
    if (numericValue % 1 !== 0) {
      this.item.intakeUnit = numericValue;
      return true;
    }
    // this.item.intakeUnit = numericValue;
  }

  calculateTotalQuantity(
    intakeUnit: number,
    frequency: string,
    duration: string,
    durationInDays: number
  ): number {
    let totalDoses = 0;

    // 1. Handle hyphenated frequencies (e.g., "1-0-1", "0-0-1", "1-1-1")
    if (frequency.includes("-")) {
      const doses = frequency.split("-").map((d) => parseFloat(d.trim()));
      const dosePerDay = doses.reduce((sum, dose) => sum + dose, 0); // Sum all doses
      totalDoses = durationInDays * dosePerDay; // Total doses over the duration
    }

    // 2. Handle interval-based frequencies (e.g., "Every 7 Days", "Every 48 Hours")
    else if (/every\s+\d+\s+(days?|hours?)/i.test(frequency)) {
      const intervalMatch = frequency.match(/every\s+(\d+)\s+(days?|hours?)/i);
      if (intervalMatch) {
        const intervalNumber = parseInt(intervalMatch[1], 10);
        const unit = intervalMatch[2].toLowerCase();
        let intervalInDays = intervalNumber;

        // Convert hours to days (e.g., "Every 48 Hours" → 2 days)
        if (unit.startsWith("hour")) {
          intervalInDays = intervalNumber / 24;
        }

        // Calculate doses (round up to avoid partial doses)
        totalDoses = Math.ceil(durationInDays / intervalInDays);
      }
    }

    // 3. Handle dynamic frequencies (e.g., "2 times a day", "Once a week")
    else {
      // Extract the numeric value from the frequency string
      const numberMatch = frequency.match(/\d+/);
      if (numberMatch) {
        const number = parseInt(numberMatch[0], 10);

        // Check if the frequency contains "time(s) a day"
        if (/time(s)?\s+a\s+day/i.test(frequency)) {
          totalDoses = durationInDays * number; // Daily frequency
        }
        // Check if the frequency contains "once a week"
        else if (/once\s+a\s+week/i.test(frequency)) {
          totalDoses = Math.ceil(durationInDays / 7) * number; // Weekly frequency
        }
        // Check if the frequency contains "once a month"
        else if (/once\s+a\s+month/i.test(frequency)) {
          totalDoses = Math.ceil(durationInDays / 30) * number; // Monthly frequency
        }
        // Default to daily frequency if no specific pattern is found
        else {
          totalDoses = durationInDays * number;
        }
      } else {
        console.warn(
          `Frequency "${frequency}" not recognized. Defaulting to 1 dose/day.`
        );
        totalDoses = durationInDays * 1; // Fallback to 1 dose/day
      }
    }

    // Calculate total quantity
    const totalQuantity = totalDoses * intakeUnit;
    return parseFloat(totalQuantity.toFixed(2)); // Round to 2 decimals
  }

  /**
   * After a medication line is saved, upsert follow-up so `followUpAfter` matches `durationDays`
   * and `followUpDate` / `durationName` / `duration` (UOM) are set. If a follow-up already exists
   * for this visit, it is only updated when this medication implies a *later* end date (max wins).
   */
  private syncFollowUpFromMedicationSave(): Promise<void> {
    if (!this.isDrugCategory() || !this.item.displayMedication) {
      return Promise.resolve();
    }
    const patientId = this.patientConsultationSoapNotesService.patientId;
    const appointmentId = this.patientConsultationSoapNotesService.appointmentId;
    if (!patientId || !appointmentId) {
      return Promise.resolve();
    }
    if (!this.item.duration || this.durationData == null) {
      return Promise.resolve();
    }
    const followUpAfter = Number(this.item.durationDays);
    if (!isFinite(followUpAfter) || followUpAfter < 0) {
      return Promise.resolve();
    }

    const durationRow = this.durationData.find(
      (x: CommonDropdownModel) => x.id === this.item.duration
    );
    const medLabel =
      (
        durationRow?.name ||
        (durationRow as any)?.displayName ||
        (durationRow as any)?.displayname ||
        ""
      ).toString();
    const kind =
      this.inferDurationKindFromMedicationLabel(medLabel) ?? "day";

    return this.getDurationPeriodUoms()
      .then((uoms) => {
        const pickedUom = this.pickUomForDurationKind(uoms, kind);
        if (!pickedUom?.id) {
          return;
        }
        const durationNameForApi = this.normalizeUomNameForFollowUpDate(
          pickedUom.name || pickedUom.displayName || ""
        );
        const proposedEnd = this.computeFollowUpDateLikeFollowUpPortlet(
          followUpAfter,
          durationNameForApi
        );

        return this.followUpService
          .getByPatientIdVisitNumberId(patientId, appointmentId)
          .then((existing: FollowUpModel) => {
            const existingEnd = existing?.followUpDate
              ? new Date(existing.followUpDate)
              : null;
            if (
              existingEnd &&
              !isNaN(existingEnd.getTime()) &&
              existingEnd.getTime() >= proposedEnd.getTime()
            ) {
              return;
            }
            const durationNameResolved =
              pickedUom.name || pickedUom.displayName || durationNameForApi;
            if (existing?.id) {
              // PUT must send the full record; a sparse body clears SoapNotesDate/Time etc.
              // and the API pipeline rejects the update (Common.MasterRecordUpdate).
              const payload = Object.assign(new FollowUpModel(), existing, {
                status: (existing as any).status || "ACTIVE",
                patientId,
                visitNumberId:
                  this.patientConsultationSoapNotesService.visitNumberId,
                appointmentId,
                visitTypeId:
                  this.patientConsultationSoapNotesService.visitTypeId,
                doctorId: this.patientConsultationSoapNotesService.doctorId,
                facilityId:
                  this.patientConsultationSoapNotesService.facilityId,
                followUpAfter,
                duration: pickedUom.id,
                durationName: durationNameResolved,
                followUpDate: proposedEnd,
                id: existing.id,
              });
              return this.followUpService.update(payload);
            }
            const createPayload = new FollowUpModel();
            createPayload.status = "ACTIVE";
            createPayload.patientId = patientId;
            createPayload.visitNumberId =
              this.patientConsultationSoapNotesService.visitNumberId;
            createPayload.appointmentId = appointmentId;
            createPayload.visitTypeId =
              this.patientConsultationSoapNotesService.visitTypeId;
            createPayload.doctorId =
              this.patientConsultationSoapNotesService.doctorId;
            createPayload.facilityId =
              this.patientConsultationSoapNotesService.facilityId;
            createPayload.followUpAfter = followUpAfter;
            createPayload.duration = pickedUom.id;
            createPayload.durationName = durationNameResolved;
            createPayload.followUpDate = proposedEnd;
            return this.followUpService.create(createPayload);
          })
          .catch(() => {
            const payload = new FollowUpModel();
            payload.status = "ACTIVE";
            payload.patientId = patientId;
            payload.visitNumberId =
              this.patientConsultationSoapNotesService.visitNumberId;
            payload.appointmentId = appointmentId;
            payload.visitTypeId =
              this.patientConsultationSoapNotesService.visitTypeId;
            payload.doctorId = this.patientConsultationSoapNotesService.doctorId;
            payload.facilityId =
              this.patientConsultationSoapNotesService.facilityId;
            payload.followUpAfter = followUpAfter;
            payload.duration = pickedUom.id;
            payload.durationName =
              pickedUom.name || pickedUom.displayName || durationNameForApi;
            payload.followUpDate = proposedEnd;
            return this.followUpService.create(payload);
          });
      })
      .catch(() => undefined);
  }

  /** Map UOM label to the word follow-up date logic compares (day/week/month/year). */
  private normalizeUomNameForFollowUpDate(raw: string): string {
    const s = (raw || "").toLowerCase();
    if (s.includes("year")) return "year";
    if (s.includes("month")) return "month";
    if (s.includes("week")) return "week";
    if (s.includes("day")) return "day";
    return "day";
  }

  private getDurationPeriodUoms(): Promise<CommonDropdownModel[]> {
    if (this.durationPeriodUomCache?.length) {
      return Promise.resolve(this.durationPeriodUomCache);
    }
    return this.sharedservice
      .getUOMList("uomTypeId eq 'DURATIONPERIOD'", "")
      .then((response: any) => {
        const v = (response?.value ?? []) as CommonDropdownModel[];
        this.durationPeriodUomCache = v;
        v.forEach((el: CommonDropdownModel) => {
          if (el && !(el as any).displayName && el.name) {
            (el as any).displayName = el.name;
          }
        });
        return this.durationPeriodUomCache;
      });
  }

  private inferDurationKindFromMedicationLabel(
    label: string
  ): "day" | "week" | "month" | "year" | null {
    const s = (label || "").toLowerCase();
    if (/\byear\b|\byears\b/.test(s)) return "year";
    if (/\bmonth\b|\bmonths\b/.test(s)) return "month";
    if (/\bweek\b|\bweeks\b/.test(s)) return "week";
    if (/\bday\b|\bdays\b/.test(s)) return "day";
    return null;
  }

  private pickUomForDurationKind(
    uoms: CommonDropdownModel[],
    kind: "day" | "week" | "month" | "year"
  ): CommonDropdownModel | null {
    const re =
      kind === "day"
        ? /\bday\b/i
        : kind === "week"
          ? /\bweek\b/i
          : kind === "month"
            ? /\bmonth\b/i
            : /\byear\b/i;
    return uoms.find((u) => re.test((u.name || u.displayName || "").toString())) ?? null;
  }

  /** Same date math as `FollowUpComponent.onScheduleAppointmentClick` / follow-up portlet. */
  private computeFollowUpDateLikeFollowUpPortlet(
    followUpAfter: number,
    durationName: string
  ): Date {
    const dn = (durationName || "").toLowerCase();
    if (dn === "day") {
      return moment(new Date()).add(followUpAfter, "days").toDate();
    }
    if (dn === "month") {
      return moment(new Date()).add(followUpAfter, "months").toDate();
    }
    if (dn === "year") {
      return moment(new Date()).add(followUpAfter, "years").toDate();
    }
    if (dn === "week") {
      return moment(new Date()).add(followUpAfter, "weeks").toDate();
    }
    if (dn.includes("day")) {
      return moment(new Date()).add(followUpAfter, "days").toDate();
    }
    if (dn.includes("month")) {
      return moment(new Date()).add(followUpAfter, "months").toDate();
    }
    if (dn.includes("year")) {
      return moment(new Date()).add(followUpAfter, "years").toDate();
    }
    if (dn.includes("week")) {
      return moment(new Date()).add(followUpAfter, "weeks").toDate();
    }
    return moment(new Date()).toDate();
  }
}
