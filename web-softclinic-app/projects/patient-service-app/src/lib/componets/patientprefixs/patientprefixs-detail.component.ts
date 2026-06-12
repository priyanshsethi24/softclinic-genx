import { Component, ElementRef, OnInit, ViewChild, Input, EventEmitter, Output } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { CommonDropdownModel, FormValidationService, ResourceTranslationService, MatSelectComponent } from "pck-general-components";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { cloneDeep } from "lodash-es";
import Swal from 'sweetalert2';
import { PatientprefixModel } from "../../models/patientprefix-model";
import { PatientprefixService } from "../../services/patientprefix-service";
import { RejectedResponse } from 'pck-api';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: "psa-patientprefixs-detail",
  templateUrl: "./patientprefixs-detail.component.html",
  styleUrls: ["./patientprefixs-detail.component.scss"],
})
export class PatientprefixsDetailComponent implements OnInit {
  // item: PatientprefixModel;
  @Input() id: string;
  item: PatientprefixModel;

  Isprefixtype: boolean = true;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();

  module: string = "PATIENT_PREFIX";
  formGroup = new FormGroup({
    Code: new FormControl(),
    Name: new FormControl("", Validators.required),
    PrefixType: new FormControl("", Validators.required),
    ApplicableGender: new FormControl("", Validators.required),
    Relationship: new FormControl(""),
    Status: new FormControl(null)
  });
  submitted = false;
  @ViewChild('prefixTypeDDL', { static: false })
  public prefixTypeComponent: MatSelectComponent;
  @ViewChild('applicableGenderDDL', { static: false })
  public applicableGenderComponent: MatSelectComponent;
  @ViewChild('RelationshipDDL', { static: false })
  public RelationshipComponent: MatSelectComponent;
  @Output() closeModal = new EventEmitter<any>();

  constructor(private PatientprefixService: PatientprefixService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService) {
  }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.item = new PatientprefixModel();
    this.sharedService
      .geRelationList("", "")
      .then((response: any) => {
        // this.RelateionData = response.value;
        this.RelationshipComponent.setDataSource(response.value);
      });

    this.PatientprefixService.fetch_Enum("Gender").then((response) => {
      this.applicableGenderComponent.setDataSource(response);
    });

    this.PatientprefixService.fetch_Enum("PrefixType").then((response) => {
      this.prefixTypeComponent.setDataSource(response);
    });

    this.route.params.subscribe((params) => {
      //  var id = params["id"];
      // if(id) {
      if(this.id) {
        this.PatientprefixService.getPatientprefix(this.id).then((response) => {
          this.item = response;
          this.onPrefixTypeSelectedChange(this.item.prefixType);
        });
      }
      else {
        this.item.status = "ACTIVE";
        this.item.prefixType = "";
        this.Isprefixtype = false;
      }
    });
    //  this.ConditionalValidation();
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }


  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      {
        this.formGroup.markAllAsTouched();
        this.submitted = true;
        if(this.formGroup.invalid) {
          (button as HTMLElement).removeAttribute('disabled');
          (button as HTMLElement).removeAttribute('disabled');
      return;
        }
        if(this.item.id) {
          this.PatientprefixService.update(this.item).then((response) => {
            this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
            (rejected: RejectedResponse) => {
              (button as HTMLElement).removeAttribute('disabled');
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            });
        } else {
          this.PatientprefixService.create(this.item).then((response) => {
            this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
            (rejected: RejectedResponse) => {
              (button as HTMLElement).removeAttribute('disabled');
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            });
        }
      }
    }
    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  onapplicableGenderSelectedChange(event) {
    this.item.applicableGender = event;
  }
  onrelationshipSelectedChange(event) {
    this.item.relationship = event;
  }

  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    // this.router.navigate(["patient/patient-prefix"]);
    this.closeModal.emit();
  }
  public onPrefixTypeSelectedChange(event) {
    this.item.prefixType = event;
    if(this.item.prefixType === "RELATIONPREFIX") {
      this.Isprefixtype = true;
      this.sharedService
        .geRelationList("", "")
        .then((response: any) => {
          // this.RelateionData = response.value;
          this.formGroup.get("Relationship").setValidators([Validators.required]);
          this.formGroup.get("Relationship").updateValueAndValidity();
          this.formGroup.updateValueAndValidity();
          this.RelationshipComponent.setDataSource(response.value);
        });
    }
    else {
      this.Isprefixtype = false;
      // this.item.relationship = null;
      this.RelationshipComponent.selected = '';
      this.formGroup.get("Relationship").clearValidators();
      this.formGroup.get("Relationship").updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
      this.RelationshipComponent.setDataSource([]);
    }
    // this.formGroup.get("Relationship").updateValueAndValidity();
    //  this.formGroup.updateValueAndValidity();
    //   this.ConditionalValidation();
  }

  ConditionalValidation() {
    if(this.Isprefixtype == true) {
      //disabled
      this.formGroup.get("Relationship").setValidators([Validators.required]);
    } else if(this.Isprefixtype == false) {
      //enabled
      this.formGroup.get("Relationship").clearValidators();
    }
    this.formGroup.get("Relationship").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
