import { Component, OnInit } from "@angular/core";
import { DesignationMasterModel } from "../../models/designation-master-model";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { DesignationMasterService } from "../../services/designation-master-service";
import { Router, ActivatedRoute } from "@angular/router";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";

@Component({
  selector: "cmn-designation-masters-detail",
  templateUrl: "./designation-masters-detail.component.html",
  styleUrls: ["./designation-masters-detail.component.css"],
})
export class DesignationMastersDetailComponent implements OnInit {
  item: DesignationMasterModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "DESIGNATION";
  constructor(private designationMasterService: DesignationMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.designationMasterService
          .getDesignationMaster(id)
          .then((response) => {
            this.item = response;
          });
      }
      else {
        this.item = new DesignationMasterModel();
        this.item.status = "ACTIVE";
      }
    });
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.designationMasterService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.designationMasterService.create(this.item).then(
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

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["generalmaster/designation"]);
  }
}
