import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { BedSpecificationModel } from "../../models/bedspecification-model";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { BedSpecificationService } from "../../services/bedspecification-service";
import {
  CommonDropdownModel,
  MatSelectComponent,
} from "pck-general-components";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "ipd-bedspecification-detail",
  templateUrl: "./bedspecification-detail.component.html",
  styleUrls: ["./bedspecification-detail.component.scss"],
})
export class BedspecificationDetailComponent implements OnInit {
  //item: BedmasterModel = new BedmasterModel();
  disabled = false;
  ShowFilter = true;
  showAll = true;
  dropdownSettings: IDropdownSettings = {};
  isApiInProgress: boolean = false;

  @Input() item: BedSpecificationModel;
  @Output() closeModal = new EventEmitter<any>();

  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    BedSpecificationType: new FormControl("", Validators.required),
  });
  submitted = false;

  bedSpecificationTypeData: CommonDropdownModel[] = [];

  @ViewChild("bedSpecificationType", { static: true })
  private bedSpecificationType: MatSelectComponent;
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "BEDSPECIFICATION";
  constructor(
    private bedmasterService: BedSpecificationService,
    private formValidationService: FormValidationService,
    public modalService: NgbModal,
    public translationService: ResourceTranslationService,
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new BedSpecificationModel();
      this.item.status = "ACTIVE";
    }
    const id = this.item.id;

    this.bedmasterService.fetch_Enum("BedSpecificationType").then((response) => {
      this.bedSpecificationTypeData = response;
      this.bedSpecificationType.setDataSource(response);

      if (id) {
        if (this.isApiInProgress) {
          return;
        }
        this.isApiInProgress = true;
        this.bedmasterService.getBedmaster(id).then((r) => {
          this.item = r;
          this.item.bedSpecificationType = r.bedSpecificationType;
          this.formGroup.patchValue(
            {
              BedSpecificationType: r.bedSpecificationType ?? "",
              Name: r.name ?? "",
            },
            { emitEvent: false },
          );
          this.bedSpecificationType.setDataSource([...this.bedSpecificationTypeData]);
          this.isApiInProgress = false;
        });
      } else {
        this.item = new BedSpecificationModel();
        this.item.status = "ACTIVE";
      }
    });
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
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute("disabled");
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (this.item.id) {
        this.bedmasterService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("showSuccessToast.updated"),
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
      } else {
        this.bedmasterService.create(this.item).then(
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

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    ////this.router.navigate(["generalmaster/locations"]);
    this.closeModal.emit();
  }

  dissmissModal() {
    this.modalService.dismissAll();
  }

  addvalues() {
    return name;
  }

  selectChangeHandler(event) {
    this.item.bedSpecificationType = event;
  }

  onItemSelect(item: any) {}
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      this.onBackClick();
    } else if (event.ctrlKey && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      setTimeout(() => {
        const saveButton = document.querySelector('.modal.show button[type="submit"]') as HTMLElement;
        if (saveButton) {
          this.formGroup.markAllAsTouched();
          this.formGroup.updateValueAndValidity();
          const mockEvent = { target: saveButton, srcElement: saveButton };
          this.save(mockEvent);
        }
      }, 50);
    } else if (event.altKey && event.key === "s") {
      event.preventDefault();
      const saveButton = document.querySelector(
        '.modal.show button[type="submit"]',
      ) as HTMLElement;
      if (saveButton) {
        saveButton.click();
      }
    } else if (event.altKey && event.shiftKey && event.key === "X") {
      event.preventDefault();
      this.onBackClick();
    }
  }
}
