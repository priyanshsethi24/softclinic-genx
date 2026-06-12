
import { Component, OnInit, Input, Output, EventEmitter, ViewChild, HostListener } from '@angular/core';
import { EmployeeDependentDetail } from '../../models/employee-dependent-detail';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { CommonDropdownModel, ResourceTranslationService, MatTextboxComponent, MaskDateInputComponent, CommonMethod, MatSelectComponent } from 'pck-general-components';
import { EmployeeService } from '../../services/employee-service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SharedService } from '../../services/shared.service';
import momentImported from 'moment';
import { Observable, Subject, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, filter, map } from 'rxjs/operators';

import { faPlus } from '@fortawesome/free-solid-svg-icons';

const moment = momentImported;
@Component({
  selector: 'hr-employee-dependent-detail',
  templateUrl: './employee-dependent-detail.component.html',
  styleUrls: ['./employee-dependent-detail.component.scss']
})
export class EmployeeDependentDetailComponent implements OnInit {
  faPlus = faPlus;
  @ViewChild('RelationshipList', { static: false })
  public RelationshipListComponent: MatSelectComponent;
  @ViewChild('PrefixList', { static: false })
  public PrefixListComponent: MatSelectComponent;

  @Input() item: EmployeeDependentDetail[];
  itemDependent: EmployeeDependentDetail = new EmployeeDependentDetail();
  @Output() onNewRowDependentAdd = new EventEmitter<any>();
  @Output() CallBackGetPatientId = new EventEmitter<any>();
  @ViewChild('dateControldob', { static: false }) dateControldob: MaskDateInputComponent;
  @ViewChild('Month', { static: false }) month: MatTextboxComponent;
  @ViewChild('Year', { static: false }) year: MatTextboxComponent;
  @ViewChild('Day', { static: false }) day: MatTextboxComponent;
  ageyear: number;
  agemonth: number;
  ageday: number;
  bthDate: Date;
  curDate: Date;
  relationshipData: CommonDropdownModel[] = [];
  prefixData: CommonDropdownModel[] = [];
  genderData: CommonDropdownModel[] = [];
  crnumberData: CommonDropdownModel[] = [];
  formGroup: FormGroup;
  submitted: boolean;
  IsEditMode: boolean;
  edititemIndex: number = 0;
  yearBool: number = 0;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  @Input() disable: boolean = false;




  constructor(private employeeService: EmployeeService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private modalService: NgbModal,
    public commonmethod: CommonMethod) { }

  ngOnInit() {
    this.sharedService.fetch_Enum_From_PatientService("Gender").then((response) => {
      this.genderData = response;
    });
    this.sharedService.fetctOdataRelationshipPrefixData("", "").then((response: any) => {
      this.relationshipData = response.value;
      this.RelationshipListComponent.setDataSource(response.value);
    });
    this.sharedService.fetctOdataPatientPrefix("", "").then((response: any) => {
      // this.prefixData = response.value;
      this.PrefixListComponent.setDataSource(response.value);
    });

    this.formGroup = new FormGroup({
      Prefix: new FormControl(null),
      Gender: new FormControl(null),
      Relation: new FormControl(null),
      FirstName: new FormControl(null),
      MiddleName: new FormControl(null),
      LastName: new FormControl(null),
      Dob: new FormControl(),
      validTill: new FormControl(null),
      Dependent: new FormControl(null),
      EmpDYear: new FormControl(null),
      EmpDDay: new FormControl(null),
      EmpDMonth: new FormControl(null)
    });

    this.showDataOnForm();
  }

  showDataOnForm() {
    if (this.item.find(x => x.iseditmode == true)) {
      this.itemDependent = this.item.find(x => x.iseditmode == true);
      this.IsEditMode = true;
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
      this.calculateage();
    }
  }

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
        this.sharedService.searchPatientData(term).pipe(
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
    this.itemDependent.crNumber = id;
  }

