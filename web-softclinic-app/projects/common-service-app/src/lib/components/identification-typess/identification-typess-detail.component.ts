import { Component, ElementRef, OnInit, ViewChild, Input, EventEmitter, Output } from "@angular/core";
import { IdentificationTypesModel } from "../../models/identification-types-model";
import { IdentificationTypesService } from "../../services/identification-types-service";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, Validators, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  CommonDropdownModel,
  ResourceTranslationService,
  MatSelectComponent,
} from "pck-general-components";

@Component({
  selector: "cmn-identification-typess-detail",
  templateUrl: "./identification-typess-detail.component.html",
  styleUrls: ["./identification-typess-detail.component.scss"],
})
export class IdentificationTypessDetailComponent implements OnInit {
  @Input() item:  IdentificationTypesModel;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Types: new FormControl("", Validators.required),
    Status: new FormControl(null),
    DisplaySequence: new FormControl(null, [Validators.maxLength(3), Validators.max(100), Validators.pattern("^[0-9]+$")]),
  });
  submitted = false;
  module: string = "IDENTIFICATION_TYPES";
   @Output() closeModal = new EventEmitter<any>();
  constructor(private identificationTypesService: IdentificationTypesService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  get IdentificationTypeFormGroup() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    //this.route.params.subscribe((params) => {
     // var id = params["id"];
	 var id = this.item.id;
      if(id) {
        this.identificationTypesService
          .getIdentificationTypes(id)
          .then((response) => {
            this.item = response;

          });
      }
      else {
        this.item = new IdentificationTypesModel();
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
	this.formGroup.controls['Code'].setValue(this.item.code);
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }


    if(this.item.id) {
      this.identificationTypesService.update(this.item).then(
        () => {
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
      this.identificationTypesService.create(this.item).then(
        () => {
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
    //this.router.navigate(["generalmaster/identification-types"]);
	this.closeModal.emit();
  }
}
