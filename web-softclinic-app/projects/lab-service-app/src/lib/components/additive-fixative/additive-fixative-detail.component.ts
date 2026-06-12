import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  Input,
  EventEmitter,
  Output,
  HostListener,
} from "@angular/core";
import { AdditiveFixativeModel } from "../../models/additive-fixative-model";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { AdditiveFixativeService } from "../../services/additive-fixative-service";
import { Router, ActivatedRoute } from "@angular/router";
import {
  FormValidationService,
  CommonDropdownModel,
  ResourceTranslationService,
  MatSelectComponent,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";

@Component({
  selector: "lab-additive-fixative-detail",
  templateUrl: "./additive-fixative-detail.component.html",
  styleUrls: ["./additive-fixative-detail.component.scss"],
})
export class AdditiveFixativeDetailComponent implements OnInit {
  @Input() item: AdditiveFixativeModel;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "ADDITIVEFIXATIVE";
  @Output() closeModal = new EventEmitter<any>();
  constructor(
    private additiveFixativeService: AdditiveFixativeService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) {}
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    //this.route.params.subscribe((params) => {
    // var id = params["id"];
    if (this.item && this.item.id) {
      var id = this.item.id;
      if (id) {
        this.additiveFixativeService
          .getAdditiveFixative(id)
          .then((response) => {
            this.item = response;
          });
      }
    } else {
      this.item = new AdditiveFixativeModel();
      this.item.status = "ACTIVE";
      this.item.additiveFixativeType = "Additive";
    }

    //});
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  save(event?: any) {
    let button = null;
    if (event) {
      button = event.target || event.srcElement;
      if (button) {
        (button as HTMLElement).setAttribute("disabled", "true");
        const buttonElement =
          event.srcElement && event.srcElement.disabled === undefined
            ? event.srcElement.parentElement
            : event.srcElement;
        if (buttonElement) {
          buttonElement.setAttribute("disabled", true);
        }
      }
    }
    try {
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
        this.additiveFixativeService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg"),
            );
            if (button) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            if (button) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        this.additiveFixativeService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"),
            );
            if (button) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            if (button) {
              (button as HTMLElement).removeAttribute("disabled");
            }
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
    } catch (error) {
      if (button) {
        (button as HTMLElement).removeAttribute("disabled");
      }
    }
  }

  @HostListener("window:keydown", ["$event"])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === "s" || event.key === "S")) {
      event.preventDefault();
      this.save();
    } else if (event.key === "Escape") {
      event.preventDefault();
      this.onBackClick();
    } else if (
      event.altKey &&
      event.shiftKey &&
      (event.key === "x" || event.key === "X")
    ) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    //this.router.navigate(["laboratory/additive-fixative"]);
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
