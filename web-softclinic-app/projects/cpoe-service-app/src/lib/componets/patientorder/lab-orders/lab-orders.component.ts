import {
  Component,
  Input,
  OnInit,
  Output,
  EventEmitter,
  ViewChild,
} from "@angular/core";
import { FormArray, FormControl, FormGroup, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  FormValidationService,
  LabordersModel,
  MaskDateInputComponent,
  MatSelectComponent,
  OrderdetailModel,
  OrdermasterModel,
  ResourceTranslationService,
} from "pck-general-components";
import { AnatomictypemasterService } from "../../../services/anatomictypemaster-service";
import { BiopsytypemasterService } from "../../../services/biopsytypemaster-service";
import { FrequencymasterService } from "../../../services/frequencymaster-service";
import { PatientorderService } from "../../../services/patientorder-service";
import { SharedService } from "../../../services/shared.service";
import { PatientConsultationSoapNotesService } from "../../../services/patient-consultation-soap-notes-service";

@Component({
  selector: "cpoe-lab-orders",
  templateUrl: "./lab-orders.component.html",
  styleUrls: ["./lab-orders.component.scss"],
})
export class LabOrdersComponent implements OnInit {
  @ViewChild("frequency", { static: true })
  public frequencyComponent: MatSelectComponent;
  @ViewChild("sampleCollectionLocation", { static: true })
  public sampleCollectionLocationComponent: MatSelectComponent;
  @ViewChild("laboratory", { static: true })
  public laboratoryComponent: MatSelectComponent;
  @ViewChild("anatomicSite", { static: true })
  public anatomicSiteComponent: MatSelectComponent;
  @ViewChild("biopsyType", { static: true })
  public biopsyTypeComponent: MatSelectComponent;
  @ViewChild("dateControlStartDateTime", { static: false })
  public dateControltoDate: MaskDateInputComponent;
  @Input()
  data: OrdermasterModel = new OrdermasterModel();
  @Input()
  item: LabordersModel = new LabordersModel();

  @Output() onSaveRecord = new EventEmitter<any>();
  @Output() onClearRecord = new EventEmitter<any>();
  @Output() onCancelRecord = new EventEmitter<any>();

  @Input() mainFG: FormGroup;
  @Input() mainsubmitted: boolean;
  @Output() mainFGValidate = new EventEmitter<any>();
  @Input() OrderModuleId: string;
  @Input() OrdermoduleName: string;
  @Input() IsEditRecord: boolean = false;
  @Input() inputModuleName: string = "";
  @Input() isQuanityDisable: boolean = false;
  @Input() isDefaultRendered: boolean = false;
  @Input() RoutineDisplayOnEdit;

  priorityData: CommonDropdownModel[] = [];
  frequencyData: CommonDropdownModel[] = [];
  // sampleCollectionLocationData: CommonDropdownModel[] = [];
  // laboratoryData: CommonDropdownModel[] = [];
  // anatomicSiteData: CommonDropdownModel[] = [];
  // biopsyTypeData: CommonDropdownModel[] = [];
  packageNameData: CommonDropdownModel[] = [];

  formGroup = new FormGroup({
    Priority: new FormControl("", Validators.required),
    Frequency: new FormControl(""),
    DurationDays: new FormControl("", Validators.required),
    Quantity: new FormControl(""),
    // TestPrice: new FormControl("", Validators.required),
    TestPrice: new FormControl(null),
    SampleCollectionLocation: new FormControl(null),
    // TotalPrice: new FormControl("", Validators.required),
    TotalPrice: new FormControl(null),
    SpecialInstruction: new FormControl(null),
    AnatomicSite: new FormControl(null),
    PackageName: new FormControl(null),
    Laboratory: new FormControl("", Validators.required),
    StartDateTime: new FormControl(null),
    BiopsyType: new FormControl(null),
    Qty: new FormControl(null),
  });
  submitted = false;
  isViewEnable: boolean = false;

  constructor(
    public translationService: ResourceTranslationService,
    private patientorderService: PatientorderService,
    private formValidationService: FormValidationService,
    private biopsytypemasterService: BiopsytypemasterService,
    private anatomictypemasterService: AnatomictypemasterService,
    private frequencyservice: FrequencymasterService,
    private sharedservice: SharedService,
    private patientConsultationSoapNotesService: PatientConsultationSoapNotesService
  ) { }

  private syncLabOrderControls() {
    this.formGroup.patchValue(
      {
        Priority: this.item?.priority ?? "",
        Laboratory: this.item?.laboratory ?? "",
        SampleCollectionLocation: this.item?.sampleCollectionLocation ?? null,
        AnatomicSite: this.item?.anatomicSite ?? null,
        BiopsyType: this.item?.biopsyType ?? null,
        PackageName: this.item?.packageName ?? null,
      },
      { emitEvent: false }
    );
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
    this.bindDropdown();
  }

  calcamt() {
    this.item.totalPrice = this.item.quantity * this.item.testPrice;
    // this.data.orderAmount = this.data.orderAmount > 0 ? this.data.orderAmount + this.item.totalPrice : this.item.totalPrice;
  }

  get f() {
    return this.formGroup.controls;
  }

  onTestOrderForNextVisitChange(item) {
    this.item.testOrderForNextFutureVisit = !item.testOrderForNextFutureVisit;
  }

  oninsuranceCoverageChange(item) {
    this.item.insuranceCoverage = !item.insuranceCoverage;
  }
  onpreAuthorizationRequiredChange(item) {
    this.item.preAuthorizationRequired = !item.preAuthorizationRequired;
  }

