import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { BedTypeMasterModel } from "../../../models/bedtypemaster-model";
import { BedTypeMasterService } from "../../../services/bedtypemaster-service";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";

@Component({
  selector: "ipd-bedtypemasterdetail",
  templateUrl: "./bedtypemasterdetail.component.html",
  styleUrls: ["./bedtypemasterdetail.component.css"],
})
export class BedtypemasterdetailComponent implements OnInit {
  formGroup: FormGroup = new FormGroup({
    Name: new FormControl(null),
    Status: new FormControl(null),
    Code: new FormControl(null),
  });
  @Input() item: BedTypeMasterModel;
  @Output() closeModal = new EventEmitter<any>();
  submitted = false;
  module: string = "BEDTYPE";

  constructor(
    private bedTypeMasterService: BedTypeMasterService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) {}

  ngOnInit(): void {
    var id = this.item.id;
    if (id) {
      this.bedTypeMasterService
        .getBedTypeMasterById(id)
        .then((res) => (this.item = res));
    } else {
      this.item = new BedTypeMasterModel();
      this.item.status = "ACTIVE";
      this.item.code = "Auto generated";
    }
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    this.formGroup.controls["Code"].setValue(this.item.code);
    this.formGroup.markAllAsTouched();

    this.submitted = true;
    if (this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.item.id) {
      this.bedTypeMasterService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"),
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    } else {
      this.bedTypeMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg"),
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    }
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      const modals = document.querySelectorAll('.modal');
      if (modals.length > 0) {
        const lastModal = modals[modals.length - 1];
        const closeButton = lastModal.querySelector('button.close') as HTMLElement;
        if (closeButton) {
          closeButton.click();
        } else {
          this.onBackClick();
        }
      } else {
        this.onBackClick();
      }
    } else if (event.ctrlKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        const saveButton = document.getElementById('btnSaveId') as HTMLElement;
        if (saveButton && !saveButton.hasAttribute('disabled')) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();
          const mockEvent = { target: saveButton, srcElement: saveButton };
          this.save(mockEvent);
        }
      }, 50);
    } else if (event.altKey && event.key === "s") {
      event.preventDefault();
      const saveButton = document.getElementById('btnSaveId') as HTMLElement;
      if (saveButton) {
        saveButton.click();
      }
    } else if (event.altKey && event.shiftKey && event.key === "X") {
      event.preventDefault();
      this.onBackClick();
    }
  }
}
