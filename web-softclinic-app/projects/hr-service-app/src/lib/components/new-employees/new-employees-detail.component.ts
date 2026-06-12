import { EmployeeMoreInformationModel } from './../../models/employee-more-information-model';
import { Component, OnInit, ViewChild, ElementRef, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormGroup, FormControl, Validators, ValidationErrors } from '@angular/forms';
import { CommonDropdownModel, ResourceTranslationService, MatTextboxComponent, FormValidationService, MaskDateInputComponent, CommonMethod, MatSelectComponent, RegexModel, Filter } from 'pck-general-components';
import { NewEmployeeModel } from '../../models/new-employee-model';
import { EmployeeService } from '../../services/employee-service';
import { RejectedResponse } from "pck-api";
import { EmployeeContactDetailModel } from '../../models/employee-contact-detail';
import { EmployeeEducationDetail } from '../../models/employee-education-detail';
import { EmployeeDependentDetail } from '../../models/employee-dependent-detail';
import { EmployeeBiometrics, ImageItem, FingerPrintList } from '../../models/employee-biometrics';
import { EmployeeProfessionalDetail } from '../../models/employee-professional-detail';
import { EmployeeServiceGroupAndActivity } from '../../models/employee-service-group-activity';
import { EmployeeDepartmentCaptureArea } from '../../models/employeed-department-capture-area';
import { EmployeedDepartmentClinicAreaDetailComponent } from '../employeed-department-clinic-area-detail/employeed-department-clinic-area-detail.component';
import { NgbModal, ModalDismissReasons, NgbModalOptions } from '@ng-bootstrap/ng-bootstrap';
import { EmployeeContactTableComponent } from '../employee-contact-table/employee-contact-table.component';
import { EmployeeEducationTableComponent } from '../employee-education-table/employee-education-table.component';
import { EmployeeDependentTableComponent } from '../employee-dependent-table/employee-dependent-table.component';
import { EmployeeServiceGroupActivityDetailComponent } from '../employee-service-group-activity-detail/employee-service-group-activity-detail.component';
import { EmployeeContactDetailComponent } from '../employee-contact-detail/employee-contact-detail.component';
import { EmployeeEducationDetailComponent } from '../employee-education-detail/employee-education-detail.component';
import { EmployeeDependentDetailComponent } from '../employee-dependent-detail/employee-dependent-detail.component';
import { SharedService } from '../../services/shared.service';
import momentImported from 'moment';
import { DatePipe } from '@angular/common';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { animate, animateChild, query, style, transition, trigger } from '@angular/animations';
import { BankDetails } from '../../models/bank-details';
import { BankDetailsComponent } from '../bank-details/bank-details.component';
import { FileManagerModel } from '../../models/file-manager-model';
import { NewEmployeeService } from '../../services/new-employee-service';
import { EmployeeSalaryModel } from '../../models/employee-salary-model';
import { EmployeeSalaryDetailComponent } from '../employee-salary-detail/employee-salary-detail.component';
import { EmployeeDesignationService } from '../../services/employee-designation-service';
import jwt_decode from "jwt-decode";
import { EmployeePaymentInformationComponent } from '../employee-payment-information/employee-payment-information.component';
import { AbstractControl, ValidatorFn } from '@angular/forms';
import { ShiftMasterService } from '../../services/shift-master-service';
const moment = momentImported;
@Component({
  selector: 'hr-new-employees-detail',
  templateUrl: './new-employees-detail.component.html',
  styleUrls: ['./new-employees-detail.component.css'],
  animations: [
    trigger('ngIfAnimation', [
      transition(':enter, :leave', [
        query('@*', animateChild())
      ])
    ]),
    trigger('easeInOut', [
      transition('void => *', [
        style({
          opacity: 0
        }),
        animate("500ms ease-in", style({
          opacity: 1
        }))
      ]),
      transition('* => void', [
        style({
          opacity: 1
        }),
        animate("500ms ease-in", style({
          opacity: 0
        }))
      ])
    ])
  ]
})
export class NewEmployeesDetailComponent implements OnInit {
  @ViewChild('employeeprefixDDL', { static: false })
  public employeeprefixDDLComponent: MatSelectComponent;

  @Input() item: NewEmployeeModel;
  @Output() closeModal = new EventEmitter<any>();

  @Input() isBasicTabVisible: boolean = false;
  @Input() isBankTabVisible: boolean = true;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("educationcontent", { static: true }) educationcontent: ElementRef;
  @ViewChild("dependentcontent", { static: true }) dependentcontent: ElementRef;

  @ViewChild('designationDDL', { static: false })
  public designationDDLComponent: MatSelectComponent;


  @ViewChild('sourceDDL', { static: false })
  public sourceDDLComponent: MatSelectComponent;

  @ViewChild('countryDDL', { static: false })
  private countryListComponent: MatSelectComponent;
  @ViewChild('stateDDL', { static: false })
  private stateListComponent: MatSelectComponent;
  @ViewChild('CityDDL', { static: false })
  private cityListComponent: MatSelectComponent;
  country: string;
  state: string;
  city: string;

  CountryData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  CityData: CommonDropdownModel[] = [];
  stateId: string;
  cityId: string;
  countryId: string;
  IsEditMode: boolean;

  step = 0;
  ageyear: number;
  agemonth: number;
  ageday: number;
  bthDate: Date;
  curDate: Date;
  yearBool: number = 0;
  editmode: number = 0;

  RoleData: any = [];
  dropdownSettings: IDropdownSettings = {};
  prefixData: any;
  genderData: CommonDropdownModel[] = [];
  submitted = false;
  empPic: ImageItem = new ImageItem();
  empSign: ImageItem = new ImageItem();
  empFinger: FingerPrintList = new FingerPrintList();
  itemBio: EmployeeBiometrics[] = []
  closeResult: string;
  boddate: string;
  module: string = "EMPLOYEE_MASTER";
  @ViewChild('departmentClinicArea', { static: false })
  public employeedDepartmentClinicAreaDetailComponent: EmployeedDepartmentClinicAreaDetailComponent;
  @ViewChild('serviceGroupActivity', { static: false })
  public employeeServiceGroupActivityDetailComponent: EmployeeServiceGroupActivityDetailComponent;
  // @ViewChild('employeeContactTableComponent', { static: false }) employeeContactTableComponent: EmployeeContactTableComponent;
  @ViewChild('employeeEducationTableComponent', { static: false }) employeeEducationTableComponent: EmployeeEducationTableComponent;
  @ViewChild('employeeDependentTableComponent', { static: false }) employeeDependentTableComponent: EmployeeDependentTableComponent;
  // @ViewChild('employeeContactDetailComponent', { static: false }) childContactDetail: EmployeeContactDetailComponent;
  @ViewChild('employeeEducationDetailComponent', { static: false }) childEduDetail: EmployeeEducationDetailComponent;
  @ViewChild('employeeDependentDetail', { static: false }) childDepDetail: EmployeeDependentDetailComponent;
  @ViewChild('dateControldob', { static: false }) dateControldob: MaskDateInputComponent;
  @ViewChild('bankDetailsComponent', { static: false }) bankDetailsComponent: BankDetailsComponent;
  @ViewChild('Month', { static: false }) month: MatTextboxComponent;
  @ViewChild('Year', { static: false }) year: MatTextboxComponent;
  @ViewChild('Day', { static: false }) day: MatTextboxComponent;
  @ViewChild('employeeSalaryDetailComponent', { static: false }) childSalaryDetail: EmployeeSalaryDetailComponent;
  @ViewChild('datecontroldoj', { static: false }) datecontroldoj: MaskDateInputComponent;
  @ViewChild('EmployeePaymentInformationComponent', { static: false }) childPaymentDetail: EmployeePaymentInformationComponent;

