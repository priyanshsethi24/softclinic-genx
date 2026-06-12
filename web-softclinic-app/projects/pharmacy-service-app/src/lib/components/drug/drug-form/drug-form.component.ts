import { Component, OnInit, Input, EventEmitter, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { Router, ActivatedRoute } from "@angular/router";
import {
  CommonDropdownModel,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";

import { DrugModel } from '../../../models/drug-model';
import { DrugFormService } from '../../../services/drugform-service';
import { DrugService } from '../../../services/drug-service';
import { SharedService } from '../../../services/shared.service';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge } from 'rxjs/operators';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject } from 'rxjs';

var currentComponent = null;
@Component({
  selector: 'pharmacy-drug-form',
  templateUrl: './drug-form.component.html',
  styleUrls: ['./drug-form.component.scss']
})
export class DrugFormComponent implements OnInit {
  @ViewChild('DrugFormDataDDL', { static: false })
  public DrugFormDataDDLComponent: MatSelectComponent;
  @ViewChild('StrengthUOMDDL', { static: false })
  public StrengthUOMDDLComponent: MatSelectComponent;
  @ViewChild('ReqUOMDDL', { static: false })
  public ReqUOMDDLComponent: MatSelectComponent;

  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;

  @Input() item: DrugModel = new DrugModel();
  @Input() drugfromformGroup: FormGroup;
  @Input() submitted: boolean;
  //DrugFormData: CommonDropdownModel[] = [];
  // UOMData: CommonDropdownModel[];
  UOMData: CommonDropdownModel[] = [];

  DrugfromNameListData: CommonDropdownModel[] = [];

  UOMDataED: any;
  module: string = "DRUG";
  drugstrengthvalue: string = "";
  private lastInserted: number[] = [];

  @Input() drguFormEvent: EventEmitter<any>;
  toasttype: string = "toast-success";

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  defaultValue: any;
  requestingUomData: any;
  selectedUOMName: any;
  requestingUomselect: string = "";
  drugfromNameDisplay: string = "";
  drugFromData: any;

  constructor(
    private DrugFormService: DrugFormService,
    private drugServiceUOM: DrugService,
    private router: Router,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService,
    private route: ActivatedRoute,
  ) { }

