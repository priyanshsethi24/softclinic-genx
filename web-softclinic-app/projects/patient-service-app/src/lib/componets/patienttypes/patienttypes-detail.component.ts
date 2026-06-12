import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  Input,
  EventEmitter,
  Output,
  HostListener,
} from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { cloneDeep } from "lodash-es";

import { PatienttypeModel } from "../../models/patienttype-model";
import { PatienttypeService } from "../../services/patienttype-service";
import { RejectedResponse } from "pck-api";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "psa-patienttypes-detail",
  templateUrl: "./patienttypes-detail.component.html",
  styleUrls: ["./patienttypes-detail.component.css"],
})
export class PatienttypesDetailComponent implements OnInit {
  // item: PatienttypeModel;
  @Input() tableListName: string = "Patient-Type-Detail";
  @Input() id: string;
  item: PatienttypeModel;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", [
      Validators.required,
      Validators.pattern("^[a-zA-Z 0-9]+$"),
    ]),
    Status: new FormControl(null),
    NewBorn: new FormControl(null),
    VIP: new FormControl(null),
    patInfoMask: new FormControl(null),
    patNameAlias: new FormControl(null),
  });
  submitted = false;
  module: string = "PATIENT_TYPE";
  @Output() closeModal = new EventEmitter<any>();
  newBornDisabled = false;
  vipDisabled = false;

  constructor(
    private PatienttypeService: PatienttypeService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService
  ) {}

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      this.save(event);
    }
    if (event.altKey && event.shiftKey && event.key === 'X') {
      event.preventDefault();
      this.onBackClick();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    }
  }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      //var id = params["id"];
      if (this.id) {
        this.PatienttypeService.getPatienttype(this.id).then((response) => {
          this.item = response;

          if (this.item.vip) this.newBornDisabled = !this.newBornDisabled;
          else if (this.item.newborn) this.vipDisabled = !this.vipDisabled;
        });
      } else {
        this.item = new PatienttypeModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  isvipChanged(item, field) {
    if (field == "vip") {
      this.item.vip = !item.vip;
      this.newBornDisabled = !this.newBornDisabled;
    }
    if (!this.item.vip) {
      this.item.patInfoMaskReq = false;
      this.item.patNameAliasReq = false;
    }
  }

  isnewbornChanged(item, field) {
    if (field == "newborn") {
      this.item.newborn = !item.newborn;
      this.vipDisabled = !this.vipDisabled;
    }
    if (this.item.newborn) {
      this.item.patInfoMaskReq = false;
      this.item.patNameAliasReq = false;
    }
  }

  ispatinfomaskChanged(item, field) {
    if (field == "patInfoMaskReq") {
      this.item.patInfoMaskReq = !item.patInfoMaskReq;
      if (this.item.patInfoMaskReq) {
        this.item.vip = true;
        this.newBornDisabled = true;
      }
    }
  }

  ispatNameAliasChanged(item, field) {
    if (field == "patNameAliasReq") {
      this.item.patNameAliasReq = !item.patNameAliasReq;
      if (this.item.patNameAliasReq) {
        this.item.vip = true;
        this.newBornDisabled = true;
      }
    }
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
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    try {
      {
        this.formGroup.markAllAsTouched();
        this.submitted = true;
        if (this.formGroup.invalid) {
          (button as HTMLElement).removeAttribute("disabled");
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }
        if (this.item.id) {
          this.PatienttypeService.update(this.item).then(
            (response) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("showSuccessToast.updated")
              );
              (button as HTMLElement).removeAttribute("disabled");
              this.backToList();
            },
            (rejected: RejectedResponse) => {
              (button as HTMLElement).removeAttribute("disabled");
              if (rejected?.message) {
                  this.formValidationService.showFailerToast(
                  rejected.message
                );
              } else {
              
                this.formValidationService.BindServerErrors(
                  this.formGroup,
                  rejected
                );
              }
            }
          );
        } else {
          this.PatienttypeService.create(this.item).then(
            (response) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("showSuccessToast.recordsave")
              );
              (button as HTMLElement).removeAttribute("disabled");
              this.backToList();
            },
            (rejected: RejectedResponse) => {
              (button as HTMLElement).removeAttribute("disabled");
                this.formValidationService.BindServerErrors(
                  this.formGroup,
                  rejected
                );
            }
          );
        }
      }
    } catch (error) {
      (button as HTMLElement).removeAttribute("disabled");
    }
  }

  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    //this.router.navigate(["patient/patient-types"]);
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