  countrylist: CommonDropdownModel[] = [];
  statelist: CommonDropdownModel[] = [];
  citylist: CommonDropdownModel[] = [];
  employeeProfessionalDetail: FormGroup;
  validPattern = "^[a-zA-Z ]+$";
  showHideCreateUser: boolean = false;
  requiredField: boolean = false;
  showHideCreateUserDiv: boolean = true;
  ShowFilter = true;
  showAll = false;
  empMoreInfoformGroup: FormGroup;
  disablesavebtn: boolean = true;
  employeelable: string;
  employemoreinfo: string;
  employeecontactdetail: string;
  employeeeducation: string;
  employeeprofession: string;
  employeedepartment: string;
  employeeservicedepartment: string;
  employeebiometrics: string;

  photograph_imageList: Array<ImageItem>; // image list for the photograph
  signature_imageList: Array<ImageItem>; // image list for the signature  
  photograph_imageItem: ImageItem = new ImageItem();// item image list for the photograph
  signature_imageItem: ImageItem = new ImageItem();// item image list for the signature
  imgtype: string;
  validSign: boolean = false;
  imageItem: ImageItem = new ImageItem();
  public selectedFilesTotal = 0;
  empFingerCount: number;
  imageList: Array<ImageItem>;
  isShown: boolean = false;
  ptrn: RegexModel = new RegexModel();
  deletephoto: any;
  deleteSign: any;
  dactylography: any;
  selectedtabIndex: any = 0;
  isRoleEnable: boolean = true;
  bankDetails: FormGroup;
  SalaryDetailsLabel: string;
  EmployeeSalaryModel: FormGroup; filter = new Filter();


  constructor(private router: Router,
    private route: ActivatedRoute,
    private newemployeeService: NewEmployeeService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public modalService: NgbModal,
    public datepipe: DatePipe,
    private sanitizer: DomSanitizer,
    public commonmethod: CommonMethod,
    private EmployeeDesignationService: EmployeeDesignationService,
    private ShiftMasterService: ShiftMasterService) { }

