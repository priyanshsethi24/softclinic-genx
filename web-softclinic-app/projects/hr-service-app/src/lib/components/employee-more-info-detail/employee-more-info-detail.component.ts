import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { EmployeeMoreInformationModel } from '../../models/employee-more-information-model';
import { CommonDropdownModel, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { FormGroup, Validators } from '@angular/forms';
import { EmployeeService } from '../../services/employee-service';
import { Observable, Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, filter, map } from 'rxjs/operators';
import { SharedService } from '../../services/shared.service';
import { DatePipe } from '@angular/common';


@Component({
  selector: 'hr-employee-more-info-detail',
  templateUrl: './employee-more-info-detail.component.html',
  styleUrls: ['./employee-more-info-detail.component.scss']
})
export class EmployeeMoreInfoDetailComponent implements OnInit {
  @ViewChild('RelationshipPrefixList', { static: false })
  public RelationshipPrefixListComponent: MatSelectComponent;
  @ViewChild('BloodGroupList', { static: false })
  public BloodGroupListComponent: MatSelectComponent;
  @ViewChild('NationalityList', { static: false })
  public NationalityListComponent: MatSelectComponent;
  @ViewChild('PrefixList', { static: false })
  public PrefixListComponent: MatSelectComponent;
  @ViewChild('ReligionList', { static: false })
  public ReligionListComponent: MatSelectComponent;
  @ViewChild('MaritalStatusList', { static: false })
  public MaritalStatusListComponent: MatSelectComponent;



  @Input() item: EmployeeMoreInformationModel;
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() tempNo: string;
  @Output() onCrNumberCall = new EventEmitter<any>();
  @Output() CallBackGetPatientId = new EventEmitter<any>();
  //relationshipPrefixData: CommonDropdownModel[] = [];
  // nationalityData: CommonDropdownModel[] = [];
  // prefixData: CommonDropdownModel[] = [];
  // religionData: CommonDropdownModel[] = [];
  // maritalStatusData: CommonDropdownModel[] = [];
  //bloodGroupData: CommonDropdownModel[] = [];
  crnumberData: CommonDropdownModel[] = [];
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  GenderData: CommonDropdownModel[] = [];
  // lastNameReq: boolean = false;
  // prefixReq: boolean = false;
  // relationReq: boolean = false;

  constructor(public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public datepipe: DatePipe
  ) { }

  ngOnInit() {
    this.sharedService.fetctOdataPatientPrefix(" prefixType eq 'RELATIONPREFIX' ", "").then((response: any) => {
      // this.relationshipPrefixData = response.value;
      this.RelationshipPrefixListComponent.setDataSource(response.value);
    });
    this.sharedService.fetctOdataNationalityList("", "").then((response: any) => {
      //this.nationalityData = response.value;
      this.NationalityListComponent.setDataSource(response.value);
    });
    this.sharedService.fetctOdataPatientPrefix(" prefixType eq 'GEENRALPREFIX' ", "").then((response: any) => {
      this.PrefixListComponent.setDataSource(response.value);
    });
    this.sharedService.fetctOdataReligionListList("", "").then((response: any) => {
      this.ReligionListComponent.setDataSource(response.value);
    });
    this.sharedService.getMaritalStatus().then((response) => {
      response.forEach(element => {
        element.displayName = element.name;
      });
      this.MaritalStatusListComponent.setDataSource(response);
    });
    this.sharedService.getBloodGroup("", "")
      .then((response: any) => {
        // this.bloodGroupData = response.value;
        this.BloodGroupListComponent.setDataSource(response.value);
      });
  }

  get EmpMoreInformationFromGroup() {
    return this.formGroup.controls;
  }

  // addcrnumberFn(name) {
  //   return name;
  // }

  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => this.searching = true),
      switchMap(term =>
        this.sharedService.searchPatientData(term, "code", "code", "").pipe(
          tap((data) => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          }))
      ),
      tap(() => this.searching = false)
    );

  public onMothercrnochange(event) {
    var id = event.item.name;
    this.tempNo = id;
    this.item.crnumber = id;
  }

  onRelationshipSelection(id) {
    this.item.relationshipPrefix = id;
  }
  onprefixDataSelection(id) {
    this.item.prefix = id;
  }
  onreligionSelection(id) {
    this.item.religion = id;
  }
  onmaritalStatusDataSelection(id) {
    this.item.maritalStatus = id;
  }
  onbloodGroupDataSelection(id) {
    this.item.bloodGroup = id;
  }
  onnationalitySelection(id) {
    this.item.nationality = id;
  }
  ClearFieldBasedNoCRNo() {
    if(this.item.crnumber["name"] && this.item.crnumber["name"].length > 0) {
      if(this.tempNo != this.item.crnumber["name"]) {
        this.formGroup.controls["crnumber"].setErrors({ 'incorrect': true });
        return;
      }
    }
    else if (this.item.crnumber && (this.tempNo != this.item.crnumber)) {
      this.formGroup.controls["crnumber"].setErrors({ 'incorrect': true });
      return;
    }
  }


  onTextValueChange(field) {
    this.item[field.text] = field.value;
    // if(field.text == "firstName") {
    //   if(field.value != "" && field.value != undefined && field.value != null) {
    //     this.lastNameReq = true;
    //     this.formGroup.get("GuardianLastName").setValidators(Validators.required);
    //   } else {
    //     this.lastNameReq = false;
    //     this.formGroup.get("GuardianLastName").setValidators(Validators.required);
    //   }
    //   if(field.value != "" && field.value != undefined && field.value != null) {
    //     this.prefixReq = true;
    //     this.formGroup.get("Prefix").setValidators(Validators.required);
    //   } else {
    //     this.lastNameReq = false;
    //     this.formGroup.get("Prefix").setValidators(Validators.required);
    //   }
    //   if(field.value != "" && field.value != undefined && field.value != null) {
    //     this.relationReq = true;
    //     this.formGroup.get("Relationship").setValidators(Validators.required);
    //   } else {
    //     this.relationReq = false;
    //     this.formGroup.get("Relationship").setValidators(Validators.required);
    //   }
    // }
  }
}
