import {
  Component,
  OnInit,
  Output,
  EventEmitter,
  HostListener,
  Input,
  ViewChild,
} from "@angular/core";
import { RejectioncommentsModel } from "../../models/rejectioncomments-model";
import { RejectioncommentsService } from "../../services/rejectioncomments-service";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { RegexModel } from "pck-general-components";
import { SharedService } from "../../services/SharedService";

@Component({
  selector: "ipd-rejectioncomments-detail",
  templateUrl: "./rejectioncomments-detail.component.html",
  styleUrls: ["./rejectioncomments-detail.component.scss"],
})
export class RejectioncommentsDetailComponent implements OnInit {
  // Item: RejectioncommentsModel;
  ptrn: RegexModel = new RegexModel();
  fGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    facilityid: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  @Input() item: RejectioncommentsModel;
  @Output() closeModal = new EventEmitter<any>();
  submitted = false;
  module: string = "REJECTIONCOMMENTS";
  @ViewChild("facilitylist", { static: true })
  private facilitylistComponent: MatSelectComponent;
  FacilityData: any = [];
  constructor(
    private rejectioncommentsService: RejectioncommentsService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
  ) {}
  get RejectioncommentsFormGroup() {
    return this.fGroup.controls;
  }
  ngOnInit() {
    if (!this.item) {
      this.item = new RejectioncommentsModel();
      this.item.status = "ACTIVE";
    }
    var id = this.item.id;
    if (id) {
      this.rejectioncommentsService
        .getRejectionComment(id)
        .then((responseLocation) => {
          this.item = responseLocation;
        });
    } else {
      this.item = new RejectioncommentsModel();
      this.item.status = "ACTIVE";
    }
    this.sharedService
      .getfacilitylist("", "id,locationid,displayname")
      .then((response: any) => {
        this.facilitylistComponent.setDataSource(response.value);
        this.FacilityData = response.value;
      });
  }
  onStatusChange(status) {
    this.item.status = status;
  }
  onCodeChange(code) {
    this.item.code = code;
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
    if ((event && event == "00000000-0000-0000-0000-000000000000") || !event) {
      this.fGroup.controls["facilityId"].setErrors({ required: true });
      this.fGroup.updateValueAndValidity();
      this.fGroup.markAllAsTouched();
    }
  }
  save(event?: any) {
    // Disable save button to prevent double-clicks
    const button = event ? (event.target || event.srcElement) : null;
    if (button) {
      (button as HTMLElement).setAttribute("disabled", "true");
    }
    this.fGroup.controls["Code"].setValue(this.item.code);
    this.fGroup.markAllAsTouched();
    this.submitted = true;
    if (this.fGroup.invalid) {
      if (button) {
        (button as HTMLElement).removeAttribute("disabled");
      }
      return;
    }

    if (this.item.id) {
      this.rejectioncommentsService.update(this.item).then(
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
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        },
      );
    } else {
      this.rejectioncommentsService.create(this.item).then(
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
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        },
      );
    }
  }
  onBackClick() {
    this.backToList();
  }
  private backToList() {
    //this.router.navigate(["ipdservice/rejectioncommentslist"]);
    this.closeModal.emit();
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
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
        this.fGroup.markAllAsTouched();
        this.fGroup.updateValueAndValidity();
        this.save();
      }, 50);
    }
  }
}
