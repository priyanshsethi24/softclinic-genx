import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  FormValidationService,
  MaskDateInputComponent,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { Router } from "@angular/router";
import { SharedService } from "../../../services/shared.service";
import { AgreementDetailsModel } from "../../../models/agreementdetails-model";
import moment from "moment";
import { AgreementAuthDetailsModel } from "../../../models/agreementauthdetails-model";

@Component({
  selector: "acc-agreement-details",
  templateUrl: "./agreement-details.component.html",
  styleUrls: ["./agreement-details.component.scss"],
})
export class AgreementDetailsComponent implements OnInit {
  @ViewChild("dateControlagreementDate", { static: false })
  dateControlagreementDate: MaskDateInputComponent;
  @ViewChild("dateControleffectiveDate", { static: false })
  dateControleffectiveDate: MaskDateInputComponent;
  @ViewChild("dateControlvalideupto", { static: false })
  dateControlvalideupto: MaskDateInputComponent;
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("advanceamount", { static: true })
  public amountadvanceamountSelect: MatSelectComponent;
  @ViewChild("outstandingamount", { static: true })
  public outstandingamountSelect: MatSelectComponent;
  @ViewChild("creditlimit", { static: true })
  public creditlimitSelect: MatSelectComponent;
  @ViewChild("PatientprefixIdDDL", { static: false })
  public PatientprefixIdComponent: MatSelectComponent;
  @ViewChild("DesignationIdDDL", { static: false })
  public DesignationIdDDL: MatSelectComponent;
  @ViewChild("authorizerTable", { static: true })
  public AuthorizertableComponent: TableComponent;
  currencyData: CommonDropdownModel[] = [];
  @Input() tableListName: string = "Agreement-Details-list";
  prefixData: CommonDropdownModel[] = [];
  designation: CommonDropdownModel[] = [];
  @Input() item: AgreementDetailsModel[];
  agreementAuthDetails: AgreementAuthDetailsModel[];
  agreeItem: AgreementDetailsModel;
  agreeAuthItem: AgreementAuthDetailsModel = new AgreementAuthDetailsModel();
  documentData: Array<{ id: number; documentname: string }>;
  authorizerData: Array<{
    authorizername: string;
    designation: string;
    mobile: number;
    office: string;
    fax: string;
  }>;
  IsEditMode: boolean;
  edititemIndex: number = 0;
  agreementdetailsformGroup = new FormGroup({
    agreementDate: new FormControl(null, Validators.required),
    effectiveDate: new FormControl(null, Validators.required),
    validupto: new FormControl(null, Validators.required),
    agreementInformation: new FormControl(null),
    agreementFileName: new FormControl(null),
    advanceamount: new FormControl(null, Validators.pattern("^[0-9]+$")),
    advanceamountId: new FormControl(null),
    outstandingamount: new FormControl(null, Validators.pattern("^[0-9]+$")),
    outstandingamountId: new FormControl(null),
    creditlimit: new FormControl(null, Validators.pattern("^[0-9]+$")),
    creditCurrencyId: new FormControl(null),
    creditdays: new FormControl(null, Validators.pattern("^[0-9]+$")),
    prefixId: new FormControl(null),
    authorizername: new FormControl(null),
    destination: new FormControl(),
    officephn: new FormControl(null, Validators.pattern("^[0-9]+$")),
    ext: new FormControl(null, Validators.pattern("^[0-9]+$")),
    mobilephn: new FormControl(null, Validators.pattern("^[0-9]+$")),
    faxno: new FormControl(null, Validators.pattern("^[0-9]+$")),
    textcredit: new FormControl(null),
    valdays: new FormControl(null, Validators.pattern("^[0-9]+$")),
  });

  constructor(
    public translationService: ResourceTranslationService,
    private router: Router,
    public sharedservice: SharedService,
    public formValidationService: FormValidationService
  ) {}

