import { Component, OnInit, ViewChild, Input } from '@angular/core';
import { InlineEditableTableComponent, CommonDropdownModel, ResourceTranslationService, MatSelectComponent, CommonMethod } from 'pck-general-components';
import { ErrorResponse } from 'pck-api';
import { ManufacturervendorModel } from '../../../models/manufacturervendor-model';
import { VendorregistrationModel } from '../../../models/vendorregistration-model';
import { VendorbankdetailModel } from '../../../models/vendorbankdetail-model';
import { VendordistributerModel } from '../../../models/vendordistributer-model';
import { ManufacturevendorsService } from '../../../services/manufacturevendors-service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'invt-vendorregistrationinfo',
  templateUrl: './vendorregistrationinfo.component.html',
  styleUrls: ['./vendorregistrationinfo.component.scss']
})
export class VendorregistrationinfoComponent implements OnInit {
  @ViewChild('BankNameDDL', { static: false })
  public BankNameDDLComponent: MatSelectComponent;
  @ViewChild('registrationTable', { static: true }) public registrationTable: InlineEditableTableComponent;

  @ViewChild('distributorTable', { static: true }) public distributorTable: InlineEditableTableComponent;

  @ViewChild('panumber', { static: true })
  private tableComponent: InlineEditableTableComponent;

  @Input()
  item: ManufacturervendorModel;
  @Input()
  itemvr: VendorregistrationModel[];
  @Input()
  itemvb: VendorbankdetailModel;
  @Input()
  data: VendordistributerModel[];
  @Input()
  vendorBankDetailformGroup: FormGroup;
  @Input()
  formGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() disabledall: boolean = true;
  @Input() gridDisable;
  RegistrationStatusData: CommonDropdownModel[] = [];
  registrationTypeData: CommonDropdownModel[] = [];
  AccountTypeData: CommonDropdownModel[] = [];
  //BankNameData: CommonDropdownModel[] = [];
  distributerCodeData: any = [];

  fieldsReq: boolean = false;
  regNumReq: boolean = false;
  regDateReq: boolean = false;
  regAuthReq: boolean = false;

  public errors: ErrorResponse[] = [];
  RequiredBankDetail = false;
  Vendorgrid = false;
  vendorRegistration = new FormGroup({
    registrationType: new FormControl(),
    registrationNumber: new FormControl(),
    registrationDate: new FormControl(),
    registrationAuthority: new FormControl()
  });
  distributeFormgroup = new FormGroup({
    distributerCode: new FormControl("", Validators.required)
  });
  constructor(private manufacturevendorsService: ManufacturevendorsService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService, public common: CommonMethod
  ) {
  }
  addCustomUser = (term) => ({ name: term });
  ngOnInit() {
    this.Vendorgrid = true;
    this.manufacturevendorsService.fetch_Enum("VendorRegistrationStatus").then((response) => {
      this.RegistrationStatusData = response;
    });
    this.manufacturevendorsService.fetch_Enum("VendorRegistrationType").then((response) => {
      this.registrationTypeData = response;
    });
    this.manufacturevendorsService.fetch_Enum("BankAccountType").then((response) => {
      this.AccountTypeData = response;
    });
    // this.manufacturevendorsService.getbankname().then((response) => {
    //   this.BankNameData = response;
    // });
    if(this.item.registrationStatus === "REGISTERED") {
      this.Vendorgrid = true;
    }
    else {
      this.Vendorgrid = false;
    }
    this.SetControllEnableDisable();
    this.sharedService.getbankList("", "").then((response: any) => {
      //this.BankNameData = response.value;
      this.BankNameDDLComponent.setDataSource(response.value);
    });

    this.manufacturevendorsService.fetchOdata("vendorType eq 'DISTRIBUTOR'", "id,name,displayName,code").then((response: any) => {
      this.distributerCodeData = response.value;
    });
    this.bindcompo();
    this.SetMandatoryField();

  }
  onaccountTypeSelection(id) {
    this.itemvb.accountType = id;
  }
  onbankNameSelection(id) {
    this.itemvb.bankName = id;
  }
  onregistrationStatusSelection(id) {
    this.item.registrationStatus = id;
    if(id == 'REGISTERED') {
      this.Vendorgrid = true;
    } else {
      this.Vendorgrid = false;

    }
  }
  SetControllEnableDisable() {
    if(this.item.vendorType == "VENDOR") {
      this.Vendorgrid = true;
    } else {
      this.Vendorgrid = false;
    }
  }
  getregistrationTypeName(id: string) {
    const item = this.registrationTypeData.find(x => x.id === id);
    if(item) {
      return item.displayName;
    }
    else {
      return id;
    }
  }
  get f() {
    return this.formGroup.controls;
  }
  get p() {
    return this.vendorBankDetailformGroup.controls;
  }
  getDistributorName(id: string) {
    const item = this.distributerCodeData.find(x => x.id === id);
    if (item)
      return item.displayName;
  }

  getDistributionCode(id: string) {
    const item = this.distributerCodeData.find(x => x.id === id);
    if (item)
      return item.code;
  }