  get f() {
    return this.drugfromformGroup.controls;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  ondruggenericStatusChange(item, field) {
    // if(field === "status") {
    //   this.item.checked = !item.checked;
    // }

    if(field === "Additive") {
      this.item.additive = !item.Additive;
    }

    if(field === "CombinationDrug") {
      this.item.combinationDrug = !item.combinationDrug;
      this.drugServiceUOM.combinationDrug = this.item.combinationDrug;
    }
    if(field === "Mixture") {
      this.item.mixture = !item.mixture;
      this.drugServiceUOM.mixtureDrug = this.item.mixture;
    }

  }
  onDrugFormDataSelection(id) {
    this.item.formCode = id.item.id;
    this.drugfromNameDisplay = id.item.displayName;
  }

  onBackClick() {
    this.backToList();
  }
  private backToList() {
    this.router.navigate(["pharmacy/drug"]);
  }
  ngOnInit() {
    // this.drugfromformGroup.controls.RequestingUom = this.defaultValue;
    currentComponent = this;
    this.drguFormEvent.subscribe(this.drugGenericChange);
    // this.DrugFormService.fetchOdata("", "").then((response: any) => {
    //   this.DrugFormDataDDLComponent.setDataSource(response.value);
    // });
    this.sharedService.getUOMList("uomTypeId eq 'INVENTORYUOM'", "").then((response: any) => {
      //this.UOMDatadd = response.value;
      this.StrengthUOMDDLComponent.setDataSource(response.value);
      // this.ReqUOMDDLComponent.setDataSource(response.value);
      //this.UOMDataED = response.value;

    });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id != undefined) {
        this.drugServiceUOM.combinationDrug = this.item.combinationDrug;
        this.drugServiceUOM.mixtureDrug = this.item.mixture;
        this.rditdata().then(() => {
          var strStrenth = "";
          var Uom = "";
          this.item.status = "ACTIVE";
          //  this.rditdata().then(() => {
          this.item.drugDetails.forEach(element => {
            if (element.strengthUom == undefined)
              Uom = element.strengthUom;
            else
              Uom = element.strengthUom;

            if(strStrenth == "") {
              strStrenth = element.strength.toString();
            } else {
              strStrenth = strStrenth + "," + element.strength.toString();
            }

            this.DrugFormService.fetchOdata("", "").then((response: any) => {
              response.value.forEach(element => {
                element.name = element.displayName;
              });
              this.drugFromData = response.value;
              var drugfromNameDisplay = this.drugFromData.find(x => x.id == this.item.formCode);
              if(drugfromNameDisplay) {
                this.drugfromNameDisplay = drugfromNameDisplay;
              }
              else {
                this.drugfromNameDisplay = "";
              }
            });
          });
          this.item.drugGenericStrenghName = strStrenth;
          this.drugfromformGroup.controls["drugstrength"].setValue(strStrenth);
          this.item.drugGenericStrenghUom = Uom;
        });

      }

    });
  }
  onUOMSelection(id) {
    ////this.item.drugGenericStrenghUom = id;
  }
  onReqUOMSelection(id) {
    this.item.requestingUom = id.item.id;
    this.selectedUOMName = id.item.name;

  }

  drugGenericChange(data: any) {
    var strStrenth = "";
    var Uom = "";
    data.forEach(element => {
      if (element.strengthUom == undefined)
        Uom = element.strengthuom;
      else
        Uom = element.strengthUom;

      if(strStrenth == "") {
        strStrenth = element.strength.toString();
      } else {
        strStrenth = strStrenth + "," + element.strength.toString();
      }
    });
    currentComponent.item.drugGenericStrenghName = strStrenth;

    currentComponent.drugfromformGroup.controls["drugstrength"].setValue(strStrenth);

    //this.onTextValueChange(field);
    //this.drugfromformGroup.controls["Strengthuom"].setValue(Uom);
    currentComponent.item.drugGenericStrenghUom = Uom;

  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if(field.text === "drugstrengthVal") {
      this.item[field.text] = this.drugstrengthvalue;
    }

  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterData(term)
            .then(() => {
              resolve(this.UOMData);
              return this.UOMData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  formatter(value: any) {
    if (value.name)
      return value.name;
  }


  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getUOMEqualStartContains(term, "INVENTORYUOM")
      ]).then(function (response) {
        current.UOMData = response[0];
        resolve();
      });
    });
  }

  rditdata(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedService.getUOMList("uomTypeId eq 'INVENTORYUOM'", "").then((response: any) => {
        this.UOMDataED = response.value;
        var selectedUOMName = this.UOMDataED.find(x => x.id == this.item.requestingUom);
        if(selectedUOMName) {
          this.selectedUOMName = selectedUOMName;
        }
        else {
          this.selectedUOMName = "";
        }
        // this.drugfromformGroup.controls["RequestingUom"].patchValue(this.selectedUOMName);
        // this.drugfromformGroup.updateValueAndValidity();
        resolve()
      });
    });

  }

  onDiagnosisBlur(event) {
    this.selectedUOMName = event.target.value;

  }

  searchDrugForm = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterDrugForm(term)
            .then(() => {
              resolve(this.DrugfromNameListData);
              return this.DrugfromNameListData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterDrugForm(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.DrugFormService.getDrugName(term)
        ////this.DrugFormService.fetchOdata("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName")
      ]).then(function (response) {
        // response[0].value.forEach(element => {
        //   element.name = element.displayName;
        // });
        current.DrugfromNameListData = response[0];
        resolve();
      });
    });
  }
}