  onTotalPriceChange(item) {
    this.data.orderAmount =
      this.data.orderAmount > 0
        ? this.data.orderAmount + item.totalPrice
        : item.totalPrice;
  }

  selectpriorityData(event) {
    this.item.priority = event;
    this.syncLabOrderControls();
  }

  selectfrequency(event) {
    this.item.frequency = event.displayName;
  }
  selectsampleCollectionLocation(event) {
    this.item.sampleCollectionLocation = event;
    this.syncLabOrderControls();
  }
  selectlaboratory(event) {
    this.item.laboratory = event;
    this.syncLabOrderControls();
  }
  selectanatomicSite(event) {
    this.item.anatomicSite = event;
    this.syncLabOrderControls();
  }

  selectbiopsyType(event) {
    this.item.biopsyType = event;
    this.syncLabOrderControls();
  }

  selectpackageName(event) {
    this.item.packageName = event;
    this.syncLabOrderControls();
  }
  save(event, isSignAndClose: boolean = false) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute("disabled", "true");
    // let buttonElement =
    //   event.srcElement.disabled === undefined
    //     ? event.srcElement.parentElement
    //     : event.srcElement;
    // buttonElement.setAttribute("disabled", true);
    if (this.item.serviceOrderDetails) {
      this.formGroup.markAllAsTouched();
      this.mainsubmitted = true;
      if (this.mainFG.invalid) {
        this.mainFGValidate.emit(true);
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }
      this.submitted = true;
      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }
      this.formGroup.markAsUntouched();
      var priority = this.priorityData.find((x) => x.id == this.item.priority)
        ? this.priorityData.find((x) => x.id == this.item.priority).displayName
        : "";
      var frequency = "";
      if (this.item.frequency) {
        frequency = this.frequencyData.find((x) => x.id == this.item.frequency)
          ? this.frequencyData.find((x) => x.id == this.item.frequency)
            .displayName
          : "";
      }

      this.item.serviceOrderDetails = priority + " " + frequency;
      var orderdetail = new OrderdetailModel();
      if (!this.item.startDateAndTime) this.item.startDateAndTime = new Date();

      orderdetail.otherDetail = JSON.stringify(this.item);
      orderdetail.moduleId = this.OrderModuleId;
      orderdetail.moduleName = this.OrdermoduleName;
      orderdetail.iseditmode = this.IsEditRecord;
      orderdetail.isDefaultRendered = this.isDefaultRendered;
      this.onSaveRecord.emit(orderdetail);

      if (isSignAndClose) {
        setTimeout(() => {
          this.onCancelRecord.emit(true);
        }, 2000);
      }
    } else {
      if (isSignAndClose) {
        setTimeout(() => {
          this.onCancelRecord.emit(true);
        }, 2000);
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "Medicationdetails.OrderItemReqValidation"
          )
        );
      }
    }
  }

  Clear() {
    this.onClearRecord.emit();
  }

  onCancel() {
    setTimeout(() => {
      this.onCancelRecord.emit(false);
    }, 1000);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;

    if (field.text === "quantity" || field.text === "testPrice") {
      this.calcamt();
    }
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  bindDropdown() {
    this.item.startDateAndTime = new Date();
    this.item.durationDays = 1;
    this.item.quantity = 1;
    this.patientorderService.fetch_Enum("Priority").then((response) => {
      this.priorityData = response;
      this.item.priority = "ROUTINE";
      this.syncLabOrderControls();
    });

    this.frequencyservice.fetchOdata("", "").then((response: any) => {
      this.frequencyData = response.value;
    });

    this.anatomictypemasterService.fetchOdata("", "").then((response: any) => {
      // this.anatomicSiteData = response.value;
      this.anatomicSiteComponent.setDataSource(response.value);
    });

    this.biopsytypemasterService.fetchOdata("", "").then((response: any) => {
      // this.biopsyTypeData = response.value;
      this.biopsyTypeComponent.setDataSource(response.value);
    });

    this.sharedservice
      .getSampleCollectionList("locationtypeId  eq 'SAMPLELOCATION'", "")
      .then((response: any) => {
        // this.sampleCollectionLocationData = response.value;
        this.sampleCollectionLocationComponent.setDataSource(response.value);
      });

    this.sharedservice
      .getLaboratoryList("locationtypeId  eq 'LABORETORY'", "")
      .then((response: any) => {
        //this.laboratoryData = response.value;
        this.laboratoryComponent.setDataSource(response.value);
        this.laboratoryComponent.selected = response.value[0].id;
        this.item.laboratory = response.value[0]?.id;
        this.syncLabOrderControls();
      });
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "startDateAndTime")
      this.item.startDateAndTime = datevalue;
  }

  clearAllValidators(formGroup: FormGroup): void {
    formGroup.reset(); // Reset form values
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      if (control instanceof FormControl) {
        control.clearValidators();
        control.updateValueAndValidity();
      } else if (control instanceof FormGroup) {
        this.clearAllValidators(control);
      } else if (control instanceof FormArray) {
        (control as FormArray).controls.forEach((ctrl) => {
          if (ctrl instanceof FormControl) {
            ctrl.clearValidators();
            ctrl.updateValueAndValidity();
          } else if (ctrl instanceof FormGroup) {
            this.clearAllValidators(ctrl);
          }
        });
      }
    });
  }

  onClearValidators() {
    this.clearAllValidators(this.formGroup);
  }
}
