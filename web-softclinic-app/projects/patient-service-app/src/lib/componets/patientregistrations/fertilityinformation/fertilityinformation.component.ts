import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { PatientfertilityinformationdetailsModel } from '../../../models/patientfertilityinformationdetails-model';
import { PatientregistrationService } from "../../../services/patientregistration-service";
import { FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, FormValidationService, MaskDateInputComponent, MatSelectComponent, MatTextboxComponent, RegexModel, ResourceTranslationService } from 'pck-general-components';
import { PatientprefixService } from '../../../services/patientprefix-service';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import moment from 'moment';
import { Observable, Subject } from 'rxjs';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'psa-fertilityinformation',
  templateUrl: './fertilityinformation.component.html',
  styleUrls: ['./fertilityinformation.component.css']
})
export class FertilityinformationComponent implements OnInit {

  PrefixTypeData: CommonDropdownModel[] = [];
  GenderData: CommonDropdownModel[] = [];

  @Input() item: PatientfertilityinformationdetailsModel = new PatientfertilityinformationdetailsModel();
  @Input() patientfertilityinformationformGroup: FormGroup;
  @Output() onChangeGender = new EventEmitter<any>();
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  @Output() TextValueChange = new EventEmitter<string>();

  @ViewChild('dateControldob', { static: false }) dateControldob: MaskDateInputComponent;

  @ViewChild('PatientprefixIdDDL', { static: false })
  public PatientprefixIdComponent: MatSelectComponent;

  @ViewChild('GenderDDL', { static: false })
  public GenderComponent: MatSelectComponent;

  @ViewChild('Month', { static: false }) month: MatTextboxComponent;
  @ViewChild('Year', { static: false }) year: MatTextboxComponent;
  @ViewChild('Day', { static: false }) day: MatTextboxComponent;
  @ViewChild('AgeType', { static: false }) ageType: MatTextboxComponent;

  ptrn: RegexModel = new RegexModel();
  public agetype: string = "";
  public bthDate: Date;
  public curDate: Date;
  yearBool: number = 0;
  public ageyear: number;
  public agemonth: number;
  public ageday: number;
  dayMonthDisable: boolean = true;
  countrycodeformGroup: FormGroup;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  telephonecodeFetchData: any;
  countryData: string;

  // Static dropdown options for Duration
  typeValueOptions = [
    { value: 'husband', display: 'Husband' },
    { value: 'wife', display: 'Wife' }
  ];

  constructor(private patientprefixService: PatientprefixService,
    private patientregistrationservice: PatientregistrationService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    public sharedService: SharedService
  ) {
  }

  async ngOnInit() {
    this.patientregistrationservice.fetch_Enum("Gender").then((response) => {
      this.GenderData = response;
      this.GenderComponent.setDataSource(response);
    });

    this.patientprefixService.fetchOdata("prefixType eq 'GEENRALPREFIX'", "").then((response: any) => {
      this.PrefixTypeData = response.value;
      this.PatientprefixIdComponent.setDataSource(response.value);
    });

    if(this.item.countryCode != null) {
      this.countryData = this.item.countryCode;
    }

  }

  ngAfterViewInit(): void {
    // if(this.item.id) {
    //   if(this.item.registrationtypeId != undefined) {
    //     this.Regtypeevent(this.item.registrationtypeId);
    //   }
    //   //   this.disablepatienttype = true;
    // } else {
    //   this.disablepatienttype = false;
    // }
    if(this.item.patientprefixId && !this.item.id) {
      this.patientregistrationservice
        .getPatPrefixListSingle(this.item.patientprefixId)
        .then((response) => {
          this.item.gender = response.applicableGender;
        });

    }

    this.calculateage();
    // this.findAge();
  }



  public onPatientPrefixSelectedChange(event) {
    this.item.patientprefixId = event;
    var id = event;
    // this.itemguardian.guardianRelationshipSalutation = "00000000-0000-0000-0000-000000000000";
    if(this.item.patientprefixId && !this.item.id) {
      this.patientregistrationservice
        .getPatPrefixListSingle(this.item.patientprefixId)
        .then((response) => {
          this.item.gender = response.applicableGender;
        });

    }
  }

  BindData(currItem: PatientfertilityinformationdetailsModel): void {

  }

  onSelectionChange(event: any, fieldtext: string) {
    this.item[fieldtext] = event;
  }

  onFileNoInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/\s/g, ''); // Remove all whitespace
    this.TextValueChange.emit(input.value); // Emit the updated value
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onGenderSelectedChange(id) {
    this.item.gender = id;
    this.onChangeGender.emit(id);
  }

  formatter(value: any) {
    if(value.name) {
      return value.name;
    }
    else {
      return value;
    }
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'dob') {
      this.item.dob = datevalue;

      if(datevalue) {
        this.item.ageType = "EXACT";
        this.agetype = "EXACT";
      }

      if (this.item.dob.toString() === 'Invalid Date') {
        this.formValidationService.showFailerToast(this.translationService.translate("Common.InvalideDate"));
      } else {
        this.calculateage();
      }
    }
  }

  calculateage(type?: string) {
    if(this.item.dob) {
      let dob = new Date(this.item.dob);
      let currentDate = new Date();
      this.bthDate = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());
      this.curDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());

      if(this.bthDate > this.curDate) {
        this.patientfertilityinformationformGroup.controls["dob"].setErrors({ 'incorrect': true });
        return;
      } else {
        this.patientfertilityinformationformGroup.controls['dob'].setErrors(null);
      }

      if(this.yearBool != 1) {
        var dobDate = this.commonmethod.CalculateAge(this.item.dob);

        this.year.setValue(dobDate[0]);
        this.month.setValue(dobDate[1]);
        this.day.setValue(dobDate[2]);

        this.ageyear = dobDate[0];//for Years
        this.agemonth = dobDate[1];//For Month
        if(type !== "month") {
          this.ageday = dobDate[2];//For Day
          this.day.setValue(dobDate[2]);
        } else {
          this.ageday = 0;//For Day
          this.day.setValue(0);
        }
        this.validationAdd(this.ageyear);
      }
      else {
        this.year.setValue(0);
        this.month.setValue(0);
        this.day.setValue(0);
        this.agemonth = 0;
        this.ageday = 0;
        this.yearBool = 0;
      }

      if (isNaN(this.agemonth)) { this.agemonth = 0; this.month.setValue(0); }
      if (isNaN(this.ageday)) { this.ageday = 0; this.day.setValue(0); }
      if (isNaN(this.ageyear)) { this.ageyear = 0; this.year.setValue(0); }


      //this.agetype = "Exact";
    }
  }

  validationAdd(event) {
    if(event < 126) {
      this.patientfertilityinformationformGroup.controls["Year"].setErrors(null);
    } else {
      this.patientfertilityinformationformGroup.controls["Year"].setErrors({ CustomError: true });
      this.formValidationService.showFailerToast(this.translationService.translate("Common.maxvalidation"));
      return;
    }
    this.patientfertilityinformationformGroup.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  setdob(event) {
    if(event.value) {
      this.item.ageType = "CALCULATED";
      this.agetype = "CALCULATED";
    }

    if(event.value < 126) {
      this.patientfertilityinformationformGroup.controls["Year"].setErrors(null);
    } else {
      this.patientfertilityinformationformGroup.controls["Year"].setErrors({ CustomError: true });
    }
    this.patientfertilityinformationformGroup.updateValueAndValidity();
    // this.formGroup.updateValueAndValidity();
    var date = new Date(new Date().setFullYear(new Date().getFullYear() - event.value));
    this.item.dob = new Date(date.getFullYear(), 0, 1);
    this.dateControldob.dateValue = moment(this.item.dob).format(this.commonmethod.momentDateFormat);
    this.year.setValue(event.value);
    this.month.setValue(0);
    this.day.setValue(0);
    this.agemonth = 0;
    this.ageday = 0;
    this.yearBool = 1;
    this.patientfertilityinformationformGroup.controls['dob'].setValidators(null);
    this.patientfertilityinformationformGroup.controls['dob'].updateValueAndValidity();
    this.patientfertilityinformationformGroup.updateValueAndValidity();


  }

  setMonth(event) {
    var date = new Date(new Date().setMonth(new Date().getMonth() - event.value));
    this.item.dob = new Date(date.getFullYear(), date.getMonth(), 1);
    this.calculateage("month");
    this.patientfertilityinformationformGroup.controls['dob'].setValidators(null);
    this.patientfertilityinformationformGroup.controls['dob'].updateValueAndValidity();
    this.patientfertilityinformationformGroup.updateValueAndValidity();
  }

  setDay(event) {
    var date = new Date();
    this.item.dob = new Date(date.getFullYear(), date.getMonth(), date.getDate() - event.value);
    this.calculateage();
    this.patientfertilityinformationformGroup.controls['dob'].setValidators(null);
    this.patientfertilityinformationformGroup.controls['dob'].updateValueAndValidity();
    this.patientfertilityinformationformGroup.updateValueAndValidity();

  }

  private BindMasterCountryCode(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getCountyList("contains(tolower((telephonecode)),tolower('" + term + "')) or contains(tolower((displayName)),tolower('" + term + "'))", "id,displayName,telephonecode,code")
      ]).then(function (response: any) {
        response[0].value.forEach(element => {
          element.displayName = element.telephoneCode;
          element.name = element.telephoneCode;
        });
        current.telephonecodeFetchData = response[0].value;
        resolve();
      });
    }
    )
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
          this.BindMasterCountryCode(term)
            .then(() => {
              resolve(this.telephonecodeFetchData);
              return this.telephonecodeFetchData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  ontelephonecodeSelection(event: any) {
    this.formatter(event.item.telephoneCode);
    this.item.countryCode = event.item.telephoneCode;
    // if(this.item.countryCode == "91") {
      //this.patientContactDetailformGroup.get("MobileNo").setValidators([Validators.minLength(10), Validators.maxLength(17)]);
    //   this.patientfertilityinformationformGroup.get("MobileNo").setValidators([Validators.required, Validators.pattern(this.ptrn.mobile), Validators.minLength(6), Validators.maxLength(17)]);
    // } else {
    //   this.patientfertilityinformationformGroup.get("MobileNo").setValidators(Validators.required);
    // }
    // this.patientfertilityinformationformGroup.get("MobileNo").updateValueAndValidity();
    // this.patientfertilityinformationformGroup.updateValueAndValidity();
    // this.formGroup.updateValueAndValidity();
  }

}
