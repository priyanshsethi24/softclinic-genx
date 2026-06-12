import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { OccupaionMasterModel } from '../../models/occupation-master-mode';
import { OccupationMasterService } from '../../services/occupation-master-service';

@Component({
  selector: "cmn-occupation-masters-detail",
  templateUrl: "./occupation-masters-detail.component.html",
  styleUrls: ["./occupation-masters-detail.component.scss"],
})
export class OccupationMastersDetailComponent implements OnInit {

  @Input() item: OccupaionMasterModel;
  @Output() closeModal = new EventEmitter<any>();

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "OCCUPATION";

  constructor(private occupationMasterService: OccupationMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    //this.route.params.subscribe((params) => {
    //var id = params["id"];
    var id = this.item.id;
    if(id) {
      this.occupationMasterService.getOccupationMaster(
        id
      ).then((response) => {
        this.item = response;

      });
    }
    else {
      this.item = new OccupaionMasterModel();
      this.item.status = "ACTIVE";
    }
    //});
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
    this.formGroup.controls['Code'].setValue(this.item.code);
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.occupationMasterService.update(this.item).then(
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
      this.occupationMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("showSuccessToast.recordsave")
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
    //this.router.navigate(["generalmaster/occupation"]);
    this.closeModal.emit();
  }
}
