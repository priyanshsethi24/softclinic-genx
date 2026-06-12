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
import { PatientpersonalidentificationdetailsModel } from "../../models/patientpersonalidentificationdetails-model";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
@Component({
  selector: "lib-patientinfo-search",
  templateUrl: "./patientinfo-search.component.html",
  styleUrls: ["./patientinfo-search.component.scss"],
})
export class PatientinfoSearchComponent implements OnInit {
  @ViewChild("VisitNumberComponent", { static: false })
  public VisitNumberComponent: MatSelectComponent;
  // @ViewChild('instance', { static: true }) instance: NgbTypeahead;
  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;

  @Input() item: any;
  @Input() text: string;
  @Input() IsVisibilityVisit: boolean = true;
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
  organizationsTypeData: any;
  organizationName: any;
  @Input() isAppointment: boolean = false;

  @Input() patientInfoHide: boolean = true;

  public disablesearchcomponent: boolean = false;
  public appointmentListDataByPatient: any = [];

  @Output() CallBackPatientInfo = new EventEmitter<any>();
  @Output() CallBackGetVisitNumber = new EventEmitter<any>();
  @Output() CallBackGetCrNo = new EventEmitter<any>();
  @Output() CallBackGetPatientId = new EventEmitter<any>();
  @Output() ClearData = new EventEmitter<any>();
  @Output() getPateintClick = new EventEmitter<any>();
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  formGroup = new FormGroup({
    MotherCrNo: new FormControl(null),
    VisitNumber: new FormControl(null),
    VisitTypeId: new FormControl(null),
  });
  submitted = false;
  modalReference: any;
  visitTypeData: CommonDropdownModel[] = [];
  visitNumberData: CommonDropdownModel[] = [];
  GenderData: CommonDropdownModel[] = [];
  @Input() consultingdoctorData: CommonDropdownModel[] = [];
  prefixData: CommonDropdownModel[] = [];
  filterData: PatientSearchModel[] = [];

  serviceId: string;
  patientMotherCrNo: string;
  motherCrNumber: string;
  private timer: any;
  isApiInProgress: boolean = false;

