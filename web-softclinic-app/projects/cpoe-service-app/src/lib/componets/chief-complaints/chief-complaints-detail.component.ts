import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { ChiefComplaintsModel } from '../../models/chief-complaints-model';
import { ChiefComplaintsService } from '../../services/chief-complaints-service';
import { SharedService } from '../../services/shared.service';
import { ChiefComplaintsComponent } from './chief-complaints.component';

@Component({
  selector: 'cpoe-chief-complaints-detail',
  templateUrl: './chief-complaints-detail.component.html',
  styleUrls: ['./chief-complaints-detail.component.scss']
})
export class ChiefComplaintsDetailComponent implements OnInit {
  @ViewChild('specialitylist', { static: true })
  public specialitylistComponent: MatSelectComponent;
  @ViewChild('terminologylist', { static: true })
  public terminologylistComponent: MatSelectComponent;

  item: ChiefComplaintsModel = new ChiefComplaintsModel();
  disabled = false;
  // terminologylist: CommonDropdownModel[];
  // specialitylist: CommonDropdownModel[];
  formGroup = new FormGroup({
    Code: new FormControl(null),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    Terminology: new FormControl(null),
    TerminologyCode: new FormControl(null),
    Speciality: new FormControl(null)
  });
  submitted = false;
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "CHIEF_COMPLAINTS";
  disableTerminologyCode: boolean = true;
  requireTerminologyCode: boolean = false;

  constructor(public sharedservice: SharedService,
    private router: Router,
    private chiefcomplaintservice: ChiefComplaintsService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private route: ActivatedRoute) { }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
      this.save(event);
    } else if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'x') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
    }
  }

  ngOnInit() {
    this.getTerminology();
    this.sharedservice.fetctOdataspecialityData("", "").then((response: any) => {
      // this.specialitylist = response.value;
      this.specialitylistComponent.setDataSource(response.value);
    });
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.chiefcomplaintservice
          .getChiefcomplaintmaster(id)
          .then((response) => {
            this.item = response;
            this.formGroup.patchValue({
              Speciality: this.item.speciality,
              Terminology: this.item.terminology
            });
            if (this.item.terminology && this.item.terminology !== "00000000-0000-0000-0000-000000000000") {
              this.disableTerminologyCode = false;
              this.requireTerminologyCode = true;
            }
          });
      } else {
        this.item = new ChiefComplaintsModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  onterminologySelection(event) {
    this.item.terminology = event;
    if (this.item.terminology !== "00000000-0000-0000-0000-000000000000") {
      this.disableTerminologyCode = false;
      this.requireTerminologyCode = true;
    } else {
      this.disableTerminologyCode = true;
      this.requireTerminologyCode = false;
    }
    if (event != "") {
      this.sharedservice.getTerminologylist("id eq " + event, "code,id").then((response: any) => {
        this.item.terminologyCode = response.value[0].code;
      });
    } else {
      this.item.terminologyCode = "";
    }
  }

  getTerminology() {
    this.sharedservice.getTerminologylist("", "").then((response: any) => {
      // this.terminologylist = response.value;
      this.terminologylistComponent.setDataSource(response.value);
    });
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
        this.chiefcomplaintservice.update(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.chiefcomplaintservice.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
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
    }
    catch (error) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onSpecialitySelection(event) {
    this.item.speciality = event;
    // // this.sharedservice.getspecialitylist("", "").then((response: any) => {
    // //   this.specialitylist = response.value;
    // // })
  }

  get f() {
    return this.formGroup.controls;
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/chiefcomplaints"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

}
