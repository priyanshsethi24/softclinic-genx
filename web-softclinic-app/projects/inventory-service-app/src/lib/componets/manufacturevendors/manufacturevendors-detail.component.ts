import {
  Component,
  OnInit,
  ViewChild,
  Output,
  EventEmitter,
  HostListener,
} from "@angular/core";
import { ManufacturervendorModel } from "../../models/manufacturervendor-model";
import {
  FormGroup,
  Validators,
  FormControl,
  FormBuilder,
} from "@angular/forms";
import { ManufacturevendorsService } from "../../services/manufacturevendors-service";
import { Router, ActivatedRoute } from "@angular/router";
import {
  ResourceTranslationService,
  FormValidationService,
  CommonDropdownModel,
  RegexModel,
  MatSelectComponent,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";
import { VendorregistrationinfoComponent } from "./vendorregistrationinfo/vendorregistrationinfo.component";
import { VendorbankdetailModel } from "../../models/vendorbankdetail-model";
import { VendordistributerModel } from "../../models/vendordistributer-model";
import { VendorregistrationModel } from "../../models/vendorregistration-model";
import { ManufacturervendorcontactdetailsModel } from "../../models/manufacturervendorcontactdetails-model";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "invt-manufacturevendors-detail",
  templateUrl: "./manufacturevendors-detail.component.html",
  styleUrls: ["./manufacturevendors-detail.component.scss"],
})
export class ManufacturevendorsDetailComponent implements OnInit {
  @ViewChild("AccountCodeDDL", { static: false })
  public AccountCodeDDLComponent: MatSelectComponent;
  item: ManufacturervendorModel;
  //@ViewChild("Vendorregistrationinfo", { static: false }) Vendorregistrationinfo: VendorregistrationinfoComponent;
  // @ViewChild('Vendorregistrationinfo', { static: false }) Vendorregistrationinfo: VendorregistrationinfoComponent;
  @ViewChild("Vendorregistrationinfo", { static: false })
  public Vendorregistrationinfo: VendorregistrationinfoComponent;

  module: string = "MANUFACTURE_VENDOR";
  AccountCodeData: CommonDropdownModel[] = [];
  VendorTypeData: CommonDropdownModel[] = [];
  SupplierTypeData: CommonDropdownModel[] = [];

  ptrn: RegexModel = new RegexModel();
  //@Output Vendorgrid: boolean = true;
  @Output() Vendorgrid = new EventEmitter<any>();

  formGroup = this.fb.group({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    VendorType: new FormControl("", Validators.required),
    SupplierType: new FormControl(""),
    AccountCode: new FormControl(null),
    Status: new FormControl(null),
    ExportLicenseNumber: new FormControl(
      "",
      Validators.pattern("^[a-zA-Z0-9 ]+$")
    ),
    RegistrationStatus: new FormControl(null),
    Pan: new FormControl(null),
    vendorBankDetail: this.fb.group({
      IfscCode: new FormControl("", Validators.maxLength(20)),
      BankAccountNumber: new FormControl("", [
        Validators.pattern("^[a-zA-Z0-9 ]+$"),
        Validators.maxLength(20),
      ]),
      AccountType: new FormControl(null),
      BankName: new FormControl(null),
    }),
    manufacturerVendorContactDetails: this.fb.group({
      PostBoxNumber: new FormControl(null),
      AddressLine1: new FormControl(null),
      Country: new FormControl(null),
      StateName: new FormControl(null),
      AddressLine2: new FormControl(null),
      CityName: new FormControl(null),
      Zipcode: new FormControl(null),
      PhoneNumber1: new FormControl(null, [
        Validators.pattern(this.ptrn.mobile),
        Validators.minLength(10),
        Validators.maxLength(25),
      ]),
      PhoneNumber2: new FormControl(null, [
        Validators.pattern(this.ptrn.mobile),
        Validators.minLength(10),
        Validators.maxLength(25),
      ]),
      EmailId: new FormControl(null, Validators.email),
      //// Email: new FormControl("", [Validators.required, Validators.email]),
      FaxNumber: new FormControl(null, [
        Validators.pattern(this.ptrn.mobile),
        Validators.maxLength(25),
      ]),
    }),
  });

  manufacturerVendorContactDetailsformGroup: FormGroup;
  vendorBankDetailformGroup: FormGroup;
  addReq: boolean;
  disabledall: boolean = true;

