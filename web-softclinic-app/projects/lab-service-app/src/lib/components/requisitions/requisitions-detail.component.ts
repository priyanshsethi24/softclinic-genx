import { Component, ElementRef, EventEmitter, HostListener, OnChanges, OnInit, Output, SimpleChanges, ViewChild, Input } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { ButtonDropdownModel, CommonDropdownModel, CommonMethod, FormValidationService, InvoicediscountModel, InvoiceMasterDetail, InvoicePayment, MatSelectComponent, PaymentModeComponent, PaymentwithOptionComponent, ResourceTranslationService, PaymentService, QrCodeViewerModel, MaskDateInputComponent, MatTextboxComponent, PrintpreviewComponent } from 'pck-general-components';
import { BankService, InvoicePrintComponent } from 'accounting-billing-service-app';
import { RequisitionsModel } from '../../models/requisitions-model';
import { InvestigationService } from '../../services/investigation-service';
import { InvestigationOrderDetailComponent } from './investigation-order-detail/investigation-order-detail.component';
import { RequisitionsEntryService } from '../../services/requisitions-entry-service';
import { RejectedResponse } from 'pck-api';
import { SharedService } from '../../services/shared.service';
import { DatePipe } from '@angular/common';
import momentImported from 'moment';
import jwt_decode from "jwt-decode";
import { PatientinfoSearchComponent, PatientregistrationService } from 'patient-service-app';
import { PatregiModel } from '../../models/patregi-model';
import { PatientDetailsComponent } from './patient-details/patient-details.component';
import { DomSanitizer } from '@angular/platform-browser';
import { RequisitionSettingComponent } from './requisition-setting/requisition-setting.component';

const moment = momentImported;

@Component({
  selector: 'lab-requisitions-detail',
  templateUrl: './requisitions-detail.component.html',
  styleUrls: ['./requisitions-detail.component.scss']
})
export class RequisitionsDetailComponent implements OnInit, OnChanges {
  @ViewChild('paymentModeComponent') paymentmodeComponent: PaymentModeComponent;
  @ViewChild("paymentComponent", { static: true }) paymentComponent: PaymentwithOptionComponent;
  @ViewChild('investigationOrderDetail') investigationOrderDetail: InvestigationOrderDetailComponent;
  @ViewChild("printinvoiceorder", { static: true }) printinvoiceorder: InvoicePrintComponent;

  private printviewdatacontent: PrintpreviewComponent;
  @ViewChild('printviewdatacontent') set printpreviewContent(content: PrintpreviewComponent) {
    if(content && !this.printviewdatacontent) {
      this.printviewdatacontent = content;
    }
  }

  @ViewChild('hospitallist') public hospitallistComponent: MatSelectComponent;
  @ViewChild('clinclist') public clinclistComponent: MatSelectComponent;
  @ViewChild('departmentlist') public departmentlistComponent: MatSelectComponent;
  @ViewChild(RequisitionSettingComponent, { static: false }) personalidentification: RequisitionSettingComponent;



  @ViewChild('patientInfoComponent', { static: true })
  public patientInfoComponent: PatientinfoSearchComponent;
  @ViewChild('patientDetailsComponent', { static: true })
  public patientDetailsComponent: PatientDetailsComponent;

  @ViewChild('dateControldob', { static: false }) dateControldob: MaskDateInputComponent;
  @ViewChild('Month', { static: false }) month: MatTextboxComponent;
  @ViewChild('Year', { static: false }) year: MatTextboxComponent;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('Day', { static: false }) day: MatTextboxComponent;

  item: RequisitionsModel = new RequisitionsModel();

  /*formGroup: FormGroup = new FormGroup({
    hospital: new FormControl("", Validators.required),
    department: new FormControl("", Validators.required),
    clinic: new FormControl("", Validators.required)
  });*/

  clinicDisplayData: CommonDropdownModel[];
  hospitalData: any; //it is a dropdown CommonDropdownModel + basecurrencyid
  text: string = "requisitions";
  modalReference: NgbModalRef;
  bankName: string;
  optionArray: Array<ButtonDropdownModel> = [];
  invoiceid: any;
  contentdata: any;
  pdfSrc: any;
  fileNameOfPdf: string;
  displayDate: string;
  htmlHeaderData: any;
  eventSave: any;
  discountData: any[] = [];
  isDiscountApplicable: boolean = false;
  isSave: boolean = true;
  allServiceData: any;
  formGroup: FormGroup;
  submitted = false;
  labrequisitionsetting: FormGroup;
  patientRegistrationformGroup: FormGroup;
  htmltopdfstring: any;
  pdfFileName: any;
  is64string: boolean;
  headerstring: string;
  footerstring: string;
  displayPreview: boolean = false;
  selectedfacility: any;

  jsonvalue: any;
  printBy: any;
  currentdate: any;
  htmltstylestring: string;
  RegistrationTypeData: any;
  pageCss: string;
  mainreportviewerComponentPath: string;
  modulename: string;
  qrcodeviewer: any;
  usertenantid = this.common.getTokenValue("TenantId");
  hostUrl: string;
  invoiceWitoutPayment: boolean = false;
  patientPrexNameData: CommonDropdownModel[];
  GenderData: any;
  consultingdoctorData: any;
  DepartmentData: any;
  statetViseCityData: any;
  stateListData: any;
  CountryListData: any;
  hospitaletchData: any;

  investigationArray: Array<string> = [
  ];

