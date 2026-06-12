import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from "@angular/forms";
import { SharedService } from "../../services/shared.service";
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  ButtonDropdownModel,
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  InvoicediscountModel,
  InvoiceMasterDetail,
  InvoicePayment,
  MaskDateInputComponent,
  MatSelectComponent,
  MatTextboxComponent,
  PaymentModeComponent,
  PaymentService,
  PaymentwithOptionComponent,
  QrCodeViewerModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  ItemData,
  PharmacyReturnModel,
} from "../../models/pharmacy-return-model";
import { PatientinfoSearchComponent, PatregiModel } from "patient-service-app";
import { PharmacyreturnService } from "../../services/pharmacyreturn.service";
import { DatePipe, DecimalPipe } from "@angular/common";
import moment from "moment";
import { PharmacyPosService } from "../../services/pharmacypos-service";

@Component({
  selector: "pharmacy-pharmacy-return-details",
  templateUrl: "./pharmacy-return-details.component.html",
  styleUrls: ["./pharmacy-return-details.component.css"],
})
export class PharmacyReturnDetailsComponent implements OnInit {
  @Input() tableListName: string = "Pharmacy-Return-Details-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("patientSearchComponent")
  patientSearchComponent: PatientinfoSearchComponent;
  @ViewChild("paymentComponent", { static: false })
  paymentComponent: PaymentwithOptionComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  formGroup: FormGroup;
  item: PharmacyReturnModel = new PharmacyReturnModel();
  patregiModel: PatregiModel = new PatregiModel();
  itemData: ItemData = new ItemData();
  isVisibilitySelectPatient: boolean = false;
  text = "Pharmacy-Return";
  editInvoice: boolean = false;
  optionArray: Array<ButtonDropdownModel> = [];
  modalReference: NgbModalRef;
  items: any;
  amt: any;
  submitted = false;
  eventSave: any;
  module: string = "PHARMACYRETURN";
  billType = "Cash";
  patientType: string = "OPD";

  fileNameOfPdf: any;
  pdfSrc: any;
  is64string: any;
  currentfacility: string;
  currentDepartment: string;
  currentStore: string;
  //IpdPosModel
  ipdFacilityShow: boolean = false;
  isIpdPatientType: boolean = false;
  hospitalData: CommonDropdownModel[] = [];
  wardData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  bedClassData: CommonDropdownModel[] = [];
  bedData: CommonDropdownModel[] = [];
  doctorData: CommonDropdownModel[] = [];
  PrescribeDoctorData: any;
  ipdPosFormGroup: FormGroup;
  userId: string = this.commonmethod.getTokenValue("UserId");

