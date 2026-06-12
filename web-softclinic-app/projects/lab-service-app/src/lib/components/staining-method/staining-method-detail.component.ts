import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { StainingMethodModel } from '../../models/staining-method-model';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { StainingMethodService } from '../../services/staining-method-service';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'lab-staining-method-detail',
  templateUrl: './staining-method-detail.component.html',
  styleUrls: ['./staining-method-detail.component.scss']
})
export class StainingMethodDetailComponent implements OnInit {

  @Input() item: StainingMethodModel;
  @Output() closeModal = new EventEmitter<any>();

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    ShortName: new FormControl(null, Validators.pattern("^[a-zA-Z0-9 ]+$")),
    Status: new FormControl(null),
    Comments: new FormControl(null),
  });
  submitted = false;
  module: string = "STAINING_METHOD";
  constructor(private stainingMethodService: StainingMethodService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public spinner: NgxSpinnerService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    //this.route.params.subscribe((params) => {
    //var id = params["id"];
    /*   this.spinner.show('specimenRemarksSpinner'); */
    var id = this.item.id;
    if(id) {
      this.stainingMethodService
        .getstainingmethod(id)
        .then((response) => {
          this.item = response;
          /*   this.spinner.hide('specimenRemarksSpinner'); */
        });
    }
    else {
      this.item = new StainingMethodModel();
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
      this.formGroup.controls['Code'].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.id) {
        this.stainingMethodService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.stainingMethodService.create(this.item).then(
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
    //this.router.navigate(["laboratory/staining-method"]);
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
