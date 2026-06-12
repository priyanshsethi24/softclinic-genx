import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { SpecimenRemarksModel } from '../../models/specimen-remarks-model';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { SpecimenRemarksService } from '../../services/specimen-remarks-service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'lab-specimen-remarks-detail',
  templateUrl: './specimen-remarks-detail.component.html',
  styleUrls: ['./specimen-remarks-detail.component.scss']
})
export class SpecimenRemarksDetailComponent implements OnInit {

  @Input() item: SpecimenRemarksModel;
  @Output() closeModal = new EventEmitter<any>();

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", [Validators.required, Validators.maxLength(1000)]),
    Status: new FormControl(null),
    Comments: new FormControl(null),
    RecollectionReschedule: new FormControl(null),
    InvestigationCancellation: new FormControl(null),
  });
  submitted = false;
  module: string = "SPECIMEN_REMARKS";
  constructor(private specimenRemarksService: SpecimenRemarksService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public spinner: NgxSpinnerService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    //this.route.params.subscribe((params) => {
    //var id = params["id"];

    var id = this.item.id;
    if(id) {
      /*    this.spinner.hide('specimenRemarksSpinner'); */
      this.specimenRemarksService
        .getspecimenremarks(id)
        .then((response) => {
          this.item = response;

        });
    }
    else {
      this.item = new SpecimenRemarksModel();
      this.item.status = "ACTIVE";
      this.item.specimenAppointment = "No";
    }
    //});
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onRecollectionRescheduleChange(item) {
    this.item.recollectionReschedule = !item.recollectionReschedule;
  }
  onInvestigationCancellationChange(item) {
    this.item.investigationCancellation = !item.investigationCancellation;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
    if(field.text == "name") {
      if(field.value.length < 750 || field.value.length > 1000) {
        this.formGroup.controls["Name"].setErrors({ CustomError: true });
        this.formGroup.updateValueAndValidity();
      } else {
        this.formGroup.controls["Name"].setErrors(null);
        this.formGroup.updateValueAndValidity();
      }
      return;
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.controls['Code'].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.id) {
        this.specimenRemarksService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.specimenRemarksService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"));
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      this.save(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && (event.key === 'x' || event.key === 'X')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    //this.router.navigate(["laboratory/specimen-remarks"]);
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
