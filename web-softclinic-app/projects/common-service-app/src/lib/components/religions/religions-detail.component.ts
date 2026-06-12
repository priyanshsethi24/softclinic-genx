import { Component, ElementRef, OnInit, ViewChild, Input, EventEmitter, Output } from "@angular/core";
import { ReligionsModel } from "../../models/religions-model";
import { ReligionsService } from "../../services/religions-service";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  CommonDropdownModel,
  ResourceTranslationService,
  MatSelectComponent,
} from "pck-general-components"; 

@Component({
  selector: "cmn-religions-detail",
  templateUrl: "./religions-detail.component.html",
  styleUrls: ["./religions-detail.component.scss"],
})
export class ReligionsDetailComponent implements OnInit {
  @Input() item:  ReligionsModel;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Religion: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "RELIGION";
  @Output() closeModal = new EventEmitter<any>();

  constructor(private religionsService: ReligionsService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  get ReligionsFormGroup() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    //this.route.params.subscribe((params) => {
     // var id = params["id"];
	  var id = this.item.id;
      if(id) {
        this.religionsService.getReligions(id).then((response) => {
          this.item = response;

        });
      }
      else {
        this.item = new ReligionsModel();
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
      this.religionsService.update(this.item).then(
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
      this.religionsService.create(this.item).then(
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
    //this.router.navigate(["generalmaster/religions"]);
	this.closeModal.emit();
  }
}