  formGroup = new FormGroup({
    Code: new FormControl(),
    EmpNumber: new FormControl(),
    EmpFirstName: new FormControl("", [Validators.required, Validators.pattern(this.validPattern)]),
    EmpMiddleName: new FormControl("", Validators.pattern(this.validPattern)),
    EmpLastName: new FormControl("", [Validators.required, Validators.pattern(this.validPattern)]),
    Pan: new FormControl(""),
    EmpDOB: new FormControl("", Validators.required),
    Status: new FormControl(null),
    Gender: new FormControl(),
    IsCreateUser: new FormControl(null),
    UserId: new FormControl(null),
    Role: new FormControl(null),
    PrefixType: new FormControl(),
    Year: new FormControl(null),
    Day: new FormControl(null),
    Month: new FormControl(null),
    Email: new FormControl(null, [
      Validators.required,
      Validators.email
    ]),
    MobileNumber: new FormControl("", [Validators.required, Validators.pattern(this.ptrn.mobile), Validators.minLength(4), Validators.maxLength(15)]),
    Designation: new FormControl(),
    work_location: new FormControl(),
    DOJoining: new FormControl(),
    Department: new FormControl(),
    PostOffice: new FormControl(),
    Street: new FormControl(),
    Location: new FormControl(),
    CountryName: new FormControl(),
    StateName: new FormControl(),
    CityName: new FormControl(),
    Pin: new FormControl(),
    Village: new FormControl(),
    source: new FormControl(),
    employeeDependentDetail: new FormGroup({
      Relationship: new FormControl(null),
      Prefix: new FormControl(null),
      GuardianFirstName: new FormControl(null),
      GuardianMiddleName: new FormControl(null),
      GuardianLastName: new FormControl(null),
      Religion: new FormControl(),
      Nationality: new FormControl(),
      MaritalStatus: new FormControl(),
      BloodGroup: new FormControl(),
      crnumber: new FormControl()
    }),
    employeeProfessionalDetail: new FormGroup({
      LevelId: new FormControl(),
      EmployeeCategoryId: new FormControl(),
      TypeId: new FormControl(),
      EmploymentStatus: new FormControl(),
      Designation: new FormControl(),
      SpecialityId: new FormControl(),
      SpecialityCategoryId: new FormControl(),
      KnownLanguages: new FormControl(),
      DOJoining: new FormControl(),
      dateOfResignation: new FormControl(),
      OfficePhoneNumber: new FormControl(),
      DisplayName: new FormControl(null),
      ExperiencInYears: new FormControl(),
      detailedExperienceAndAchievements: new FormControl(),
      ColorType: new FormControl(),
      CodeBlueStatusId: new FormControl(),
      IpdAutoVisitChargeApplicable: new FormControl(),
      DoctorChargeService: new FormControl(),
      DoctorChargeServiceName: new FormControl(),
      salaryBasedOn: new FormControl(),
      weeklyOff: new FormControl(),
      payScaleId: new FormControl(),
    }),
    bankDetails: new FormGroup({
      account_holder_name: new FormControl(),
      accounttype: new FormControl(),
      conf_account_no: new FormControl('', Validators.required),
      accountNo: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[0-9]{9,18}$/)
      ]),
      iFSCCode: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[A-Z]{4}0[A-Z0-9]{6}$/)
      ]),

      bankId: new FormControl(),
      nEFTCode: new FormControl(),
      branch: new FormControl(),
      address: new FormControl(),
      remarks: new FormControl(),
    }, {
      validators: accountMatchValidator('accountNo', 'conf_account_no')
    }),

  });

  ngbModalOptions: NgbModalOptions = {
    size: "lg"
  };

  ngOnInit() {
    this.employeelable = this.translationService.translate("Employee.EmpLabel");
    this.employemoreinfo = this.translationService.translate("Employee.EmpMoreInfo");
    this.employeecontactdetail = this.translationService.translate("Employee.EmpContactDetail");
    this.employeeeducation = this.translationService.translate("Employee.EmpEducationDetail");
    this.employeeprofession = this.translationService.translate("Employee.EmpProfessional");
    this.employeedepartment = this.translationService.translate("Employee.EmpDependent");
    // this.employeeservicedepartment = this.translationService.translate("Employee.EmpServiceDepartment");
    this.employeebiometrics = this.translationService.translate("Employee.EmpBiometrics");
    this.SalaryDetailsLabel = this.translationService.translate("NewEmployee.EmpSalaryDetail");
    /////  haredService.fetctOdataPatientPrefix("", "")
    this.sharedService.fetctOdataPatientPrefix("prefixType eq 'GEENRALPREFIX'", "id,name,displayName,applicableGender").then((response: any) => {
      this.prefixData = response.value;
      var preData = response.value.map((x: any) => ({
        id: x.id,
        name: x.name,
        displayName: x.displayName,
      }));
      this.employeeprefixDDLComponent.setDataSource(preData);
    });
    //
    this.sharedService.fetch_Enum_From_PatientService("Gender").then((response) => {
      this.genderData = response;
    });

    this.EmployeeDesignationService.fetchOdata("", "").then((response: any) => {
      // this.designationData = response.value;
      this.designationDDLComponent.setDataSource(response.value);
    });
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = 100000;


    if(this.isBankTabVisible) {
      this.ShiftMasterService
        .getShiftMaster(filter, "").then((response: any) => {
          var sourceData = response.body.map((x: any) => ({
            id: x.id,
            name: x.shiftName,
            displayName: x.shiftName,
          }));
          this.sourceDDLComponent.setDataSource(sourceData);
        });

      this.sharedService.fetctOdataCountryList("", "").then((response: any) => {
        this.countryListComponent.setDataSource(response.value);
        this.CountryData = response.value;
        if(this.IsEditMode) {
          this.item.country = this.countryId;
          this.countryListComponent.selected = this.countryId;
          if(this.countryId) {
            this.onCountrySelectedChange(this.item.country);
          }
        }
      });

      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      var userId = this.commonmethod.getTokenValue("UserId");
      this.sharedService.getUserPreference(userId).then((preferenceResponse) => {
        if(preferenceResponse) {
          var facility = preferenceResponse.facilityId;
          this.sharedService.getGeneralApplication(this.filter).then((applicationResponse) => {
            var found = applicationResponse.body.find(x => x.facilityId == facility);
            this.country = found.defaultCountryId;
            this.state = found.defaultStateId;
            this.city = found.defaultCityId;
            this.onCountrySelectedChange(this.country);
          });
        }
      });

      this.GetRoleList();
    }


    this.employeeProfessionalDetail = this.formGroup.get("employeeProfessionalDetail") as FormGroup;
    this.empMoreInfoformGroup = this.formGroup.get("employeeDependentDetail") as FormGroup;
    this.bankDetails = this.formGroup.get("bankDetails") as FormGroup;
    this.EmployeeSalaryModel = this.formGroup.get("EmployeeSalaryModel") as FormGroup;
    //this.route.params.subscribe((params) => {
    //var id = params["id"];
    var id = this.item.id;
    if(id) {
      this.editmode = 1;
      this.IsEditMode = true;
      this.showHideCreateUserDiv = false;
      this.newemployeeService.getEmployee(id).then(
        (response) => {
          this.item = response;
          // if(this.item.dob) {
          //   this.calculateage();
          // }
          if(response.bankDetails == null) {
            this.item.bankDetails = new BankDetails();
          }
          else {
            this.item.bankDetails.accountNo = response.bankDetails.accountNo;
            this.item.bankDetails.conf_account_no = response.bankDetails.conf_account_no;
            this.item.bankDetails.account_holder_name = response.bankDetails.account_holder_name;
            this.item.bankDetails.account_type = response.bankDetails.account_type;
            this.item.bankDetails.address = response.bankDetails.address;
            this.item.bankDetails.bankId = response.bankDetails.bankId;
            this.item.bankDetails.employeeId = response.bankDetails.employeeId;
            this.item.bankDetails.id = response.bankDetails.id;
            this.item.bankDetails.ifscCode = response.bankDetails.ifscCode;
          }
          var state = response.state;
          var city = response.city;



          // if(response.employeeMoreInformation == null) {
          //   this.item.employeeMoreInformation = new EmployeeMoreInformationModel();
          // } else {
          //   this.item.employeeMoreInformation.nationality = this.item.nationality;
          //   this.item.employeeMoreInformation.religion = this.item.religion;
          //   this.item.employeeMoreInformation.maritalStatus = this.item.maritalStatus;
          //   this.item.employeeMoreInformation.bloodGroup = this.item.bloodGroup;
          // }
          // if(response.employeeContactDetail == []) {
          //   this.item.employeeContactDetail = new Array<EmployeeContactDetailModel>();
          // }
          // if(response.employeeEducationDetail == []) {
          //   this.item.employeeEducationDetail = new Array<EmployeeEducationDetail>();
          // }

          if(response.employeesalarydetail == null) {
            this.item.employeesalarydetail = new Array<EmployeeSalaryModel>();
          }
          else {
            this.childSalaryDetail.setRecords(response.employeesalarydetail);
            if (response.employeesalarydetail.length > 0)
              this.childSalaryDetail.annualCTC = response.employeesalarydetail[0].annual_salary;
          }

          if(response.employeeDependentDetail == null || response.employeeDependentDetail.length == 0) {
            this.item.employeeDependentDetail = new Array<EmployeeDependentDetail>();
            this.item.employeeMoreInformation = new EmployeeMoreInformationModel();
          } else {
            let empDep = response.employeeDependentDetail.filter(f => f.guardian == true).pop();
            this.item.employeeMoreInformation = new EmployeeMoreInformationModel();
            this.item.employeeMoreInformation.relationshipPrefix = empDep.relation;
            this.item.employeeMoreInformation.prefix = empDep.prefix;
            this.item.employeeMoreInformation.firstName = empDep.firstName;
            this.item.employeeMoreInformation.middleName = empDep.middleName;
            this.item.employeeMoreInformation.lastName = empDep.lastName;
            this.item.employeeMoreInformation.crnumber = empDep.crNumber;
            this.item.employeeMoreInformation.nationality = response.nationality;
            this.item.employeeMoreInformation.religion = response.religion;
            this.item.employeeMoreInformation.maritalStatus = response.maritalStatus;
            this.item.employeeMoreInformation.bloodGroup = response.bloodGroup;
            this.item.employeeDependentDetail = response.employeeDependentDetail.filter(f => f.guardian == false);
          }

          this.item.employeeMoreInformation.crnumber = this.item.crnumber;
          if(response.employeeBiometrics == null) {
            this.item.employeeBiometrics = Array<EmployeeBiometrics>();
          }
          // if(response.employeeProfessionalDetail == null) {
          //   this.item.employeeProfessionalDetail = new EmployeeProfessionalDetail();
          // }

          // if(response.employeeProfessionalDetail.knownLanguages != null || undefined) {
          //   this.item.employeeProfessionalDetail.knownLanguages = JSON.parse(response.employeeProfessionalDetail.knownLanguages);
          // }


          this.item.work_location = response.work_location;
          this.item.date_Of_Joining = response.date_Of_Joining
          this.item.designation = response.designation;
          this.item.department = response.department;
          this.item.post_office = response.post_office;
          this.item.village = response.village;
          this.item.street = response.street;
          this.item.location = response.location;
          this.item.pincode = response.pincode;
          this.item.pan = response.pan;
          this.formGroup.patchValue({
            PrefixType: this.item.prefix,
            Gender: this.item.gender,
            Designation: this.item.designation,
            source: this.item.source,
            work_location: this.item.work_location,
          });
          if(this.isBankTabVisible) {
            this.item.country = this.countryId;
            this.countryListComponent.selected = this.countryId;
            if(this.countryId) {
              this.onCountrySelectedChange(this.item.country);
            }
            setTimeout(() => {
              this.item.country = response.countryName;
              this.state = state;
              this.stateId = state;
              this.city = city;
              this.cityId = city;
              this.onCountrySelectedChange(this.item.country);
              this.item.state = state;
              this.onStateNameSelection(state);
              this.formGroup.patchValue({
                CountryName: this.item.country,
                StateName: this.item.state,
                CityName: this.item.city,
              });
            }, 1000);
          }
          else {
            this.item.country = response.country;
            this.item.state = response.state;
            this.item.city = response.city;
            this.formGroup.patchValue({
              CountryName: this.item.country,
              StateName: this.item.state,
              CityName: this.item.city,
            });
          }
        }
      );
    } else {
      this.item = new NewEmployeeModel();
      this.item.employeeMoreInformation = new EmployeeMoreInformationModel();
      this.item.employeeContactDetail = new Array<EmployeeContactDetailModel>();
      this.item.employeesalarydetail = new Array<EmployeeSalaryModel>();
      this.item.employeeEducationDetail = new Array<EmployeeEducationDetail>();
      this.item.employeeDependentDetail = new Array<EmployeeDependentDetail>();
      this.item.employeeBiometrics = new Array<EmployeeBiometrics>();
      // this.item.employeeProfessionalDetail = new EmployeeProfessionalDetail();
      this.item.bankDetails = new BankDetails();
      this.item.fileManager = new Array<FileManagerModel>();
      this.item.employeeServiceGroupAndActivity = new Array<EmployeeServiceGroupAndActivity>();
      this.item.employeeDepartmentCaptureArea = new Array<EmployeeDepartmentCaptureArea>();
      this.item.status = "ACTIVE";
      this.IsEditMode = false;

      if(this.empFinger.Files == undefined || this.empFinger.Files == null) {
        this.empFinger.Files = new Array<ImageItem>();
      }
      if(this.empSign.ImagePath != undefined && this.empSign.ImagePath != "") {
        this.validSign = true;
      } else {
        this.validSign = false;
        this.empSign.ImagePath = "";
      }

    }
    //});

    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "item_id",
      textField: "item_text",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 10,
      allowSearchFilter: this.ShowFilter,
    };
  }


  public onCountrySelectedChange(event: string): void {
    this.item.country = event;
    this.cityListComponent.clear();
    this.stateListComponent.clear();

    this.sharedService.fetctOdataStateDataList(`CountryID eq ${event}`, "").then((response: any) => {
      this.StateData = response.value;
      this.stateListComponent.setDataSource(response.value);

      const isCountryInvalid = !this.country || this.country === "00000000-0000-0000-0000-000000000000";

      if(isCountryInvalid && !this.IsEditMode) {
        this.stateListComponent.selected = "";
      } else {
        this.item.state = this.state;
        this.onStateNameSelection(this.item.state);
      }

      if(this.IsEditMode) {
        const currRec = response.value.find((x) => x.id === this.stateId);

        if(currRec) {
          this.stateListComponent.selected = this.stateId;
          this.onStateNameSelection(this.stateId);
        } else {
          this.stateId = '';
          this.onStateNameSelection(this.stateId);
        }
      }
    });
  }

  public onStateNameSelection(id: string): void {
    this.item.state = id;
    this.cityListComponent.clear();

    this.sharedService.fetctOdataCityList(`stateid eq ${id}`, "").then((response: any) => {
      this.CityData = response.value;
      this.cityListComponent.setDataSource(response.value);

      const isStateInvalid = !this.state || this.state === "00000000-0000-0000-0000-000000000000";
      if(isStateInvalid) {
        this.cityListComponent.selected = "";
      } else {
        this.item.city = this.city;
      }

      if(this.IsEditMode) {
        const currRec = response.value.find((x) => x.id === this.cityId);
        this.cityListComponent.selected = currRec ? this.cityId : '';
      }
    });
  }

  onCitySelectedChange(id) {
    this.item.city = id;
  }

  GetRoleList(selecteRoles?: any) {
    this.sharedService.getrolelist().then((responses) => {
      var selectedItem = [];
      var data = responses as any;
      if(selecteRoles) {
        data.forEach((response, Index) => {
          if (selecteRoles.includes(response.item_id)) {
            selectedItem.push(response);
            responses.slice(Index);
          }
        });
        this.item.userRoles = selectedItem;
      }
      this.RoleData = responses;
      this.RoleData.sort((a, b) => 0 - (a.item_text > b.item_text ? -1 : 1));
    });

  };

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'EmpDOB') {
      this.item.dob = moment(datevalue).utc(true);
      this.calculateage();
    }
    if(fieldName === 'DOJoining') {
      this.item.date_Of_Joining = moment(datevalue).utc(true);
      // this.calculateage();
    }
  }

  IsCreateUserChanged(item) {
    this.item.IsCreateUser = !item.IsCreateUser;
    this.showHideCreateUser = item.IsCreateUser;
    this.requiredField = item.IsCreateUser;
    //this.formGroup.get("UserId").clearValidators();
    this.formGroup.get("Role").clearValidators();
    this.formGroup.get("Email").clearValidators();

    if(this.showHideCreateUser == true) {
      //this.formGroup.get("UserId").setValidators([Validators.required]);
      this.formGroup.get("Role").setValidators([Validators.required]);
      this.formGroup.get("Email").setValidators([Validators.required, Validators.email])
      this.isRoleEnable = false;
    } else {
      this.isRoleEnable = true;
    }
    //this.formGroup.get("UserId").updateValueAndValidity();
    this.formGroup.get("Role").updateValueAndValidity();
    this.formGroup.get("Email").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  calculateage() {
    if(this.item.dob != undefined) {
      let dob = new Date(this.item.dob);
      let currentDate = new Date();
      this.bthDate = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());
      this.curDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());

      if(this.bthDate > this.curDate) {
        this.formGroup.controls["EmpDOB"].setErrors({ 'incorrect': true });
        return;
      } else {
        this.formGroup.controls['EmpDOB'].setErrors(null);

      }
      var formated_date = this.datepipe.transform(this.item.dob, 'yyyy-MM-dd');
      var dobDate = this.commonmethod.CalculateAge(formated_date);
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
          this.year.setValue(this.ageyear);
          //this.month.setValue(0);
          //this.day.setValue(0);
        }
        // this.ageyear = dobDate[0];//for Years
        //this.agemonth = 0;//For Month
        //this.ageday = 0;//For Day
        this.yearBool = 0;
      }
      if (this.ageyear < 16 || this.ageyear > 100)
        this.validaYear(this.ageyear);

      //if (isNaN(this.agemonth)) { this.agemonth = 0; this.month.setValue(0); }
      //if (isNaN(this.ageday)) { this.ageday = 0; this.day.setValue(0); }
      if (isNaN(this.ageyear)) { this.ageyear = 0; this.year.setValue(0); }
    }
  }
  get EmpFormGroupControl() {
    return this.formGroup.controls;
  }

  onprefixSelection(event) {
    this.item.prefix = event;
    var id = event;
    if(id) {
      this.sharedService
        .getPatPrefixListSingle(id)
        .then((response) => {
          this.item.gender = response["applicableGender"];
        });
    } else {
      this.item.gender = "";
    }
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  // ondesignationSelection(event: any): void {
  //   if(event) {
  //     this.formGroup.controls['Designation'].setValue(event.id); // depends on your use-case
  //     this.item.designation = event;
  //   }
  // }

  ondesignationSelection(event: any) {
    this.item.designation = event;
  }

  onsourceSelection(event: any) {
    this.item.source = event;
  }

  ondepartmentSelection(event: any): void {
    const selectedDepartment = event?.value;
    this.formGroup.controls['EmpDepartment'].setValue(selectedDepartment);
    this.item.department = selectedDepartment; // optional: sync with item
  }


  setdob(event) {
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
    this.validaYear(parseInt(event.value));
    // this.formGroup.controls['dob'].setValidators(null);
    // this.formGroup.controls['dob'].updateValueAndValidity();
    // this.formGroup.updateValueAndValidity();
  }



  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    //this.router.navigate(["hr/employee"]);
    this.closeModal.emit();
  }
  focusOnInvalidControl(formGroup: FormGroup) {
    try {
      Object.keys(formGroup.controls).forEach((key) => {
        const controlErrors: ValidationErrors = formGroup.get(key).errors;
        if(controlErrors != null) {
          Object.keys(controlErrors).forEach((keyError) => {
            console.log('Key control: ' + key + ', keyError: ' + keyError + ', err value: ');
            if (document.getElementById(key) != undefined) {
              if (document.getElementById(key).getElementsByTagName('mat-select').length > 0)
                (<any>document.getElementById(key).getElementsByTagName('mat-select')[0]).focus()
              else if (document.getElementById(key).getElementsByTagName('gc-maskinput').length > 0)
                (<any>document.getElementById(key).getElementsByTagName('gc-maskinput')[0]).focus()
              else if (document.getElementById(key).getElementsByTagName('input').length > 1)
                (<any>document.getElementById(key).getElementsByTagName('input')[1]).focus()
              else if (document.getElementById(key).getElementsByTagName('input'))
                (<any>document.getElementById(key).getElementsByTagName('input')[0]).focus()

              throw "return";
            }
          });
        }
      });
    } catch(error) {
    }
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

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    if(this.childSalaryDetail.dataSource.length > 0) {
      const updatedValues = this.childSalaryDetail.tableForm.value.rows.map((row, index) => ({
        id: this.childSalaryDetail.dataSource[index].id,
        // id: this.item.employeesalarydetail.find(x => x.calculation_type === this.childSalaryDetail.dataSource[index].calculation_type)?.id,
        pay_scale_type_master_id: this.childSalaryDetail.dataSource[index].pay_scale_type_master_id,
        component: this.childSalaryDetail.dataSource[index].component,
        calculation_type: this.childSalaryDetail.dataSource[index].calculation_type,
        monthly: parseFloat(row.monthly),
        annually: parseFloat(row.annually),
        annual_salary: parseFloat(
          String(this.childSalaryDetail.annualCTC).replace(/[^0-9.]/g, '')
        )
      }));
      this.item.employeesalarydetail = updatedValues;
      console.log('Saved Data:', this.item.employeesalarydetail);
    }


    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    saveButton.setAttribute('disabled', true);
    try {
      this.formGroup.controls['Code'].setValue(this.item.code);
      this.item.UserId = this.item.emailAddress;
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      this.IsValidDate(this.item.dob, 'EmpDOB', "");
      if(this.item.employeeEducationDetail && this.item.employeeEducationDetail.length) {
        this.item.employeeEducationDetail.forEach(x => {
          x.startDate = new Date(x.startDate), x.endDate = new Date(x.endDate)
        });
      }

      if(this.isBankTabVisible) {
        if(this.formGroup.invalid) {
          this.logInvalidControls(this.formGroup);



          var moreInfo = this.formGroup.controls["employeeDependentDetail"] as FormGroup;

          var GuardianFirstName = moreInfo.controls["GuardianFirstName"].value;
          if(GuardianFirstName && GuardianFirstName.length > 0) {
            // this.item.employeeMoreInformation.relationshipPrefix = "";
            // this.item.employeeMoreInformation.prefix = "";
            moreInfo.get("Prefix").setValidators([Validators.required]);
            //  moreInfo.get("GuardianLastName").setValidators([Validators.required]);
            moreInfo.get("Relationship").setValidators([Validators.required]);
            moreInfo.get("Prefix").updateValueAndValidity();
            //  moreInfo.get("GuardianLastName").updateValueAndValidity();
            moreInfo.get("Relationship").updateValueAndValidity();
            moreInfo.updateValueAndValidity();
            //(button as HTMLElement).removeAttribute('disabled');
      return;
          } else {
            // moreInfo.get("Prefix").setValidators(null);
            moreInfo.updateValueAndValidity();
          }
          console.log(this.formGroup);
          if(this.formGroup.invalid) {
            (button as HTMLElement).removeAttribute('disabled');
            (button as HTMLElement).removeAttribute('disabled');
      return;
          }
        }
      }
      if(this.editmode === 0 && this.item.IsCreateUser == true) {
        var roleids = this.item.roleIds;
        roleids = this.item.userRoles.map((a) => { return a.item_id; });
      }
      // this.item.employeeProfessionalDetail = null;
      // if (!this.item.employeeMoreInformation.relationshipPrefix)
      //   this.item.employeeMoreInformation.relationshipPrefix = "00000000-0000-0000-0000-000000000000";
      // if (!this.item.employeeMoreInformation.prefix)
      //   this.item.employeeMoreInformation.prefix = "00000000-0000-0000-0000-000000000000";

      let bthDate = new Date(this.item.dob);
      let crtDate = new Date();

      // if(crtDate >= bthDate) {
      //   this.formGroup.controls["EmpDOB"].setErrors(null);

      // } else {
      //   this.formGroup.controls["EmpDOB"].setErrors({ 'incorrect': true });
      //   (button as HTMLElement).removeAttribute('disabled');
      //   (button as HTMLElement).removeAttribute('disabled');
      //   return;
      // }
      // let DOJoining = new Date(this.item.employeeProfessionalDetail.dateOfJoining);
      // let dateOfResignation = new Date(this.item.employeeProfessionalDetail.dateOfResignation);

      // if(DOJoining > dateOfResignation) {
      //   this.formValidationService.showFailerToast(this.translationService.translate("EmployeeProfessional.dateOfResignationDOJoining"));
      //   (button as HTMLElement).removeAttribute('disabled');
      //   (button as HTMLElement).removeAttribute('disabled');
      //   return;
      // }

      console.log(this.empPic);



      //}
      // if(this.itemBio.length > 0) {
      //   this.item.employeeBiometrics = this.itemBio;
      //   if(this.deletephoto) {
      //     var photo = this.item.employeeBiometrics.find(x => x.biometricsType.toLowerCase() == "picture");
      //     if(photo) {
      //       var updatepath = "{\"Files\":[],\"Added\":null,\"Delete\":null}";
      //       photo.filePath = updatepath;
      //     }
      //   }
      //   if(this.deleteSign) {
      //     var signature = this.item.employeeBiometrics.find(x => x.biometricsType.toLowerCase() == "signature");
      //     if(signature) {
      //       var updatepath = "{\"Files\":[],\"Added\":null,\"Delete\":null}";
      //       signature.filePath = updatepath;
      //     }

      //   }
      //   if(this.dactylography) {
      //     var fingerprint = this.item.employeeBiometrics.find(x => x.biometricsType.toLowerCase() == "fingerprint");
      //     if(fingerprint) {
      //       var updatepath = "{\"Files\":[],\"Added\":null,\"Delete\":null}";
      //       fingerprint.filePath = updatepath;
      //     }

      //   }
      // if(this.item.employeeBiometrics && this.item.employeeBiometrics.length > 1) {
      //   var fingureprint = this.item.employeeBiometrics.find(x => x.biometricsType.toLowerCase() == "fingerprint");
      //   if(fingureprint) {
      //     var fingurprintdata = JSON.parse(fingureprint.filePath);
      //     if(fingurprintdata.Files.length < 3 && fingurprintdata.Files.length > 0) {
      //       //if(fingurprintdata.fingureprintCount <= 1 && fingurprintdata.fingureprintCount < 0) {
      //       this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.imageselect"));
      //       (button as HTMLElement).removeAttribute('disabled');
      //       return;
      //     }
      //   }
      // }
      // }
      // if(this.employeedDepartmentClinicAreaDetailComponent != undefined) {
      //   this.item.employeeDepartmentCaptureArea = this.employeedDepartmentClinicAreaDetailComponent.getData();
      // }
      // if(this.employeeServiceGroupActivityDetailComponent != undefined) {
      //   this.item.employeeServiceGroupAndActivity = this.employeeServiceGroupActivityDetailComponent.getData();
      // }
      // if(this.item.employeeMoreInformation != null) {
      //   this.item.nationality = this.item.employeeMoreInformation.nationality;
      //   this.item.religion = this.item.employeeMoreInformation.religion;
      //   this.item.maritalStatus = this.item.employeeMoreInformation.maritalStatus;
      //   this.item.bloodGroup = this.item.employeeMoreInformation.bloodGroup;
      //   let obj = new EmployeeDependentDetail();
      //   obj.firstName = this.item.employeeMoreInformation.firstName;
      //   obj.middleName = this.item.employeeMoreInformation.middleName;
      //   obj.lastName = this.item.employeeMoreInformation.lastName;
      //   obj.relation = this.item.employeeMoreInformation.relationshipPrefix;
      //   obj.prefix = this.item.employeeMoreInformation.prefix;
      //   // if (this.item.employeeMoreInformation.crnumber)
      //   //   obj.cRNumber = this.item.employeeMoreInformation.crnumber;
      //   // else
      //   obj.crNumber = "";
      //   obj.guardian = true;
      //   this.item.employeeDependentDetail.push(obj);
      // }
      // if(this.item.prefix === "") {
      //   this.item.prefix = "00000000-0000-0000-0000-000000000000";
      // }

      // if(this.item.employeeProfessionalDetail.knownLanguages) {
      //   if(this.item.employeeProfessionalDetail.knownLanguages.length > 0) {
      //     this.item.employeeProfessionalDetail.knownLanguages = JSON.stringify(
      //       this.item.employeeProfessionalDetail.knownLanguages);
      //   }
      //   else {
      //     this.item.employeeProfessionalDetail.knownLanguages = JSON.stringify("");
      //   }
      // }
      // else {
      //   this.item.employeeProfessionalDetail.knownLanguages = JSON.stringify("");
      // }

      // if (this.item.employeeMoreInformation.crnumber)
      //   this.item.employeeMoreInformation.crnumber = this.item.employeeMoreInformation.crnumber["name"];
      // else
      //   this.item.employeeMoreInformation.crnumber = "";

      // this.item.crnumber = this.item.employeeMoreInformation.crnumber;

      // if(this.item.employeeProfessionalDetail.reportingAuthorityId && this.item.employeeProfessionalDetail.reportingAuthorityId["displayName"]) {
      //   this.item.employeeProfessionalDetail.reportingAuthorityId = this.item.employeeProfessionalDetail.reportingAuthorityId["displayName"];
      // }


      if(this.item.id) {
        this.newemployeeService.update(this.item, this.item.id).then(() => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
          this.backToList();
          (button as HTMLElement).removeAttribute('disabled');
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.newemployeeService.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
            this.backToList();
            (button as HTMLElement).removeAttribute('disabled');
          },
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

  // onNewRowAddinDetail() {
  //   this.employeeContactTableComponent.tableComponent.refresh();
  // }

  onNewRowEducationAddClick() {
    this.employeeEducationTableComponent.tableComponent.refresh();
  }

  onNewRowDependentAddClick() {
    this.employeeDependentTableComponent.tableComponent.refresh();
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

  // public openContact(content, editrow) {
  //   if(editrow == undefined) {
  //     this.item.employeeContactDetail.forEach(element => {
  //       element.iseditmode = false;
  //     });
  //   }
  //   this.childContactDetail.itemcontact = new EmployeeContactDetailModel();
  //   this.childContactDetail.showDataOnForm();

  // }

  public openEducation(educationcontent, editrow) {
    if(editrow == undefined) {
      this.disablesavebtn = true;
      this.item.employeeEducationDetail.forEach(element => {
        element.iseditmode = false;
      });
    } else {
      this.disablesavebtn = false;
    }

    this.childEduDetail.itemEdu = new EmployeeEducationDetail();
    this.childEduDetail.showDataOnForm();

    /*const modal = this.modalService.open(educationcontent, this.ngbModalOptions);
    modal.result.then(() => { }, () => {
      this.childEduDetail.itemEdu = new EmployeeEducationDetail();
    });*/
  }


  public openSalaryDetails(salarycontent, editrow) {
    if(editrow == undefined) {
      this.disablesavebtn = true;
      this.item.employeesalarydetail.forEach(element => {
        element.iseditmode = false;
      });
    } else {
      this.disablesavebtn = false;
    }

    this.childSalaryDetail.itemsalary = new EmployeeSalaryModel();
    this.childSalaryDetail.showDataOnForm();
  }

  public openDependent(dependentcontent, editrow) {
    if(editrow == undefined) {
      this.disablesavebtn = true;
      this.item.employeeDependentDetail.forEach(element => {
        element.iseditmode = false;
      });
    } else {
      this.disablesavebtn = false;
    }

    this.childDepDetail.itemDependent = new EmployeeDependentDetail();
    this.childDepDetail.showDataOnForm();
    /*const modal = this.modalService.open(dependentcontent, this.ngbModalOptions);
    modal.result.then(() => { }, () => {
      this.childDepDetail.itemDependent = new EmployeeDependentDetail();
    });*/
  }

  // onContactDetailEdit(event: any) {
  //   this.openContact(this.content, event);
  // }


  onSalaryDetailEdit(event: any) {
    this.openSalaryDetails(this.content, event);
  }

  onEducationDetailEdit(event: any) {
    this.openEducation(this.educationcontent, event);
  }

  onDependentDetailEdit(event: any) {
    this.openDependent(this.dependentcontent, event);
  }

  onCrNumberCallDetail(event: any) {
    let obj = event;
    if(obj.patregi != null) {
      this.item.firstName = obj.patregi.firstName;
      this.item.middleName = obj.patregi.middleName;
      this.item.lastName = obj.patregi.lastName;
      this.item.dob = obj.patregi.dob;
      this.item.prefix = obj.patregi.patientprefixId;
      this.item.gender = obj.patregi.gender;
      this.calculateage();
    }

    if(obj.patientGuardianDetails != null) {
      this.item.employeeMoreInformation.firstName = obj.patientGuardianDetails.guardianFirstName;
      this.item.employeeMoreInformation.middleName = obj.patientGuardianDetails.guardianMiddleName;
      this.item.employeeMoreInformation.lastName = obj.patientGuardianDetails.guardianLastName;
      this.item.employeeMoreInformation.prefix = obj.patientGuardianDetails.guardianPrefixId;
      //this.item.employeeMoreInformation.relationshipPrefix = obj.patientGuardianDetails.;
    }

    if(obj.patientPersonalInfo != null) {
      this.item.employeeMoreInformation.nationality = obj.patientPersonalInfo.nationalityId
      this.item.employeeMoreInformation.religion = obj.patientPersonalInfo.religionId;
      this.item.employeeMoreInformation.maritalStatus = obj.patientPersonalInfo.maritalStatusId;
    }

    if(obj.patientContactDetail != null) {
      let objContact = new EmployeeContactDetailModel();
      objContact.contactType = obj.patientContactDetail.contactType; //???
      objContact.residentType = obj.patientContactDetail.residentType;
      objContact.houseNo = obj.patientContactDetail.houseNumber;
      objContact.street = obj.patientContactDetail.street;
      objContact.location = obj.patientContactDetail.location;
      objContact.city = obj.patientContactDetail.cityId;
      objContact.district = obj.patientContactDetail.districtId;
      objContact.state = obj.patientContactDetail.stateId;
      objContact.country = obj.patientContactDetail.countryId;
      objContact.pincode = obj.patientContactDetail.pincode;
      objContact.postOffice = obj.patientContactDetail.postOffice;
      objContact.landlinePhone = obj.patientContactDetail.landHomePhoneNo;
      objContact.mobilePhone = ''; //obj.patientContactDetail.mobileNo;
      objContact.emailAddress = ''; //obj.patientContactDetail.emailId;
      this.item.employeeContactDetail.push(objContact);
    }

    if(obj.patientPhotographDetail != null) {
      this.empPic.ImageName = obj.patientPhotographDetail.imageName;
      this.empPic.ImagePath = obj.patientPhotographDetail.imagePath;
      this.empPic.Imgbase64 = obj.patientPhotographDetail.imgbase64;
    }

    if(obj.patientSignatureDetail != null) {
      this.empSign.ImageName = obj.patientSignatureDetail.imageName;
      this.empSign.ImagePath = obj.patientSignatureDetail.imagePath;
      this.empSign.Imgbase64 = obj.patientSignatureDetail.imgbase64;
    }

    if(obj.patientFingerPrintDetail != null && obj.patientFingerPrintDetail.imageList.length > 0) {
      this.empFinger.Files = new Array<ImageItem>();
      obj.patientFingerPrintDetail.imageList.forEach(element => {
        let imgItem = new ImageItem();
        imgItem.DisplayName = element.displayName;
        imgItem.ImageName = element.imageName;
        imgItem.ImagePath = element.imagePath;
        imgItem.Imgbase64 = element.imgbase64;
        this.empFinger.Files.push(imgItem);
      });
    }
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
  ongenderSelection(id) {
    this.item.gender = id;
    if(this.item.prefix == "" || this.item.prefix == undefined) {
      var data = this.prefixData.filter(x => x.applicableGender == id);
      this.employeeprefixDDLComponent.setDataSource(data);
    }

  }

  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      // invalid character, prevent input
      event.preventDefault();
    }
  }

  focusOutFunction(event, fcName) {
    if(event.target.value.length > 0) {
      //this.IsValidDate(event.target.value, fcName);
    }
  }

  // IsValidDate(inputDate, fcName) {
  //   var date = Date.parse(inputDate);
  //   let date2 = new Date();
  //   this.boddate = inputDate;
  //   //// let ddate = new Date(dd[1] + "/" + dd[0] + "/" + dd[2]);
  //   if (isNaN(date)) {
  //     this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
  //   } else {

  //     let ddate;
  //     if (typeof (inputDate) != "object") {
  //       let dd = this.boddate.split("/");
  //       var d = dd[1] + "/" + dd[0] + "/" + dd[2];
  //       ddate = new Date(d);

  //     } else {
  //       ddate = new Date(inputDate);
  //       var date = Date.parse(inputDate);
  //     }
  //     if ((new Date(ddate).getFullYear().toString().length != 4) || (ddate >= date2 && fcName == "EmpDOB")) {
  //       this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
  //     } else {
  //       this.formGroup.controls[fcName].setErrors(null);
  //       this.calculateage()
  //     }

  //   }
  // }

  IsValidDate(inputDate, fcName, fgName) {
    try {
      var dateobj = moment(inputDate);
      if(fcName === 'EmpDOB') {
        if (dateobj.isValid() === false) {
          this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
        }
        var today = moment();
        var dobDate = moment(inputDate);
        if (today.diff(dobDate) <= 0) {
          this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
        }

        if (fcName === 'EmpDOB' && dateobj.isValid() === true) {
          this.calculateage()
        }
      } else {
        if(inputDate != "Invalid date" && inputDate != undefined && inputDate != "") {
          const fg = this.formGroup.get(fgName) as FormGroup;

          if (dateobj.isValid() === false) {
            fg.controls[fcName].setErrors({ 'incorrect': true });
          }
        }
        if (dateobj.isValid() === false) {
          const fg = this.formGroup.get(fgName) as FormGroup;
          fg.controls[fcName].setErrors({ 'incorrect': true });
        } else {
          const fg = this.formGroup.get(fgName) as FormGroup;
          fg.controls[fcName].setErrors(null);
        }
      }
    } catch { }
  }

  // IsValidDateAll(inputDate, fcName, fgName) {
  //   this.boddate = inputDate;
  //   let dd = this.boddate.split("/");
  //   var d = dd[1] + "/" + dd[0] + "/" + dd[2];
  //   // let ddate = new Date(d);
  //   var date = Date.parse(d);
  //   let ddate = new Date(d);
  //   let date2 = new Date();

  //   if (isNaN(date)) {
  //     const fg = this.formGroup.get(fgName) as FormGroup;

  //     fg.controls[fcName].setErrors({ 'incorrect': true });
  //     //   this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
  //   } else {

  //     if ((new Date(inputDate).getFullYear().toString().length != 4) || (ddate >= date2 && fcName == "dob")) {
  //       const fg = this.formGroup.get(fgName) as FormGroup;

  //       fg.controls[fcName].setErrors({ 'incorrect': true });
  //       //  this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
  //     } else {
  //       const fg = this.formGroup.get(fgName) as FormGroup;

  //       fg.controls[fcName].setErrors(null);
  //       ///  this.formGroup.controls[fcName].setErrors(null);
  //       this.calculateage()
  //     }

  //   }
  // }

  setClass(values: any) {
    this.item.roleIds = values;
    this.item.userRoles = values;
    if(this.item.userRoles != undefined && this.item.userRoles.length > 0 || this.item.IsCreateUser == true) {
      this.requiredField = true;
      return 'validField';
    }
    else if(this.submitted == true) {
      this.requiredField = false;
      return 'invalidField'
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  validaYear(Years) {
    if (Years < 16 || Years >= 100)
      this.formGroup.controls["EmpDOB"].setErrors({ 'CustomError': true });
    else
      this.formGroup.controls["EmpDOB"].setErrors(null);
    this.formGroup.updateValueAndValidity();
  }

  // Photograph picked method
  public photographPicked(event, imgtype) {
    this.photograph_imageList = new Array<ImageItem>();
    this.imgtype = imgtype;
    let fileList: FileList = event.target.files;
    if(fileList.length > 0) {
      for(let index = 0; index < fileList.length; index++) {
        //this.imageItem = new ImageItem();
        const file: File = fileList[index];
        this.photograph_handleInputChange(file); //turn into base64
        this.photograph_imageList.push(this.photograph_imageItem);
      }
      if (imgtype == "sign")
        this.validSign = true;
    }
  }

  // signature picked method
  public signaturePicked(event, imgtype) {
    this.signature_imageList = new Array<ImageItem>();
    this.imgtype = imgtype;
    let fileList: FileList = event.target.files;
    if(fileList.length > 0) {
      for(let index = 0; index < fileList.length; index++) {
        //this.imageItem = new ImageItem();
        const file: File = fileList[index];
        this.signature_handleInputChange(file); //turn into base64
        this.signature_imageList.push(this.signature_imageItem);
      }
      if (imgtype == "sign")
        this.validSign = true;
    }
  }

  public picked(event, imgtype) {
    this.imageList = new Array<ImageItem>();
    this.imgtype = imgtype;
    let fileList: FileList = event.target.files;
    let variylength = fileList.length + this.selectedFilesTotal;
    if(this.item.id && this.empFinger && this.empFinger.Files && this.empFinger.Files.length > 0) {
      variylength = fileList.length + this.empFinger.Files.length;
    }
    if(fileList.length > 3 || variylength > 3) {
      this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.multipleimage"));
      return;
    }
    if(fileList.length > 0 && variylength <= 3) {
      this.empFingerCount = variylength;
      this.selectedFilesTotal += fileList.length;
      for(let index = 0; index < fileList.length; index++) {
        //this.imageItem = new ImageItem();
        const file: File = fileList[index];
        this.handleInputChange(file); //turn into base64
        this.imageList.push(this.imageItem);
      }
    }
  }

  // handleInputChange for photograph
  photograph_handleInputChange(files: File) {
    var file = files;

    var pattern = /image-*/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      //this.imageItem.isPicked = true;
      this.photograph_imageItem.ImagePath = reader.result;
      this.photograph_imageItem.ImageName = files.name;
    };
    reader.readAsDataURL(file);
  }


  // handleInputChange for signature
  signature_handleInputChange(files: File) {
    var file = files;

    var pattern = /image-*/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      //this.imageItem.isPicked = true;
      this.signature_imageItem.ImagePath = reader.result;
      this.signature_imageItem.ImageName = files.name;
    };
    reader.readAsDataURL(file);
  }

  handleInputChange(files: File) {
    var file = files;

    var pattern = /image-*/;
    var reader = new FileReader();
    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.imageItem.ImagePath = reader.result;
      this.imageItem.ImageName = files.name;
    };
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.imageItem.Imgbase64 = base64result;
    if(this.imgtype == "photo") {
      this.photograph_imageItem.Imgbase64 = base64result;

      this.empPic.ImageName = this.photograph_imageList[0].ImageName;
      this.empPic.ImagePath = this.photograph_imageList[0].ImagePath;
      this.empPic.Imgbase64 = this.photograph_imageList[0].Imgbase64;
    } else if(this.imgtype == "sign") {
      this.signature_imageItem.Imgbase64 = base64result;

      this.empSign.ImageName = this.signature_imageList[0].ImageName;
      this.empSign.ImagePath = this.signature_imageList[0].ImagePath;
      this.empSign.Imgbase64 = this.signature_imageList[0].Imgbase64;
    } else if(this.imgtype == "fingerprint") {
      let imageItem = new ImageItem();
      imageItem.ImageName = this.imageItem.ImageName;
      imageItem.ImagePath = this.imageItem.ImagePath;
      imageItem.Imgbase64 = base64result;
      this.empFinger.flagForAddedOrRemove = true;
      this.empFinger.fingureprintCount = this.empFingerCount;
      this.empFinger.Files.push(imageItem);
    }
  }

  public getImage(base64data: string): SafeUrl {
    return this.sanitizer.bypassSecurityTrustUrl(base64data);
  }

  deletephotoimage(param, variable) {
    if(param == 'photo') {
      this.empPic.ImagePath = "";
      this.empPic.Imgbase64 = "";
      variable.value = "";
      this.deletephoto = true;
      // after photograph image deletion remove its name
      // this.photograph_imageItem.ImageName = ""
      // this.item.employeeBiometrics=
    }
    else if(param == 'sign') {
      this.empSign.ImagePath = "";
      this.empSign.Imgbase64 = "";
      variable.value = "";
      this.validSign = false;
      // after signature image deletion remove its name
      this.deleteSign = true;
    }
  }

  public deleteimage(item: ImageItem, index: number, fingerprintvariable) {
    this.selectedFilesTotal = this.selectedFilesTotal - 1;
    if ((typeof (item.ImagePath)) != "string") {
      item.ImagePath = item.ImagePath.changingThisBreaksApplicationSecurity;
    }
    if(this.empFinger.Delete == null || this.empFinger.Delete == undefined) {
      this.empFinger.Delete = [];
    }
    this.empFinger.flagForAddedOrRemove = true;
    this.empFinger.Delete.push(item);
    this.empFinger.Files.splice(index, 1);
    fingerprintvariable.value = ""
  }


  showMoreInfo() {
    this.isShown = !this.isShown;
  }

  logInvalidControls(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(controlName => {
      const control = formGroup.get(controlName);
      if(control && control.invalid) {
        console.warn(`❌ Invalid field: ${controlName}`, control.errors);
      }
    });
  }

}

export function accountMatchValidator(accountKey: string, confirmKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const account = group.get(accountKey)?.value;
    const confirm = group.get(confirmKey)?.value;

    if(account !== confirm) {
      group.get(confirmKey)?.setErrors({ mismatch: true });
    } else {
      const errors = group.get(confirmKey)?.errors;
      if(errors) {
        delete errors['mismatch'];
        if (Object.keys(errors).length === 0) {
          group.get(confirmKey)?.setErrors(null);
        } else {
          group.get(confirmKey)?.setErrors(errors);
        }
      }
    }
    return null;
  };
}