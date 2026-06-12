import { CommonDropdownModel, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { Component, HostListener, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TemplatesectionService } from '../../services/templatesection-service';
import { RejectedResponse } from 'pck-api';
import { TemplatesectionModel } from '../../models/templatesection-model';
import Swal from 'sweetalert2';

@Component({
  selector: 'cpoe-tempaletsectiondetail',
  templateUrl: './tempaletsectiondetail.component.html',
  styleUrls: ['./tempaletsectiondetail.component.css']
})
export class TempaletsectiondetailComponent implements OnInit {

  item: TemplatesectionModel = new TemplatesectionModel();
  module: string = "TEMPLATESECTION";
  TypeData: CommonDropdownModel[] = [];
  BlockType: CommonDropdownModel[] = [];
  sectiontypeContainer: any;
  resultValueValidation: boolean = false;
  isDisabled: boolean = true;

  constructor(private templatesectionService: TemplatesectionService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl(null, Validators.required),
    Status: new FormControl(null),
    Containertype: new FormControl(null),
    sectiontype: new FormControl("", Validators.required),
    soaptype: new FormControl("", Validators.required),
    Systemdefine: new FormControl(),
    DisplaySequence: new FormControl(null, [Validators.maxLength(3), Validators.max(500), Validators.pattern("^[0-9]+$")]),

  });

  submitted = false;
  ngOnInit() {
    this.templatesectionService.fetch_Enum("SoapType").then((response) => {
      this.TypeData = response;
    });
    this.templatesectionService.fetch_Enum("SectionType").then((response) => {
      this.BlockType = response;
    });
    this.templatesectionService.fetch_Enum("SectiontypeContainer").then((response) => {
      this.sectiontypeContainer = response;
    });




    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.templatesectionService
          .getTemplateSection(id)
          .then((response) => {
            this.item = response;
            this.formGroup.patchValue({
              sectiontype: this.item.sectionType,
              soaptype: this.item.soapType,
              Containertype: this.item.sectiontypeContainer
            });
            if (this.item.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET" || this.item.sectionType === "SYSTEMDESIGNEDCONTAINER") {
              this.formGroup.get("Containertype").setValidators([Validators.required]);
              this.resultValueValidation = true;
              this.isDisabled = false;
            } else {
              this.resultValueValidation = false;
              this.isDisabled = true;
              this.formGroup.get("Containertype").clearValidators();
            }
            this.formGroup.get("Containertype").updateValueAndValidity();
            this.formGroup.updateValueAndValidity();

          });

      } else {
        this.item = new TemplatesectionModel();
        this.item.status = "ACTIVE";
        this.item.systemDefine = false;

      }
    });
  }
  onBackClick() {
    this.backToList();
  }
  private backToList() {
    this.router.navigate(["cpoe/tempatesectionmaster"]);
  }
  get f() {
    return this.formGroup.controls;
  }
  onCodeChange(code) {
    this.item.code = code;
  }
  selectsoaptype(event) {
    this.item.soapType = event;
  }
  onStatusChange(status) {
    this.item.status = status;
  }
  selectContainertype(event) {
    this.item.sectiontypeContainer = event;
  }
  selectsectiontype(event) {
    this.item.sectionType = event;
    if (this.item.sectionType === "SYSTEMDESIGNEDCONTAINERORPORTLET" || this.item.sectionType === "SYSTEMDESIGNEDCONTAINER") {
      this.formGroup.get("Containertype").setValidators([Validators.required]);
      this.resultValueValidation = true;
      this.isDisabled = false;
    } else {
      this.resultValueValidation = false;
      this.isDisabled = true;
      this.formGroup.get("Containertype").clearValidators();
    }
    this.formGroup.get("Containertype").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();

  }
  onChange(event) {
    this.item.systemDefine = event;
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
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute('disabled');
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.item.id) {
        this.templatesectionService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            "Your record has been updated !"
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.templatesectionService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              "Your record has been saved !"
            );
            (buttonElement as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (buttonElement as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }

    } catch (error) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
    }

  }

  // onIsFacilityChange(item) {
  //   this.item.carryForwardPevious = !item.carryForwardPevious;
  //   // this.showBranchDetail = this.item.isFacility;
  // }

  onCarryForwardChange(item) {
    item.carryForwardPevious = !item.carryForwardPevious;
  }

  onEnableDataViewChange(item) {
    item.enableDataView = !item.enableDataView;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field.value > 500) {
      this.formGroup.controls["DisplaySequence"].setErrors({ CustomError: true });
    } else {
      this.formGroup.controls["DisplaySequence"].setErrors(null);
    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.key === 's') {
      event.preventDefault();
      const fakeEvent = { target: document.createElement('button'), srcElement: document.createElement('button') };
      this.save(fakeEvent);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  confirmSave() {
    Swal.fire({
      title: this.translationService.translate('Common.Confirmation') || 'Confirmation',
      text: this.translationService.translate('Common.AreYouSureYouWantToSave') || 'Are you sure you want to save?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: this.translationService.translate('Common.Yes') || 'Yes',
      cancelButtonText: this.translationService.translate('Common.No') || 'No'
    }).then((result) => {
      if (result.isConfirmed) {
        const fakeEvent = { target: document.createElement('button'), srcElement: document.createElement('button') };
        this.save(fakeEvent);
      }
    });
  }

  confirmCancel() {
    if (this.formGroup.dirty) {
      Swal.fire({
        title: this.translationService.translate('Common.Confirmation') || 'Confirmation',
        text: this.translationService.translate('Common.UnsavedChangesWillBeLost') || 'Unsaved changes will be lost. Do you want to continue?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: this.translationService.translate('Common.Yes') || 'Yes',
        cancelButtonText: this.translationService.translate('Common.No') || 'No'
      }).then((result) => {
        if (result.isConfirmed) {
          this.backToList();
        }
      });
    } else {
      this.backToList();
    }
  }
}