  constructor(
    private _fb: FormBuilder,
    public translationService: ResourceTranslationService,
    private router: Router,
    public common: CommonMethod,
    public pharmacyreturnservice: PharmacyreturnService,
    private decimalPipe: DecimalPipe,
    private datePipe: DatePipe,
    private sharedService: SharedService,
    public commonmethod: CommonMethod,
    private paymentService: PaymentService,
    private formValidationService: FormValidationService
  ) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.ctrlKey && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
      event.preventDefault();
      const mockBtn = document.createElement('button');
      this.CallBackOptionBtnClick({ event: { target: mockBtn, srcElement: mockBtn }, btnText: 'Save' });
    } else if (event.code === 'Escape' && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      const searchInput = document.querySelector('psa-patientinfo-search input, input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
      if (searchInput) { searchInput.focus(); searchInput.select(); }
    }
  }

  ngOnInit(): void {
    this.item.empId = this.commonmethod.getTokenValue("employeeId");
    this.item.pharmacyItems = [];
    this.optionArray.push({
      text: this.translationService.translate("Common.SaveandPrint"),
    });
    this.item.userId = this.commonmethod.getTokenValue("UserId");
    this.isVisibilitySelectPatient = true;
    this.editInvoice = true;
    this.Bindformgroup();
    this.modalAssign();
    this.bindtable();
    this.BindMasterData();
    this.ipdPosFormGroup = this.formGroup.controls[
      "ipdPosFormGroup"
    ] as FormGroup;
    this.item.visitTypeId = "PHARMACY";

    this.pharmacyreturnservice.invoicedata.subscribe((res: any) => {
      this.items = res;
      this.bindinvoice();
    });
  }

  onBillTypeChange(event) {
    this.billType = event.value;
    if (this.billType == "Cash" && this.item.crNo) {
      this.item.dispenseReturnType = "OPD";
    } else if (this.billType == "Credit" && this.item.crNo) {
      this.item.dispenseReturnType = "OPDCR";
    } else if (
      this.billType == "Cash" &&
      this.item.admissionNo != "00000000-0000-0000-0000-000000000000"
    ) {
      this.item.dispenseReturnType = "IPD";
    } else if (
      this.billType == "Credit" &&
      this.item.admissionNo != "00000000-0000-0000-0000-000000000000"
    ) {
      this.item.dispenseReturnType = "IPDCR";
    }
  }

  onTextValueChange(field) {
    console.log("ff", field);
    this.itemData[field.text] = field.value;
  }

  Bindformgroup() {
    this.formGroup = this._fb.group({
      billType: new FormControl(""),
      patientType: new FormControl(""),
      Code: new FormControl("", Validators.required),
      invoiceNo: new FormControl(""),
      itemName: new FormControl(""),
      batchId: new FormControl(""),
      quantity: new FormControl(""),
      discountFormGroup: new FormGroup({
        DiscountMethodId: new FormControl(""),
        DiscountTypeId: new FormControl(""),
        DiscountValue: new FormControl(""),
        DiscountAmount: new FormControl(""),
        RecommendedBy: new FormControl(""),
        EmpNumber: new FormControl(""),
        DiscountReason: new FormControl(""),
        AuthorizedBy: new FormControl(""),
        TotalBillAmount: new FormControl(""),
        Status: new FormControl(null),
        Remarks: new FormControl(""),
        DiscountMasterId: new FormControl(""),
        employeeDependentDetail: new FormGroup({
          crnumber: new FormControl(),
        }),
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
        PartiaSettlementReason: new FormControl(""),
      }),
      ipdPosFormGroup: new FormGroup({
        facilityId: new FormControl(""),
        wardId: new FormControl(""),
        roomId: new FormControl(""),
        bedClassId: new FormControl(""),
        bedId: new FormControl(""),
      }),
    });
  }

  modalAssign() {
    // if(this.item && !this.item.inventoryItems) {
    //   this.item.inventoryItems = [];
    // }
    if (!this.item.invoicePaymentDetails) {
      this.item.invoicePaymentDetails = [];
    }
    if (!this.item.invoicePayment) {
      this.item.invoicePayment = new InvoicePayment();
    }
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getUserPreference(this.item.userId),
      ]).then(async function (response: any) {
        current.item.facilityId = response[0].facilityId;
        current.item.departmentId = response[0].departmentId;
        current.currentfacility = response[0].facilityId;
        current.currentDepartment = response[0].departmentId;
        current.getfacilityid(response[0].facilityId);
        resolve();
      });
    });
  }

  getfacilityid(id): Promise<void> {
    return new Promise((resolve, reject) => {
      this.sharedService
        .getFacilityInfo("id eq " + id, "displayName,id,name,baseCurrencyid")
        .then((response: any) => {
          console.log("currencyID", response.value);
          if (response.value && response.value.length > 0) {
            this.paymentService.setCurrencyIdOnPaymentSection.next(
              response.value[0].basecurrencyid
            );
          }
        });
    });
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["pharmacy/pharmactrequisitionlist"]);
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  create() {
    // if (this.item.patientId) {
    this.itemData = new ItemData();
    this.Modalpopup();
    // }
    // else {
    //   this.formValidationService.showFailerToast(
    //     this.translationService.translate("PharmacyReturn.Message"));
    //   return
    // }
  }

  Modalpopup() {
    console.log(this.item.patientId);
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom sidebarModal-95percent"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  OnModalContentClose(event) {
    this.items = event;
    this.modalReference.close();
    this.bindinvoice();
    this.addItemData();
  }

  async bindinvoice() {
    const firstItem = this.items[0];
    this.itemData.invoiceNo = firstItem.code;
    this.itemData.itemName = firstItem.itemName;
    this.item.requisitionId = firstItem.id;
    if (!this.item.patientId) {
      this.item.patientId = firstItem.patientId;
    }
    this.item.crNo = firstItem.crNo;
    this.item.patientName = firstItem.patientName;
    this.item.dispenseReturnType = firstItem.dispenseType;
    this.item.storeId = firstItem.storeId;
    this.item.doctorId = firstItem.doctorId;
    await this.GetPatientDetail(this.item.patientId);
    await this.patientSearchComponent.getDataBYCrNo(this.item.crNo);

    // this.sharedService.invoicemastersfetchOdata("appointmentId eq " + firstItem.id, "code,id").then((billresponse: any) => {
    //   this.itemData.docId = billresponse.value[0].id;
    //   this.itemData.docNumber = billresponse.value[0].code;
    // });
  }

  async addItemData() {
    if (this.item.patientId) {
      this.items.forEach(async (invoice) => {
        invoice.inventoryItems.forEach(async (el) => {
          var nitems: ItemData = new ItemData();
          nitems.invoiceNo = invoice.code;
          var datatest = moment.utc(invoice.createdAt).local().format();
          nitems.invoiceDate = this.datePipe.transform(
            datatest,
            this.common.datepipeFormat
          );
          nitems.quantity = Number(el.quantity);
          nitems.rentableQuantity = el.returnableQuantity;
          nitems.returnQuantity = el.returnedQuantity;
          if (nitems.rentableQuantity == 0) {
            this.formValidationService.showFailerToast(
              this.translationService.translate("PharmacyReturn.ErrorMsg") +
              nitems.invoiceNo
            );
            return;
          } else {
            if (nitems.rentableQuantity < 0) {
              this.formValidationService.showFailerToast(
                "Return Quantity should be less than or equal to " + el.quantity
              );
              return;
            }
          }
          let discountPerQty = Number(el.discount / el.quantity);
          nitems.expiryDate = el.expiryDate;
          var data = moment.utc(el.expiryDate).local().format();
          nitems.displayExpiryDate = this.datePipe.transform(
            data,
            this.common.datepipeFormat
          );
          nitems.itemName = el.itemName;
          nitems.batchNo = el.batchNumber;

          nitems.rate = el.rate;
          nitems.discount = discountPerQty * Number(nitems.returnQuantity);
          nitems.tax = el.taxPercantage;
          nitems.amount = (nitems.returnQuantity * nitems.rate) - nitems.discount;

          this.amt = this.decimalPipe.transform(
            (nitems.amount * 100) / (100 + nitems.tax),
            "0.1-2"
          );
          nitems.taxableValue = this.amt;
          nitems.taxAmount = Number(
            this.decimalPipe.transform(nitems.amount - this.amt, "0.1-2")
          );
          nitems.uom = el.uom;
          nitems.saleOn = el.rate;
          nitems.itemId = el.itemId;
          nitems.taxId = el.taxId;
          nitems.storeId = el.storeId;
          nitems.docId = el.docId;
          nitems.docNumber = el.docNumber;
          var duplicateData = this.item.pharmacyItems.find(
            (x) =>
              x.itemId == nitems.itemId &&
              x.batchNo == nitems.batchNo &&
              x.invoiceNo == nitems.invoiceNo
          );
          if (!duplicateData) {
            this.item.pharmacyItems.push(nitems);
          } else {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "PharmacyReturn.alreadySelected"
              ) + nitems.itemName
            );
            return;
          }
        });
      });
      this.tableComponent.refresh();
      await this.bindtable();
      this.itemData.invoiceNo = "";
      this.itemData.itemName = "";
      this.itemData.batchNo = "";
      this.itemData.quantity = 0;
      this.getInvoiceTotalAmount();
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PharmacyReturn.Message")
      );
    }
  }

  GetPatientDetail(patientId: string) {
    if (this.patientType == "WalkIn") {
      this.sharedService.getbyPatientIds([patientId]).then((res: any) => {
        if (res && res.length > 0) {
          this.patregiModel.firstName = res[0].firstName;
          this.patregiModel.lastName = res[0].lastName;
          this.patregiModel.id = res[0].id;
          this.patregiModel.contactNo = res[0].mobileNo;
          // Patient search input binds to `motherCrNo`; show the patient name, not the UHID code.
          this.patregiModel.displayCode = res[0].code;
          this.patregiModel.motherCrNo = (
            (res[0].firstName || "") + " " + (res[0].lastName || "")
          ).trim();
          this.patregiModel.gender = res[0].gender;
          this.patregiModel.dob = this.datePipe.transform(
            res[0].dob,
            this.commonmethod.datepipeFormat
          );
        }
      });
    } else {
      this.sharedService.getPatientregistration(patientId).then((response) => {
        var country = "";
        var state = "";
        var city = "";
        var street = response["patientContactDetail"].street
          ? response["patientContactDetail"].street
          : "";
        var houseNumber = response["patientContactDetail"].houseNumber
          ? response["patientContactDetail"].houseNumber
          : "";
        var location = response["patientContactDetail"].location
          ? response["patientContactDetail"].location
          : "";
        var address = "";
        var add = "";

        // this.sharedService.getCountryList(" Id='" + response["patientContactDetail"].countryId + "'", "")
        //   .then((result: any) => {
        //     if (result.value != null && result.value.length > 0) {
        //       country = result.value[0].displayName;
        //       address = country + ',' + state + ',' + city;
        //     }

        //     add = street + ',' + houseNumber + ',' + location + ',' + address;
        //     this.patregiModel.address = add;
        //   });

        // this.sharedService.getStateList(" Id='" + response["patientContactDetail"].countryId + "'", "")
        //   .then((result: any) => {
        //     if (result.value != null && result.value.length > 0) {
        //       state = result.value[0].displayName;
        //       address = country + ',' + state + ',' + city;
        //     }

        //     add = street + ',' + houseNumber + ',' + location + ',' + address;
        //     this.patregiModel.address = add;
        //   });

        // this.sharedService.getStatetViseCityList(" Id='" + response["patientContactDetail"].countryId + "'", "")
        //   .then((result: any) => {
        //     if (result.value != null && result.value.length > 0) {
        //       city = result.value[0].displayName;
        //       address = country + ',' + state + ',' + city;
        //     }

        //     add = street + ',' + houseNumber + ',' + location + ',' + address;
        //     this.patregiModel.address = this.item.mobileNo + ',' + add;
        //   });

        this.patregiModel.firstName = response["patregi"].firstName;
        this.patregiModel.lastName = response["patregi"].lastName;
        // Patient search input binds to `motherCrNo`; show the patient name, not the UHID code.
        this.patregiModel.displayCode = response["patregi"].code;
        this.patregiModel.motherCrNo = (
          (response["patregi"].firstName || "") + " " + (response["patregi"].lastName || "")
        ).trim();
        this.patregiModel.dob = this.datePipe.transform(
          response.patregi.dob,
          this.commonmethod.datepipeFormat
        );
        this.patregiModel.gender = response["patregi"].gender;
        this.patregiModel.id = response["patregi"].id;
        // this.item.ageGender = this.commonmethod.CalculateAgeGender(response.patregi.dob, this.item.gender, true);
        this.patregiModel.contactNo = response["patientContactDetail"].mobileNo;
        // this.item.doctorId = response["patregi"].doctorId;
        add = street + "," + houseNumber + "," + location + "," + address;
        // this.item.address = add;

        // if (response && response["patientPhotographDetail"] && response["patientPhotographDetail"].imagePath != null && response["patientPhotographDetail"].imagePath != "" && response["patientPhotographDetail"].imagePath != undefined)
        //   this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
        // else if (this.item.gender == "Female")
        //   this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/female-shape.png");
        // else
        //   this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");
        // //  this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
      });
    }
  }

  bindtable() {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          var pamount = 0;
          var discountTotal = 0;

          if (this.itemData) {
            this.item.pharmacyItems.forEach((el) => {
              pamount = pamount + el.amount;
              discountTotal = discountTotal + el.discount;
            });
            if (!this.isIpdPatientType) {
              this.paymentComponent.setItemPaymentValue(
                (this.item.invoicePayment.toBeCollected =
                  pamount - discountTotal)
              );
            }
            this.item.invoicePayment.discountAmount = discountTotal;
            this.item.invoicePayment.totalBillAmount = pamount;
            this.item.invoiceDiscount.discountAmount = discountTotal;

            resolve(this.item.pharmacyItems);
          } else {
            resolve([]);
          }
        })
    );
  }

  deleteItem(row) {
    this.tableComponent.refresh();
    var dsrno = 1;
    var pamount = 0;
    this.getData();
    this.tableComponent.dataSource.data.forEach((element) => {
      if (element.srNo > dsrno) {
        element.srNo = element.srNo - 1;
      }
    });

    let index = this.item.pharmacyItems.findIndex((x) => x == row);
    this.item.pharmacyItems.splice(index, 1);
    this.getInvoiceTotalAmount();
    this.tableComponent.refresh();
    // this.changesInOrder.emit();
    // this.setItemPaymentValue.emit();
  }

  public getData() {
    return this.tableComponent.dataSource.data;
  }

  getInvoiceTotalAmount() {
    this.paymentComponent.paymentmodeComponent.item = [];
    this.paymentComponent.paymentmodeComponent.tableComponent.refresh();
    let totalBillAmount = 0;
    let receivedAmount = 0;
    let toBeCollected = 0;

    if (this.item.pharmacyItems) {
      this.item.pharmacyItems.forEach((element) => {
        totalBillAmount = totalBillAmount + Number(element.amount);
      });
    }

    if (this.item.invoicePaymentDetails) {
      this.item.invoicePaymentDetails.forEach((element) => {
        receivedAmount = receivedAmount + element.receivedAmount;
      });
    }

    this.item.invoicePayment.totalBillAmount = totalBillAmount;
    this.item.invoicePayment.totalAmount = receivedAmount;
    this.item.invoicePayment.toBeCollected = totalBillAmount - receivedAmount;
    // if (this.item.invoicePayment.toBeCollected < 0) {
    //   this.item.invoicePayment.toBeCollected = 0;
    //   this.item.invoicePayment.totalAmount = 0;
    //   this.item.invoicePayment.totalBillAmount = 0;
    //   totalBillAmount = 0;
    //   receivedAmount = 0;
    //   toBeCollected = 0;
    //   this.item.invoicePaymentDetails = [];
    // }
    this.setCollectedPrice();
  }

  setCollectedPrice() {
    this.paymentComponent.setItemPaymentValue(
      this.item.invoicePayment.toBeCollected
    );
  }

  radioChange(event) {
    this.clearSelection("", "clearCard");
    this.patientType = event;
    if (event == "IPD") {
      this.isIpdPatientType = true;
      this.IpdBindMasterData();
      this.billType = "Credit";
    }
    if (event == "OPD") {
      this.isIpdPatientType = false;
      this.billType = "Cash";
      this.ipdFacilityShow = false;
    }
    if (event == "WalkIn") {
      this.isIpdPatientType = false;
      this.ipdFacilityShow = false;
      this.billType = "Cash";
      // this.create();
    }
    this.patientType = event;
    this.item.patientType = event;
  }

  private IpdBindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getFacilityInfo(
          "",
          "id,name,displayName,locationId"
        ),
        this.sharedService.getLocationListExpan(
          "locationtypeId  eq 'WARD'",
          "id,name,displayName",
          false,
          "locationHierarchy"
        ),
        this.sharedService.getLocationListExpan(
          "locationtypeId  eq 'ROOM'",
          "id,name,displayName",
          false,
          "locationHierarchy"
        ),
        this.sharedService.geBedClassList("", ""),
        this.sharedService.fetchOdataBedData("", ""),
      ]).then(async function (response: any) {
        current.hospitalData = response[0].value;
        current.wardData = response[1].value;
        current.roomData = response[2].value;
        current.bedClassData = response[3].value;
        current.bedData = response[4].value;
        resolve();
      });
    });
  }

  clearSelection(event, args) {
    if (event == "") {
      this.clearAll();
      this.ipdFacilityShow = false;
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  getPateintClick(event: any) {
    this.item.crNo = event;
  }

  CallBackGetCrNo(event: any) {
    this.patregiModel.gender = this.patregiModel?.gender?.toUpperCase();
    //this.item.patientId = this.patregiModel.patientId;
    this.formGroup.updateValueAndValidity();
    this.patregiModel.dob = moment(this.patregiModel.dob, "DD/MM/YYYY").format(
      "YYYY-MM-DD"
    );
    var dobDate = this.commonmethod.CalculateAge(this.patregiModel.dob);
    // if(dobDate) {
    //   this.item.ageYear = dobDate[0];
    // }
  }

  CallBackPatientInfo(event) {
    this.patregiModel = event;
    this.item.patientId = this.patregiModel.id || event?.patientId;
  }

  CallBackGetPatientId(event) {
    this.item.patientId = event;
    if (this.patientType == "IPD" && this.item.patientId) {
      this.getIpdFacilityData(this.item.patientId);
      this.ipdFacilityShow = true;
    }
    //console.log("event", event)
  }


  //ipdpos Module
  getIpdFacilityData(patientId) {
    this.sharedService
      .fetchOdataDirecation(
        "patientId eq " + patientId + " and admissionStatus eq 'ADMITTED'",
        "*"
      )
      .then((response: any) => {
        console.log("currencyID", response.value);
        this.item.ipdPos.facilityId = response.value[0].facilityId;
        this.item.ipdPos.wardId = response.value[0].wardId;
        this.item.ipdPos.roomId = response.value[0].roomId;
        this.item.ipdPos.bedClassId = response.value[0].bedClassId;
        this.item.ipdPos.bedId = response.value[0].bedId;
        this.item.ipdPos.doctorId = response.value[0].doctorId;
        this.item.ipdPos.admissionId = response.value[0].id;
        this.item.referredBy = response.value[0].doctorId;
        this.ipdPosFormGroup.patchValue({
          facilityId: this.item.ipdPos.facilityId,
          wardId: this.item.ipdPos.wardId,
          roomId: this.item.ipdPos.roomId,
          bedClassId: this.item.ipdPos.bedClassId,
          bedId: this.item.ipdPos.bedId,
        });
      });
  }

  CallBackOptionBtnClick(event) {
    console.log(event);
    this.eventSave = event;
    this.eventSave.event.srcElement.disabled = true;
    if (event.btnText === "Save") {
      this.save(event, false);
    } else {
      this.save(event, true);
    }
  }

  save(event, isPrint: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.event.target || event.event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    try {
      if (!this.isIpdPatientType) {
        this.item.invoicePaymentDetails =
          this.paymentComponent.paymentmodeComponent.item;
        if (
          this.item.invoicePaymentDetails == undefined ||
          this.item.invoicePaymentDetails.length === 0
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Billing.PaymentMsg")
          );
          this.eventSave.event.srcElement.disabled = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }
        if (
          this.item.invoiceMasterDetail.settlementType == "FullSettlement" &&
          this.item.invoicePayment.toBeCollected != 0
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Billing.AmountNotMatch")
          );
          this.eventSave.event.srcElement.disabled = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }

        if (
          this.item.invoicePayment.toBeCollected < 1 &&
          this.item.invoiceMasterDetail.settlementType == "PartialSettlement"
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "BillingMain.ToBeCollectedValidate"
            )
          );
          this.eventSave.event.srcElement.disabled = false;
          (button as HTMLElement).removeAttribute("disabled");
          return;
        }
        if (
          this.item.invoicePaymentDetails &&
          this.item.invoicePaymentDetails.length == 0
        ) {
          this.item.invoiceMasterDetail.settlementType = "No settlement";
        }

        if (this.item.invoiceMasterDetail.settlementType == "FullSettlement") {
          this.item.invoiceMasterDetail.isSettlement = true;
        }

        this.item.invoicePaymentDetails =
          this.paymentComponent.paymentmodeComponent.item;
        this.item.invoicePaymentDetails?.forEach((element) => {
          element.receivedAmount = Number(element.receivedAmount);
        });
      }
      if (this.item.patientId) {
        if (this.items.dispenseType == "OPD") {
          this.item.dispenseReturnType = "OPD";
        } else if (this.items.dispenseType == "OPDCR") {
          this.item.dispenseReturnType = "OPDCR";
        } else if (
          this.items.dispenseType == "Cash" &&
          this.items.admissionNo != "00000000-0000-0000-0000-000000000000"
        ) {
          this.item.dispenseReturnType == "IPD";
        } else if (
          this.items.dispenseType == "Credit" &&
          this.items.admissionNo != "00000000-0000-0000-0000-000000000000"
        ) {
          this.item.dispenseReturnType = "IPDCR";
        } else if (
          this.items.dispenseType == "IPDCR" &&
          this.billType == "Credit"
        ) {
          this.item.dispenseReturnType = "IPDCR";
        } else if (
          this.items.dispenseType == "WalkIn" &&
          this.billType == "Cash"
        ) {
          this.item.dispenseReturnType = "WalkIn";
        }
        if (this.item.patientId) {
          this.item.patientName =
            this.patregiModel.firstName +
            " " +
            (this.patregiModel.middleName
              ? this.patregiModel.middleName + " "
              : "") +
            (this.patregiModel.lastName ? this.patregiModel.lastName : "");
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("PharmacyReturn.Message")
          );
        }
        if (this.item.pharmacyItems.length > 0) {
          this.item.rate = 0;
          this.item.tax = 0;
          this.item.pharmacyItems.forEach((el) => {
            el.dispenseReturntype = this.item.dispenseReturnType;
            el.quantity = el.returnQuantity;
            this.item.rate = this.item.rate + el.rate;
            this.item.tax = this.item.tax + el.taxAmount;
          });
        }
        this.item.billRoundOffAmount = 0;
        //this.item.crNo = this.items.crNo
        this.item.admissionNo = "00000000-0000-0000-0000-000000000000";
        this.item.userId = this.userId;
        // this.item.storeId = this.items.storeId;
        // this.item.doctorId = this.items.doctorId
        console.log(this.item);
        this.submitted = true;
        this.formGroup.markAllAsTouched();
        this.pharmacyreturnservice
          .createPharmacyReturn(this.item)
          .then((response) => {
            console.log(response);
            this.eventSave = event;
            this.eventSave.event.srcElement.disabled = false;
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            this.clearAll();

            if (response.id && isPrint) {
              this.pharmacyreturnservice
                .GeneratePharmacyreturngeneratePDFContentPDFContent(
                  response.id,
                  "A4",
                  "SAVE"
                )
                .then((htmlresponse) => {
                  this.fileNameOfPdf = "Pharmacyretrun-" + htmlresponse.uuid;
                  this.pdfSrc =
                    "data:text/html;base64," + htmlresponse.base64String;
                  this.clearAll();
                  this.is64string = true;
                  this.eventSave.event.srcElement.disabled = false;
                });
            } else {
              this.backToList();
            }
          });
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("PharmacyReturn.Message")
        );
        this.eventSave = event;
        this.eventSave.event.srcElement.disabled = false;
      }
    } catch (error) {
      this.eventSave = event;
      this.eventSave.event.srcElement.disabled = false;
    }
  }

  paymentTypes(event: any) {
    if (event == "PartialSettlement") {
      this.billType = "Credit";
    } else {
      this.billType = "Cash";
    }
  }

  getItem(): ItemData[] {
    return this.item.pharmacyItems;
  }

  clearAll() {
    this.formGroup.markAsUntouched();
    this.item.code = "Auto generated";
    this.item = new PharmacyReturnModel();
    this.item.invoicePaymentDetails = [];
    this.item.pharmacyItems = [];
    this.item.invoicePayment = new InvoicePayment();
    this.item.invoiceMasterDetail = new InvoiceMasterDetail();
    this.item.invoiceDiscount = new InvoicediscountModel();
    if (!this.isIpdPatientType) {
      this.paymentComponent.clearItem();
    }
    //this.inventoryList.clearItem();
    this.item.facilityId = this.currentfacility;
    this.item.departmentId = this.currentDepartment;
    this.tableComponent.refresh();
    this.getfacilityid(this.item.facilityId);
    // this.getTax(this.item.facilityId);
    this.patregiModel = new PatregiModel();
    this.item.invoiceDiscount.discountMethod = "Amount";
    this.item.invoiceDiscount.discountType = "Header";
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }
}
