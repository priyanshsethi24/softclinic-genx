import { Component, OnInit, Input, Output, ViewChild, EventEmitter, AfterViewInit, ElementRef, OnChanges, SimpleChanges } from "@angular/core";
import { FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  MatSelectComponent,
  MaskDateInputComponent, CommonMethod, MatTextboxComponent, GeneralNgSelectComponent, FormValidationService
} from "pck-general-components";
import { NgbModal, ModalDismissReasons, NgbModalRef, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import momentImported from 'moment';
import { DatePipe } from '@angular/common';
import { PatregiModel } from '../../../models/patregi-model';
import { SharedService } from '../../../services/shared.service';
import { InvestigationService } from '../../../services/investigation-service';
import { PatientinfoSearchComponent } from 'patient-service-app';

const moment = momentImported;
@Component({
  selector: 'lab-patient-details',
  templateUrl: './patient-details.component.html',
  styleUrls: ['./patient-details.component.scss']
})
export class PatientDetailsComponent implements OnInit, OnChanges {
  @ViewChild('patientInfoComponent') patientInfoComponent: PatientinfoSearchComponent;
  @Input() item: PatregiModel;
  @Input() formGroup: FormGroup;
  @Input() patientRegistrationformGroup: FormGroup;
  @Output() onGetdata = new EventEmitter<any>();
  facilityList: CommonDropdownModel[];
  departmentList: CommonDropdownModel[];
  laboratorySectionList: CommonDropdownModel[];
  GenderData: CommonDropdownModel[] = [];
  PrefixTypeData: CommonDropdownModel[] = [];
  customLargeWidth = '650px';
  showAllDayArea: boolean = false
  text = 'Lab-POS';
  emailvalidation: boolean = false
  disableemail: boolean = false;
  @Input() collecthome: boolean;

  submitted = false;
  public ageyear: number;
  public agemonth: number;
  public ageday: number;
  public bthDate: Date;
  public curDate: Date;
  public mcrno: string;
  public boddate: string;

  referredByName: string;

  @ViewChild('dateControlvalidTillDate', { static: false })
  public dateControlvalidTillDate: MaskDateInputComponent;
  typename: any;

  @ViewChild('PatientprefixIdDDL', { static: false })
  public PatientprefixIdComponent: MatSelectComponent;
  @ViewChild('GenderDDL', { static: false })
  public GenderComponent: MatSelectComponent;
  @ViewChild('dateControldob', { static: false }) dateControldob: MaskDateInputComponent;
  @ViewChild('Month', { static: false }) month: MatTextboxComponent;
  @ViewChild('Year', { static: false }) year: MatTextboxComponent;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('Day', { static: false }) day: MatTextboxComponent;
  @Input() PatientPrefixReq: boolean = true;
  @Input() LastNameReq: boolean = true;
  @Input() GenderReq: boolean = true;
  @Input() GuardianRelationshipSalutationReq: boolean = true;
  @Input() GuardianPrefixIdReq: boolean = true;
  @Input() GuardianFirstNameReq: boolean = true;
  @Input() GuardianMiddleNameReq: boolean = true;
  @Input() GuardianLastNameReq: boolean = true;
  @Input() tempNo: string;
  @Input() DobReq: boolean = true;
  dayMonthDisable: boolean = true;
  yearBool: number = 0;
  searching = false;
  searchFailed = false;
  closeResult: string;
  currentDate: Date;
  @Input() disablefield: boolean = false;
  @Output() onChangeGender = new EventEmitter<any>();
  modalReference: NgbModalRef;
  referredToData: CommonDropdownModel[] = [];
  referredByData: CommonDropdownModel[] = [];
  locationDataList: CommonDropdownModel[] = [];
  SampleCollectCheck: boolean = true;
  motherDob: string;
  depositCalculationdisabled: boolean = true;

  constructor(private router: Router,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public commonmethod: CommonMethod,
    private modalService: NgbModal,
    private datePipe: DatePipe,
    private investigationService: InvestigationService,
    private formValidationService: FormValidationService) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(changes.item.currentValue) {
      this.ageyear = 0;
      this.agemonth = 0;
      this.ageday = 0;
      this.sharedService.disablefield.subscribe((value: any) => {
        if ((value.entryForm == "DWB" || value.entryForm == "MOBILEAPPLICATION") && value.patientId != "00000000-0000-0000-0000-000000000000" && value.patientId) {
          this.disablefield = true;
          this.disableemail = true;
          this.patientRegistrationformGroup.controls["dob"].disable();
          this.patientInfoComponent.formGroup.controls["MotherCrNo"].disable();
        }
        else {
          this.disablefield = false;
        }
      })
    }
  }

  ngOnInit(): void {
    this.sharedService.getLocation("locationtypeid eq 'SAMPLELOCATION'", "").then((response: any) => {
      this.locationDataList = response.value;
    });
    this.sharedService.getprefix("prefixType eq 'GEENRALPREFIX'", "").then((response: any) => {
      this.PrefixTypeData = response.value;
      this.PatientprefixIdComponent.setDataSource(response.value);
    });

    this.sharedService.fetch_Enum_From_PatientService("Gender").then((response) => {
      this.GenderData = response;
      this.GenderComponent.setDataSource(response);
    });

    this.sharedService.getReferralss("", "name,displayName,id,referredBy").then((response: any) => {
      this.referredByData = response.value;
      if(this.referredByData) {
        this.referredByData.forEach(element => {
          if (element.displayName == "Self") {
            this.item.referredBy = element.id;
          }
        });
      }
    });
    //this.onReferralSave();
  }
  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  setdob(event) {
    if(event.value < 126) {
      this.patientRegistrationformGroup.controls["Year"].setErrors(null);
    } else {
      this.patientRegistrationformGroup.controls["Year"].setErrors({ CustomError: true });
    }
    this.patientRegistrationformGroup.updateValueAndValidity();
    //this.formGroup.updateValueAndValidity();
    var date = new Date(new Date().setFullYear(new Date().getFullYear() - event.value));
    this.item.dob = moment([date.getFullYear(), 0, 1]).format(this.commonmethod.momentDateFormat);
    this.dateControldob.dateValue = moment(this.item.dob).format(this.commonmethod.momentDateFormat);
    this.year.setValue(event.value);
    this.year.fieldValue = event.value;
    this.month.setValue(0);
    this.day.setValue(0);
    this.agemonth = 0;
    this.ageday = 0;
    this.ageyear = event.value;
    this.yearBool = 1;
    this.patientRegistrationformGroup.controls['dob'].setValidators(null);
    this.patientRegistrationformGroup.controls['dob'].updateValueAndValidity();
    this.patientRegistrationformGroup.updateValueAndValidity();
  }

  setMonth(event) {
    var date = new Date(new Date().setMonth(new Date().getMonth() - event.value));
    this.item.dob = new Date(date.getFullYear(), date.getMonth(), 1);
    //this.calculateage("month");
    this.patientRegistrationformGroup.controls['dob'].setValidators(null);
    this.patientRegistrationformGroup.controls['dob'].updateValueAndValidity();
    this.patientRegistrationformGroup.updateValueAndValidity();
  }

  setDay(event) {
    var date = new Date();
    this.item.dob = new Date(date.getFullYear(), date.getMonth(), date.getDate() - event.value);
    this.calculateage();
    this.patientRegistrationformGroup.controls['dob'].setValidators(null);
    this.patientRegistrationformGroup.controls['dob'].updateValueAndValidity();
    this.patientRegistrationformGroup.updateValueAndValidity();

  }
  onDateChange(datevalue, fieldName) {
    if(fieldName === 'registrationDate') {
      this.item.registrationDate = datevalue;
      this.validtill();
    }
    else if(fieldName === 'dob') {
      this.item.dob = datevalue;
      this.calculateage();
    }
  }

  calculateage(type?: string) {
    if(this.item.dob) {
      this.item.dob = moment(this.item.dob, 'DD/MM/YYYY').format('YYYY-MM-DD');

      let dob = new Date(this.item.dob);
      let currentDate = new Date();
      this.bthDate = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());
      this.curDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
      //let totalLeapyear = this.findLeapYear(dob.getFullYear(), new Date().getFullYear());
      if(this.bthDate > this.curDate) {
        this.patientRegistrationformGroup.controls["dob"].setErrors({ 'incorrect': true });
        return;
      } else {
        this.patientRegistrationformGroup.controls['dob'].setErrors(null);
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
        this.item.yearDisplay = this.ageyear;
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
    }
  }

  findLeapYear(fromdate: number, todate: number): number {
    let totalleapyear = 0;
    for(let index = fromdate; index <= todate; index++) {
      if(index % 4 == 0) {
        totalleapyear = totalleapyear + 1;
      }
    }
    return totalleapyear;
  }
  validtill() {
    if(this.item.registrationDate != undefined) {
      var regdate = new Date(this.item.registrationDate);
      regdate.setFullYear(regdate.getFullYear() + 1);
      var regdateDay = moment(this.item.registrationDate);
      regdate.setDate(regdateDay.date() - 1);
      // regdateDay=  moment([regdateDay.date()-1,regdateDay.month(),regdateDay.year()+1])
      // regdate.setDate(this.item.registrationDate.getDay() + 1);
      this.item.validTill = regdate;
      this.dateControlvalidTillDate.setDate(this.item.validTill);
    }
  }
  validationAdd(event) {
    if(event < 126) {
      this.patientRegistrationformGroup.controls["Year"].setErrors(null);
    } else {
      this.patientRegistrationformGroup.controls["Year"].setErrors({ CustomError: true });
      this.formValidationService.showFailerToast(this.translationService.translate("Common.maxvalidation"));
      return;
    }
    this.patientRegistrationformGroup.updateValueAndValidity();
    //this.formGroup.updateValueAndValidity();
  }

  onGenderSelectedChange(id) {
    this.item.gender = id;
    this.onChangeGender.emit(id);
  }

  public onPatientPrefixSelectedChange(event) {
    this.item.patientprefixId = event;
    var id = event;


  }
  CallBackGetPatientId() {
  }
  public onVisitNumberchange(event) {
  }
  CallBackPatientInfo(event) {
    this.item = event;
  }
  CallBackGetCrNo(event: any) {
    if(this.item.email == null || this.item.email == "") {
      this.disablefield = true;
      this.disableemail = false;
    } else {
      this.disablefield = true;
      this.disableemail = true;
    }
    if(this.item.dob) {
      this.patientRegistrationformGroup.controls["dob"].disable();
      this.calculateage();

    }
    this.item.gender = this.item.gender.toUpperCase();
    this.patientRegistrationformGroup.updateValueAndValidity();
    this.investigationService.patinetIdentification.next(this.item);
    this.investigationService.patientEligibility.next(this.item);
  }
  onLocationSelection(event) {
    this.item.reportcollectionCentre = event;
  }

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }
  openLarge(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
      windowClass: 'appointment-custom', centered: true
    });
  }
  onCancel() {
    this.modalReference.close();
  }
  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  /*onReferralSave(referredName) {
    this.sharedService
      .getReferralss("", "")
      .then((response: any) => {
        this.referredByData = response.value;
        this.item.referredBy = referredName.id;
      });
    this.modalReference.close();
  }*/

  onReferralSave() {
    //this.modalService.dismissAll();
    this.sharedService
      .getReferralss("", "")
      .then((response: any) => {
        this.referredByData = response.value;
        // this.item.referredBy = referredName.id;
      });
    // this.modalReference.close();
  }
  /*public addCustomUser(name: string) {
    this.ReferredByName = name;
    let element: HTMLElement = document.getElementById(
      "btnopen"
    ) as HTMLElement;
    element.click();
  }*/

  public addCustomUser(name: string) {
    this.referredByName = name;
    this.item.referredByName = name;
    let element: HTMLElement = document.getElementById(
      "btnopen"
    ) as HTMLElement;
    element.click();
  }

  oneferredBySelection(event) {
    this.item.referredBy = event;
  }
  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }
  findAge() {
    var mdob;
    if(this.item.dob) {
      mdob = new Date(this.item.dob.getFullYear() - 18, this.item.dob.getMonth(), this.item.dob.getDate());
    }
    else {
      let currentDate = new Date();
      mdob = new Date(currentDate.getFullYear() - 18, currentDate.getMonth(), currentDate.getDate());
    }
    this.motherDob = mdob;
    //  this.motherDob=this.datePipe.transform(mdob, 'yyyy-MM-dd');
  }
  /* checkSampleCollect(item, field) {
     if(field == "sampleCollect") {
       this.item.sampleCollect = !this.item.sampleCollect;
       this.SampleCollectCheck = !this.item.sampleCollect;
       this.ConditionalValidation4();
     }
     else if(field == "quickReport") {
       this.item.quickReport = !this.item.quickReport;
     }
   }
   ConditionalValidation4() {
     if(this.SampleCollectCheck == false) {
       //disabled
       this.labrequisitionsetting.get("CollectionDate").setValidators([Validators.required]);
       this.labrequisitionsetting.get("CollectionTime").setValidators([Validators.required]);
     } else if(this.SampleCollectCheck == true) {
       //enabled
       this.labrequisitionsetting.get("CollectionDate").setValidators(null);
       this.labrequisitionsetting.get("CollectionTime").setValidators(null);
     }
     this.labrequisitionsetting.get("CollectionDate").updateValueAndValidity();
     this.labrequisitionsetting.get("CollectionTime").updateValueAndValidity();
     this.labrequisitionsetting.updateValueAndValidity();
   }*/

  /*onSave(referredName) {
   this.sharedservice.getReferralss("", "").then((response: any) => {
     this.ReferredBData = response.value;
     this.item.referralDetail.referredByName = referredName.id;
     this.CallBackOnCancel(referredName);
   });
 }*/
  onSave(referredName) {
    console.log(referredName);
    this.sharedService.getReferralss("", "").then((response: any) => {
      this.referredByData = response.value;
      this.item.referredBy = referredName.id;
    });
    this.modalReference.close();
  }

  checkChanged(item) {
    this.item.quickReport = !this.item.quickReport;
  }

  checkChangedWhatsapp(item) {
    this.item.reportWhatsapp = !this.item.reportWhatsapp;
  }

  reportEmailChange(event) {
    this.item.reportEmail = !this.item.reportEmail;
    event.isexception = !event.isexception;
    if(event.isexception) {
      this.emailvalidation = true;
    } else {
      this.emailvalidation = false;
    }
    this.formGroup.updateValueAndValidity();
    this.formGroup.markAllAsTouched();
    // this.getBaseCurrency(this.item.facilityId);
  }

  clearSelection(args) {
    if(args === "clearCard") {
      this.item = new PatregiModel();
      this.patientRegistrationformGroup.reset();
      this.disablefield = false;
      this.disableemail = false;
      this.emailvalidation = false;
      this.patientRegistrationformGroup.updateValueAndValidity();
      this.onGetdata.emit(this.item);
      this.ageyear = 0;
      this.agemonth = 0;
      this.ageday = 0;
    }
  }
}
