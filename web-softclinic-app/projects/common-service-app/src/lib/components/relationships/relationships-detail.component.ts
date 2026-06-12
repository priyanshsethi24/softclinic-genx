import { Component, ElementRef, OnInit, ViewChild, Input, EventEmitter, Output } from "@angular/core";
import { RelationshipModel } from "../../models/relationship-model";
import { RelationshipService } from "../../services/relationship-service";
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
  selector: "cmn-relationships-detail",
  templateUrl: "./relationships-detail.component.html",
  styleUrls: ["./relationships-detail.component.scss"],
})
export class RelationshipsDetailComponent implements OnInit {
   @Input() item:  RelationshipModel;
   @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();
  
   formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Relation: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  submitted = false;
  module: string = "RELATIONSHIP";
  @Output() closeModal = new EventEmitter<any>();
  constructor(private relationshipService: RelationshipService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  get RelationFormGroup() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    //this.route.params.subscribe((params) => {
     // var id = params["id"];
	  var id = this.item.id;
      if(id) {
        this.relationshipService.getRelationship(id).then((response) => {
          this.item = response;

        });
      }
      else {
        this.item = new RelationshipModel();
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
      this.relationshipService.update(this.item).then(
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
      this.relationshipService.create(this.item).then(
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
    //this.router.navigate(["generalmaster/relationships"]);
	this.closeModal.emit();
  }
}
