import { DatePipe } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonDropdownModel, ResourceTranslationService, MatTextboxComponent, FormValidationService, MaskDateInputComponent, CommonMethod, TableComponent, Filter } from 'pck-general-components';
import { Observable, of, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, merge } from 'rxjs/operators';
import { PatientAllergyModel } from '../../models/patient-allergy-model';
import { AllergenService } from '../../services/allergen-service';
import { AllegrycategoryServices } from '../../services/allergycategory-service';
import { DurationmasterService } from '../../services/durationmaster-service';
import { PatientAllergyService } from '../../services/patient-allergy-service';
import { ReactionmasterService } from '../../services/reactionmaster-service';
import { SeverityService } from '../../services/severity.service';
import { SharedService } from '../../services/shared.service';
import momentImported from 'moment';
import { PatientAllergyAddComponent } from './patient-allergy-add/patient-allergy-add.component';
import { PatientAllergyDetailsComponent } from './patient-allergy-details.component';
import { PatientVitalSignRecordingAndReviewingService } from '../../services/patient-vital-sign-recording-and-reviewing-service';
import { PatientinfoSearchComponent } from 'patient-service-app';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { AddAllergiesComponent } from '../../../lib/componets/dwb-landing-screen/portlets/allergies/add-allergies/add-allergies.component';


const moment = momentImported;
@Component({
  selector: 'cpoe-patient-allergy',
  templateUrl: './patient-allergy.component.html',
  styleUrls: ['./patient-allergy.component.scss']
})
export class PatientAllergyComponent implements OnInit, OnChanges {

  @ViewChild("contentReaction", { static: true }) contentReaction: ElementRef;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('dateControldob', { static: false }) dateControldob: MaskDateInputComponent;
  @ViewChild('OnsetDateControl', { static: false }) OnsetDateControl: MaskDateInputComponent;
  @ViewChild('resolvedDateDateControl', { static: false }) resolvedDateDateControl: MaskDateInputComponent;
  @ViewChild('ModifiyBYDateControl', { static: false }) ModifiyBYDateControl: MaskDateInputComponent;
  @ViewChild('RecorderBYDateControl', { static: false }) RecorderBYDateControl: MaskDateInputComponent;
  @ViewChild('TextBoxNumberControl', { static: false }) TextBoxNumberControl: MatTextboxComponent;
  @ViewChild('allergList', { static: true }) allergList: TableComponent
  @ViewChild('PatientAllergyAddComponent', { static: false }) PatientAllergyAddComponent: PatientAllergyAddComponent
  @ViewChild('PatientAllergyDetailsComponent', { static: true }) PatientAllergyDetailsComponent: PatientAllergyDetailsComponent
  @ViewChild('patientInfoComponent', { static: false })
  public patientInfoComponent: PatientinfoSearchComponent;
  @ViewChild('AddAllergiesComponent', { static: false })
  public AddAllergiesComponent: AddAllergiesComponent;
  @Output() ClearBasedOnCrNumber = new EventEmitter<any>();


  item: PatientAllergyModel = new PatientAllergyModel();
  text: string = "CPOE";
  public patientInfoDisabled: boolean = false;
  public visitNumberId: string = "";
  disabled = false;
  filter = new Filter();
  allergyCategorylist: CommonDropdownModel[];
  terminologylist: CommonDropdownModel[];
  severitylist: CommonDropdownModel[];
  recoredbylist: CommonDropdownModel[];
  modifiedBylist: CommonDropdownModel[];
  modifiedBylistTemp: CommonDropdownModel[];
  onsetdatetypelist: CommonDropdownModel[];
  informationSourcelist: CommonDropdownModel[];
  reactionDataList: CommonDropdownModel[];
  onsetTypeData: CommonDropdownModel[];
  allergenDataList: CommonDropdownModel[];
  DiagnosisStatus: CommonDropdownModel[];
  durationData: CommonDropdownModel[];
  allergiestypes = [];
  selectedReactionName: string;
  selectedAllergenName: string;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  modalReference: NgbModalRef;
  closeResult: string;
  currentDate: Date;
  yearBool: number = 0;
  resoveDateReuired = false;
  onsetDateReuired = false;
  setAtDurationRequied = false;
  public ageyear: number;
  public agemonth: number;
  public ageday: number;
  public bthDate: Date;
  public curDate: Date;
  atData: CommonDropdownModel;
  modifiedTime: CommonDropdownModel;
  refreshlistCompFlag: boolean = false;

