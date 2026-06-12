import {
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
} from "@angular/core";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
} from "pck-general-components";
import { AppointmentSlotTypeModel } from "../../../models/appointment-slot-type-model";
import { AppointmentSlotTypeService } from "../../../services/appointment-slot-type-service";

@Component({
  selector: "psa-appointment-slot-type-detail",
  templateUrl: "./appointment-slot-type-detail.component.html",
  styleUrls: ["./appointment-slot-type-detail.component.scss"],
})
export class AppointmentSlotTypeDetailComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;

  item: AppointmentSlotTypeModel;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    FromTime: new FormControl("", Validators.required),
    ToTime: new FormControl("", Validators.required),
  });
  submitted = false;
  module: string = "APPOINTMENT_SLOT_TYPE";

  constructor(
    private AppointmentSlotTypeService: AppointmentSlotTypeService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
  ) {}

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.AppointmentSlotTypeService.getAppointmentSlotType(id).then(
          (response) => {
            this.item = response;
          },
        );
      } else {
        this.item = new AppointmentSlotTypeModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
      
      // Blur the active element to trigger any pending change events
      const activeElement = document.activeElement as HTMLElement;
      if (activeElement && activeElement.blur) {
        activeElement.blur();
      }
      
      // Wait a moment for blur events to complete
      setTimeout(() => {
        let saveButton: HTMLElement | null = null;
        const modal = document.querySelector(".modal.show");
        if (modal) {
          saveButton = modal.querySelector('button[type="submit"]') as HTMLElement;
        }
        if (!saveButton) {
          saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
        }
        
        if (saveButton && !saveButton.hasAttribute('disabled')) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();
          
          const mockEvent = {
            target: saveButton,
            srcElement: saveButton,
            preventDefault: () => {},
            stopPropagation: () => {}
          };
          this.save(mockEvent as any);
        }
      }, 50);
    } else if (
      event.altKey &&
      event.shiftKey &&
      event.key.toUpperCase() === "X"
    ) {
      event.preventDefault();
      this.backToList();
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    const saveButton =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    button.setAttribute("disabled", true);
    try {
      this.formGroup.markAllAsTouched();

      this.submitted = true;
      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute("disabled");
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (this.item.id) {
        this.AppointmentSlotTypeService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.updated"),
            );
            (button as HTMLElement).removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        this.AppointmentSlotTypeService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.recordsave"),
            );
            (button as HTMLElement).removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
    } catch (error) {
      (button as HTMLElement).removeAttribute("disabled");
    }
  }

  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["appointment/appointment-slot-type"]);
  }

  changeSlotTime(field) {
    this.item[field.text] = field.value;
    this.formGroup.controls["FromTime"].setErrors(null);
    this.formGroup.controls["ToTime"].setErrors(null);
  }

  public ngAfterViewInit(): void {
    this.content.nativeElement.focus();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }
}
