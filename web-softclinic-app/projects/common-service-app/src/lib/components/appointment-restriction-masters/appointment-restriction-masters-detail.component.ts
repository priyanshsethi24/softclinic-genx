import { Component, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { AppointmentRestrictionMasterModel } from "../../models/appointment-restriction-master-model";
import { AppointmentRestrictionMasterService } from "../../services/appointment-restriction-master-service";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";

@Component({
  selector: "cmn-appointment-restriction-masters-detail",
  templateUrl: "./appointment-restriction-masters-detail.component.html",
  styleUrls: ["./appointment-restriction-masters-detail.component.scss"],
})
export class AppointmentRestrictionMastersDetailComponent implements OnInit {
  item: AppointmentRestrictionMasterModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "APPOINTMENT_RESTRICTION";
  constructor(private appointmentRestrictionMasterService: AppointmentRestrictionMasterService,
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
        this.appointmentRestrictionMasterService
          .getAppointmentRestrictionMaster(id)
          .then((response) => {
            this.item = response;
          });
      }
      else {
        this.item = new AppointmentRestrictionMasterModel();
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
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.appointmentRestrictionMasterService
        .update(this.item)
        .then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
    } else {
      this.appointmentRestrictionMasterService.create(this.item).then(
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
    this.router.navigate(["generalmaster/appointment-restriction"]);
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
}
