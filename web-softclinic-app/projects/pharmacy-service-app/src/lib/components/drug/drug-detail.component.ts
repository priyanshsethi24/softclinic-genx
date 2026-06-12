import { Component, HostListener, OnInit, EventEmitter, ViewChild } from "@angular/core";
import {
  FormGroup,
  FormControl,
  Validators,
} from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import { DrugGenericService } from '../../services/druggeneric-service';
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { DrugModel } from '../../models/drug-model';
import { DrugService } from '../../services/drug-service';
import { DrugGenericsRouteofaAministrationModel } from '../../models/druggenericsrouteofaaministration-model';
import { DrugDetailModel } from '../../models/drug-detail-model';
import { DrugMixtureModel } from '../../models/drugmixture-model';
import { DrugGenericDetailComponent } from './drug-generic/drug-generic.component';
import { DrugMixtureDetailComponent } from './drug-mixture-detail/drug-mixture-detail.component';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'pharmacy-drug-detail',
  templateUrl: './drug-detail.component.html',
  styleUrls: ['./drug-detail.component.scss']
})
export class DrugDetailComponent implements OnInit {
  item: DrugModel;
  @ViewChild('drugGenericDetails', { static: false })
  public drugGenericDetails: DrugGenericDetailComponent;
  @ViewChild('drugMixtureDetails', { static: false })
  public drugMixtureDetails: DrugMixtureDetailComponent;

  formGroup: FormGroup;
  drugfromformGroup: FormGroup;
  drugGenericFormsGroup: FormGroup;
  drugMixtureFormsGroup: FormGroup;
  drguGenericRoutOfAdministrator: DrugGenericsRouteofaAministrationModel[] = [];
  drguGenerics: DrugDetailModel[] = [];
  drguRoutOfAdministratorEvent = new EventEmitter();
  drguMixtureEvent = new EventEmitter();
  drguFormEvent = new EventEmitter();
  submitted = false;
  DrugGenericDataList: any;
  UOMDataList: any;
  DrugCodeDataList: any;

