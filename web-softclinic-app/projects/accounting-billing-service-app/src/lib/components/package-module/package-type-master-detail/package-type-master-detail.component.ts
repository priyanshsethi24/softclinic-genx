import { Component, EventEmitter, HostListener, Input, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Filter, FormValidationService, ResourceTranslationService, SharedService } from 'pck-general-components';
import { BillingService } from '../../../services/billing-service';
import { PackageTypeModel } from '../../../models/packagetype-model';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'acc-package-type-master-detail',
  templateUrl: './package-type-master-detail.component.html',
  styleUrls: ['./package-type-master-detail.component.css']
})
export class PackageTypeMasterDetailComponent implements OnInit {
  @Input() id: string;
  item: PackageTypeModel;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", [Validators.required, Validators.pattern("^[a-zA-Z 0-9]+$")]),
    Status: new FormControl(null)
  });
  @Output() closeModal = new EventEmitter<any>();
  module: string = "PACKAGETYPEMASTER";

  constructor(private BillingService: BillingService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService) { }

  ngOnInit(): void {
    if(this.id) {
      this.BillingService.getPackageTypeMasterById(this.id).then((response) => {
        this.item = response;
      });
    }
    else {
      this.item = new PackageTypeModel();
      this.item.status = "ACTIVE";
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      {
        this.formGroup.markAllAsTouched();
        if(this.formGroup.invalid) {
          (button as HTMLElement).removeAttribute('disabled');
          (button as HTMLElement).removeAttribute('disabled');
      return;
        }
        if(this.item.id) {
          this.BillingService.updatePackageTypeMaster(this.item).then((response) => {
            this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
            (rejected: RejectedResponse) => {
              (button as HTMLElement).removeAttribute('disabled');
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            });
        } else {
          this.BillingService.createPackageTypeMaster(this.item).then((response) => {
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

  onCodeChange(code) {
    this.item.code = code;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Only handle shortcuts when modal is open
    const modalElement = document.querySelector('.modal.show');
    if (!modalElement) {
      return;
    }

    // Ctrl+S: Save
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      const saveButton = document.querySelector('.modal.show button[type="submit"]') as HTMLButtonElement;
      if (saveButton && !saveButton.disabled) {
        saveButton.click();
      }
      return;
    }

    // Alt+Shift+X: Cancel
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }

    // Escape: Close modal
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}
