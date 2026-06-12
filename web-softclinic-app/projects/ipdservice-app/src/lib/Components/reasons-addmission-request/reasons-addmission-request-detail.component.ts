import { ReasonsAddmissionRequestModel } from "./../../models/ReasonsA-ddmission-Request-Model";
import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  CommonMethod,
  SharedService as pckSharedService
} from "pck-general-components";
import { ReasonsAddmissionRequestService } from "../../services/Reasons-Addmission-Request-Service";
import { SharedService } from "../../services/SharedService";
@Component({
  selector: "ipd-reasons-addmission-request-detail",
  templateUrl: "./reasons-addmission-request-detail.component.html",
  styleUrls: ["./reasons-addmission-request-detail.component.scss"],
})
export class ReasonsAddmissionRequestDetailComponent implements OnInit {
  @ViewChild("facilitylist", { static: true })
  private facilitylistComponent: MatSelectComponent;
  @Input() item: ReasonsAddmissionRequestModel;
  @Output() closeModal = new EventEmitter<any>();
  FacilityData: any = [];
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public reasonsAddmissionRequestService: ReasonsAddmissionRequestService,
    private sharedService: SharedService,
    private common: CommonMethod,
    private pckSharedservice: pckSharedService,
    private cdRef: ChangeDetectorRef,
  ) { }

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    facilityid: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });

  submitted = false;
  module: string = "REASONSADDMISSIONREQUEST";

  ngOnInit(): void {
    if (!this.item) {
      this.item = new ReasonsAddmissionRequestModel();
      this.item.status = "ACTIVE";
    }

    var id = this.item.id;
    if (id) {
      this.reasonsAddmissionRequestService
        .getReasonsAddmissionRequest(id)
        .then((responseLocation) => {
          this.item = responseLocation;
          this.patchReasonsAddmissionFormFromItem();
        });
    } else {
      this.item = new ReasonsAddmissionRequestModel();
      this.item.status = "ACTIVE";
      const userId = this.common.getTokenValue("UserId");
      this.pckSharedservice
        .getSystemSetting(userId)
        .then(async (response) => {
          this.item.facilityId = response?.facilityId;
          this.onFacilitySelection(this.item.facilityId);
          this.patchReasonsAddmissionFormFromItem();
        });
    }
    this.sharedService
      .getfacilitylist("", "id,locationid,displayname")
      .then((response: any) => {
        this.facilitylistComponent.setDataSource(response.value);
        this.FacilityData = response.value;
        this.patchReasonsAddmissionFormFromItem();
      });
  }

  /** gc-mat-select uses fControl; sync facilityid with item.facilityId after load/defaults. */
  private patchReasonsAddmissionFormFromItem(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const emptyGuid = "00000000-0000-0000-0000-000000000000";
    const fid = this.item.facilityId;
    const facilityVal =
      fid != null && String(fid) !== "" && String(fid) !== emptyGuid ? fid : "";

    this.formGroup.patchValue(
      {
        facilityid: facilityVal,
        Name: this.item.name ?? "",
      },
      { emitEvent: false },
    );
    this.cdRef.detectChanges();
  }
  onBackClick() {
    this.backToList();
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
    if (field.text == "name") {
      this.onBlurEvent(field.value);
    }
  }

  onBlurEvent(field: any) {
    if (field.length > 150) {
      this.formGroup.controls["Name"].setErrors({ CustomError: true });
      return;
    } else {
      this.item.name = field;
    }
  }
  backToList() {
    // this.router.navigate(["ipdservice/reasonsaddmissionrequest"]);
    this.closeModal.emit();
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
    if ((event && event == "00000000-0000-0000-0000-000000000000") || !event) {
      this.formGroup.controls["facilityid"].setErrors({ required: true });
      this.formGroup.updateValueAndValidity();
      this.formGroup.markAllAsTouched();
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.formGroup.controls["Code"].setValue(this.item.code);
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    if (this.item.id) {
      this.reasonsAddmissionRequestService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("showSuccessToast.updated"),
          );
          (button as HTMLElement).removeAttribute("disabled");
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute("disabled");
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    } else {
      this.reasonsAddmissionRequestService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("showSuccessToast.recordsave"),
          );
          (button as HTMLElement).removeAttribute("disabled");
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute("disabled");
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        },
      );
    }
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
