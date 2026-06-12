import { DatePipe } from "@angular/common";
import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
  ViewChildren,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { DomSanitizer } from "@angular/platform-browser";
import {
  NgbModal,
  NgbModalRef,
  NgbTypeahead,
} from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  PaymentService,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, of, Subject } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  tap,
  switchMap,
  catchError,
  merge,
  count,
} from "rxjs/operators";
import { PatientSearchModel } from "../../models/patient-search-model";
import { PatientInfoService } from "../../services/patient-info-service";
import { PatientprefixService } from "../../services/patientprefix-service";
import { PatientregistrationService } from "../../services/patientregistration-service";
import { SharedService } from "../../services/shared.service";
import moment from "moment";
import jwt_decode from "jwt-decode";
import { PatientpersonalidentificationdetailsModel } from "../../models/patientpersonalidentificationdetails-model";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "psa-patientinfo-search",
  templateUrl: "./patientinfo-search.component.html",
  styleUrls: ["./patientinfo-search.component.scss"],
})
export class PatientinfoSearchComponent implements OnInit {
  @ViewChild("VisitNumberComponent", { static: false })
  public VisitNumberComponent: MatSelectComponent;
  @ViewChild("visitTypeId", { static: false })
  public visitTypeIdComponent: MatSelectComponent;
  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;
  @ViewChild('instance', { static: false }) searchInput: ElementRef;

  @Input() item: any;
  @Input() text: string;
  @Input() IsVisibilityVisit: boolean = true;
  @Input() isShowPreperBy: boolean = false;
  @Input() IsVisibilityCRVisit: boolean;
  @Input() IsLoadAppointmentList: boolean = false;
  @Input() IsVisibilitySelectPatient: boolean;
  @Input() HideVisibilityAddPatient: boolean;
  @Input() canDisable: boolean;
  @Input() IsDisabledvisitNumberId: boolean = false;
  @Input() IsDisabledVisitTypeId: boolean = false;
  @Input() autoselectedvisitnumber: boolean = true;
  @Input() EmployeeId: string;
  @Input() isRemoveInvioce: boolean = false;
  @Input() visitType: string;
  @Input() patientType: string = "OPD";
  @Input() admissionStatus: string;
  organizationsTypeData: any;
  organizationName: any;
  @Input() isAppointment: boolean = false;
  @Input() fromDate: Date;
  @Input() toDate: Date;
  @Input() hideOrderNumber: boolean = false;


  @Input() patientInfoHide: boolean = true;
  @Input() selectedAppointmentDate: string;
  @Input() selectedAppointmentTime: string;
  saveUnregisterPatient: boolean;

  public disablesearchcomponent: boolean = false;
  public appointmentListDataByPatient: any = [];

  @Output() CallBackPatientInfo = new EventEmitter<any>();
  @Output() CallBackGetVisitNumber = new EventEmitter<any>();
  @Output() CallBackGetCrNo = new EventEmitter<any>();
  @Output() CallBackGetPatientId = new EventEmitter<any>();
  @Output() ClearData = new EventEmitter<any>();
  @Output() getPateintClick = new EventEmitter<any>();
  @Output() orderNumberChange = new EventEmitter<string>();
  @Output() CallBackPrepareById = new EventEmitter<string>();


  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  formGroup = new FormGroup({
    MotherCrNo: new FormControl(null),
    VisitNumber: new FormControl(null),
    VisitTypeId: new FormControl(null),
    orderNumber: new FormControl(null),
    prepareById: new FormControl(null)
  });
  submitted = false;
  modalReference: any;
  visitTypeData: CommonDropdownModel[] = [];
  visitNumberData: CommonDropdownModel[] = [];
  GenderData: CommonDropdownModel[] = [];
  @Input() consultingdoctorData: CommonDropdownModel[] = [];
  prefixData: CommonDropdownModel[] = [];
  filterData: PatientSearchModel[] = [];
  OrganisationData: any;
  serviceId: string;
  patientMotherCrNo: string;
  motherCrNumber: string;
  private timer: any;
  isApiInProgress: boolean = false;
  generalorderno: boolean = false;
  generalpreparedby: boolean = false;
  OrderNoConfiugration: boolean = false;
  selfOrgnisationData: any;
  personalidentification: PatientpersonalidentificationdetailsModel;
  isTariff: boolean = false;
  employeeList: CommonDropdownModel[] = [];

  constructor(
    public translationService: ResourceTranslationService,
    private patientinfoservice: PatientInfoService,
    public modalService: NgbModal,
    public patientregistrationservice: PatientregistrationService,
    public datepipe: DatePipe,
    public sanitizer: DomSanitizer,
    public commonmethod: CommonMethod,
    private sharedservice: SharedService,
    private patientinprefixservice: PatientprefixService,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
    private datePipe: DatePipe,
    private paymentService: PaymentService,
  ) { }

  async ngOnInit() {
    console.log('PatientinfoSearchComponent initialized', { 
      text: this.text, 
      isAppointment: this.isAppointment,
      disablesearchcomponent: this.disablesearchcomponent 
    });
    
    if (!this.item) {
      this.item = {};
    }

    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);

    if (!this.item.userId) {
      this.item.userId = this.commonmethod.getTokenValue("UserId");
    }


    if (this.selectedAppointmentDate || this.selectedAppointmentTime) {
      if (this.selectedAppointmentDate && this.item && !this.item.appointmentDate) {
        this.item.appointmentDate = this.selectedAppointmentDate;
      }
      if (this.selectedAppointmentTime && this.item && !this.item.startTime) {
        this.item.startTime = this.selectedAppointmentTime;
      }
    }


    if (this.item.userId) {
      var systemsetting = await this.sharedservice.getSystemSetting(this.item.userId);
      if (systemsetting) {
        this.item.facilityId = systemsetting.facilityId;

        if (this.item.facilityId) {
          var generalResult = await this.sharedservice.getApplicationConfigurationList("facilityId eq " + this.item.facilityId, "showOrederNo,showPreparedBy,saveUnregisterPatient");
          this.generalorderno = generalResult[0]?.ShowOrederNo;
          this.generalpreparedby = generalResult[0]?.ShowPreparedBy;
          this.OrderNoConfiugration = this.generalorderno;
          this.saveUnregisterPatient = generalResult[0]?.SaveUnregisterPatient;
        }
      }
    }