  formGroup = new FormGroup({
    // Code: new FormControl("", Validators.required),
    AllergyCategory: new FormControl("", Validators.required),
    // Status: new FormControl(null),
    // Name: new FormControl("", Validators.required),
    // Allergen: new FormControl("", Validators.required),
    // Terminology: new FormControl(),
    // TerminologyCode: new FormControl(),
    Severity: new FormControl("", Validators.required),
    OnSetDateType: new FormControl(null),
    Recoredby: new FormControl("", Validators.required),
    ModifiedBy: new FormControl(null),
    informationSource: new FormControl("", Validators.required),
    CommentorRemarks: new FormControl(null),
    Reaction: new FormControl("", Validators.required),
    Allergen: new FormControl("", Validators.required),
    addedReactions: new FormControl("", Validators.required),
    DiagnosisStatus: new FormControl("", Validators.required),
    Duration: new FormControl(),
    RecorededByDateTime: new FormControl(null),
    ModifiedDateTime: new FormControl(null),
    ResolvedDate: new FormControl(null),
    AgeYear: new FormControl(null),
    AgeMonth: new FormControl(null),
    AgeDay: new FormControl(null),
    onsetdate: new FormControl(null),
    modifiedTime: new FormControl(null),
    OnSet: new FormControl(null),
    RecorededByTime: new FormControl(null),
    ModifiedTime: new FormControl(null)
  });
  submitted = false;
  module: string = "PATIENTALLERGYMASTER";
  @Input() reactions: PatientAllergyModel = new PatientAllergyModel();
  fGroup: any;
  OrderDetailDisabled: boolean;
  appointmentListDataByPatient: any;
  consultingdoctorData: any;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public datepipe: DatePipe,
    public translationService: ResourceTranslationService,
    private patientAllergyService: PatientAllergyService,
    public severityService: SeverityService,
    public allegrycategoryServices: AllegrycategoryServices,
    private sharedService: SharedService,
    public modalService: NgbModal,
    public reactionService: ReactionmasterService,
    public allergenService: AllergenService,
    public durationmasterService: DurationmasterService,
    public commonmethod: CommonMethod,
    public patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService
  ) { }

  ngOnChanges(): void {
  }

  get ReactionFormGroup() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.modelAssign();
    this.getSeveritys();
    this.getInformationSource();
    this.getAllegrycategorys();
    this.getOnSetDateType();
    this.getdiagnosisStatus();
    this.getDurationMasters();
    this.getNurseDoctorData();
    this.formGroup.controls["AgeMonth"].disable();
    this.formGroup.controls["AgeDay"].disable();
    this.formGroup.updateValueAndValidity();
    this.reactionService.fetchOdata("", "name,displayName,id").then((response: any) => {
      response.value.forEach(element => {
        element.name = element.name;
      });
      this.reactionDataList = response.value;
    });
    this.allergenService.fetchOdata("", "name,displayName,id").then((response: any) => {
      response.value.forEach(element => {
        element.name = element.name;
      });
      this.allergenDataList = response.value;
    });

    this.route.params.subscribe((params) => {
      // var id = params["patientId"];
      var pid = params["patientId"];
      if(pid) {
        // var appid = params["appId"];
        var crNo = params["crNo"];
        this.visitNumberId = params["visitNumberId"];
        this.item.patientId = pid;
        this.item.motherCrNo = crNo;
        this.item.visitNumberId = this.visitNumberId;
        this.patientInfoDisabled = true;
        // this.GetPatientDetail(pid);
        this.patientInfoComponent.getDataBYCrNo(this.item.motherCrNo);
        this.patientInfoComponent.onVisitNumberchange(this.item);
      }
    });
  }

  CallBackGetCrNo() {
    this.patientVitalSignRecordingAndReviewingService.patientId = this.item.patientId;
    this.patientVitalSignRecordingAndReviewingService.visitTypeId = this.item.visitTypeId;
    this.sharedService.getAllergiesPatientIdVisitNumber(this.filter, this.item.patientId, this.item.appointmentId, "").then((response: any) => {
      this.PatientAllergyDetailsComponent.item = response;
      this.PatientAllergyDetailsComponent.tableComponent.refresh();
      this.PatientAllergyAddComponent.item.noKnowAllergies = false;
      if(response.length === 0) {
        this.PatientAllergyAddComponent.isDisabled = false;
        this.PatientAllergyAddComponent.showContent = false;
      } else {
        this.PatientAllergyAddComponent.isDisabled = true;
        this.PatientAllergyAddComponent.showContent = true;
      }
    });
  }
  onNewRowAllergyAddClick() {
    this.sharedService.getAllergiesPatientIdVisitNumber(this.filter, this.item.patientId, this.item.appointmentId, "").then((response: any) => {
      this.PatientAllergyDetailsComponent.item = response;
      this.PatientAllergyDetailsComponent.tableComponent.refresh();
    });
  }
  onBackClick() {
    this.backToList();
  }
  private backToList() {
    this.router.navigate(["cpoe/patientallergymaster/create"]);
  }
  onAllergyEdit(value) {
    this.PatientAllergyAddComponent.item = value;
    this.PatientAllergyAddComponent.bindData();
  }
  selectChange(id) {
    this.item.allergyCategory = id;
  }
  onSeveritySelection(id) {
    this.item.severity = id;
  }
  onSetDateTypeSelection(event) {
    this.item.onSetDateType = event;
    if(event == "EXACT") {
      this.onsetDateReuired = true;
      this.setAtDurationRequied = false;
      this.item.at = null;
      this.TextBoxNumberControl.setValue(this.item.at);
      this.item.duration = "";
    }
    else {
      this.onsetDateReuired = false;
      this.setAtDurationRequied = true;
      this.item.onsetdate = "";
      this.OnsetDateControl.dateValue = "";

    }
  }
  RecoredbySelection(event: any) {
    this.item.recoredby = event;
  }
  modifiedBySelection(event: any) {
    this.item.modifiedBy = event;
  }
  informationSourceSelection(id) {
    this.item.informationSource = id;
  }
  onnoKnowAllergies(event: any) {
    this.item.noKnowAllergies = event;
  }
  diagnosisStatusSelection(id) {
    this.item.diagnosisStatus = id;
    if (id == "RESOLVED")
      this.resoveDateReuired = true;
    else {
      this.resoveDateReuired = false;
      this.item.resolvedDate = "";
      this.resolvedDateDateControl.dateValue = "";
    }

  }
  onduration(event: any) {
    this.item.duration = event;
  }
  onDateChange(datevalue, fieldName) {
    if(fieldName === 'onsetdate') {
      this.item.onsetdate = datevalue;
      //this.validtill();
    }
    else if(fieldName === 'Onset') {
      this.item.onsetdate = datevalue;
      this.calculateage();
    }
    else if(fieldName === 'recorededByDateTime') {
      this.item.recorededByDateTime = datevalue;
      // this.calculateage();
    }
    else if(fieldName === 'recorededByTime') {
      this.item.recorededByTime = datevalue;
      // this.calculateage();
    }
    else if(fieldName === 'modifiedDateTime') {
      this.item.modifiedDateTime = datevalue;
      // this.calculateage();
    }
    else if(fieldName === 'modifiedTime') {
      this.item.modifiedTime = datevalue;
      // this.calculateage();
    }
    else if(fieldName === 'ResolvedDate') {
      this.item.resolvedDate = datevalue;
      // this.calculateage();
    }

  }
  calculateage() {
    if(this.item.onsetdate) {
      let onsetdate = new Date(this.item.onsetdate);
      let currentDate = new Date();
      this.bthDate = new Date(onsetdate.getFullYear(), onsetdate.getMonth(), onsetdate.getDate());
      this.curDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
      if(this.yearBool != 1) {
        var dobDate = this.commonmethod.CalculateAge(this.item.onsetdate);
        this.ageyear = dobDate[0];//for Years
        this.agemonth = dobDate[1];//For Month
        this.ageday = dobDate[2];//For Day
      } else {
        this.agemonth = 0;
        this.ageday = 0;
        this.yearBool = 0;
      }

      if (isNaN(this.agemonth)) { this.agemonth = 0; }
      if (isNaN(this.ageday)) { this.ageday = 0; }
      if (isNaN(this.ageyear)) { this.ageyear = 0; }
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
  setdob(param, prmdate) {
    var date = new Date(new Date().setFullYear(new Date().getFullYear() - this.ageyear));
    this.item.onsetdate = new Date(date.getFullYear(), 0, 1);
    this.OnsetDateControl.dateValue = moment(this.item.onsetdate).format(this.commonmethod.momentDateFormat);
    param.value = 0;
    prmdate.value = 0;
    this.agemonth = 0;
    this.ageday = 0;
    this.yearBool = 1;
    this.formGroup.controls['dob'].setValidators(null);
    this.formGroup.controls['dob'].updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }
  public clearall() {
    this.dateControldob.dateValue = moment().format(this.commonmethod.momentDateFormat);
    var dobDate = this.commonmethod.CalculateAge(new Date());
    this.ageyear = dobDate[0];//for Years
    this.agemonth = dobDate[1];//For Month
    this.ageday = dobDate[2];
    this.ClearBasedOnCrNumber.emit(null);
  }
  modelAssign() {
    if(this.item == undefined) {
      this.item = new PatientAllergyModel();
      this.item.createdAt = new Date();
      this.item.displaycreatedAt = this.datepipe.transform(new Date(), this.commonmethod.dateTimepipeFormat);
      this.item.settlementDetail.settlementType = "FullSettlement";
    }
  }
  openfunction() {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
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
  CallBackPatientInfo(event) {
    this.item = event;
  }
  onReactionchange(event: any) {
    this.item.reactions = event.item.id;
    this.selectedReactionName = event.item.name;

  }

  onReactionBlur(event: any) {
    //  this.item.reactions = event.target.value;
    this.selectedReactionName = event.target.value;

  }
  onAllergenchange(event: any) {
    this.item.allergen = event.item.id;
    this.selectedAllergenName = event.item.name;
    this.searchAllergen(event.item.displayName);
  }
  onAllergenBlur(event: any) {
    this.selectedAllergenName = event.target.value;
  }
  public openReaction() {
    this.modalReference = this.modalService.open(this.contentReaction, {
      size: "lg",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
    });
  }
  public openAllergen(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
    });
  }
  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }
  formatterAllergen(value: any) {
    if (value.name)
      return value.name;
    return value;
  }
  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map(term => term === '' ? []
        : this.reactionDataList.filter(v => v.name.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  }
  searchAllergen = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      map(term => term === '' ? []
        : this.allergenDataList.filter(v => v.name.toLowerCase().indexOf(term.toLowerCase()) > -1).slice(0, 10)),
      catchError(() => {
        this.searchFailed = true;
        return of([]);
      })
    );
  }

  onReactionSelect(event: any) {
    this.item.reactions = event.id;
    this.selectedReactionName = event.displayName;
    this.modalReference.close();
  }
  onAllergenSelect(event: any) {
    this.item.allergen = event.id;
    this.selectedAllergenName = event.displayName;
    this.modalReference.close();
    this.searchAllergen(event.displayName);

  }
  onCancel() {
    this.modalReference.close();
  }
  getInformationSource() {
    // this.sharedService.fetch_Enum_From_PatientService("Gender").then((response) => {
    //   this.ApplicableGenderData = response;
    // });
    this.patientAllergyService.fetch_Enum("DiagnosisOrProblemClassification").then((response) => {
      this.informationSourcelist = response;
    });
  }
  getSeveritys() {
    this.severityService.fetchOdata("", "").then((response: any) => {
      this.severitylist = response.value;
    })
  }
  getDurationMasters() {
    this.sharedService.getDurationUOMList("uomTypeId eq 'DURATIONPERIOD'", "").then((response: any) => {
      this.durationData = response.value;
    })
  }
  getAllegrycategorys() {
    this.allegrycategoryServices.fetchOdata("", "").then((response: any) => {
      this.allergyCategorylist = response.value;
    })
  }
  getdiagnosisStatus() {
    this.patientAllergyService.fetch_Enum("DiagnosisOrProblemStatus").then((response) => {
      this.DiagnosisStatus = response;
    })
  }
  getOnSetDateType() {
    this.patientAllergyService.fetch_Enum("OnsetDateType").then((response) => {
      this.onsetTypeData = response;
    });
  }


  getNurseDoctorData() {
    this.sharedService.geConsultingDoctorList().then((response: any) => {
      this.modifiedBylistTemp = response;
    });
    this.sharedService.getNurseList().then((response: any) => {
      this.modifiedBylist = this.modifiedBylistTemp.concat(response);
      this.recoredbylist = this.modifiedBylistTemp.concat(response);
    });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }
  backToDashboard() {
    var cancelText = this.translationService.translate("Common.youSureWanttoAreCancel");
    // alert box for cancel confirmation
    Swal.fire({
      title: 'Warning',
      text: cancelText,
      icon: 'question',
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if(result.value) {
        // redirect to dashboard
        if(this.patientInfoDisabled) {
          this.router.navigate(["/cpoe/dwb-list"]);
        }
        else {
          this.router.navigate(["dashboard"]);
        }
      }
    });
  }
  onCancelClick() {
  }
}

