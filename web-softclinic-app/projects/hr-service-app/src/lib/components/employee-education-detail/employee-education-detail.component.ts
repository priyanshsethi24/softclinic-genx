import { Component, OnInit, Input, Output, EventEmitter, ViewChild, ElementRef, HostListener } from '@angular/core';
import { EmployeeEducationDetail } from '../../models/employee-education-detail';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ResourceTranslationService, CommonDropdownModel, MatSelectComponent, CommonMethod, FormValidationService } from 'pck-general-components';
import { EmployeeService } from '../../services/employee-service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SharedService } from '../../services/shared.service';
import momentImported from 'moment';
import { DatePipe } from '@angular/common';
import { faPlus } from '@fortawesome/free-solid-svg-icons';

const moment = momentImported;
@Component({
  selector: 'hr-employee-education-detail',
  templateUrl: './employee-education-detail.component.html',
  styleUrls: ['./employee-education-detail.component.scss']
})
export class EmployeeEducationDetailComponent implements OnInit {
  faPlus = faPlus;
  @Input() item: EmployeeEducationDetail[];
  @Output() onNewRowEducationAdd = new EventEmitter<any>();
  formGroup: FormGroup;
  submitted: boolean;
  itemEdu: EmployeeEducationDetail = new EmployeeEducationDetail();
  QualificationTypeData: CommonDropdownModel[] = [];
  DegreeData: CommonDropdownModel[] = [];
  university: CommonDropdownModel[] = [];
  FieldofStudy: CommonDropdownModel[] = [];
  IsEditMode: boolean;
  isDegree: boolean = false;
  edititemIndex: number = 0;
  @ViewChild("QualificationTypeDDL", { static: true })
  private qualificationComponent: MatSelectComponent;
  @ViewChild("uniersityDDL", { static: true })
  private uniersityDDLComponent: ElementRef;
  @ViewChild("startDateControl", { static: true })
  private startDateControl: ElementRef;

  study: Boolean = false
  allItemRequired: boolean = false;
  @Input() click: boolean = false;
  change: boolean = false;


  constructor(public translationService: ResourceTranslationService,
    private employeeService: EmployeeService,
    public datepipe: DatePipe,
    public formValidationService: FormValidationService,
    public common: CommonMethod,
    private sharedService: SharedService,
    private modalService: NgbModal) { }

  ngOnInit() {
    /*if (this.item.find(x => x.iseditmode == true)) {
      this.itemEdu = this.item.find(x => x.iseditmode == true);
      this.IsEditMode = true;
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
    }*/
    this.employeeService.fetch_Enum("QualificationType").then((response) => {
      this.QualificationTypeData = response;
      this.qualificationComponent.dataSource = this.QualificationTypeData;
      this.qualificationComponent.selected = this.itemEdu.qualificationType;
      this.qualificationComponent.refresh();

    });
    this.employeeService.getEducationDetailList("degree", "").then((response) => {
      this.DegreeData = response;
    });
    this.employeeService.getEducationDetailList("university", "").then((response) => {
      this.university = response;
    });
    this.employeeService.getEducationDetailList("FieldofStudy", "").then((response) => {
      this.FieldofStudy = response;
    });
    this.formGroup = new FormGroup({
      QualificationType: new FormControl(""),
      UniversitySchool: new FormControl(""),
      Degree: new FormControl(null),
      StartDate: new FormControl(null),
      EndDate: new FormControl(null),
      Grade: new FormControl(""),
      FieldofStudy: new FormControl(null),
      achivement: new FormControl(null),
      Registration: new FormControl(null)
    });

    this.showDataOnForm();

  }

  showDataOnForm() {
    if(this.item) {
      if (this.item.find(x => x.iseditmode == true)) {
        this.itemEdu = this.item.find(x => x.iseditmode == true);
        this.IsEditMode = true;
        this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
      }
    }
  }
  onQualificationTypeSelection(id) {
    this.itemEdu.qualificationType = id;
    if(id) {
      this.click = true;
    }
    else {
      this.CheckAllField();
    }
  }
  get EmpEducationformGroup() {
    return this.formGroup.controls;
  }