  registrationTypeChange(event) {
    if(event.registrationNumber == "" || event.registrationNumber == undefined || event.registrationNumber == null &&
      event.registrationDate == undefined || event.registrationDate == null &&
      event.registrationAuthority == "" || event.registrationAuthority == undefined || event.registrationAuthority == null) {
      this.fieldsReq = true;
      this.regNumReq = true;
      this.regDateReq = true;
      this.regAuthReq = true;
      this.vendorRegistration.get["registrationNumber"].setValidators([Validators.required]);
      this.vendorRegistration.get["registrationDate"].setValidators([Validators.required]);
      this.vendorRegistration.get["registrationAuthority"].setValidators([Validators.required]);
    }
    else {
      this.fieldsReq = false;
      this.regNumReq = false;
      this.regDateReq = false;
      this.regAuthReq = false;
      this.vendorRegistration.get["registrationNumber"].setValidators(null);
      this.vendorRegistration.get["registrationDate"].setValidators(null);
      this.vendorRegistration.get["registrationAuthority"].setValidators(null);
    }
    this.vendorRegistration.updateValueAndValidity();
  }

  public bindcompo() {
    this.registrationTable.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.itemvr.sort((n1, n2) => {
          if(n1.srNo > n2.srNo) {
            return 1;
          }
          if(n1.srNo < n2.srNo) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })

    );
    this.registrationTable.validateRow = ((row: VendorregistrationModel) => {
      var existingType = this.registrationTable.dataSource.data.filter((x) => x.registrationNumber === row.registrationNumber &&
        x.registrationDate === row.registrationDate && x.registrationAuthority === row.registrationAuthority);
      if(existingType.length > 1) {
        return 'Selected vendor registered already.';
      }
      if(row.registrationNumber == null || row.registrationNumber == undefined || row.registrationNumber == "" ||
        row.registrationDate == null || row.registrationDate == undefined ||
        row.registrationAuthority == null || row.registrationAuthority == undefined || row.registrationAuthority == "") {
        return 'Please enter the information';
      }
      return;
    });
    this.registrationTable.refresh();

    this.distributorTable.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data.sort((n1, n2) => {
          if(n1.srNo > n2.srNo) {
            return 1;
          }
          if(n1.srNo < n2.srNo) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })
    );
    this.distributorTable.validateRow = ((row: VendordistributerModel) => {
      var existingType = this.distributorTable.dataSource.data.filter((x) => x.distributerCode === row.distributerCode);
      if(existingType.length > 1) {
        return 'Selected data already added.';
      }
      return;
    });
    this.distributorTable.refresh();
  }

  public getData() {
    if(this.registrationTable) {
      return this.registrationTable.dataSource.data;
    } else {
      return null;
    }
  }

  public getDistributorData() {
    return this.distributorTable.dataSource.data;
  }

  public additem() {
    // let SrNo = this.getSRNumber();
    this.regNumReq = false;
    this.regDateReq = false;
    this.regAuthReq = false;
    let item = new VendorregistrationModel();
    item.id = undefined;
    item.manufacturervendorCode = undefined;
    item.srNo = 0;
    item.registrationType = "";
    item.registrationNumber = "";
    item.registrationDate = null;
    item.registrationAuthority = "";
    this.registrationTable.addItem(item);
    item.srNo = this.getSRNumber();
  }

  public additemDistributor() {
    // let SrNo = this.getDistSRNumber();
    let item = new VendordistributerModel();
    item.id = undefined;
    item.manufacturervendorCode = undefined;
    item.srNo = 0;
    item.distributerCode = "";
    item.distributerName = "";
    this.distributorTable.addItem(item);
    item.srNo = this.getDistSRNumber();
  }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  getSRNumber() {
    let TableRecord = this.registrationTable.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
    }
    return srno + 1;
  }

  getDistSRNumber() {
    let TableRecord = this.distributorTable.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
    }
    return srno + 1;
  }

  SetMandatoryField() {
    if(this.itemvb.bankAccountNumber.length > 0) {
      this.RequiredBankDetail = true;

      this.vendorBankDetailformGroup.get("AccountType").setValidators([Validators.required]);
      this.vendorBankDetailformGroup.get("BankName").setValidators([Validators.required]);
      this.vendorBankDetailformGroup.get("IfscCode").setValidators([Validators.required]);
    }
    else {
      this.RequiredBankDetail = false;

      this.vendorBankDetailformGroup.get("AccountType").setValidators(null);
      this.vendorBankDetailformGroup.get("BankName").setValidators(null);
      this.vendorBankDetailformGroup.get("IfscCode").setValidators(null);
    }
    this.vendorBankDetailformGroup.get("AccountType").updateValueAndValidity();
    this.vendorBankDetailformGroup.get("BankName").updateValueAndValidity();
    this.vendorBankDetailformGroup.get("IfscCode").updateValueAndValidity();

    this.vendorBankDetailformGroup.updateValueAndValidity();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if(field.text == "pan") {
      this.onBlurEvent(field.value);
    }
  }
  onBlurEvent(field: any) {
    if(field.length > 10) {
      this.formGroup.controls['Pan'].setErrors({ CustomError: true });
      return;
    } else {
      this.item.pan = field;
    }
  }

  onVendorBankDetailValueChange(field) {
    this.itemvb[field.text] = field.value;

    if(field.text == "bankAccountNumber") {
      this.SetMandatoryField();
    }
  }
  keyPressAlphanumeric(event) {
    var inp = String.fromCharCode(event.keyCode);
    if (/[a-zA-Z0-9 ]/.test(inp)) {
      return true;
    } else {
      event.preventDefault();
      return false;
    }
  }

}