  ngOnInit(): void {
    // this.getDocuuments();

    if (this.item[0] != null) {
      this.agreeItem = this.item[0];
      this.bindTableData(this.agreeItem.organisationAgreementAuthDtls);
      this.AuthorizertableComponent.refresh();
    } else {
      this.BindMasterData();
      this.agreeItem = new AgreementDetailsModel();
      this.agreeItem.organisationAgreementAuthDtls =
        new Array<AgreementAuthDetailsModel>();
    }

    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          resolve(this.documentData);
        })
    );
  }

  getDocuuments() {
    this.documentData = [
      {
        id: 1,
        documentname: "Aadharcard",
      },
      {
        id: 2,
        documentname: "Pancard",
      },
    ];
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getBaseCurrencyList("", ""),
        this.sharedservice.getprefix("", ""),
        this.sharedservice.fetchOdataDesignation("", ""),
      ]).then(function (response: any) {
        current.currencyData = response[0].value;
        current.prefixData = response[1].value;
        current.designation = response[2].value;
        resolve();
      });
    });
  }

  AddAuthorizationDetails() {
    if (this.IsEditMode) {
      this.agreeItem.organisationAgreementAuthDtls[this.edititemIndex] =
        this.agreeAuthItem;
      this.agreeItem.organisationAgreementAuthDtls[
        this.edititemIndex
      ].iseditMode = false;
    } else {
      if (this.agreeAuthItem != null) {
        this.agreeItem.organisationAgreementAuthDtls.push(this.agreeAuthItem);
      }
    }
    this.IsEditMode = false;
    this.bindTableData(this.agreeItem.organisationAgreementAuthDtls);
    this.AuthorizertableComponent.refresh();
    this.agreeAuthItem = new AgreementAuthDetailsModel();
  }

  bindTableData(data) {
    this.AuthorizertableComponent.bind(
      (filter) =>
        new Promise((resolve) => {
          this.BindMasterData().then(() => {
            data.forEach((element: AgreementAuthDetailsModel) => {
              console.log(this.designation);
              console.log(element.designation);
              const authdesignation = this.designation.find(
                (x) => x.id === element.designation
              );
              console.log(authdesignation);
              if (authdesignation) {
                element.designationDisplayName = authdesignation.name;
              }
            });
          });
          resolve(data);
        })
    );
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "preview",
      title: "Common.Preview",
      click: (row: any) => {},
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToEdit(row: AgreementAuthDetailsModel) {
    this.agreeItem.organisationAgreementAuthDtls.forEach(
      (s) => (s.iseditMode = false)
    );
    this.agreeItem.organisationAgreementAuthDtls.find(
      (x) => x == row
    ).iseditMode = true;
    this.openAuthDetails(row);
  }

  openAuthDetails(editrow) {
    if (editrow == undefined) {
      this.agreeItem.organisationAgreementAuthDtls.forEach((element) => {
        element.iseditMode = false;
      });
    }
    this.agreeAuthItem = new AgreementAuthDetailsModel();
    this.showDataForm();
  }

  showDataForm() {
    if (
      this.agreeItem.organisationAgreementAuthDtls.find(
        (x) => x.iseditMode == true
      )
    ) {
      this.agreeAuthItem = this.agreeItem.organisationAgreementAuthDtls.find(
        (x) => x.iseditMode == true
      );
      this.IsEditMode = true;
      this.edititemIndex =
        this.agreeItem.organisationAgreementAuthDtls.findIndex(
          (x) => x.iseditMode == true
        );
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "agreedate") {
      this.agreeItem.agreementDate = moment(datevalue).utc(true);
    }
    if (fieldName === "effdate") {
      this.agreeItem.effectiveDate = moment(datevalue).utc(true);
    }
    if (fieldName === "validTill") {
      this.agreeItem.validUpto = moment(datevalue).utc(true);
    }
  }

  onTextAreaValueChange(event) {
    this.agreeItem.agreementInformation = event.value;
  }

  onTextValueChange(field, fieldName) {
    if (fieldName == "val") {
      this.agreeItem.valDaysPreAuthorization = field.target.value;
    }
    if (fieldName == "advamt") {
      this.agreeItem.totalAdvanceAmount = field.target.value;
    }
    if (fieldName == "outamt") {
      this.agreeItem.totalOutstandingAmount = field.target.value;
    }
    if (fieldName == "crdlimit") {
      this.agreeItem.creditLimit = field.target.value;
    }
    if (fieldName == "crddays") {
      this.agreeItem.creditDays = field.target.value;
    }
  }

  onAuthTextValueChange(field) {
    this.agreeAuthItem[field.text] = field.value;
  }

  onAgreeTextValueChange(field) {
    this.agreeItem[field.text] = field.value;
  }

  onPrimaryChange(event) {
    this.agreeAuthItem.primaryFlag = event.target.value;
  }

  onPrefixChange(id) {
    this.agreeAuthItem.salutation = id;
  }

  onDesignationChange(id) {
    this.agreeAuthItem.designation = id;
  }

  onAdvAmtCurrencyChange(id) {
    this.agreeItem.advanceCurrencyId = id;
  }

  onOutAmtCurrencyChange(id) {
    this.agreeItem.outstandingCurrencyId = id;
  }

  onCreditLimitCurrencyChange(id) {
    this.agreeItem.creditCurrencyId = id;
  }

  onCheckBoxValueChanged(Item, fieldValue) {
    if (fieldValue == "autoRenew") {
      this.agreeItem.autoRenewal = !Item.autoRenewal;
    }
    if (fieldValue == "regFee") {
      this.agreeItem.registrationFeeApplicable =
        !Item.registrationFeeApplicable;
    }
    if (fieldValue == "primary") {
      this.agreeAuthItem.primaryFlag = !Item.primaryFlag;
    }
  }

  picked() {}

  onRemove() {}

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }
}
