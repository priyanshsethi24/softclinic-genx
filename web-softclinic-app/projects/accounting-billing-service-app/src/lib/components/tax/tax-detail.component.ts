import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import {
  CommonDropdownModel,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { TaxModel } from '../../models/Tax-model';
import { TaxService } from '../../services/tax-service';
@Component({
  selector: 'acc-tax-detail',
  templateUrl: './tax-detail.component.html',
  styleUrls: ['./tax-detail.component.scss']
})
export class TaxDetailComponent implements OnInit {
  @ViewChild('ParentTaxDDL', { static: true })
  public ParentTaxDDLComponent: MatSelectComponent;

  item: TaxModel;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    ParentTax: new FormControl(null),
    Status: new FormControl(null),
    Percentage: new FormControl("", Validators.required)
  });
  //parentTaxlist: CommonDropdownModel[] = [];
  submitted = false;
  module: string = "TAX";
  constructor(private taxService: TaxService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    var id: string = "00000000-0000-0000-0000-000000000000"
    this.taxService.fetchOdata("taxcomponentHierarchies/TaxComponentChildId eq " + id, "").then((response: any) => {
      //this.parentTaxlist = response.value;
      this.ParentTaxDDLComponent.setDataSource(response.value);
      this.patchTaxFormFromItem();
    });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.taxService.gettax(id).then((response) => {
          this.item = response;
          if(response.status == "Active") {
            this.item.checked = true;
          } else if(response.status == "InActive") {
            this.item.checked = false;
          }
          this.patchTaxFormFromItem();
        });
      }
      else {
        this.item = new TaxModel();
        this.item.status = "ACTIVE";
        this.patchTaxFormFromItem();
      }
    });
  }

  /** gc-mat-select binds to `fControl`; patch form so edit/add values display. */
  private patchTaxFormFromItem(): void {
    if (!this.item || !this.formGroup) {
      return;
    }
    const emptyGuid = "00000000-0000-0000-0000-000000000000";
    const parentId =
      this.item.parentId && this.item.parentId !== emptyGuid
        ? this.item.parentId
        : null;
    this.formGroup.patchValue(
      {
        ParentTax: parentId,
        Name: this.item.name ?? "",
        Percentage:
          this.item.taxPercentage != null && this.item.taxPercentage !== undefined
            ? String(this.item.taxPercentage)
            : "",
      },
      { emitEvent: false },
    );
  }
  parentIdChange(event: any) {
    this.item.parentId = event;
    if(this.item.parentId == null) {
      this.item.parentId = "00000000-0000-0000-0000-000000000000";
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      const percentageValue = this.formGroup.get('Percentage')?.value;
      if (!/^\d+$/.test(percentageValue)) {
        this.formValidationService.showFailerToast("Only numeric values allowed in Percentage.");
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if(this.item.id) {
        this.taxService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      } else {
        this.taxService.create(this.item).then((response) => {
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

    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["accounts/tax"]);
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  // Allow only digits 0-9
  allowOnlyDigits(event: KeyboardEvent): void {
    const key = event.key;
    if (!/^[0-9]$/.test(key)) {
      event.preventDefault();
    }
  }

  // Block paste if content contains non-digit characters
  blockNonDigitPaste(event: ClipboardEvent): void {
    const pastedText = event.clipboardData?.getData('text') || '';
    if (!/^\d+$/.test(pastedText)) {
      event.preventDefault();
    }
  }

  // Sanitize input to remove any non-digit characters
  removeNonDigitInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/\D/g, '');
    this.formGroup.controls['Percentage'].setValue(sanitized);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Ctrl+S: Save
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      const saveButton = document.querySelector('.card-footer button[type="submit"]') as HTMLButtonElement;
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

    // Escape: Cancel/Back
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}