  constructor(private DrugGenericService: DrugGenericService,
    private formValidationService: FormValidationService,
    private DrugService: DrugService,
    private router: Router,
    private route: ActivatedRoute,
    private translationService: ResourceTranslationService,
    public sharedService: SharedService) {
  }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    ////this.bindformgroup();
    this.bindDrugfromformGroup();
    this.bindDrugGenericformGroup();
    this.bindDrugMixtureformGroup();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (this.router.url.indexOf("create") >= 0) {
        this.item = new DrugModel();
        this.item.code = params["code"];
        this.item.inventoryId = params["inventoryid"];
        this.item.displayName = params["name"];
        this.item.drugDetails = [];
        this.item.drugMixtures = [];
        this.item.requestingUnitNumber = 1;
      } else if(id) {
        this.DrugService.getDrug(id).then((response) => {
          this.item = response;

          if(response.additive == true) {
            this.item.additive = true;
          }
          else {
            this.item.additive = false;
          }

          if(response.combinationDrug == true) {
            this.item.combinationDrug = true;
          }
          else {
            this.item.combinationDrug = false;
          }

          if(response.mixture == true) {
            this.item.mixture = true;
          }
          else {
            this.item.mixture = false;
          }
          var ids = this.item.drugDetails ? this.item.drugDetails.map(x => x.genericCode) : [];
          var uomids = this.item.drugDetails ? this.item.drugDetails.map(x => x.strengthUom) : [];

          this.bindData(ids, uomids).then(() => {
            this.item.drugDetails.forEach(element => {
              var DrugGeneric = this.DrugGenericDataList.find(x => x.id == element.genericCode)
              var UOM = this.UOMDataList.find(x => x.id == element.strengthUom)
              if(DrugGeneric) {
                element.genericCodeDisplayName = DrugGeneric.displayName;
              }
              if(UOM) {
                element.strengthUomDisplayName = UOM.displayName;
              }
            });
            this.drguFormEvent.emit(this.item.drugDetails);
          });

          var IdsDrugCode = this.item.drugMixtures ? this.item.drugMixtures.map(x => x.drugCode) : [];
          this.bindDataDrugCode(IdsDrugCode).then(() => {
            this.item.drugMixtures.forEach(element => {
              var drugcode = this.DrugCodeDataList.find(x => x.id == element.drugCode);
              if(drugcode) {
                element.drugCodeDisplay = drugcode.displayName
              }
            });
          });

          if(this.item.requestingUnitNumber == undefined || this.item.requestingUnitNumber === 0) {
            this.item.requestingUnitNumber = 1;
          }
          if(this.item.requestingUom === "00000000-0000-0000-0000-000000000000") {
            this.item.requestingUom = "";
          }
        });
      }
      else {
        this.item = new DrugModel();
        this.item.status = "ACTIVE";
        this.item.drugDetails = [];
        this.item.drugMixtures = [];
        this.item.requestingUnitNumber = 1;
      }
    });
  }

  // bindformgroup() {
  //   this.formGroup = new FormGroup({
  //     drugfromformGroup: new FormGroup({
  //       Code: new FormControl("", Validators.required),
  //       name: new FormControl("", Validators.required),
  //       Status: new FormControl(null),
  //       drugfromcode: new FormControl("", Validators.required),
  //       drugstrength: new FormControl(""),
  //       Strengthuom: new FormControl(""),
  //       requestingUnitNumber: new FormControl("", Validators.required),
  //       RequestingUom: new FormControl("", Validators.required),
  //     }),
  //     drugGenericFormsGroup: new FormGroup({
  //       Genericcode: new FormControl("", Validators.required),
  //       Strength: new FormControl("", Validators.required),
  //       Strengthuom: new FormControl("", Validators.required)
  //     }),
  //     drugMixtureFormsGroup: new FormGroup({
  //       DrugCode: new FormControl("", Validators.required),
  //       DrugQuantity: new FormControl("", Validators.required)
  //     })
  //   });
  // }

  bindDrugfromformGroup() {
    this.drugfromformGroup = new FormGroup({
      Code: new FormControl(null),
      name: new FormControl(null),
      Status: new FormControl(null),
      drugfromcode: new FormControl("", Validators.required),
      drugstrength: new FormControl(""),
      Strengthuom: new FormControl(""),
      requestingUnitNumber: new FormControl("", Validators.required),
      RequestingUom: new FormControl("", Validators.required),
    });
  }
  bindDrugGenericformGroup() {
    this.drugGenericFormsGroup = new FormGroup({
      Genericcode: new FormControl("", Validators.required),
      Strength: new FormControl("", Validators.required),
      Strengthuom: new FormControl("", Validators.required)
    });
  }
  bindDrugMixtureformGroup() {
    this.drugMixtureFormsGroup = new FormGroup({
      DrugCode: new FormControl("", Validators.required),
      DrugQuantity: new FormControl("", Validators.required)
    });
  }

  step = 1;
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["pharmacy/drug"]);
  }
  public drugDetailEvent(data: DrugDetailModel[]) {
    this.drguGenericRoutOfAdministrator = [];
    for(let index = 0; index < data.length; index++) {
      const element = data[index];
      this.DrugGenericService.getDrugGeneric(element.genericCode).then((response) => {
        if(this.drguGenericRoutOfAdministrator == null || this.drguGenericRoutOfAdministrator == undefined) {
          this.drguGenericRoutOfAdministrator = [];
        }
        if (response != null && response != undefined && response.drugGenericsRouteofaAministrations != null && response.drugGenericsRouteofaAministrations != undefined)
          response.drugGenericsRouteofaAministrations.forEach(element => {
            if (this.drguGenericRoutOfAdministrator.filter(x => x.routeOfAdministrationCode == element.routeOfAdministrationCode).length <= 0) {
              this.drguGenericRoutOfAdministrator.push(element);
            }
          });
        this.drguRoutOfAdministratorEvent.emit(this.drguGenericRoutOfAdministrator);

        this.drguFormEvent.emit(data);
      });
    }
  }
  public drugMixtureEvent(data: DrugMixtureModel[]) {
    this.drguGenerics = [];
    for(let index = 0; index < data.length; index++) {
      const element = data[index];
      this.DrugService.getDrug(element.drugCode).then((response) => {

        if(this.drguGenerics == null || this.drguGenerics == undefined) {
          this.drguGenerics = [];
        }
        if (response != null && response != undefined && response.drugDetails != null && response.drugDetails != undefined)
          response.drugDetails.forEach(element => {
            element.id = undefined;
            element.drugCode = undefined;
            this.drguGenerics.push(element);
          });
        this.drguMixtureEvent.emit(this.drguGenerics);
      });
    }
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
      // this.formGroup.markAllAsTouched();
      this.drugfromformGroup.markAllAsTouched();
      this.submitted = true;
      if(this.drugfromformGroup.invalid) {
        for(const name in this.drugfromformGroup.controls) {
          if(this.drugfromformGroup.controls[name].invalid) {
            this.drugfromformGroup.controls[name].setValidators(Validators.required);
            this.formGroup.updateValueAndValidity();
            console.log(name);
          }
        }
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      this.item.drugDetails = this.drugGenericDetails.getData();
      this.item.drugMixtures = this.drugMixtureDetails.getData();

      if(this.item.drugDetails == null || this.item.drugDetails.length <= 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.drugmsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.combinationDrug === false && this.item.drugDetails.length > 1) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Drug.CombinationDrugMessage")
        );
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if(this.item.mixture === false && this.item.drugMixtures.length > 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Drug.MixtureDrugMessage")
        );
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }


      if(this.item.drugRouteofAdministrations == null || this.item.drugRouteofAdministrations.length <= 0) {
        // this.toastr.error("Please select at list one Rout of Administrator");
        // return false;
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.Routmsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if (this.item.mixture == true && (this.item.drugMixtures == null || this.item.drugMixtures.length <= 0)) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.Mixturesmsg")
        );
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      else if(this.item.drugMixtures == null || this.item.drugMixtures == undefined) {
        this.item.drugMixtures = [];
      }


      var postItem: any = this.item;
      if(this.item.id) {
        this.DrugService.update(JSON.stringify(postItem), this.item.id).then(() => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }
          , (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      } else {
        var objdto = JSON.stringify(postItem);
        this.DrugService.create(objdto).then(() => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }
          ,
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

  bindData(Ids, uomids): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.DrugGenericService.fetchOdata("id in(" + Ids + ")", "id,name,displayName"),
        this.sharedService.getUOMList("id in(" + uomids + ")", "id,name,displayName"),
      ]).then(function (response: any) {
        current.DrugGenericDataList = response[0].value;
        current.UOMDataList = response[1].value;
        resolve();
      });
    });
  }

  bindDataDrugCode(IdsDrugCode): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.DrugService.fetchOdata("id in(" + IdsDrugCode + ")", "id,name,displayName"),
      ]).then(function (response: any) {
        current.DrugCodeDataList = response[0].value;
        resolve();
      });
    });
  }

}