  personalidentification: PatientpersonalidentificationdetailsModel;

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
    private paymentService: PaymentService
  ) { }

  ngOnInit() {
    this.BindMasterData().then(() => {
      //this.item.visitTypeId = "OUTPATIENT";
      // if(this.visitType == 'Admission') {
      //   this.item.visitTypeId = "INPATIENT";
      //   this.IsDisabledVisitTypeId = true;
      // } else {
      //   if (!this.item.visitTypeId)
      //     this.item.visitTypeId = "OUTPATIENT";
      // }
      if (this.item != undefined && this.item.motherCrNo != undefined) {
        this.getDataBYCrNo(this.item.motherCrNo);
      }
    });

    this.IsDisabledVisitTypeId = true;
    this.sharedservice.getorganizations("", "").then((response: any) => {
      this.organizationsTypeData = response.value;
    });

    if (this.consultingdoctorData == null ||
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
      if (!current.visitTypeData ||
        current.visitTypeData.length == 0 ||
        !current.GenderData ||
        current.GenderData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.patientregistrationservice.fetch_Enum("ApplicableVisitType"),
          this.patientregistrationservice.fetch_Enum("Gender"),
        ]).then(function (response: any) {
          current.visitTypeData = response[0];
          current.GenderData = response[1];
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
        term === "" || term.toString().length < 3
          ? []
          : this.filterSearch(term, this.patientType).then((res) => {
            this.searching = false;
            this.searchFailed = true;

            if (this.filterData.length > 0) {
              this.searchFailed = false;
            }
            return this.filterData;
          })
      )
    );
  };

  private filterSearch(param, patientType): Promise<void> {
    this.searching = true;
    return new Promise((resolve, reject) => {
      let current = this;
      current.filterData = [];

      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getstatetvisecityList("", ""),
        this.patientinfoservice.search(param, patientType),
        this.sharedservice.getIdentificationType("", ""),
      ]).then(function (response: any) {
        const ClassList = response[0].value;
        const patientData = response[1];
        const identificationData = response[2].value;

        patientData.forEach((element) => {
          element.dob = current.commonmethod.CalculateAgeGender(
            element.dob,
            element.gender,
            false
          );
          const citys = ClassList.find((x) => x.id === element.cityId);
          if (citys) {
            element.city = citys.displayName;
          }
          const identificationNameFound = identificationData.find(
            (x) => x.id == element.identificationTypeId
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

    this.getDataBYCrNo(id);
  }

  getDataBYCrNo(crNO: string) {
    this.patientinfoservice
      .getPatientregistrationcrno(crNO)
      .then((response) => {
        var timeDiff = Math.abs(
          Date.now() - new Date(response.patregi.dob).getTime()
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
          this.commonmethod.datepipeFormat
        );
        if (this.GenderData.length > 0)
          this.item.gender = this.GenderData.find(
            (x) => x.id == response.patregi.gender
          ).displayName;
        this.patientMotherCrNo = this.item.motherCrNo;
        this.item.mobileNo = response.patientContactDetail.mobileNo;
        this.item.email = response.patientContactDetail.emailId;
        this.item.patientprefixId = response.patregi.patientprefixId;
        // this.item.gender = response.patregi.gender;
        // this.item.dob = response.patregi.dob;
        this.paymentService.setpatientPhoneNo.next(this.item.mobileNo);
        this.item.dob = this.datepipe.transform(
          response.patregi.dob,
          this.commonmethod.datepipeFormat
        );
        if (response.patientInsuranceDetail && response.patientInsuranceDetail.length > 0) {
          if (this.organizationsTypeData) {
            var organizations = this.organizationsTypeData.find(
              (x) => x.id == response.patientInsuranceDetail.organizationName
            );
            if (organizations) {
              this.item.organizationName = organizations.displayName;
            } else {
              this.item.organizationName = "";
            }
          }
        } else {
          this.item.organizationName = "";
        }
        this.item.patientId = response["id"];
        if (this.text !== "Appointment") {
          //this.item.doctorId = "";
          this.item.doctorName = "";
        }
        if (this.text == "Appointment") {
          this.item.doctorName = this.consultingdoctorData.find(
            (x) => x.id === this.item.doctorId
          ).displayName;
        }
        if (
          response &&
          response["patientPhotographDetail"] &&
          response["patientPhotographDetail"].imagePath != null &&
          response["patientPhotographDetail"].imagePath != "" &&
          response["patientPhotographDetail"].imagePath != undefined
        )
          this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            response["patientPhotographDetail"].imagePath
          );
        else if (this.item.gender == "Female")
          this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            "./assets/images/avatars/female-shape.png"
          );
        else
          this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            "./assets/images/avatars/man-shape.png"
          );
        this.item.ageGender = this.commonmethod.CalculateAgeGender(
          response.patregi.dob,
          this.item.gender,
          true
        );
        var agecombi = this.commonmethod.CalculateAgeGender(
          response.patregi.dob,
          this.item.gender,
          false
        );
        if (this.item.dob === null || this.item.dob === undefined) {
          this.item.dob = "";
        }

        if (response.patientPersonalIdentificationDetails.length > 0) {
          this.item.patientPersonalIdentificationDetails =
            response.patientPersonalIdentificationDetails;
        } else {
          this.item.patientPersonalIdentificationDetails = [];
        }

        if (response.patientInsuranceDetail.length > 0) {
          this.item.patientInsuranceDetail = response.patientInsuranceDetail;
        } else {
          this.item.patientInsuranceDetail = [];
        }

        if (this.IsVisibilityVisit == false && agecombi)
          this.item.age =
            Math.floor(timeDiff / (1000 * 3600 * 24) / 365.25) + " Years";
        this.bindVisitNumber().then(() => {
          this.CallBackGetPatientId.emit(this.item.patientId);
          this.getPateintClick.emit(this.item.displayCode);
          if (this.text == "CPOE" ||
            this.text == "File-Manager" ||
            this.text == "Patient-Soap-Notes" ||
            this.text == "Patient-Vital-Sign-Recording" ||
            this.text == "Lab-POS" ||
            this.text == "Pharmacy-POS" ||
            this.text == "Pharmacy-Return"
          ) {
            this.CallBackGetCrNo.emit(true);
          }
        });

        this.commonmethod
          .generateAddressFromObject(response["patientContactDetail"])
          .then((add) => {
            this.item.address = add;
          });
      });
  }

  public onVisitNumberchange(event) {
    this.item.doctorId = "";
    this.item.facilityId = "";
    this.item.appointmentId = "";

    this.appointmentListDataByPatient.forEach((element: any) => {
      if (event.visitNumberId == element.code) {
        this.item.doctorId = element.doctorId;
        this.item.facilityId = element.facilityId;
        this.item.appointmentId = element.refId;
        this.item.doctorName = this.consultingdoctorData.find(
          (x) => x.id === this.item.doctorId
        )
          ? this.consultingdoctorData.find((x) => x.id === this.item.doctorId)
            .name
          : "";
      }
    });
    if (this.text == "CPOE" ||
      this.text == "Patient-Soap-Notes" ||
      this.text == "Patient-Vital-Sign-Recording"
    ) {
      this.CallBackGetVisitNumber.emit(event);
      this.CallBackPatientInfo.emit(event);
    }
    if (this.text == "Invoice" ||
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
            this.EmployeeId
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

  onPatientDetailSelect(event: any) {
    this.getDataBYCrNo(event.code);
    if (event.middleName != null && event.middleName != "") {
      this.motherCrNumber =
        event.firstName + " " + event.middleName + " " + event.lastName;
    } else {
      this.motherCrNumber = event.displayName;
    }
    // this.motherCrNumber = event.displayName;
    this.modalReference.close();
  }

  onCancel() {
    this.modalService.dismissAll();
  }

  modalClose(content, action) {
    this.modalReference.close(content);
  }

  public PatientOnclick(content, item) {
    console.log("item click", item);

    if (this.disablesearchcomponent) {
      this.disableComponent();
      return;
    }
    this.modalReference = this.commonmethod.OpenNgbModal(
      content,
      false,
      true,
      null,
      "xl",
      ""
    );

    // this.modalReference = this.modalService.open(content, {
    //   size: "lg",
    // });
    this.modalReference.result.then(
      () => { },
      () => { }
    );
  }

  public addPatientOnClick(content) {
    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { }
    );
  }

  selectVisitType(event) {
    this.item.visitTypeId = event;
    this.bindVisitNumber().then(() => {
      this.CallBackGetPatientId.emit(this.item.patientid);
      this.getPateintClick.emit(this.item.displayCode);
      if (this.text == "CPOE" ||
        this.text == "File-Manager" ||
        this.text == "Patient-Soap-Notes" ||
        this.text == "Patient-Vital-Sign-Recording" ||
        this.text == "Lab-POS" ||
        this.text == "Pharmacy-POS"
      ) {
        this.CallBackGetCrNo.emit(true);
      }
    });
  }

  selectvisitNumber(event) {
    this.item.visitNumberId = event;
    this.onVisitNumberchange(this.item);
  }

  private setDatafromAppoitmentList() {
    this.visitNumberData = [];
    this.appointmentListDataByPatient.forEach((element: any) => {
      //  var date = this.datepipe.transform(element.createdAt, this.commonmethod.datepipeFormat);
      //  element.createdAt = moment(element.createdAt).utc(true);
      // element.createdAt = moment(element.createdAt).utc(true);
      // var date = element.createdAt = this.datePipe.transform(new Date(element.createdAt), this.common.dateTimepipeFormat);

      // element.createdAt = moment(element.createdAt).utc(true);
      //      var date = element.createdAt = this.datepipe.transform(new Date(element.createdAt), this.commonmethod.dateTimepipeFormat);

      var datatest = moment.utc(element.createdAt).local().format();
      var date = this.datepipe.transform(
        datatest,
        this.commonmethod.dateTimepipeFormat
      );

      //var date = this.datepipe.transform(new Date(element.createdAt), this.commonmethod.dateTimepipeFormat);

      // set all curent time
      // element.createdAt = moment(new Date()).utc(true);
      // var date = element.createdAt = this.datepipe.transform(new Date(), this.common.dateTimepipeFormat);

      var doctorName = this.consultingdoctorData.find(
        (x) => x.id === element.doctorId
      )
        ? this.consultingdoctorData.find((x) => x.id === element.doctorId).name
        : "";
      let data = {} as CommonDropdownModel;
      data.id = element.code;
      data.name = element.code;
      // element.startTime = this.datepipe.transform(new Date(element.createdAt), this.commonmethod.timeFormat);
      var doctokenid = this.commonmethod.getTokenValue("employeeId");
      if (doctokenid === "00000000-0000-0000-0000-000000000000")
        data.displayName = element.code + " (" + date + ") " + doctorName + ")";
      else data.displayName = element.code + " (" + date + ")";

      this.visitNumberData.push(data);
    });
  }

  private setFirstAppoitmentOnlist() {
    if (this.appointmentListDataByPatient != undefined &&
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
      if (!this.isRemoveInvioce) {
        this.onVisitNumberchange(this.item);
      }
    } else {
      if (this.text == "Invoice") {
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
      this.translationService.translate("Common.closeportlet")
    );
    return;
  }

  public setOrClearEmployee(employeeId) {
    if (employeeId) this.EmployeeId = employeeId;
    else this.EmployeeId === "00000000-0000-0000-0000-000000000000";
  }

  blurObj() {
    if (this.text == "Invoice" ||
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
}
