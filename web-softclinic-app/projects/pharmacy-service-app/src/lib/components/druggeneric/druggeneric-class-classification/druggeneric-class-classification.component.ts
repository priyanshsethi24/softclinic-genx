import { Component, OnInit, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { cloneDeep } from "lodash-es";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { DrugGenericModel } from '../../../models/druggeneric-model';
import { DrugClassificationService } from '../../../services/drugclassification-service';
import { DrugClassService } from '../../../services/drugclass-service';
import { catchError, debounceTime, distinctUntilChanged, map, merge } from 'rxjs/operators';
import { Observable, of, Subject } from 'rxjs';

@Component({
  selector: 'pharmacy-druggeneric-class-classification',
  templateUrl: './druggeneric-class-classification.component.html',
  styleUrls: ['./druggeneric-class-classification.component.scss']
})
export class DruggenericClassClassificationComponent implements OnInit {
  @Input() item: DrugGenericModel;
  @Input() druggenericclassclassificationformGroup: FormGroup;
  @Input() submitted: boolean;
  DrugClassifictionData: CommonDropdownModel[] = [];
  DrugclassData: CommonDropdownModel[] = [];
  title: string;
  module: string = "DRUG_GENERICS";
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  selectedClassificationName: string = "";

  constructor(
    private DrugClassificationService: DrugClassificationService,
    private DrugClassService: DrugClassService,
    private router: Router,
    public translationService: ResourceTranslationService
  ) { }

  get f() {
    return this.druggenericclassclassificationformGroup.controls;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  ondruggenericStatusChange(item, field) {
    // if(field === "status") {
    //   this.item.checked = !item.status;
    // }

    if(field === "overthecountersale") {
      this.item.overTheCounterSale = !item.overTheCounterSale;
    }

    if(field === "authorizationrequired") {
      this.item.authorizationRequired = !item.authorizationRequired;
    }
    if(field === "restricteddrug") {
      this.item.restrictedDrug = !item.restrictedDrug;
    }
    if(field === "antibiotic") {
      this.item.antibiotic = !item.antibiotic;
    }
    if(field === "dosageapplicable") {
      this.item.dosageApplicable = !item.dosageApplicable;
    }
  }

  onBackClick() {
    this.backToList();
  }
  private backToList() {
    this.router.navigate(["pharmacy/druggenerics"]);
  }
  // onclassificationCodeSelection(id) {
  //   this.item.classificationCode = id;
  // }
  onDrugclassDataSelection(id) {
    this.item.classCode = id;
  }
  ngOnInit() {
    ////this.item = new DrugGenericModel();
    this.item.dosageApplicable = true;
    this.DrugClassService.fetchOdata("", "").then((response: any) => {
      this.DrugclassData = response.value;
    });

    this.DrugClassificationService.getDrugClassificationForGeneric().then((response: any) => {
      response.forEach(element => {
        element.displayName = element.name;
      });
      this.DrugClassifictionData = response;
      if(this.item.classificationCode) {
        const classificationCode = this.DrugClassifictionData.find(
          (x) => x.id === this.item.classificationCode
        );
        this.selectedClassificationName = classificationCode.name;
      }
    });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }

  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map(term => term === '' || term.length < 3 ? []
        : this.DrugClassifictionData.filter(v => v.name.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  }

  onclassificationCodeSelection(event) {
    // this.item.name = event.item.name;
    this.item.classificationCode = event.item.id;
    this.selectedClassificationName = event.item.name;
    // this.DrugClassificationService.getDrugClassificationForGeneric().then((response) => {
    //   //this.item.parentLocationId = responseLocation.parentId;
    //   this.item.classificationCode = response.id;
    //   //this.item.code = response.code;
    // });
  }
  onclassificationCodeBlur(event) {
    //this.item.name = event.target.value;
  }
}
