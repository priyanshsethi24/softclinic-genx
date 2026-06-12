import { Component, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { ApplicableVisitTypeMasterModel } from "../../models/applicable-visit-type-master-model";
import { ApplicableVisitTypeMasterService } from "../../services/applicable-visit-type-master-service";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";

@Component({
  selector: "cmn-applicable-visit-type-masters-detail",
  templateUrl: "./applicable-visit-type-masters-detail.component.html",
  styleUrls: ["./applicable-visit-type-masters-detail.component.scss"],
})
export class ApplicableVisitTypeMastersDetailComponent implements OnInit {
  item: ApplicableVisitTypeMasterModel = new ApplicableVisitTypeMasterModel();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "APPLICABLE_VISIT_TYPE";

  constructor(
    private ApplicableVisitTypeMasterService: ApplicableVisitTypeMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) {}
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.ApplicableVisitTypeMasterService.getApplicableVisitTypeMaster(
          id
        ).then((response) => {
          this.item = response;
        });
      } else {
        this.item = new ApplicableVisitTypeMasterModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.item.id) {
      this.ApplicableVisitTypeMasterService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.ApplicableVisitTypeMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["generalmaster/applicable-visit-type"]);
  }
}
