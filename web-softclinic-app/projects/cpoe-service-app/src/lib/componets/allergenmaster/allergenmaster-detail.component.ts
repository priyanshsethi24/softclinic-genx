import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { AllergenService } from '../../services/allergen-service';
import { CommonDropdownModel } from 'pck-general-components';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { AllergenmasterModel } from '../../models/allergenmaster-model';
import { AllegrycategoryServices } from '../../services/allergycategory-service';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'cpoe-allergenmaster-detail',
  templateUrl: './allergenmaster-detail.component.html',
  styleUrls: ['./allergenmaster-detail.component.scss']
})
export class AllergenmasterDetailComponent implements OnInit {
  @ViewChild("allergyCategoryDDL", { static: true })
  private allergyCategoryComponent: MatSelectComponent;
  @ViewChild("terminologyDDL", { static: true })
  private terminologyComponent: MatSelectComponent;
  item: AllergenmasterModel;
  disabled = false;
  terminologylist: CommonDropdownModel[];
  allergiestypes = [];
  formGroup = new FormGroup({
    Code: new FormControl(null),
    AllergyCategory: new FormControl("", Validators.required),
    ////AllergyCategory: new FormControl("null"),
    Status: new FormControl(null),
    Name: new FormControl("", Validators.required),
    // Allergen: new FormControl("", Validators.required),
    Terminology: new FormControl(),
    TerminologyCode: new FormControl()
  });
  submitted = false;
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "ALLERGEN";
  constructor(private allergenservice: AllergenService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public allergycategoryservice: AllegrycategoryServices,
    private sharedservice: SharedService,
    private modalService: NgbModal) { }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();

      let saveButton: HTMLElement | null = null;
      const modal = document.querySelector(".modal.show");
      if (modal) {
        saveButton = modal.querySelector('button[type="submit"]') as HTMLElement;
      }
      if (!saveButton) {
        saveButton = document.querySelector('button[type="submit"]') as HTMLElement;
      }
      if (saveButton && !saveButton.hasAttribute('disabled')) {
        saveButton.click();
      }
    } else if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
    }
  }

  ngOnInit() {
    // this.sharedservice.getTerminologylist("", "").then((response: any) => {

    //   ////TODO:
    //   this.terminologylist = response.value;
    // });
    // this.allergycategoryservice.fetchOdata("", "").then((response: any) => {

    //   this.allergiestypes = response.value;
    // });
    this.bindDropdownlist();
    this.route.params.subscribe((params) => {
      var id = params["id"];

      if (id) {
        this.allergenservice
          .getAllergenmaster(id)
          .then((response) => {
            this.item = response;
            if (this.item.terminology == "" || this.item.terminology == null || this.item.terminology == undefined || this.item.terminology == "00000000-0000-0000-0000-000000000000") {
              this.item.terminologyCode = "";
            }
            if (this.item.allergyCategory == "" || this.item.allergyCategory == null || this.item.allergyCategory == undefined || this.item.allergyCategory == "00000000-0000-0000-0000-000000000000") {
              this.item.allergyCategory = "";
            }
            this.formGroup.patchValue({
              AllergyCategory: this.item.allergyCategory,
              Terminology: this.item?.terminology
            });
          });
      }
      else {
        this.item = new AllergenmasterModel();
        this.item.status = "ACTIVE";
      }
    });


  }

  get f() {
    return this.formGroup.controls;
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
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.item;
      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.item.id) {
        this.allergenservice.update(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.allergenservice.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    }
    catch (error) {
      (button as HTMLElement).removeAttribute('disabled');
    }

  }



  selectChange(event: any) {
    this.item.allergyCategory = event;
  }

  private bindDropdownlist() {
    // this.sharedservice.getTerminologylist("", "").then((response: any) => {

    //   ////TODO:
    //   this.terminologylist = response.value;
    // });
    // this.allergycategoryservice.fetchOdata("", "").then((response: any) => {

    //   this.allergiestypes = response.value;
    // });

    this.sharedservice.getTerminologylist("", "").then((response: any) => {
      this.terminologyComponent.setDataSource(response.value);
    });

    this.allergycategoryservice.fetchOdata("", "").then((response: any) => {
      this.allergyCategoryComponent.setDataSource(response.value);
    });
  }
  onterminologySelection(event) {
    this.item.terminology = event;
    var tempid = this.item.terminology;

    if (tempid == "" || tempid == null || tempid == undefined) {
      this.item.terminologyCode = "";
    } else {

      this.sharedservice.getTerminologycode(this.item.terminology).then((response: any) => {
        var temparray = response.value;
        this.item.terminologyCode = temparray[0].code;
      }
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/allergenmaster"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

}