  calculateage() {
    if(this.itemDependent.dob != undefined) {
      let dob = new Date(this.itemDependent.dob);
      let currentDate = new Date();
      this.bthDate = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());
      this.curDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
      if(this.bthDate > this.curDate) {
        // this.formGroup.controls["Dob"].setErrors({ 'incorrect': true });
        return;
      } else {
        //  this.formGroup.controls['Dob'].setErrors(null);
      }
      var dobDate = this.commonmethod.CalculateAge(this.itemDependent.dob);
      if(this.yearBool != 1) {
        if(this.year) {
          this.year.setValue(dobDate[0]);
          //this.month.setValue(dobDate[1]);
          //this.day.setValue(dobDate[2]);
        }
        this.ageyear = dobDate[0];//for Years
        //this.agemonth = dobDate[1];//For Month
        //this.ageday = dobDate[2];//For Day
      } else {
        if(this.year) {
          this.year.setValue(0);
          //this.month.setValue(0);
          //this.day.setValue(0);
        }

        //this.agemonth = 0;
        //this.ageday = 0;
        this.yearBool = 0;
      }

      //if (isNaN(this.agemonth)) { this.agemonth = 0; this.month.setValue(0); }
      //if (isNaN(this.ageday)) { this.ageday = 0; this.day.setValue(0); }
      if (isNaN(this.ageyear)) { this.ageyear = 0; this.year.setValue(0); }
    }
  }


  setdob(event) {
    var date = new Date(new Date().setFullYear(new Date().getFullYear() - event.value));
    this.itemDependent.dob = new Date(date.getFullYear(), 0, 1);
    this.dateControldob.dateValue = moment(this.itemDependent.dob).format(this.commonmethod.momentDateFormat);
    this.year.setValue(event.value);
    this.month.setValue(0);
    this.day.setValue(0);
    this.agemonth = 0;
    this.ageday = 0;
    this.yearBool = 1;
    this.formGroup.controls['Dob'].setValidators(null);
    this.formGroup.controls['Dob'].updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  additemdependent() {
    this.submitted = true;
    if(this.formGroup.invalid) {
      return;
    }

    if (this.itemDependent.crNumber && this.itemDependent.crNumber["name"])
      this.itemDependent.crNumber = this.itemDependent.crNumber["name"];

    let bthDate = new Date(this.itemDependent.dob);
    let crtDate = new Date();

    if (crtDate >= bthDate || bthDate.toString() === "Invalid Date") {
      this.formGroup.controls["Dob"].setErrors(null);
    } else {
      this.formGroup.controls["Dob"].setErrors({ 'incorrect': true });
      return;
    }

    if(this.IsEditMode) {
      this.item[this.edititemIndex].relationText = this.relationshipData.find((x) => x.id === this.itemDependent.relation) ? this.relationshipData.find((x) => x.id === this.itemDependent.relation).displayName : '';
      this.item[this.edititemIndex] = this.itemDependent;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.item.push(this.itemDependent);
      this.onNewRowDependentAdd.emit(this.itemDependent);
    }
    this.IsEditMode = false;
    this.formGroup.controls['EmpDYear'].reset();
    this.itemDependent = new EmployeeDependentDetail();
    //this.modalService.dismissAll();
    this.disable = false;
  }

  addcrnumberFn(name) {
    return name;
  }

  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    this.save(event);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    }
    if (event.altKey && event.shiftKey && (event.key === 'X' || event.key === 'x')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();

    this.IsValidDate(this.itemDependent.dob, "Dob");
    this.IsValidDate(this.itemDependent.validTill, "validTill");
    this.additemdependent();
  }

  onBackClick() {
    this.itemDependent = new EmployeeDependentDetail();
    this.IsEditMode = false;
    if(this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
    this.modalService.dismissAll();
  }

  onClearClick() {
    this.formGroup.reset();
    this.itemDependent = new EmployeeDependentDetail();
    this.IsEditMode = false;
    if(this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
    this.disable = false;
  }

  get EmpDependentformGroup() {
    return this.formGroup.controls;
  }
  onRelationshipSelection(id) {
    this.itemDependent.relation = id;
    if(id) {
      this.disable = true;
    }
    else {
      this.disable = false;
    }

  }
  ongenderSelection(id) {
    this.itemDependent.gender = id;
    if(id) {
      this.disable = true;
    }
    else {
      this.disable = false;
    }
  }
  onprefixSelection(event) {
    this.itemDependent.prefix = event;
    var id = event;
    if(id) {
      this.sharedService
        .getPatPrefixListSingle(id)
        .then((response) => {
          this.itemDependent.gender = response["applicableGender"];
        });
    } else {
      this.itemDependent.gender = "";
    }
  }

  IsValidDate(inputDate, fcName) {
    try {
      var dateobj = moment(inputDate);
      if (dateobj.isValid() === false) {
        this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
      }
    } catch { }
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'dob') {
      this.itemDependent.dob = datevalue;
      this.calculateage();
    }
    if(fieldName === 'validTill') {
      this.itemDependent.validTill = datevalue;
    }
  }

  onTextValueChange(field) {
    this.itemDependent[field.text] = field.value;
    if(field.value) {
      this.disable = true;
    }
    else {
      this.disable = false;
    }
  }
}

