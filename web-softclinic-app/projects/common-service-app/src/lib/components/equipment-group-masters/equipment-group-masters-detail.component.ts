import { Component, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
} from "pck-general-components";
import { EquipmentMasterModel } from "../../models/equipment-master-model";
import { EquipmentMasterService } from "../../services/equipment-master-service";
import { ServicesService } from "../../services/services-service";

@Component({
  selector: "cmn-equipment-group-masters-detail",
  templateUrl: "./equipment-group-masters-detail.component.html",
  styleUrls: ["./equipment-group-masters-detail.component.scss"],
})
export class EquipmentGroupMastersDetailComponent implements OnInit {
  item: EquipmentMasterModel;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "EQUIPMENT";

  constructor(private equipmentMasterService: EquipmentMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private servicesService: ServicesService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.equipmentMasterService.getEquipmentMaster(id).then((response) => {
          this.item = response;
        });
      }
      else {
        this.item = new EquipmentMasterModel();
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

    this.item.type = "EquipmentGroup";
    if(this.item.id) {
      this.equipmentMasterService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.equipmentMasterService.create(this.item).then(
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
    this.router.navigate(["generalmaster/equipment-group"]);
  }
}
