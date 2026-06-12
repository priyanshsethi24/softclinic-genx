import { Component, HostListener, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormValidationService } from "pck-general-components";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { DrugFormModel } from '../../models/drugform-model';
import { DrugFormService } from '../../services/drugform-service';
import { L10nTranslationService } from 'angular-l10n';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'pharmacy-drugfom-detail',
  templateUrl: './drugfom-detail.component.html',
  styleUrls: ['./drugfom-detail.component.scss']
})
export class DrugfomDetailComponent implements OnInit {
  item: DrugFormModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
    Status: new FormControl(null)
  });

  submitted = false;
  module: string = "DRUG_FORMS";
  title: string;

  constructor(private DrugFormService: DrugFormService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: L10nTranslationService,
    private formValidationService: FormValidationService) { }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.DrugFormService.getDrugForm(id).then((response) => {
          this.item = response;

          if(response.orderQuantityCalculation == true) {
            this.item.orderQuantityCalculation = true;
          }
          else {
            this.item.orderQuantityCalculation = false;
          }

        });
      }
      else {
        this.item = new DrugFormModel();
        this.item.status = "ACTIVE";
        this.item.orderQuantityCalculation = true;
      }
    });
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onorderQuantityCalculation(item) {
    this.item.orderQuantityCalculation = !item.orderQuantityCalculation;
  }
  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      const fakeEvent = { target: document.createElement('button'), srcElement: document.createElement('button') };
      this.save(fakeEvent);
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      this.backToList();
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.backToList();
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.orderQuantityCalculation == true) {
        this.item.orderQuantityCalculation = true;
      }
      else { this.item.orderQuantityCalculation = false; }

      if(this.item.id) {
        this.DrugFormService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },

          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');

            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.DrugFormService.create(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      }
    }

    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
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
    this.router.navigate(["pharmacy/drugforms"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