    this.BindMasterData().then(() => {
      setTimeout(() => this.syncVisitTypeAndVisitNumberFromItem(), 0);
      //this.item.visitTypeId = "OUTPATIENT";
      // if(this.visitType == 'Admission') {
      //   this.item.visitTypeId = "INPATIENT";
      //   this.IsDisabledVisitTypeId = true;
      // } else {
      //   if (!this.item.visitTypeId)
      //     this.item.visitTypeId = "OUTPATIENT";
      // }
      console.log("Invoice Item: -", this.item);
      if (this.item != undefined && this.item.motherCrNo != undefined) {
        this.getDataBYCrNo(this.item.motherCrNo);
      }
    });

    this.IsDisabledVisitTypeId = true;
    this.sharedservice.getorganizations("", "").then((response: any) => {
      this.organizationsTypeData = response.value;
    });

    if (
      this.consultingdoctorData == null ||
      this.consultingdoctorData == undefined ||
      this.consultingdoctorData.length <= 0
    ) {
      this.sharedservice.geConsultingDoctorList().then((response) => {
        this.consultingdoctorData = response;
      });
    }

    if (!this.EmployeeId)
      this.EmployeeId = this.commonmethod.getTokenValue("employeeId");
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      /*    if(this.isApiInProgress) {
           reject('API already in progress');
           return;
         }
         this.isApiInProgress = true; */
      /*   SwalLoaderUtility.showLoader(); */
      let current = this;
      if (
        !current.visitTypeData ||
        current.visitTypeData.length == 0 ||
        !current.GenderData ||
        current.GenderData.length == 0 ||
        !current.employeeList ||
        current.employeeList.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.patientregistrationservice.fetch_Enum("ApplicableVisitType"),
          this.patientregistrationservice.fetch_Enum("Gender"),
          this.sharedservice.getTechnicianlist('DOCTOR', '723a3b76-2bf2-478e-bfa6-af2dafeddfb1'),
        ]).then(function (response: any) {
          current.visitTypeData = response[0];
          current.GenderData = response[1];
          current.employeeList = response[2];
          /* SwalLoaderUtility.hideLoader(); */
          /*   this.isApiInProgress = false; */
          resolve();
        });
      } else {
        /*  SwalLoaderUtility.hideLoader(); */
        /*   this.isApiInProgress = false; */
        resolve();
      }
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  /**
   * Keeps VisitType / VisitNumber reactive controls and gc-mat-select `selected`
   * in sync with `item` after async loads (e.g. DWB / SOAP notes route defaults).
   */
  public syncVisitTypeAndVisitNumberFromItem(): void {
    if (!this.item) {
      return;
    }
    const vt = this.item.visitTypeId;
    const vn = this.item.visitNumberId;
    if (vt != null && vt !== "") {
      this.formGroup.get("VisitTypeId")?.patchValue(vt, { emitEvent: false });
      if (this.visitTypeIdComponent) {
        this.visitTypeIdComponent.selected = vt;
      }
    }
    if (vn != null && vn !== "") {
      const inList = this.visitNumberData?.some(
        (x) => String(x.id) === String(vn),
      );
      if (inList) {
        this.formGroup.get("VisitNumber")?.patchValue(vn, { emitEvent: false });
        if (this.VisitNumberComponent) {
          this.VisitNumberComponent.selected = vn;
        }
      } else if ((this.visitNumberData?.length ?? 0) > 0) {
        // Only clear when the dropdown is populated but the value is not valid — avoid wiping async-patched visit codes before the list loads.
        this.item.visitNumberId = null;
        this.formGroup.get("VisitNumber")?.patchValue(null, { emitEvent: false });
        if (this.VisitNumberComponent) {
          this.VisitNumberComponent.selected = "";
          this.VisitNumberComponent.setDataSource(this.visitNumberData ?? []);
        }
      }
    }
  }

  // formatter(value: any) {
  //   if (value.name)
  //     return value.name;
  //   return value;
  // }

  formatter = (x: {
    name: string;
    dob: any;
    gender: string;
    code: string;
    city: string;
    mobileNo: string;
  }) => x;

  search = (text$: Observable<string>) => {
    return text$.pipe(
      debounceTime(200),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(),
      switchMap((term) =>
        this.patientType != "WalkIn"
          ? term === "" || term.toString().length < 3
            ? []
            : this.filterSearch(
              term,
              this.patientType,
              this.admissionStatus,
            ).then((res) => {
              this.searching = false;
              this.searchFailed = true;

              if (this.filterData.length > 0) {
                this.searchFailed = false;
              }
              return this.filterData;
            })
          : [],
      ),
    );
  };

  onOrderNumberChange(event) {
    this.item.orderNumber = event?.value;
    this.formGroup.controls["orderNumber"].setValue(event?.value);
    this.orderNumberChange.emit(event?.value);
  }

  // search = (text$: Observable<string>) => {
  //   return text$.pipe(
  //     debounceTime(200),
  //     distinctUntilChanged(),
  //     merge(this.focus$),
  //     tap(),
  //     switchMap((term) =>
  //       this.patientType == "WalkIn" && (term === "" || term.toString().length < 3)
  //         ? []
  //         : this.filterSearch(term, this.patientType, this.admissionStatus).then((res) => {
  //           this.searching = false;
  //           this.searchFailed = true;

  //           if (this.filterData.length > 0) {
  //             this.searchFailed = false;
  //           }
  //           return this.filterData;
  //         })

  //     )
  //   );
  // };

  private filterSearch(param, patientType, admissionStatus): Promise<void> {
    this.searching = true;
    return new Promise((resolve, reject) => {
      let current = this;
      current.filterData = [];

      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getstatetvisecityList("", ""),
        this.patientinfoservice.search(param, patientType, admissionStatus),
        this.sharedservice.getIdentificationType("", ""),
      ]).then(function (response: any) {
        const ClassList = response[0].value;
        const patientData = response[1];
        const identificationData = response[2].value;

        patientData.forEach((element) => {
          element.dob = current.commonmethod.CalculateAgeGender(
            element.dob,
            element.gender,
            false,
          );
          const citys = ClassList.find((x) => x.id === element.cityId);
          if (citys) {
            element.city = citys.displayName;
          }
          const identificationNameFound = identificationData.find(
            (x) => x.id == element.identificationTypeId,
          );
          if (element.identificationNo != null && identificationNameFound) {
            element.identificationTypeName =
              identificationNameFound.displayName;
          } else {
            if (!identificationNameFound) {
              element.identificationNo = null;
            } else {
              element.identificationTypeName = null;
            }
          }
        });
        current.filterData = patientData;
        resolve();
      });
    });
  }

  public onMothercrnochange(event) {
    var id = event.item.code;
    this.item.motherCrNo = id;
    this.motherCrNumber = event.item.name;
    if (!this.item.visitTypeId && this.text == "Invoice") {
      this.item.visitTypeId = "OUTPATIENT";
    }

    this.getDataBYCrNo(id).then(() => {
      // Emit the patient info after data is loaded
      this.CallBackPatientInfo.emit(this.item);
    });
  }

  getWalkInPatientData(id: string) {
    this.sharedservice.getWalkinPatientById(id).then((response) => {
      this.item.firstName = response.firstName;
      this.item.lastName = response.lastName;
      this.item.patientId = id;
      if (this.item.lastName == null) {
        this.item.lastName = "";
      }
      this.item.displayName =
        response.firstName + " " + response.middleName
          ? response.middleName + " "
          : "";
      this.item.displayCode = response.code;
      this.item.middleName = response.middleName;
      if (this.item.middleName != null && this.item.middleName != "") {
        this.item.motherCrNo =
          this.item.firstName +
          " " +
          this.item.middleName +
          " " +
          this.item.lastName;
      } else {
        this.item.motherCrNo = this.item.firstName + " " + this.item.lastName;
      }
      if (response.dob) {
        this.item.dob = this.datepipe.transform(
          response.dob,
          this.commonmethod.datepipeFormat,
        );
      }
      if (response.gender) {
        if (this.GenderData.length > 0)
          this.item.gender = this.GenderData.find(
            (x) => x.id == response.gender,
          ).displayName;
      }
      if (response.gender && this.item.dob) {
        this.item.ageGender = this.commonmethod.CalculateAgeGender(
          response.dob,
          this.item.gender,
          true,
        );

        var agecombi = this.commonmethod.CalculateAgeGender(
          response.dob,
          this.item.gender,
          false,
        );
        var timeDiff = Math.abs(Date.now() - new Date(response.dob).getTime());
        if (this.IsVisibilityVisit == false && agecombi)
          this.item.age =
            Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) + " Years";
      }
      this.patientMotherCrNo = this.item.motherCrNo;
      this.item.mobileNo = response.mobileNo;
      this.item.email = response.emailId;
      this.item.patientprefixId = response.patientprefixId;
      // this.item.gender = response.patregi.gender;
      // this.item.dob = response.patregi.dob;
      this.paymentService.setpatientPhoneNo.next(this.item.mobileNo);
      this.item.dob = this.datepipe.transform(
        response.dob,
        this.commonmethod.datepipeFormat,
      );
      this.bindVisitNumber().then(() => {
        setTimeout(() => this.syncVisitTypeAndVisitNumberFromItem(), 0);
        this.CallBackGetPatientId.emit(this.item.patientId);
        this.getPateintClick.emit(this.item.displayCode);
        // if (this.text == "CPOE" ||
        //   this.text == "File-Manager" ||
        //   this.text == "Patient-Soap-Notes" ||
        //   this.text == "Patient-Vital-Sign-Recording" ||
        //   this.text == "Lab-POS" ||
        //   this.text == "Pharmacy-POS"
        // ) {
        this.CallBackGetCrNo.emit(true);
        // }
      });
    });
  }

  async getDataBYCrNo(crNO: string): Promise<void> {
    // Guard: callers (e.g. IPD admission edit) sometimes pass a missing CR number
    // before the parent has loaded its patient. Without this, the inner GETs
    // hit `/PatientRegistration/getbycrno?crno=undefined` and return 500.
    if (crNO === null || crNO === undefined || crNO === "" || crNO === "undefined") {
      return;
    }
    // Try both services and compare the results to get the most recent/accurate data
    try {
      // Call both services with individual error handling
      let cpoeResponse: any = null;
      let patientServiceResponse: any = null;
      let cpoeError: any = null;
      let patientServiceError: any = null;

      // Try CPOE service
      try {
        cpoeResponse = await this.sharedservice.getPatientregistrationcrnoFromCpoe(crNO);
      } catch (error) {
        cpoeError = error;
      }

      // Try Patient service
      try {
        patientServiceResponse = await this.patientinfoservice.getPatientregistrationcrno(crNO);
      } catch (error) {
        patientServiceError = error;
      }

      // Check which services succeeded
      const cpoeSuccess = cpoeResponse !== null;
      const patientServiceSuccess = patientServiceResponse !== null;

      if (cpoeSuccess && patientServiceSuccess) {
        // Both services have data, compare and choose the most appropriate one
        const cpoeData = cpoeResponse;
        const patientData = patientServiceResponse;

        // Check if they have different IDs but same CR number
        if (cpoeData.patregi?.id !== patientData.patregi?.id) {
          console.log('Different patient IDs found:', {
            cpoe: cpoeData.patregi?.id,
            patient: patientData.patregi?.id,
            crNumber: crNO
          });

          // Prefer CPOE data for newer patients or future appointments
          if (this.shouldPreferCpoeData(cpoeData, patientData)) {
            console.log('Using CPOE service data');
            return this.processPatientServiceResponse(cpoeData);
          } else {
            console.log('Using Patient service data');
            return this.processPatientServiceResponse(patientData);
          }
        } else {
          // Same patient ID, use CPOE data as it might be more recent
          return this.processPatientServiceResponse(cpoeData);
        }
      } else if (cpoeSuccess) {
        // Only CPOE service succeeded
        console.log('Using CPOE service data (patient service failed)');
        return this.processPatientServiceResponse(cpoeResponse);
      } else if (patientServiceSuccess) {
        // Only patient service succeeded
        console.log('Using Patient service data (CPOE service failed)');
        return this.processPatientServiceResponse(patientServiceResponse);
      } else {
        // Both services failed
        console.error('Both services failed:', { cpoeError, patientServiceError });
        throw new Error('Both CPOE and Patient services failed');
      }
    } catch (error) {
      console.error('Error in getDataBYCrNo:', error);
      throw error;
    }
  }

  private processPatientServiceResponse(response: any): Promise<void> {
    return new Promise((resolve) => {
      var timeDiff = Math.abs(
        Date.now() - new Date(response.patregi.dob).getTime(),
      );
      this.item.firstName = response.patregi.firstName;
      this.item.lastName = response.patregi.lastName;
      if (this.item.lastName == null) {
        this.item.lastName = "";
      }
      this.item.displayName = response.patregi.displayName;
      this.item.displayCode = response.patregi.code;
      this.item.middleName = response.patregi.middleName;
      if (this.item.middleName != null && this.item.middleName != "") {
        this.item.motherCrNo =
          this.item.firstName +
          " " +
          this.item.middleName +
          " " +
          this.item.lastName;
      } else {
        this.item.motherCrNo = this.item.firstName + " " + this.item.lastName;
      }
      this.item.dob = this.datepipe.transform(
        response.patregi.dob,
        this.commonmethod.datepipeFormat,
      );
      if (this.GenderData.length > 0)
        this.item.gender = this.GenderData.find(
          (x) => x.id == response.patregi.gender,
        ).displayName;
      this.patientMotherCrNo = this.item.motherCrNo;
      this.item.mobileNo = response.patientContactDetail?.mobileNo;
      this.item.email = response.patientContactDetail?.emailId;
      this.item.patientprefixId = response.patregi.patientprefixId;
      this.paymentService.setpatientPhoneNo.next(this.item.mobileNo);
      this.item.dob = this.datepipe.transform(
        response.patregi.dob,
        this.commonmethod.datepipeFormat,
      );
      if (
        response.patientInsuranceDetail &&
        response.patientInsuranceDetail.length > 0
      ) {
        if (this.organizationsTypeData) {
          var organizations = this.organizationsTypeData.find(
            (x) => x.id == response.patientInsuranceDetail.organizationName,
          );
          if (organizations) {
            this.item.organizationName = organizations.displayName;
          }
        }
      }
      if (response["id"] == '00000000-0000-0000-0000-000000000000') {
        response["id"] = response.patregi.id;
      }
      this.item.patientId = response["id"];
      if (this.text !== "Appointment") {
        this.item.doctorName = "";
      }
      if (this.text == "Appointment") {
        this.item.doctorName = this.consultingdoctorData.find(
          (x) => x.id === this.item.doctorId,
        )?.displayName;
      }
      if (
        response &&
        response["patientPhotographDetail"] &&
        response["patientPhotographDetail"].imagePath != null &&
        response["patientPhotographDetail"].imagePath != "" &&
        response["patientPhotographDetail"].imagePath != undefined
      )
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          response["patientPhotographDetail"].imagePath,
        );
      else if (this.item.gender == "Female")
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          "./assets/images/avatars/female-shape.png",
        );
      else
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
          "./assets/images/avatars/man-shape.png",
        );
      this.item.ageGender = this.commonmethod.CalculateAgeGender(
        response.patregi.dob,
        this.item.gender,
        true,
      );
      var agecombi = this.commonmethod.CalculateAgeGender(
        response.patregi.dob,
        this.item.gender,
        false,
      );
      if (this.item.dob === null || this.item.dob === undefined) {
        this.item.dob = "";
      }

      if (response.patientPersonalIdentificationDetails?.length > 0) {
        this.item.patientPersonalIdentificationDetails =
          response.patientPersonalIdentificationDetails;
      } else {
        this.item.patientPersonalIdentificationDetails = [];
      }

      if (response.patientInsuranceDetail?.length > 0) {
        this.item.patientInsuranceDetail = response.patientInsuranceDetail;
      } else {
        this.item.patientInsuranceDetail = [];
      }

      if (this.IsVisibilityVisit == false && agecombi)
        this.item.age =
          Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) + " Years";

      this.bindVisitNumber().then(() => {
        setTimeout(() => this.syncVisitTypeAndVisitNumberFromItem(), 0);
        this.CallBackGetPatientId.emit(this.item.patientId);
        this.getPateintClick.emit(this.item.displayCode);
        if (
          this.text == "CPOE" ||
          this.text == "File-Manager" ||
          this.text == "Patient-Soap-Notes" ||
          this.text == "Patient-Vital-Sign-Recording" ||
          this.text == "Lab-POS" ||
          this.text == "Pharmacy-POS"
        ) {
          this.CallBackGetCrNo.emit(true);
        }
        resolve();
      });

      if (response["patientContactDetail"]) {
        this.commonmethod
          .generateAddressFromObject(response["patientContactDetail"])
          .then((add) => {
            this.item.address = add;
          });
      }
    });
  }

  private shouldPreferCpoeData(cpoeData: any, patientData: any): boolean {
    // Logic to determine which data source to prefer

    // 1. Check if we have appointment date/time context (future appointments prefer CPOE)
    const appointmentDateTime = this.getAppointmentDateTime();
    if (appointmentDateTime && appointmentDateTime.getTime() > Date.now()) {
      console.log('Future appointment detected, preferring CPOE data');
      return true;
    }

    // 2. Check if we have dates from parent component
    if (this.fromDate || this.toDate) {
      const searchDate = this.toDate || this.fromDate;
      if (searchDate && searchDate.getTime() > Date.now()) {
        console.log('Future date search detected, preferring CPOE data');
        return true;
      }
    }

    // 3. Check creation/modification dates if available
    const cpoeCreatedAt = cpoeData.patregi?.createdAt || cpoeData.createdAt;
    const patientCreatedAt = patientData.patregi?.createdAt || patientData.createdAt;

    if (cpoeCreatedAt && patientCreatedAt) {
      const cpoeDate = new Date(cpoeCreatedAt);
      const patientDate = new Date(patientCreatedAt);

      // Prefer more recently created record
      if (cpoeDate > patientDate) {
        console.log('CPOE data is more recent, preferring CPOE');
        return true;
      } else {
        console.log('Patient service data is more recent, preferring Patient service');
        return false;
      }
    }

    // 4. Check if saveUnregisterPatient is enabled (prefer CPOE for unregistered patients)
    if (this.saveUnregisterPatient === true) {
      console.log('SaveUnregisterPatient enabled, preferring CPOE data');
      return true;
    }

    // 5. Default: prefer patient service data for registered patients
    console.log('Default case, preferring Patient service data');
    return false;
  }

  private shouldUseCpoeCrNoApi(): boolean {
    // This method is now mainly used for backward compatibility
    // The main logic is handled in shouldPreferCpoeData method
    if (this.saveUnregisterPatient === true) {
      return true;
    }

    // Check if we have dates from parent component (appointment list)
    if (this.fromDate || this.toDate) {
      const searchDate = this.toDate || this.fromDate;
      return searchDate.getTime() > Date.now();
    }

    // Fallback to appointment date/time check
    const appointmentDateTime = this.getAppointmentDateTime();
    return !!appointmentDateTime && appointmentDateTime.getTime() > Date.now();
  }

  private getAppointmentDateTime(): Date | null {
    const appointmentDate =
      this.selectedAppointmentDate || this.item?.appointmentDate;
    const appointmentTime =
      this.selectedAppointmentTime ||
      this.item?.startTime ||
      this.item?.appointmentTime;

    if (!appointmentDate) {
      return null;
    }

    const dateTimeValue = appointmentTime
      ? `${appointmentDate} ${appointmentTime}`
      : appointmentDate;
    const parsedDateTime = moment(dateTimeValue);

    if (!parsedDateTime.isValid()) {
      return null;
    }

    return parsedDateTime.toDate();
  }

  public onVisitNumberchange(event) {
    this.item.doctorId = "";
    this.item.facilityId = "";
    this.item.appointmentId = "";

    this.appointmentListDataByPatient.forEach((element: any) => {
      const rowVisitCode = this.resolveVisitCodeFromAppointmentRow(element);
      if (
        rowVisitCode != null &&
        String(event.visitNumberId) === String(rowVisitCode)
      ) {
        this.item.doctorId = element.doctorId;
        this.item.facilityId = element.facilityId;
        this.item.appointmentId = element.refId;
        this.item.doctorName = this.consultingdoctorData.find(
          (x) => x.id === this.item.doctorId,
        )
          ? this.consultingdoctorData.find((x) => x.id === this.item.doctorId)
            .name
          : "";
      }
    });
    if (
      this.text == "CPOE" ||
      this.text == "Patient-Soap-Notes" ||
      this.text == "Patient-Vital-Sign-Recording"
    ) {
      this.CallBackGetVisitNumber.emit(event);
      this.CallBackPatientInfo.emit(event);
    }
    if (
      this.text == "Invoice" ||
      this.text == "BillingList" ||
      this.text == "Settlement" ||
      this.text == "Cancellation"
    ) {
      // if(event.visitNumberId != undefined) {
      //   this.CallBackGetVisitNumber.emit(this.serviceId);
      // } else {
      //   this.CallBackGetVisitNumber.emit(undefined);
      // }
      if (!this.isRemoveInvioce) this.CallBackGetVisitNumber.emit(event);
    }
  }

  bindVisitNumber(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.IsLoadAppointmentList) {
        if (!this.EmployeeId)
          this.EmployeeId = "00000000-0000-0000-0000-000000000000";
        this.patientinfoservice
          .getAppointmentListByPatientID(
            this.item.patientId,
            this.item.visitTypeId,
            this.EmployeeId,
          )
          .then((response) => {
            this.RemoveInvoiceData(response).then((appointmentlist) => {
              this.appointmentListDataByPatient = appointmentlist;
              this.setDatafromAppoitmentList();
              this.setFirstAppoitmentOnlist();
              resolve();
              // if (this.item.motherCrNo != undefined && (this.text == "Invoice" || this.text == "Settlement" || this.text == "Cancellation")) {
              //   this.CallBackGetVisitNumber.emit(this.serviceId);
              // }
            });
          });
      } else {
        resolve();
      }
    });
  }

  private RemoveInvoiceData(appointmentlist: any): Promise<any> {
    return new Promise((resolve, reject) => {
      // // if(this.text == "Invoice" && !this.isRemoveInvioce) {
      // //   var totalRecord = 0;
      // //   var recordCount = appointmentlist.length;
      // //   if(appointmentlist.length > 0) {
      // //     appointmentlist.forEach((responseeleemtn: any) => {
      // //       this.sharedservice.getsettlementbyinvoice(responseeleemtn.id).then((appresponse: any) => {
      // //         if(appresponse.length > 0) {
      // //           const index: number = appointmentlist.indexOf(responseeleemtn);
      // //           appointmentlist.splice(index, 1);
      // //         }
      // //         totalRecord++;
      // //         if (totalRecord === recordCount)
      // //           resolve(appointmentlist);
      // //       });
      // //     });
      // //   }
      // //   else { resolve(appointmentlist); }
      // // }
      // // else { resolve(appointmentlist); }
      resolve(appointmentlist);
    });
  }

  CallBackOnSubmit(event) {
    this.onPatientDetailSelect(event);
    this.modalReference.close();
  }

  CallBackOnCancel(event) {
    this.modalReference.close();
  }

  async onPatientDetailSelect(event: any) {
    // Call the function to get data using the CrNo
    if (this.patientType === "WalkIn") {
      this.getWalkInPatientData(event.id);
    } else {
      // For patient list selection, try CPOE service first (for new patients)
      // Then fallback to patient service (for registered patients)
      try {
        await this.getDataBYCrNo(event.code);

        // After successful API call, emit the patient info
        this.CallBackPatientInfo.emit(this.item);

      } catch (error) {
        console.error('Both CPOE and patient service failed:', error);
      }
    }

    // Set the mother's Cr Number
    if (event.middleName != null && event.middleName != "") {
      this.motherCrNumber =
        event.firstName + " " + event.middleName + " " + event.lastName;
    } else {
      this.motherCrNumber = event.displayName;
    }

    try {
      // Use Promise.all() for independent API calls
      const [data, orgData] = await Promise.all([
        this.sharedservice.getBussinessAcctountDetailsByTenantId(
          this.common.getTokenValue("TenantId"),
        ),
        this.sharedservice.getorganizations("", "*"),
      ]);

      // Process data from both responses
      if (data.tariffType && data.tariffType.toLowerCase() === "tariff") {
        this.isTariff = true;
      }

      // Filter organization data
      this.OrganisationData = orgData.value.filter(
        (org) => !org.baseRateOrganization,
      );
      this.selfOrgnisationData = orgData.value.find(
        (org) => org.baseRateOrganization,
      );

      // Handle the organization data based on tariff type
      if (this.isTariff) {
        if (!this.item.organisationId) {
          this.item.organisationId = this.selfOrgnisationData?.id;
          this.item.organisationName = this.selfOrgnisationData?.displayName;
        }
      } else {
        this.item.organisationId = "00000000-0000-0000-0000-000000000000";
        this.item.organisationName = "Self";
      }

      // Close the modal after completing the async operations
      this.modalReference.close();
    } catch (error) {
      console.error("Error fetching data: ", error);
      // Handle the error (you can show a toast or an alert to the user)
      this.modalReference.close();
    }
  }

  /*   async onPatientDetailSelect(event: any) {
      console.log("event", event);
   
      this.getDataBYCrNo(event.code);
      if(event.middleName != null && event.middleName != "") {
        this.motherCrNumber =
          event.firstName + " " + event.middleName + " " + event.lastName;
      } else {
        this.motherCrNumber = event.displayName;
      }
      // this.motherCrNumber = event.displayName;
      var tenantId = this.common.getTokenValue("TenantId");
      const data = await this.sharedservice.getBussinessAcctountDetailsByTenantId(tenantId);
      if (data.tariffType && data.tariffType.toLowerCase() === 'tariff') {
        this.isTariff = true;
      }
      const orgData = await this.sharedservice.getorganizations("", "*");
      // this.OrganisationData = orgData.value;
      this.OrganisationData = orgData.value.filter(org => !org.baseRateOrganization);
      this.selfOrgnisationData = orgData.value.find(org => org.baseRateOrganization);
   
      if(this.isTariff) {
        if(!this.item.organisationId) {
          this.item.organisationId = this.selfOrgnisationData?.id;
          this.item.organisationName = this.selfOrgnisationData?.displayName;
        }
      } else {
        this.item.organisationId = '00000000-0000-0000-0000-000000000000';
        this.item.organisationName = 'Self';
      }
   
   
      this.modalReference.close();
    } */

  onCancel() {
    this.modalService.dismissAll();
  }

  modalClose(content, action) {
    this.modalReference.close(content);
  }

  public PatientOnclick(content) {
    console.log('PatientOnclick called', { disablesearchcomponent: this.disablesearchcomponent, content });
    
    if (this.disablesearchcomponent) {
      this.disableComponent();
      return;
    }
    
    try {
      // Validate content parameter
      if (!content) {
        throw new Error('Modal content is null or undefined');
      }
      
      // Try primary modal opening method
      this.modalReference = this.commonmethod.OpenNgbModal(
        content,
        false,
        true,
        null,
        "xl",
        "",
      );
      
      if (!this.modalReference) {
        console.warn('Primary modal opening failed, trying fallback');
        // Fallback to direct modal service
        this.modalReference = this.modalService.open(content, {
          size: "xl",
          backdrop: 'static',
          keyboard: false
        });
      }
      
      if (!this.modalReference) {
        throw new Error('Both modal opening methods failed');
      }
      
      this.modalReference.result.then(
        () => { 
          console.log('Patient list modal closed successfully');
        },
        (reason) => { 
          console.log('Patient list modal dismissed:', reason);
          this.logSafeError('Patient list modal dismissed', { reason });
        },
      );
    } catch (error) {
      console.error('Error opening patient list modal:', error);
      this.logSafeError('Modal opening failed', { error: error.message });
      
      // Show user-friendly error message
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.ErrorOpeningPatientList") || 
        "Error opening patient list. Please try again."
      );
    }
  }

  public addPatientOnClick(content) {
    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { },
    );
  }

  selectVisitType(event) {
    this.item.visitTypeId = event;
    this.formGroup.get("VisitTypeId")?.patchValue(event ?? null, {
      emitEvent: false,
    });
    if (this.visitTypeIdComponent) {
      this.visitTypeIdComponent.selected = event;
    }
    this.bindVisitNumber().then(() => {
      this.CallBackGetPatientId.emit(this.item.patientid);
      this.getPateintClick.emit(this.item.displayCode);
      if (
        this.text == "CPOE" ||
        this.text == "File-Manager" ||
        this.text == "Patient-Soap-Notes" ||
        this.text == "Patient-Vital-Sign-Recording" ||
        this.text == "Lab-POS" ||
        this.text == "Pharmacy-POS"
      ) {
        this.CallBackGetCrNo.emit(true);
      }
      setTimeout(() => this.syncVisitTypeAndVisitNumberFromItem(), 0);
    });
  }

  selectvisitNumber(event) {
    this.item.visitNumberId = event;
    this.formGroup.get("VisitNumber")?.patchValue(event ?? null, {
      emitEvent: false,
    });
    if (this.VisitNumberComponent) {
      this.VisitNumberComponent.selected = event;
    }
    this.onVisitNumberchange(this.item);
  }

  selectEmployee(event) {
    this.item.prepareById = event;
    this.formGroup.controls["prepareById"].setValue(event);
    this.CallBackPrepareById.emit(event);
  }

  /**
   * Visit entry / OData rows may have `code` populated while `name` and `displayName` are null.
   */
  private resolveVisitCodeFromAppointmentRow(element: any): string | null {
    if (!element) {
      return null;
    }
    const raw =
      element.code ??
      element.visitCode ??
      element.visitNumber ??
      (element.name != null && element.name !== "" ? element.name : null) ??
      (element.displayName != null && element.displayName !== ""
        ? element.displayName
        : null);
    if (raw === undefined || raw === null || raw === "") {
      return null;
    }
    return String(raw);
  }

  /**
   * Invoice / settlement may use a masked visit no. (e.g. JHN/2026-4-24/02287) that is not in the visit-entry list `code`.
   * Keep that value as a real option so gc-mat-select can display it.
   */
  private mergePresetVisitNumberFromItem(): void {
    const preset = this.item?.visitNumberId;
    if (preset === undefined || preset === null || preset === "") {
      return;
    }
    const s = String(preset).trim();
    if (!s || this.visitNumberData.some((x) => String(x.id) === s)) {
      return;
    }
    this.visitNumberData.push({
      id: s,
      name: s,
      displayName: s,
    } as CommonDropdownModel);
  }

  /** Called from settlement when invoice visit label must exist in the dropdown. */
  public ensureVisitNumberOption(visitCode: string): void {
    if (visitCode === undefined || visitCode === null || visitCode === "") {
      return;
    }
    const s = String(visitCode).trim();
    if (!s) {
      return;
    }
    if (!this.visitNumberData) {
      this.visitNumberData = [];
    }
    if (this.visitNumberData.some((x) => String(x.id) === s)) {
      if (this.VisitNumberComponent) {
        this.VisitNumberComponent.setDataSource(this.visitNumberData);
      }
      return;
    }
    this.visitNumberData = [
      ...this.visitNumberData,
      { id: s, name: s, displayName: s } as CommonDropdownModel,
    ];
    if (this.VisitNumberComponent) {
      this.VisitNumberComponent.setDataSource(this.visitNumberData);
    }
  }

  /**
   * mat-select value must stay as VisitEntry `code` (API validates m.code == VisitNumberId).
   * Use `displayLabel` for the visible text (e.g. masked JHN/... from invoice grid).
   */
  public ensureVisitNumberOptionWithDisplay(
    visitCode: string,
    displayLabel: string,
  ): void {
    if (
      visitCode === undefined ||
      visitCode === null ||
      visitCode === "" ||
      displayLabel === undefined ||
      displayLabel === null ||
      displayLabel === ""
    ) {
      return;
    }
    const id = String(visitCode).trim();
    const label = String(displayLabel).trim();
    if (!id || !label) {
      return;
    }
    if (!this.visitNumberData) {
      this.visitNumberData = [];
    }
    const idx = this.visitNumberData.findIndex((x) => String(x.id) === id);
    const row = {
      id,
      name: id,
      displayName: label,
    } as CommonDropdownModel;
    if (idx >= 0) {
      this.visitNumberData = this.visitNumberData.slice();
      this.visitNumberData[idx] = { ...this.visitNumberData[idx], ...row };
    } else {
      this.visitNumberData = [...this.visitNumberData, row];
    }
    if (this.VisitNumberComponent) {
      this.VisitNumberComponent.setDataSource(this.visitNumberData);
    }
  }

  private setDatafromAppoitmentList() {
    this.visitNumberData = [];
    this.appointmentListDataByPatient.forEach((element: any) => {
      const visitCode = this.resolveVisitCodeFromAppointmentRow(element);
      if (!visitCode) {
        return;
      }

      var datatest = moment.utc(element.createdAt).local().format();
      var date = this.datepipe.transform(
        datatest,
        this.commonmethod.dateTimepipeFormat,
      );

      var doctorName = this.consultingdoctorData.find(
        (x) => x.id === element.doctorId,
      )
        ? this.consultingdoctorData.find((x) => x.id === element.doctorId).name
        : "";
      let data = {} as CommonDropdownModel;
      data.id = visitCode;
      data.name = visitCode;
      var doctokenid = this.commonmethod.getTokenValue("employeeId");
      if (doctokenid === "00000000-0000-0000-0000-000000000000")
        data.displayName = visitCode + " (" + date + ") " + doctorName + ")";
      else data.displayName = visitCode + " (" + date + ")";

      this.visitNumberData.push(data);
    });
    this.mergePresetVisitNumberFromItem();
  }

  private setFirstAppoitmentOnlist() {
    if (
      this.appointmentListDataByPatient != undefined &&
      this.appointmentListDataByPatient.length > 0
    ) {
      this.serviceId = this.appointmentListDataByPatient[0].serviceId;
      /** as discution with sumit bha nd mrunal bhai for visit number defulat not set */
      // if(this.autoselectedvisitnumber == true) {
      //   this.appointmentListDataByPatient = this.appointmentListDataByPatient.sort((a, b) => {
      //     return <any>new Date(b.createdAt) - <any>new Date(a.createdAt);
      //   });
      //   this.item.visitNumberId = this.appointmentListDataByPatient[0].code;
      //   this.VisitNumberComponent.selected = this.appointmentListDataByPatient[0].code;
      // }
      // if(this.item.visitTypeId == 'INPATIENT') {
      //   this.item.visitNumberId = this.visitNumberData[0].id;
      //   this.VisitNumberComponent.selected = this.visitNumberData[0].id;
      // }
      this.VisitNumberComponent.setDataSource(this.visitNumberData);
      if (
        this.visitNumberData.length > 0 &&
        this.item.visitNumberId != null &&
        this.item.visitNumberId !== "" &&
        !this.visitNumberData.some(
          (x) => String(x.id) === String(this.item.visitNumberId),
        )
      ) {
        this.item.visitNumberId = null;
        this.formGroup.get("VisitNumber")?.setValue(null, { emitEvent: false });
        this.VisitNumberComponent.selected = "";
        this.VisitNumberComponent.setDataSource(this.visitNumberData);
      }
      setTimeout(() => this.syncVisitTypeAndVisitNumberFromItem(), 0);
      if (!this.isRemoveInvioce) {
        this.onVisitNumberchange(this.item);
      }
    } else {
      if (this.VisitNumberComponent) {
        this.item.visitNumberId = null;
        this.formGroup.get("VisitNumber")?.setValue(null, { emitEvent: false });
        this.VisitNumberComponent.selected = "";
        this.VisitNumberComponent.setDataSource(this.visitNumberData);
      }
      if (this.text == "Invoice") {
        this.onVisitNumberchange(this.item);
      } else if (
        this.text == "CPOE" ||
        this.text == "Patient-Soap-Notes" ||
        this.text == "Patient-Vital-Sign-Recording"
      ) {
        this.onVisitNumberchange(this.item);
      }
    }
  }
  clear(event) {
    if (event == "") {
      if (this.text && this.text == "Pharmacy-POS") {
        this.ClearData.emit(event);
      } else {
        this.ClearData.emit();
      }
    }
    if (event && this.motherCrNumber) {
      if (event.toLowerCase() != this.motherCrNumber.toLowerCase()) {
        if (this.text && this.text == "Pharmacy-POS") {
          this.ClearData.emit(event);
        } else {
          this.ClearData.emit();
        }
      }
    }
  }
  public disableComponent() {
    this.formValidationService.showFailerToast(
      this.translationService.translate("Common.closeportlet"),
    );
    return;
  }

  public setOrClearEmployee(employeeId) {
    if (employeeId) this.EmployeeId = employeeId;
    else this.EmployeeId === "00000000-0000-0000-0000-000000000000";
  }

  blurObj() {
    if (
      this.text == "Invoice" ||
      this.text == "Settlement" ||
      this.text == "Cancellation"
    ) {
      if (this.item.motherCrNo == "") {
        this.VisitNumberComponent.selected = "";
        this.item.visitNumber = "";
        this.ClearData.emit();
      }
    }
  }

  keyupFunc(e: any) {
    // if there is already a timer running... then stop it
    if (this.timer) {
      clearTimeout(this.timer);
    }
    // trigger the search action after 400 millis
    this.timer = setTimeout(this.search, 2000, e.target.value);
  }

  private processCpoePatientData(response: any): void {
    var timeDiff = Math.abs(
      Date.now() - new Date(response.patregi.dob).getTime(),
    );
    this.item.firstName = response.patregi.firstName;
    this.item.lastName = response.patregi.lastName;
    if (this.item.lastName == null) {
      this.item.lastName = "";
    }
    this.item.displayName = response.patregi.displayName;
    this.item.displayCode = response.patregi.code;
    this.item.middleName = response.patregi.middleName;
    if (this.item.middleName != null && this.item.middleName != "") {
      this.item.motherCrNo =
        this.item.firstName +
        " " +
        this.item.middleName +
        " " +
        this.item.lastName;
    } else {
      this.item.motherCrNo = this.item.firstName + " " + this.item.lastName;
    }
    this.item.dob = this.datepipe.transform(
      response.patregi.dob,
      this.commonmethod.datepipeFormat,
    );
    if (this.GenderData.length > 0)
      this.item.gender = this.GenderData.find(
        (x) => x.id == response.patregi.gender,
      ).displayName;
    this.patientMotherCrNo = this.item.motherCrNo;
    this.item.mobileNo = response.patientContactDetail?.mobileNo;
    this.item.email = response.patientContactDetail?.emailId;
    this.item.patientprefixId = response.patregi.patientprefixId;
    this.paymentService.setpatientPhoneNo.next(this.item.mobileNo);

    if (response["id"] == '00000000-0000-0000-0000-000000000000') {
      response["id"] = response.patregi.id;
    }
    this.item.patientId = response["id"];

    // Set image path
    if (
      response &&
      response["patientPhotographDetail"] &&
      response["patientPhotographDetail"].imagePath != null &&
      response["patientPhotographDetail"].imagePath != "" &&
      response["patientPhotographDetail"].imagePath != undefined
    )
      this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
        response["patientPhotographDetail"].imagePath,
      );
    else if (this.item.gender == "Female")
      this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
        "./assets/images/avatars/female-shape.png",
      );
    else
      this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
        "./assets/images/avatars/man-shape.png",
      );

    this.item.ageGender = this.commonmethod.CalculateAgeGender(
      response.patregi.dob,
      this.item.gender,
      true,
    );

    if (this.item.dob === null || this.item.dob === undefined) {
      this.item.dob = "";
    }

    // Process additional details
    if (response.patientPersonalIdentificationDetails?.length > 0) {
      this.item.patientPersonalIdentificationDetails =
        response.patientPersonalIdentificationDetails;
    } else {
      this.item.patientPersonalIdentificationDetails = [];
    }

    if (response.patientInsuranceDetail?.length > 0) {
      this.item.patientInsuranceDetail = response.patientInsuranceDetail;
    } else {
      this.item.patientInsuranceDetail = [];
    }

    // Bind visit number and emit callbacks
    this.bindVisitNumber().then(() => {
      setTimeout(() => this.syncVisitTypeAndVisitNumberFromItem(), 0);
      this.CallBackGetPatientId.emit(this.item.patientId);
      this.getPateintClick.emit(this.item.displayCode);
      if (
        this.text == "CPOE" ||
        this.text == "File-Manager" ||
        this.text == "Patient-Soap-Notes" ||
        this.text == "Patient-Vital-Sign-Recording" ||
        this.text == "Lab-POS" ||
        this.text == "Pharmacy-POS"
      ) {
        this.CallBackGetCrNo.emit(true);
      }
    });

    // Generate address
    if (response["patientContactDetail"]) {
      this.commonmethod
        .generateAddressFromObject(response["patientContactDetail"])
        .then((add) => {
          this.item.address = add;
        });
    }
  }

  focusSearchBox() {
    setTimeout(() => {
      const searchInput = document.getElementById('CRNumber') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
      }
    }, 100);
  }

  /**
   * Safe error logging without exposing sensitive patient data
   */
  private logSafeError(message: string, context?: any): void {
    const safeContext = {
      timestamp: new Date().toISOString(),
      component: 'PatientinfoSearchComponent',
      facilityId: 'REDACTED',
      userId: 'REDACTED',
      text: this.text,
      patientType: this.patientType,
      ...context
    };
    
    console.error(`[PATIENT_SEARCH_ERROR] ${message}`, safeContext);
  }
}