  bthDate: Date;
  curDate: Date;
  yearBool: number;
  ageyear: number;
  agemonth: number;
  ageday: number;
  hideLabinvestgation: boolean = true;
  isLineWiseDiscount: boolean = false;
  isLineWiseDiscountWithPercentage: boolean = false;


  constructor(private router: Router,
    public ngbModal: NgbModal,
    private bankservice: BankService,
    private investigationService: InvestigationService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private requisitionsEntryService: RequisitionsEntryService,
    private activatedRoute: ActivatedRoute,
    private sharedservice: SharedService,
    public common: CommonMethod,
    private _fb: FormBuilder,
    private datePipe: DatePipe,
    private paymentService: PaymentService,
    public commonmethod: CommonMethod,
    public sanitizer: DomSanitizer,
    private datepipe: DatePipe,
    public patientregistrationService: PatientregistrationService) {
    this.hostUrl = window.location.origin;
  }

  BindPatientFormGroup() {
    this.patientRegistrationformGroup = this.formGroup.get("patientDetails") as FormGroup;
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.item.requisitionorderEntryDtl
  }

  ngOnInit(): void {
    this.item.empid = this.common.getTokenValue("employeeId");
    fetch('/assets/images/pdfcss/pdfGeneration.scss')
      .then(response => response.text())
      .then(data => {
        var css = data.split(/\r\n/);
        this.pageCss = css.join('');
      });

    this.sharedservice.registrationtype("", "").then((response: any) => {
      this.RegistrationTypeData = response.value;
    });
    this.Bindformgroup();
    this.BindPatientFormGroup();
    this.optionArray.push({ text: this.translationService.translate("Common.SaveandPrint") });
    this.optionArray.push({ text: this.translationService.translate("Common.Bill") });

    this.sharedservice.getFacilityList("", "basecurrencyId,displayName,id,name").then((response: any) => {
      this.hospitalData = response.value;
      this.hospitallistComponent.setDataSource(response.value);
    });


    this.sharedservice.getClinicList("locationTypeId eq 'CLINIC' ", "").then((response: any) => {
      this.clinicDisplayData = response.value;
    });

    this.sharedservice.getpatientprefixsList("", "").then((response: any) => {
      this.patientPrexNameData = response.value;
    });

    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.consultingdoctorData = response;
    });


    this.sharedservice.fetchOdataDepartment("", "").then((response: any) => {
      this.DepartmentData = response.value;
    })

    this.sharedservice.getCountryList("", "").then((response: any) => {
      this.CountryListData = response.value;
    })
    this.sharedservice.getStateList("", "").then((response: any) => {
      this.stateListData = response.value;
    })
    this.sharedservice.getStatetViseCityList("", "").then((response: any) => {
      this.statetViseCityData = response.value;
    })


    this.activatedRoute.params.subscribe((params) => {
      var id = params["id"];
      var entryFrom = params["entryFrom"];
      if(id) {
        this.requisitionsEntryService.getrequisitionentry(id).then((response) => {
          this.item = response;
          this.item.requestFrom = 'CREATEINVOICE';
          this.item.entryForm = entryFrom;
          this.item.visitTypeId = "LABORATORY";

          // this.investigationOrderDetail.item = this.item.requisitionorderEntryDtl;
          this.investigationArray = this.item.requisitionorderEntryDtl.map(x => x.investigationId);
          this.hideLabinvestgation = false;
          this.sharedservice.getAllPatientListDistinct(this.item.patientId).then((responsePatient: any) => {
            if(responsePatient) {
              this.item.patregiDetails.motherCrNo = responsePatient[0].firstName + " " + responsePatient[0].lastName;
              this.item.patregiDetails.firstName = responsePatient[0].firstName;
              this.item.patregiDetails.middleName = responsePatient[0].middleName;
              this.item.patregiDetails.lastName = responsePatient[0].lastName;
              this.item.patregiDetails.gender = responsePatient[0].gender;
              this.item.patregiDetails.dob = this.datepipe.transform(responsePatient[0].dob, this.commonmethod.datepipeFormat);
              this.item.patregiDetails.mobileNo = responsePatient[0].patientContactDetails[0].mobileNo;
              this.item.patregiDetails.email = responsePatient[0].patientContactDetails[0].emailId;
              this.item.patregiDetails.displayName = responsePatient[0].displayName;
              this.item.patregiDetails.patientId = this.item.patientId

              if(this.item.patregiDetails.dob) {
                this.item.patregiDetails.dob = moment(this.item.patregiDetails.dob, 'DD/MM/YYYY').format('YYYY-MM-DD');
                let dob = new Date(this.item.patregiDetails.dob);
                let currentDate = new Date();
                this.bthDate = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate());
                this.curDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
                var dobDate = this.commonmethod.CalculateAge(this.item.patregiDetails.dob);
                this.item.patregiDetails.ageyear = dobDate[0]
                this.item.patregiDetails.agemonth = dobDate[1]
                this.item.patregiDetails.ageday = dobDate[2]
              }

              var patientPrexName = this.patientPrexNameData.find(x => x.id === responsePatient[0].patientprefixId).id;
              if(patientPrexName) {
                this.item.patregiDetails.patientprefixId = patientPrexName;
              } else {
                this.item.patregiDetails.patientprefixId = "";
              }

              if(responsePatient[0].patientPhotographDetail) {
                this.item.patregiDetails.imagePath = this.sanitizer.bypassSecurityTrustUrl(responsePatient[0].patientPhotographDetail.imagePath);
              }
              else if(this.item.gender == "Female") {
                this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/female-shape.png");
              } else {
                this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");
              }

              this.item.gender = this.commonmethod.CalculateAgeGender(this.item.patregiDetails.dob, this.item.patregiDetails.gender, true);

              if(responsePatient[0].patientContactDetails[0]) {
                var houseNumber = responsePatient[0].patientContactDetails[0].houseNumber;
                if(houseNumber) {
                  var street = responsePatient[0].patientContactDetails[0].street
                  var statetViseCity = this.statetViseCityData.find(x => x.id === responsePatient[0].patientContactDetails[0].cityId)?.displayName;
                  var state = this.stateListData.find(x => x.id === responsePatient[0].patientContactDetails[0].stateId)?.displayName;
                  var country = this.CountryListData.find(x => x.id === responsePatient[0].patientContactDetails[0].countryId)?.displayName;
                  this.item.patregiDetails.address = houseNumber + (",") + street + (",") + statetViseCity + (",") + state + (",") + country;
                }
              }
            }

            if(this.item.facilityId) {
              var facilityId = this.hospitalData.find(x => x.id == this.item.facilityId);
              if(facilityId) {
                this.item.facilityId = facilityId.id;
                // this.hospitallistComponent.selected = this.item.facilityId;
                this.paymentService.setCurrencyIdOnPaymentSection.next(facilityId.basecurrencyid);
                this.selecthospitalData(this.item.facilityId);
              }
              this.investigationOrderDetail.bindInvestigationTable();
              //this.investigationOrderDetail.bindInvestigationTable(this.investigationArray)
              /////this.getPayment(this.item.requisitionorderEntryDtl)
            }
          });
          this.modalAssign();
          this.sharedservice.disablefield.next(this.item)
          this.getInvoiceTotalAmount();
        });

      } else {
        this.modalAssign();
        this.hideLabinvestgation = true;
        this.item.userId = this.commonmethod.getTokenValue("UserId");
        this.item.visitTypeId = "LABORATORY";

        if(this.item.userId) {
          this.sharedservice.getSystemSetting(this.item.userId).then((response) => {
            if(response) {
              this.item.facilityId = response.facilityId;
              this.item.departmentId = response.departmentId;
              this.item.clinicId = response.clinicId;
              if(this.item.facilityId) {
                var obj = this.hospitalData.find(x => x.id == this.item.facilityId);
                if (obj)
                  this.item.facilityId = obj.id
                this.paymentService.setCurrencyIdOnPaymentSection.next(obj.basecurrencyid);
                this.selecthospitalData(this.item.facilityId);

              }
              if(this.item.departmentId) {
                this.getClinic(this.item.departmentId);
              }
              this.investigationOrderDetail.selectedFacility = this.item.facilityId;
            }
          });
        }
      }

    });



    this.investigationService.calculateAmount.subscribe((res: any) => {
      this.getInvoiceTotalAmount();
    });
  }

  fetchData(event) {
    this.allServiceData = event;
    this.item.allService = this.allServiceData.allService;
    this.item.discountData = this.allServiceData.discountData;
  }

  getPayment(value) {
    this.item.requisitionorderEntryDtl = value
  }


  Bindformgroup() {
    this.formGroup = this._fb.group({
      hospital: new FormControl("", Validators.required),
      department: new FormControl("", Validators.required),
      clinic: new FormControl("", Validators.required),
      //referredBy: new FormControl("", Validators.required),
      //quickReport: new FormControl(null),
      //reportWhatsapp: new FormControl(null),
      //reportEmail: new FormControl(null),
      //reportPrint: new FormControl(null),
      CollectionDate: new FormControl(null),
      CollectionTime: new FormControl(null),
      ReportCollectionCentre: new FormControl(null),
      sampleCollect: new FormControl(null),
      CollectionAddress: new FormControl(null),
      remarks: new FormControl(null),
      discountFormGroup: new FormGroup({
        DiscountMethodId: new FormControl(""),
        DiscountTypeId: new FormControl(""),
        DiscountValue: new FormControl(""),
        DiscountAmount: new FormControl(""),
        RecommendedBy: new FormControl(""),
        EmpNumber: new FormControl(""),
        DiscountReason: new FormControl(""),
        DiscountMasterId: new FormControl(""),
        AuthorizedBy: new FormControl(""),
        TotalBillAmount: new FormControl(""),
        Status: new FormControl(null),
        Remarks: new FormControl(""),
        employeeDependentDetail: new FormGroup({
          crnumber: new FormControl()
        })
      }),
      patientDetails: new FormGroup({
        MobileNo: new FormControl(null, [Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$"), Validators.maxLength(17), Validators.minLength(10)]),
        Email: new FormControl(null),
        quickReport: new FormControl(null),
        PatientprefixId: new FormControl(null),
        FirstName: new FormControl(null),
        MiddleName: new FormControl(null),
        LastName: new FormControl(null),
        Gender: new FormControl(null),
        dob: new FormControl(""),
        Year: new FormControl(null),
        Month: new FormControl(null),
        Day: new FormControl(null),
        reportwhatssapp: new FormControl(null),
        reportemail: new FormControl(null),
        referredBy: new FormControl("", Validators.required),
        ReferralInfo: new FormControl(null),
        ReportCollectionCentre: new FormControl(null),
      }),
      settlementformGroup: new FormGroup({
        TotalInvoiceAmount: new FormControl(""),
        TotalPayableAmount: new FormControl(""),
        TotalDepositeAmount: new FormControl(""),
        TotalAdjustDeposiAmount: new FormControl(""),
        AdjustDeposiAmount: new FormControl(""),
        NetPayableAmount: new FormControl(""),
        RefundAmount: new FormControl(""),
        AdjustAmount: new FormControl(null),
        PartiaSettlementReason: new FormControl("")
      })

    })
  }

  selecthospitalData(id) {
    this.item.facilityId = id;
    this.investigationOrderDetail.selectedFacility = this.item.facilityId;
    if(id) {
      var obj = this.hospitalData.find(x => x.id == id);
      if (obj)
        this.paymentService.setCurrencyIdOnPaymentSection.next(obj.basecurrencyid);
    }
    this.getDepartment(id);
  }

  selectdepartment(id) {
    this.item.departmentId = id;
    this.getClinic(this.item.departmentId);
  }

  selectclinicId(event) {
    this.item.clinicId = event;
  }

  modalAssign() {
    if(this.item && !this.item.requisitionorderEntryDtl) {
      this.item.requisitionorderEntryDtl = [];
    }
    if(!this.item.invoiceDiscount) {
      this.item.invoiceDiscount = new InvoicediscountModel();
    }

    if(!this.item.invoiceMasterDetail) {
      this.item.invoiceMasterDetail = new InvoiceMasterDetail();
    }

    if(!this.item.invoicePaymentDetails) {
      this.item.invoicePaymentDetails = [];
    }

    if(!this.item.invoicePayment) {
      this.item.invoicePayment = new InvoicePayment();
    }
    if(!this.item.patregiDetails) {
      this.item.patregiDetails = new PatregiModel();
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      this.save(false, false);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && (event.key === 'x' || event.key === 'X')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    let labConfig = this.commonmethod.getTokenValue("LabConf");
    if(labConfig && labConfig == "BASIC") {
      this.router.navigate(["laboratory/labrequisitions"]);
    }
    else {
      this.router.navigate(["laboratory/dashboard"]);
    }
  }

  public onVisitNumberchange(event) {
  }

  CallBackGetCrNo(event: any) {
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  modalClose() {
    this.modalReference.close();
  }

  OnBankSubmitCancelClick(event) {
    this.modalClose();

    this.bankservice.fetchOdata("", "").then((response: any) => {
      this.paymentComponent.paymentmodeComponent.bankData = response.value;
      this.paymentComponent.paymentmodeComponent.setBankName(event);
    });
  }

  OnAddBankfun(event, bankcontent) {
    this.bankName = event;
    this.modalReference = this.ngbModal.open(bankcontent, { size: "lg" });
  }
  discountTypeChange(param: any) {
    if(param.discountType == "Line") {
      this.isLineWiseDiscount = true;

      if(param.discountMethod == "Percentage") {
        this.isLineWiseDiscountWithPercentage = true;
        this.isLineWiseDiscount = false;
      } else {
        this.isLineWiseDiscountWithPercentage = false;
        this.isLineWiseDiscount = true;
      }
    }
    else {
      this.isLineWiseDiscount = false;
    }

    console.log(param);
  }

  getInvoiceTotalAmount() {
    this.paymentComponent.paymentmodeComponent.item = [];
    this.paymentComponent.paymentmodeComponent.tableComponent.refresh();
    let totalBillAmount = 0;
    let receivedAmount = 0;
    let toBeCollected = 0;

    if(this.item.requisitionorderEntryDtl) {
      this.item.requisitionorderEntryDtl.forEach(element => {
        totalBillAmount = totalBillAmount + Number(element.price);
      });
    }

    if(this.item.invoicePaymentDetails) {
      this.item.invoicePaymentDetails.forEach(element => {
        receivedAmount = receivedAmount + element.receivedAmount;
      });
    }

    this.item.invoicePayment.totalBillAmount = totalBillAmount;
    this.item.invoicePayment.totalAmount = receivedAmount;
    this.item.invoicePayment.toBeCollected = totalBillAmount - receivedAmount;
    if(this.item.invoicePayment.toBeCollected < 0) {
      this.item.invoicePayment.toBeCollected = 0;
      this.item.invoicePayment.totalAmount = 0;
      this.item.invoicePayment.totalBillAmount = 0;
      totalBillAmount = 0;
      receivedAmount = 0;
      toBeCollected = 0;
      ////this.paymentmodeComponent.tableComponent.dataSource.data = [];
      this.item.invoicePaymentDetails = [];
    }
    //this.paymentComponent.clearItem();
    this.setCollectedPrice();
  }
  IsValidDate(inputDate, fcName) {
    try {
      var dateobj = moment(inputDate);
      if (dateobj.isValid() === false) {
        this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
      }
      if(fcName === 'CollectionDate') {
        var today = moment();
        var dobDate = moment(inputDate);
        if (today.diff(dobDate) <= 0) {
          this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
        }
      }
    } catch {
      this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
    }
  }

  async save(preview: boolean, isPrint: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    // let button = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    // button.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.formGroup.controls["patientDetails"].markAllAsTouched();
      if(this.item.patregiDetails['patientId']) {
        this.formGroup.controls['patientDetails']['controls']['MobileNo'].setErrors(null);
        ////this.formGroup.controls['patientDetails']['controls']['Email'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['quickReport'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['PatientprefixId'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['FirstName'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['MiddleName'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['LastName'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['Gender'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['dob'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['Year'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['Month'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['Day'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['reportwhatssapp'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['reportemail'].setErrors(null);
        //this.formGroup.controls['patientDetails']['controls']['referredBy'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['ReferralInfo'].setErrors(null);
        this.formGroup.controls['patientDetails']['controls']['ReportCollectionCentre'].setErrors(null);
        this.formGroup.updateValueAndValidity();
      }
      if(this.item.patregiDetails.reportEmail == true && !this.item.patregiDetails.email) {
        this.formGroup.controls['patientDetails']['controls']['Email'].setErrors({ require: true });
        this.formGroup.updateValueAndValidity();
      }
      else {
        this.formGroup.controls['patientDetails']['controls']['Email'].setErrors(null);
        this.formGroup.updateValueAndValidity();
      }
      if(this.item.patregiDetails.yearDisplay > 126) {
        this.validationAdd(this.item.patregiDetails.yearDisplay);
      }
      if(this.formGroup.invalid) {
        this.eventSave.event.srcElement.disabled = false;
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if (moment(this.item.patregiDetails.dob, "YYYY-MM-DD").isValid() == false) {
        this.item.patregiDetails.dob = moment(this.item.patregiDetails.dob, "DD-MM-YYYY").format('YYYY-MM-DD');
        this.item.patregiDetails.dob = new Date(this.item.patregiDetails.dob);
      } else {
        this.item.patregiDetails.dob = new Date(this.item.patregiDetails.dob);
      }

      this.item.doctorId = this.item.patregiDetails.referredBy;
      let objnew = this.RegistrationTypeData.filter((f) => f.name.toLowerCase() == "quick registration");
      if (objnew.length > 0)
        this.item.patregiDetails.registrationtypeId = (objnew as CommonDropdownModel[])[objnew.length - 1].id;
      if (this.item.patregiDetails.quickReport)
        this.item.quickReport = true;
      else
        this.item.quickReport = false;


      if (this.item.patregiDetails.reportEmail)
        this.item.reportEmail = true;
      else
        this.item.reportEmail = false;


      if (this.item.patregiDetails.reportWhatsapp)
        this.item.reportWhatsapp = true;
      else
        this.item.reportWhatsapp = false;


      if(!this.item.patregiDetails.registrationtypeId || this.item.patregiDetails.registrationtypeId == "00000000-0000-0000-0000-000000000000") {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.MsgforCreatePatientRegistrationType"));
        this.eventSave.event.srcElement.disabled = false;
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.patregiDetails["patientId"]) {
        this.item.patientId = this.item.patregiDetails["patientId"];
      }
      else {
        this.item.patientId = "00000000-0000-0000-0000-000000000000";
      }
      if(this.item.patientId != "00000000-0000-0000-0000-000000000000") {
        // await this.sharedservice.getPatientregistration(this.item.patientId).then((response) => {
        //   this.item.organisationId = response?.patientInsuranceDetail?.organizationName;
        // });
      }

      if(this.item.requisitionorderEntryDtl === null || this.item.requisitionorderEntryDtl.length === 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Investigation.NoRecordInvestigation"));
        this.eventSave.event.srcElement.disabled = false;
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      // this.IsValidDate(this.item.collectionDate, 'CollectionDate');
      var date = this.datePipe.transform(new Date, this.common.datepipeFormat);
      var disDate = date.toString().replace("/", "");
      this.displayDate = disDate.toString().replace("/", "");

      /* concate date & time */
      var dateFromat = moment(this.item.collectionDate).format(this.common.momentFormat);
      if (this.item.collectionTime)
        this.item.collectionDatetime = moment.utc(dateFromat + ' ' + this.item.collectionTime);
      else
        this.item.collectionDatetime = moment.utc(dateFromat);


      if(!this.item.collectionDate && !this.item.collectionTime) {
        this.item.collectionDatetime = '0001-01-01T00:00:00';
      }

      this.item.invoicePaymentDetails = this.paymentComponent.paymentmodeComponent.item;
      if(this.invoiceWitoutPayment == false) {
        if(this.item.invoicePaymentDetails == undefined || this.item.invoicePaymentDetails.length === 0) {
          this.formValidationService.showFailerToast(this.translationService.translate("Billing.PaymentMsg"));
          this.eventSave.event.srcElement.disabled = false;
          (button as HTMLElement).removeAttribute('disabled');
      return;
        }
      }
      if(this.item.invoiceMasterDetail.settlementType == 'FullSettlement' && this.item.invoicePayment.toBeCollected != 0 && this.invoiceWitoutPayment == false) {
        this.formValidationService.showFailerToast(this.translationService.translate("Billing.AmountNotMatch"));
        this.eventSave.event.srcElement.disabled = false;
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.invoiceMasterDetail.settlementType == "PartialSettlement" && this.item.invoicePayment.toBeCollected < 1) {
        this.formValidationService.showFailerToast(this.translationService.translate("BillingMain.ToBeCollectedValidate"));
        this.eventSave.event.srcElement.disabled = false;
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }


      this.item.patientPersonalIdentificationDetails = this.personalidentification.getData();

      if(this.item.id) {
        this.requisitionsEntryService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"));
          this.clearAll();
          this.eventSave.event.srcElement.disabled = false;
          if(response != undefined) {
            this.invoiceid = response["invoiceId"];
            if(response["invoiceId"]) {
              this.getBillNo(response["invoiceId"]);
              this.GetPatientDetail(response["patientId"]);
              this.printinvoiceorder.invoiceData(response["invoiceId"], "A4", "SAVE", "").then((htmlresponse) => {
                this.displayPreview = isPrint;
                this.mainreportviewerComponentPath = "/reportviewer/mainreport/";
                this.decodeURI(response["invoiceId"]).then((qrresponse) => {
                  qrresponse.moduleId = this.jsEncode(qrresponse.moduleId);
                  qrresponse.reportId = this.jsEncode(qrresponse.reportId);
                  qrresponse.tenantId = this.jsEncode(qrresponse.tenantId);
                  var url = location.origin.toString() + this.mainreportviewerComponentPath + qrresponse.moduleId + "/" + qrresponse.reportId + "/" +
                    qrresponse.tenantId;
                  this.jsonvalue = url;
                  console.log(url);
                });
                this.contentdata = htmlresponse.uiBodyHtml;
                this.pdfSrc = 'data:text/html;base64,' + htmlresponse.base64String;
                this.fileNameOfPdf = this.item.invoiceCode + "-" + this.item.firstName + "-" + this.displayDate;
                // // this.htmlHeaderData = this.printinvoiceorder.headerData();
                // // this.htmltstylestring = "<head><link rel='stylesheet' href='" + this.hostUrl + "'/styles.css'><style>.logo{float:left;width:35%}.address{float:right;width:50%;text-align:right}.title_rep{font-size:25px;font-weight:700}table.bottomBorder{border-collapse:collapse}@page :first{margin-top:-7.5%}@page{margin:0}table.bottomBorder td,table.bottomBorder th{border-bottom:1px solid #ccc;padding:7px}.footer{position:fixed;left:0;bottom:0;width:100%;background-color:transparent;color:#333;text-align:center}.responsive-table td{word-break:break-word;vertical-align:text-top}#listtable{page-break-inside:avoid}@media screen and (max-width:525px){table[class=wrapper]{width:100%!important}td[class=logo]{text-align:left;padding:20px 0 20px 0!important}[type=button]:not(:disabled),[type=reset]:not(:disabled),[type=submit]:not(:disabled),button:not(:disabled){cursor:pointer;display:none}}@media print{.app-footer{display:none!important}}.h-200{height:200px}.patient-sign{float:left;width:20%;height:100px;font-size:15px}.patient-authorized{float:right;width:20%;height:100px;font-size:15px}.pirit-el{margin-top:-10% ,!important;padding:0}.table-1{font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#333;max-width:1000px;margin:0 auto;border:0 solid #e0e0e0}.h-80{height:80px}.fl-left{float:left}.facility{float:right;width:60%;text-align:right;line-height:25px;font-size:15px}.clear{clear:both}.font-15{font-size:15px}.pt-0{padding-left:0}.al-right{text-align:right}.al-left{text-align:left}.mt-10-mins{margin-top:-10%!important}.hr-1{color:#666;border:solid 1px #333}.width-52{width:52%}.ft13{font-size:13px}.width-47{width:47%}.pr-0{padding-right:0!important}.pt0{padding-left:0!important}.dis-block{display:block!important}.bold{font-weight:700!important}#generalcontent{display:none!important}   table {font-size: 17px !important; line-height: 19px !important;}   table tr { font-size: 17px !important;}   table p {font-size: 17px !important;}   table span {font-size: 17px !important;} table strong {font-size: 17px !important;}</style></head>";
                // // this.htmltopdfstring = this.htmltstylestring + "<body>" + this.contentdata + "</body>";
                // // this.htmltopdfstring = this.htmltopdfstring.replace(/\x3C!--.*?-->/sg, "");
                // // this.htmltopdfstring = this.htmltopdfstring.replace('class="qrcode"><img ', 'class="qrcode"><img style="height: 100px;"');
                // // this.htmltopdfstring = this.htmltopdfstring.replace('max-width: 950px; ', '');
                // // this.footerstring = "<div></div>";
                this.headerstring = this.printinvoiceorder.facilityAddress;
                var token, decoded;
                token = localStorage.getItem("access_token");
                decoded = jwt_decode(token);
                this.printBy = decoded.idp;
                this.currentdate = this.datePipe.transform(new Date(), this.commonmethod.dateTimepipeFormat);
                this.footerstring = this.printBy + "," + this.currentdate;
                if(isPrint) {
                  this.is64string = true;
                } else {
                  this.is64string = false;
                }

                // this.sharedservice.pdfGenerate(this.contentdata, response["invoiceId"], this.htmlHeaderData, this.footerstring, this.pageCss).then((data) => {
                //   this.pdfFileName = data;
                //   if(isPrint) {
                //     this.is64string = true;
                //   } else {
                //     this.is64string = false;
                //   }
                // });
                // // this.sharedservice.pdfServiceGenerate(response["invoiceId"]).then((data) => {

                // // });
              });
            }
          } else { this.backToList(); }

        },
          (rejected: RejectedResponse) => {
            this.eventSave.event.srcElement.disabled = false;
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      } else {
        if ((this.item.invoicePaymentDetails && this.item.invoicePaymentDetails.length == 0) || this.invoiceWitoutPayment == true) {
          this.item.invoiceMasterDetail.settlementType = "NoSettlement";
        }
        this.item.invoiceMasterDetail.isSettlement = true;
        this.requisitionsEntryService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"));
            this.clearAll();
            this.eventSave.event.srcElement.disabled = false;
            if(response != null) {
              this.invoiceid = response["invoiceId"];

              if(response["invoiceId"]) {
                if(response["invoicePaymentDetails"] && response["invoicePaymentDetails"].length == 0) {
                  response["invoiceMasterDetail"]["settlementType"] = "NoSettlement";
                }
                this.getBillNo(response["invoiceId"]);
                this.GetPatientDetail(response["patientId"]);
                this.displayPreview = isPrint;
                this.mainreportviewerComponentPath = "/reportviewer/mainreport/";
                this.decodeURI(response["invoiceId"]).then((qrresponse) => {
                  qrresponse.moduleId = this.jsEncode(qrresponse.moduleId);
                  qrresponse.reportId = this.jsEncode(qrresponse.reportId);
                  qrresponse.tenantId = this.jsEncode(qrresponse.tenantId);
                  var url = location.origin.toString() + this.mainreportviewerComponentPath + qrresponse.moduleId + "/" + qrresponse.reportId + "/" +
                    qrresponse.tenantId;
                  this.jsonvalue = url;
                  console.log(url);
                });
                this.printinvoiceorder.invoiceData(response["invoiceId"], "A4", "SAVE", "").then((htmlresponse) => {
                  this.contentdata = htmlresponse.uiBodyHtml;
                  this.pdfSrc = 'data:text/html;base64,' + htmlresponse.base64String;
                  this.fileNameOfPdf = this.item.invoiceCode + "-" + this.item.firstName + "-" + this.displayDate;
                  // this.htmlHeaderData = this.printinvoiceorder.headerData();
                  // this.htmltopdfstring = this.contentdata;
                  // this.htmltstylestring = "<head><link rel='stylesheet' href='" + this.hostUrl + "'/styles.css'><style>.logo{float:left;width:35%}.address{float:right;width:50%;text-align:right}.title_rep{font-size:25px;font-weight:700}table.bottomBorder{border-collapse:collapse}@page :first{margin-top:-7.5%}@page{margin:0}table.bottomBorder td,table.bottomBorder th{border-bottom:1px solid #ccc;padding:7px}.footer{position:fixed;left:0;bottom:0;width:100%;background-color:transparent;color:#333;text-align:center}.responsive-table td{word-break:break-word;vertical-align:text-top}#listtable{page-break-inside:avoid}@media screen and (max-width:525px){table[class=wrapper]{width:100%!important}td[class=logo]{text-align:left;padding:20px 0 20px 0!important}[type=button]:not(:disabled),[type=reset]:not(:disabled),[type=submit]:not(:disabled),button:not(:disabled){cursor:pointer;display:none}}@media print{.app-footer{display:none!important}}.h-200{height:200px}.patient-sign{float:left;width:20%;height:100px;font-size:15px}.patient-authorized{float:right;width:20%;height:100px;font-size:15px}.pirit-el{margin-top:-10% ,!important;padding:0}.table-1{font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#333;max-width:1000px;margin:0 auto;border:0 solid #e0e0e0}.h-80{height:80px}.fl-left{float:left}.facility{float:right;width:60%;text-align:right;line-height:25px;font-size:15px}.clear{clear:both}.font-15{font-size:15px}.pt-0{padding-left:0}.al-right{text-align:right}.al-left{text-align:left}.mt-10-mins{margin-top:-10%!important}.hr-1{color:#666;border:solid 1px #333}.width-52{width:52%}.ft13{font-size:13px}.width-47{width:47%}.pr-0{padding-right:0!important}.pt0{padding-left:0!important}.dis-block{display:block!important}.bold{font-weight:700!important}#generalcontent{display:none!important}   table {font-size: 17px !important; line-height: 19px !important;}   table tr { font-size: 17px !important;}   table p {font-size: 17px !important;}   table span {font-size: 17px !important;} table strong {font-size: 17px !important;}</style></head>";
                  // this.htmltopdfstring = this.htmltstylestring + "<body>" + this.contentdata + "</body>";
                  // this.htmltopdfstring = this.htmltopdfstring.replace(/\x3C!--.*?-->/sg, "");
                  // this.htmltopdfstring = this.htmltopdfstring.replace('class="qrcode"><img ', 'class="qrcode"><img style="height: 100px;"');
                  // this.htmltopdfstring = this.htmltopdfstring.replace('max-width: 950px; ', '');
                  // this.headerstring = "<div></div>";
                  // this.footerstring = "<div></div>";
                  this.headerstring = this.printinvoiceorder.facilityAddress;
                  var token, decoded;
                  token = localStorage.getItem("access_token");
                  decoded = jwt_decode(token);
                  this.printBy = decoded.idp;
                  this.currentdate = this.datePipe.transform(new Date(), this.commonmethod.dateTimepipeFormat);
                  this.footerstring = this.printBy + "," + this.currentdate;
                  if(isPrint) {
                    this.is64string = true;
                  } else {
                    this.is64string = false;
                  }
                  // this.sharedservice.pdfGenerate(this.contentdata, response["invoiceId"], this.htmlHeaderData, this.footerstring, this.pageCss).then((data) => {
                  //   this.pdfFileName = data;
                  //   if(isPrint) {
                  //     this.is64string = true;
                  //   } else {
                  //     this.is64string = false;
                  //   }
                  // });
                  // // this.sharedservice.pdfServiceGenerate(response["invoiceId"]).then((data) => {

                  // // });
                });
              }
            } else {
              this.backToList();
            }
            if(preview == false) {
              this.backToList();
            }

          },
          (rejected: RejectedResponse) => {
            this.eventSave.event.srcElement.disabled = false;
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    } catch(error) {
      this.eventSave.event.srcElement.disabled = false;
    }
  }

  CallBackOptionBtnClick(event) {
    this.eventSave = event;
    this.eventSave.event.srcElement.disabled = true;
    if(event.btnText === 'Save') {
      this.invoiceWitoutPayment = false;
      this.save(false, false);
    }
    else if(event.btnText === 'Save and Preview') {
      this.invoiceWitoutPayment = false;
      this.save(true, false);
    }
    else if(event.btnText === "Bill") {
      this.item.invoiceMasterDetail.isSettlement = false;
      this.invoiceWitoutPayment = true;
      this.save(true, false);
    } else {
      this.save(true, true);
    }
  }

  onClearSelect() {
    var clearText = this.translationService.translate("Common.AreYouSureYouWantToClear");
    Swal.fire({
      title: 'Warning',
      text: clearText,
      icon: 'question',
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if(result.value) {
        this.clearAll();
      }
    });
  }

  clearAll() {
    this.formGroup.markAsUntouched();
    this.item = new RequisitionsModel();
    this.item.invoicePaymentDetails = [];
    this.item.requisitionorderEntryDtl = [];
    this.item.invoicePayment = new InvoicePayment();
    this.item.invoiceMasterDetail = new InvoiceMasterDetail();
    this.item.invoiceDiscount = new InvoicediscountModel();
    this.paymentComponent.clearItem();
    this.investigationOrderDetail.clearItem();
    this.item.invoicePayment = new InvoicePayment();
    this.departmentlistComponent.dataSource = [];
    this.clinclistComponent.dataSource = [];
  }


  getClinic(departmentId) {
    this.sharedservice.getClinicRC("departmentId eq " + departmentId, "id,name,displayName,departmentId,clinicId").then((response: any) => {
      response.value = response.value.filter((thing, i, arr) => arr.findIndex(t => t.clinicId === thing.clinicId && t.departmentId == thing.departmentId && t.name) === i);
      response.value.forEach(element => {
        if (element.clinicId != "00000000-0000-0000-0000-000000000000" && this.clinicDisplayData.length > 0) {
          var data = this.clinicDisplayData.find(x => x.id == element.clinicId) ? this.clinicDisplayData.find(x => x.id == element.clinicId).displayName : "";
          if(data) {
            element.displayName = data;
            element.name = data;
          }
        }
      });
      this.clinclistComponent.setDataSource(response.value);
      if(response.value.length == 1) {
        this.item.clinicId = response.value[0].id;
        this.clinclistComponent.selected = this.item.clinicId
      }
    });
  }

  getDepartment(facilityId) {
    this.sharedservice.fetchOdataDepartment("facilityId eq " + facilityId, "id,name,displayName,facilityId").then((response: any) => {
      this.departmentlistComponent.setDataSource(response.value);
      if(response.value.length == 1) {
        this.item.departmentId = response.value[0].id;
        this.departmentlistComponent.selected = this.item.departmentId;
        this.getClinic(this.item.departmentId);
      }
    });
  }


  changesInOrder(Data) {
    this.getInvoiceTotalAmount();
  }

  getBillNo(invoiceId): Promise<void> {
    return new Promise(resolve => {
      this.sharedservice.invoicemastersfetchOdata("", "id,code").then((response: any) => {
        response.value.forEach(element => {
          if (invoiceId == element.id) {
            this.item.invoiceCode = element.code;
          }
        });
      });
    });
  }
  GetPatientDetail(patientId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedservice
        .getPatientregistration(patientId)
        .then((response) => {
          if(response["patregi"].lastName) {
            this.item.firstName = response["patregi"].firstName + " " + response["patregi"].lastName;
          } else {
            this.item.firstName = response["patregi"].firstName;
          }
        });
    });
  }
  setCollectedPrice() {
    this.paymentComponent.setItemPaymentValue(
      this.item.invoicePayment.toBeCollected
    );
  }

  setCollectedPriceByServiceList(value) {
    this.paymentComponent.setItemPaymentValue(
      this.item.invoicePayment.toBeCollected = value
    );
  }



  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }

  decodeURI(invoiceId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "bill";
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedservice.getEncodeDatareportdata(this.modulename, invoiceId, this.usertenantid, "false").then((reportresponse) => {
        this.qrcodeviewer = reportresponse;
        resolve(this.qrcodeviewer);
      });
    });
  }
  validationAdd(event) {
    if(event < 126) {
      this.patientRegistrationformGroup.controls["Year"].setErrors(null);
    } else {
      this.patientRegistrationformGroup.controls["Year"].setErrors({ CustomError: true });
      //this.formValidationService.showFailerToast(this.translationService.translate("Common.maxvalidation"));
      return;
    }
    this.patientRegistrationformGroup.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  onPrintPaperChange(event) {
    if(this.printviewdatacontent) {
      this.sharedservice.pdfServiceGenerate(this.invoiceid, event, "PREVIEW").then((htmlresponse) => {
        this.printviewdatacontent.printcontent = this.sanitizer.bypassSecurityTrustHtml(htmlresponse.uiBodyHtml);
      });
    }
  }

  onCloseprintpreviewClick(event) {
    this.contentdata = undefined;
    this.is64string = false;
  }
}

