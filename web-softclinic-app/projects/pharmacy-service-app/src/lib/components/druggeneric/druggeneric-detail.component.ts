import { Component, OnInit, ViewChild, HostListener } from "@angular/core";
import {
  FormGroup,
  FormControl,
  Validators,
} from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { cloneDeep } from "lodash-es";
import { DrugGenericModel } from '../../models/druggeneric-model';
import { DrugGenericService } from '../../services/druggeneric-service';
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { DruggenericFormsAndStrengthsComponent } from './druggeneric-forms-and-strengths/druggeneric-forms-and-strengths.component';

@Component({
  selector: 'pharmacy-druggeneric-detail',
  templateUrl: './druggeneric-detail.component.html',
  styleUrls: ['./druggeneric-detail.component.scss']
})
export class DruggenericDetailComponent implements OnInit {
  @ViewChild('formStrengthDetails', { static: false })
  public formStrengthDetails: DruggenericFormsAndStrengthsComponent;

  item: DrugGenericModel;
  druggenericclassclassificationformGroup: FormGroup;
  drugGenericFormsAndStrengthsFormGroup: FormGroup;
  formGroup: FormGroup;
  submitted = false;
  title: string;

  constructor(private DrugGenericService: DrugGenericService,
    private formValidationService: FormValidationService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService) { }

  get f() {
    return this.formGroup.controls;
  }

  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    const fakeEvent = { target: document.createElement('button'), srcElement: document.createElement('button') };
    this.save(fakeEvent);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.code === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    }
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngOnInit() {
    this.bindformgroup();
    this.bindDruggenericclassclassificationformGroup();
    this.bindDrugGenericFormsAndStrengthsFormGroup();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.DrugGenericService.getDrugGeneric(id).then((response) => {
          this.item = response;

          if(response.authorizationRequired == true) {
            this.item.authorizationRequired = true;

          }
          else {
            this.item.authorizationRequired = false;
          }

          if(response.overTheCounterSale == true) {
            this.item.overTheCounterSale = true;
          }
          else {
            this.item.overTheCounterSale = false;
          }

          if(response.restrictedDrug == true) {
            this.item.restrictedDrug = true;
          }
          else {
            this.item.restrictedDrug = false;
          }

          if(response.antibiotic == true) {
            this.item.antibiotic = true;
          }
          else {
            this.item.antibiotic = false;
          }

          if(response.dosageApplicable == true) {
            this.item.dosageApplicable = true;
          }
          else {
            this.item.dosageApplicable = false;
          }
        });
        // this.bindformgroup();
        // this.bindDruggenericclassclassificationformGroup();
        // this.bindDrugGenericFormsAndStrengthsFormGroup();

      }
      else {
        this.item = new DrugGenericModel();
        this.item.status = "ACTIVE";
        this.item.drugGenericsFormStrengths = [];
        // this.bindformgroup();
        // this.bindDruggenericclassclassificationformGroup();
        // this.bindDrugGenericFormsAndStrengthsFormGroup();
      }
    });
    /// this.setStep(1);
  }

  bindDruggenericclassclassificationformGroup() {
    this.druggenericclassclassificationformGroup = new FormGroup({
      Code: new FormControl("", Validators.required),
      Name: new FormControl("", Validators.required),
      Status: new FormControl(null),
      drugclasscode: new FormControl("", Validators.required),
      drugclassificationcode: new FormControl("", Validators.required),

    });
  }

  bindDrugGenericFormsAndStrengthsFormGroup() {
    this.drugGenericFormsAndStrengthsFormGroup = new FormGroup({
      Formcode: new FormControl("", Validators.required),
      Strength: new FormControl("", Validators.required),
      Strengthuom: new FormControl("", Validators.required),

    });
  }
  bindformgroup() {
    this.formGroup = new FormGroup({
    });
  }

  //step = 1;
  setStep(index: number) {
    //this.step = index;
  }

  nextStep() {
    // this.step++;
  }

  prevStep() {
    //this.step--;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.druggenericclassclassificationformGroup.markAllAsTouched();
      this.submitted = true;
      if(this.druggenericclassclassificationformGroup.invalid) {
        for(const name in this.druggenericclassclassificationformGroup.controls) {
          if(this.druggenericclassclassificationformGroup.controls[name].invalid) {
            console.log(name);
          }
        }
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      this.item.drugGenericsFormStrengths = this.formStrengthDetails.getData();
      // if(this.item.drugGenericsFormStrengths == null || this.item.drugGenericsFormStrengths.length <= 0) {
      //   this.formValidationService.showFailerToast(
      //     this.translationService.translate("DrugGeneric.AddDrugforms")
      //   );
      //   return false;
      // }

      if(this.item.drugGenericsRouteofaAministrations == null || this.item.drugGenericsRouteofaAministrations.length <= 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("DrugGeneric.SelectAdministrator")
        );
        (button as HTMLElement).removeAttribute('disabled');
        return false;
      }

      var postItem: any = this.item;
      if(this.item.id) {
        this.DrugGenericService.update(JSON.stringify(postItem), this.item.id).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.druggenericclassclassificationformGroup, rejected);
        });
      } else {

        this.DrugGenericService.create(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.druggenericclassclassificationformGroup, rejected);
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
    this.router.navigate(["pharmacy/druggenerics"]);
  }
}
