import { Component, HostListener, OnInit } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormValidationService } from "pck-general-components";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { cloneDeep } from "lodash-es";
import { DrugClassModel } from '../../models/drugclass-model';
import { DrugClassService } from '../../services/drugclass-service';
import { RejectedResponse } from 'pck-api';
import { L10nTranslationService } from 'angular-l10n';

@Component({
  selector: 'pharmacy-drugclass-detail',
  templateUrl: './drugclass-detail.component.html',
  styleUrls: ['./drugclass-detail.component.scss']
})

export class DrugclassDetailComponent implements OnInit {

  item: DrugClassModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    DrugClassName: new FormControl(null, [Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.required]),
    Status: new FormControl(null)
  });

  submitted = false;
  module: string = "DRUG_CLASS";
  title: string;
  private lastInserted: number[] = [];
  toasttype: string = "toast-success";

  constructor(private DrugClassService: DrugClassService,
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
        this.DrugClassService.getDrugClasse(id).then((response) => {
          this.item = response;

          if(response.narcoticDrug == true) {
            this.item.narcoticDrug = true;
          }
          else {
            this.item.narcoticDrug = false;
          }

        });
      }
      else {
        this.item = new DrugClassModel();
        this.item.status = "ACTIVE";
        this.item.narcoticDrug = true;
      }
    });
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onNarcoticChange(item) {
    this.item.narcoticDrug = !item.narcoticDrug;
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
      if(this.item.narcoticDrug == true) {
        this.item.narcoticDrug = true;
      }
      else { this.item.narcoticDrug = false; }
      if(this.item.id) {
        this.DrugClassService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.DrugClassService.create(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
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
    this.router.navigate(["pharmacy/drugclass"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

}
