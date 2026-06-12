import { Component, ElementRef, OnInit, ViewChild, Input, EventEmitter, Output } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { TerminologyCodificationsMasterModel } from "../../models/terminology-codifications-master-model";
import { TerminologyCodificationsMasterService } from "../../services/terminology-codifications-master-service";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  CommonDropdownModel,
  ResourceTranslationService,
  MatSelectComponent,
} from "pck-general-components";
import { RegexModel } from 'pck-general-components';
@Component({
  selector: "cmn-terminology-codifications-masters-detail",
  templateUrl: "./terminology-codifications-masters-detail.component.html",
  styleUrls: ["./terminology-codifications-masters-detail.component.scss"],
})
export class TerminologyCodificationsMastersDetailComponent implements OnInit {
  @Input() item:  TerminologyCodificationsMasterModel;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "TERMINOLOGY_CODIFICATION";
  @Output() closeModal = new EventEmitter<any>();

  constructor(private terminologyCodificationsMasterService: TerminologyCodificationsMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
   // this.route.params.subscribe((params) => {
      //var id = params["id"];
	  var id = this.item.id;
      if(id) {
        this.terminologyCodificationsMasterService
          .getTerminologyCodificationsMaster(id)
          .then((response) => {
            this.item = response;

          });
      }
      else {
        this.item = new TerminologyCodificationsMasterModel();
        this.item.status = "ACTIVE";
      }
   // });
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
      this.terminologyCodificationsMasterService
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
      this.terminologyCodificationsMasterService.create(this.item).then(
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
    //this.router.navigate(["generalmaster/terminology-codification"]);
	this.closeModal.emit();
  }
}