  additemEdu() {
    this.submitted = true;
    var checkstartdate = this.startDateControl;
    if(!this.change) {
      //  this.IsValidDate(this.itemEdu.endDate, "EndDate");
      //  this.IsValidDate(this.itemEdu.startDate, "StartDate");
    }
    if(this.formGroup.invalid) {
      return;
    }
    if(this.itemEdu.startDate > this.itemEdu.endDate) {
      this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.enddatevalidation"));
      return;
    }

    if(this.IsEditMode) {
      // this.item[this.edititemIndex].university = this.QualificationTypeData.find((x) => x.id === this.itemEdu.university).displayName;
      this.item[this.edititemIndex] = this.itemEdu;
      this.item[this.edititemIndex].iseditmode = false;
      // if(this.item[this.edititemIndex].endDate) {
      //   this.item[this.edititemIndex].endDate = this.datepipe.transform(new Date(Date.parse(this.item[this.edititemIndex].endDate)), this.common.datepipeFormat);
      // }
      // if(this.item[this.edititemIndex].startDate) {
      //   this.item[this.edititemIndex].startDate = this.datepipe.transform(new Date(Date.parse(this.item[this.edititemIndex].startDate)), this.common.datepipeFormat);
      // }
      this.onNewRowEducationAdd.emit();

    } else {
      this.item.push(this.itemEdu);
      this.onNewRowEducationAdd.emit(this.itemEdu);
    }
    this.IsEditMode = false;
    this.itemEdu = new EmployeeEducationDetail();
    //this.modalService.dismissAll();
    this.submitted = false;
    this.formGroup.markAsUntouched();
    this.formGroup.updateValueAndValidity();
    this.click = false;
  }

  adddegreeFn(name) {
    return name;
  }

  onTextAreaValueChange(field) {
    this.itemEdu[field.text] = field.value;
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
    this.additemEdu();
  }

  onBackClick() {
    this.itemEdu = new EmployeeEducationDetail();
    this.IsEditMode = false;
    if(this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
    this.modalService.dismissAll();
  }

  onClearClick() {
    this.formGroup.reset();
    this.itemEdu = new EmployeeEducationDetail();
    this.IsEditMode = false;
    if(this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
    this.click = false;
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
    if(fieldName === 'StartDate') {
      this.itemEdu.startDate = datevalue;
    }
    if(fieldName === 'EndDate') {
      this.itemEdu.endDate = datevalue;
    }
  }

  onTextValueChange(field) {
    this.itemEdu[field.text] = field.value;
  }
  selecedfield(event) {
    if(event) {
      this.change = true;
      this.study = true;
      this.click = true;
      this.formGroup.get("StartDate").setValidators(Validators.required);
      this.formGroup.get("EndDate").setValidators(Validators.required);
    }
    else {
      this.study = false;
      this.formGroup.get("StartDate").setValidators(null);
      this.formGroup.get("EndDate").setValidators(null);
      this.itemEdu.startDate = null;
      this.itemEdu.endDate = null;
      this.CheckAllField();
    }

  }
  selectdegree(event) {
    if(event) {
      this.click = true;
    }
    else {
      this.CheckAllField();
    }

  }
  selectedUniversity(event) {
    if(event) {
      this.allItemRequired = true;
      this.change = true;
      this.formGroup.get("Degree").setValidators(Validators.required);
      this.formGroup.get("FieldofStudy").setValidators(Validators.required);
      this.formGroup.get("Grade").setValidators(Validators.required);


    } else {
      this.allItemRequired = false;
      this.formGroup.get("Degree").setValidators(null);
      this.formGroup.get("FieldofStudy").setValidators(null);
      this.formGroup.get("Grade").setValidators(null);

      this.change = false;
      this.itemEdu.degree = null;
      this.itemEdu.startDate = null;
      this.itemEdu.endDate = null;
      this.itemEdu.grade = "";

    }
    this.CheckAllField();
    this.formGroup.updateValueAndValidity();

  }

  CheckAllField(): boolean {
    if ((this.itemEdu.qualificationType == undefined || this.itemEdu.qualificationType == "") && ((this.itemEdu.university == undefined || this.itemEdu.university == null) && (this.itemEdu.degree == undefined || this.itemEdu.degree == null) && (this.itemEdu.fieldofStudy == undefined || this.itemEdu.fieldofStudy == null) && (this.itemEdu.startDate == null || this.itemEdu.startDate == undefined) && (this.itemEdu.endDate == null || this.itemEdu.endDate == undefined) && (this.itemEdu.grade == undefined || this.itemEdu.grade == "")) && (this.itemEdu.achivement == null || this.itemEdu.achivement == undefined)) {
      this.click = false;
      return true;
    } else {
      this.click = true;
      return false;
    }
  }

}
