import { Component, EventEmitter, HostListener, Input, Output, OnInit } from '@angular/core';
import { SpecimenModel } from '../../models/specimen-model';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { SpecimenService } from '../../services/specimen-service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'lab-specimen-detail',
  templateUrl: './specimen-detail.component.html',
  styleUrls: ['./specimen-detail.component.css']
})
export class SpecimenDetailComponent implements OnInit {

  @Input() item: SpecimenModel;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    Comments: new FormControl(null),
  });
  @Output() closeModal = new EventEmitter<any>();
  submitted = false;
  module: string = "SPECIMEN";
  constructor(private specimenService: SpecimenService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public spinner: NgxSpinnerService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.formGroup.controls['Code'].setValue(this.item.code);
    // this.route.params.subscribe((params) => {
    // var id = params["id"];
    var id = this.item.id;
    if(id) {
      this.specimenService
        .getspecimen(id)
        .then((response) => {
          this.item = response;
        });
    }
    else {
      this.item = new SpecimenModel();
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
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.controls["Code"].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.id) {
        this.specimenService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.specimenService.create(this.item).then(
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
    // this.router.navigate(["laboratory/specimen"]);
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