  BindvendorBankDetailformGroup() {
    this.vendorBankDetailformGroup = this.formGroup.get(
      "vendorBankDetail"
    ) as FormGroup;
    this.manufacturerVendorContactDetailsformGroup = this.formGroup.get(
      "manufacturerVendorContactDetails"
    ) as FormGroup;
  }

  submitted = false;
  constructor(
    private manufacturevendorsService: ManufacturevendorsService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService,
    public fb: FormBuilder
  ) {}
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.addReq = true;
    this.BindvendorBankDetailformGroup();
    this.manufacturevendorsService
      .fetch_Enum("VendorTypeList")
      .then((response) => {
        this.VendorTypeData = response;
      });
    this.manufacturevendorsService
      .fetch_Enum("SupplierTypeList")
      .then((response) => {
        this.SupplierTypeData = response;
      });
    // this.manufacturevendorsService.getaccountcode().then((response) => {
    //   response.forEach(element => {
    //     element.displayName = element.name;
    //   });
    //   //this.AccountCodeData = response;
    //   this.AccountCodeDDLComponent.setDataSource(response);
    // });

    this.sharedService.getAccountDetails("", "").then((res) => {
      this.AccountCodeData = res.value;
    });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.manufacturevendorsService
          .getManufacturervendor(id)
          .then((response) => {
            this.item = response;
            if (
              this.item.vendorBankDetail == null ||
              this.item.vendorBankDetail == undefined
            ) {
              this.item.vendorBankDetail = new VendorbankdetailModel();
            }
            if (
              this.item.vendorDistributer == null ||
              this.item.vendorDistributer == undefined
            ) {
              this.item.vendorDistributer = new Array<VendordistributerModel>();
            }
            if (
              this.item.vendorRegistration == null ||
              this.item.vendorRegistration == undefined
            ) {
              this.item.vendorRegistration =
                new Array<VendorregistrationModel>();
            }
            if (
              this.item.manufacturerVendorContactDetails == null ||
              this.item.manufacturerVendorContactDetails == undefined
            ) {
              this.item.manufacturerVendorContactDetails =
                new ManufacturervendorcontactdetailsModel();
            }
            this.formGroup.patchValue({
              VendorType: this.item.vendorType,
              SupplierType: this.item.supplierType,
              AccountCode: this.item.accountCode,
            }, { emitEvent: false });
            if (this.item.vendorType == "VENDOR") {
              this.disabledall = false;
            } else {
              this.disabledall = true;
            }
            this.Vendorregistrationinfo.SetControllEnableDisable();
          });
      } else {
        this.item = new ManufacturervendorModel();
        this.item.status = "ACTIVE";
        this.item.registrationStatus = "REGISTERED";
        this.item.vendorBankDetail = new VendorbankdetailModel();
        this.item.vendorDistributer = new Array<VendordistributerModel>();
        this.item.vendorRegistration = new Array<VendorregistrationModel>();
        this.item.manufacturerVendorContactDetails =
          new ManufacturervendorcontactdetailsModel();
      }
    });
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  // onBedSelect(event) {
  //   var bedClassId: any;
  //   // if(this.bedSelect === true) {
  //     bedClassId = this.bedDataall.find((x) => x.id === event);
  //   // }
  //   // else {
  //     this.item.accountCode = event.id;
  //     bedClassId = this.bedDataall.find((x) => x.id === event.id);
  //   // }
  //   if(bedClassId) {
  //     this.onBedClassSelect(bedClassId.bedClassId);
  //   }
  // }

  // async onBedClassSelect(event) {
  //   this.item.bedClassId = event;
  //   this.sharedservice.geBedClassListOData("id eq " + this.item.bedClassId, "").then((response) => {
  //     this.bedClassDataAll = response.value;
  //     this.bedclassListComponent.setDataSource(this.bedClassDataAll);
  //   });
  // }

  save(event) {
    // Disable save button to prevent double-clicks
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", "true");
    try {
      this.vendorBankDetailformGroup = this.formGroup.get(
        "vendorBankDetail"
      ) as FormGroup;
      this.vendorBankDetailformGroup.markAllAsTouched();
      this.manufacturerVendorContactDetailsformGroup = this.formGroup.get(
        "manufacturerVendorContactDetails"
      ) as FormGroup;
      this.manufacturerVendorContactDetailsformGroup.markAllAsTouched();
      this.formGroup.markAllAsTouched();

      this.submitted = true;
      if (this.item.manufacturerVendorContactDetails.addressLine1 == "") {
        this.item.manufacturerVendorContactDetails.addressLine1 = null;
      } else {
        if (this.item.manufacturerVendorContactDetails.addressLine1) {
          if (
            this.item.manufacturerVendorContactDetails.state ==
            "00000000-0000-0000-0000-000000000000"
          ) {
            this.manufacturerVendorContactDetailsformGroup.controls[
              "StateName"
            ].setErrors({ required: true });
            buttonElement.removeAttribute("disabled");
            return;
          }
          if (
            this.item.manufacturerVendorContactDetails.city ==
            "00000000-0000-0000-0000-000000000000"
          ) {
            this.manufacturerVendorContactDetailsformGroup.controls[
              "CityName"
            ].setErrors({ required: true });
            buttonElement.removeAttribute("disabled");
            return;
          }
        }
      }

      if (this.formGroup.invalid) {
        if (
          this.formGroup.controls["ContactDetail"] != null &&
          this.formGroup.controls["ContactDetail"].invalid == true
        ) {
          this.step = 1;
          buttonElement.removeAttribute("disabled");
          return;
        } else if (
          this.formGroup.controls["vendorBankDetail"] != null &&
          this.formGroup.controls["vendorBankDetail"].invalid == true
        ) {
          this.step = 2;
          buttonElement.removeAttribute("disabled");
          return;
        }
        buttonElement.removeAttribute("disabled");
        return;
      }

      if (this.Vendorregistrationinfo != undefined) {
        this.item.vendorRegistration = this.Vendorregistrationinfo.getData();

        if (
          this.item.registrationStatus == "REGISTERED" &&
          this.item.vendorRegistration.length == 0 &&
          this.item.vendorType == "VENDOR"
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("ManufactureVendor.AddVendor")
          );
          buttonElement.removeAttribute("disabled");
          return false;
        }
      } else {
        this.item.vendorRegistration = new Array<VendorregistrationModel>();
      }

      this.item.vendorDistributer =
        this.Vendorregistrationinfo.getDistributorData();

      if (this.item.vendorBankDetail.bankName == "")
        this.item.vendorBankDetail.bankName =
          "00000000-0000-0000-0000-000000000000";

      if (
        this.item.manufacturerVendorContactDetails.country == "" ||
        this.item.manufacturerVendorContactDetails.country == undefined
      ) {
        this.item.manufacturerVendorContactDetails.country =
          "00000000-0000-0000-0000-000000000000";
      }
      if (
        this.item.manufacturerVendorContactDetails.state == "" ||
        this.item.manufacturerVendorContactDetails.state == undefined
      ) {
        this.item.manufacturerVendorContactDetails.state =
          "00000000-0000-0000-0000-000000000000";
      }
      if (
        this.item.manufacturerVendorContactDetails.city == "" ||
        this.item.manufacturerVendorContactDetails.city == undefined
      ) {
        this.item.manufacturerVendorContactDetails.city =
          "00000000-0000-0000-0000-000000000000";
      }

      if (this.item.id) {
        this.manufacturevendorsService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
            if (rejected && rejected.errors)
              this.Vendorregistrationinfo.showError(rejected.errors);
          }
        );
      } else {
        this.manufacturevendorsService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
            if (rejected && rejected.errors)
              this.Vendorregistrationinfo.showError(rejected.errors);
          }
        );
      }
    } catch (error) {
      buttonElement.removeAttribute("disabled");
    }
  }
  onsupplierTypeSelection(id) {
    this.item.supplierType = id;
  }

  onvendorTypeSelection(id) {
    this.item.vendorType = id;
    if (this.item.vendorType == "VENDOR") {
      this.disabledall = false;
    } else {
      this.disabledall = true;
    }
    if (this.item.vendorType == "SUPPLIER") {
      this.formGroup.controls["SupplierType"].setValidators([
        Validators.required,
      ]);
    } else {
      this.formGroup.controls["SupplierType"].setValidators(null);
    }
    this.formGroup.controls["SupplierType"].updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
    this.Vendorregistrationinfo.SetControllEnableDisable();
  }
  onaccountCodeSelection(event) {
    this.item.accountCode = event.id;
  }
  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }
  step = 0;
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
    this.router.navigate(["inventory/manufacturevendors"]);
  }
  numberOnly(event): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  @HostListener('document:keydown.control.s', ['$event'])
  handleSaveShortcut(event: KeyboardEvent) {
    event.preventDefault();
    const fakeEvent = { target: document.createElement('button') };
    this.save(fakeEvent);
  }

  @HostListener('document:keydown.escape', ['$event'])
  @HostListener('document:keydown.alt.shift.x', ['$event'])
  handleCancelShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.onBackClick();
  }
}
