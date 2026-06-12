import { DatePipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  RegexModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { OrganisationModel } from "../../models/organisation-model";
import { OrganisationService } from "../../services/organisation-service";
import { SharedService } from "../../services/shared.service";
import { AgreementDetailsModel } from "../../models/agreementdetails-model";
import { AgreementDetailsComponent } from "./agreement-details/agreement-details.component";
import { OrganisationContactPersonDetailsModel } from "../../models/organisationcontactpersondetails-model";
import { AgreementTariffsComponent } from "./agreement-tariffs/agreement-tariffs.component";
import { AgreementTariffsClaimPatternDetailsModel } from "../../models/agreementtariffsclaimpatterndetails-model";
import { OrganisationFacilityDetailsModel } from "../../models/organisationfacilitydetails-model";
import { ContractOrganisationComponent } from "./contract-organisation/contract-organisation.component";
import { AccountMasterTenentService } from "../../services/accountmastertenent-service";
import { IDropdownSettings } from "ng-multiselect-dropdown";

@Component({
  selector: "acc-organisation-detail",
  templateUrl: "./organisation-detail.component.html",
  styleUrls: ["./organisation-detail.component.css"],
})
export class OrganisationDetailComponent implements OnInit {
  @ViewChild("StateDDL", { static: true })
  private stateListComponent: MatSelectComponent;
  @ViewChild("CityDDL", { static: true })
  private CityListComponent: MatSelectComponent;
  @ViewChild(AgreementDetailsComponent)
  private agreementDetailsComponent: AgreementDetailsComponent;
  @ViewChild(AgreementTariffsComponent)
  private agreementTariffsComponent: AgreementTariffsComponent;
  @ViewChild(ContractOrganisationComponent)
  private contractOrganisationComponent: ContractOrganisationComponent;
  @ViewChild("contactpersonTable", { static: true })
  public contactpersontableComponent: TableComponent;

  @Output() closeModal = new EventEmitter<any>();
  @Input() tableListName: string = "Organisation-Detail-list";
  item: OrganisationModel;
  contactDetails: OrganisationContactPersonDetailsModel =
    new OrganisationContactPersonDetailsModel();

  CountryData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  organisationData: CommonDropdownModel[] = [];
  prefixData: CommonDropdownModel[] = [];
  designation: CommonDropdownModel[] = [];
  AccountCodeData: CommonDropdownModel[] = [];
  groupCompanyData;

  organisationDef: string;
  contactTab: string;
  agreementTab: string;
  agreementTariffsTab: string;
  grpCompanyInactivationDetails: string;
  contractOrganisationAuditDetailsTab: string;

  contractMappingStatus = true;
  formGroup: FormGroup;
  IsEditMode: boolean;
  edititemIndex: number = 0;
  submitted: boolean = false;
  module: string = "ORGANIZATION";
  public website: string =
    "(https?://)?([\\da-z.-]+)\\.([a-z.]{2,6})[/\\w .-]*/?";
  ptrn: RegexModel = new RegexModel();
  DoctorshareParameterData: any;
  orgnisationData: any;
  isbaserate: boolean = false;
  tenantId: string;
  tpiData: any = [];
  dropdownSettings: IDropdownSettings = {};
  selectedTpiData;
  showAll = true;

  constructor(
    public sharedservice: SharedService,
    public organisationService: OrganisationService,
    public datepipe: DatePipe,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    public router: Router,
    private route: ActivatedRoute,
    private accountMasterTenentService: AccountMasterTenentService
  ) {}

  async ngOnInit(): Promise<void> {
    this.tenantId = this.commonmethod.getTokenValue("TenantId");
    this.organisationDef = this.translationService.translate(
      "Insurance.ContractOrganisation"
    );
    this.contactTab = this.translationService.translate(
      "Insurance.ContactDetails"
    );
    this.agreementTab = this.translationService.translate(
      "Insurance.AgreementDetails"
    );
    this.agreementTariffsTab = this.translationService.translate(
      "Insurance.AgreementTariffsDetails"
    );
    this.grpCompanyInactivationDetails = this.translationService.translate(
      "Insurance.GroupCompanyInactivationDetails"
    );
    this.contractOrganisationAuditDetailsTab =
      this.translationService.translate("Insurance.ContractOrganisationAudit");
    this.getAccountData();
    this.getDoctorshareParameter();

    // this.getorganisationData();
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 2,
      allowSearchFilter: true,
      maxHeight: 100,
    };

    this.route.params.subscribe((params) => {
      let id = params["id"];
      if (id) {
        this.contractMappingStatus = false;
        this.organisationService.getOrganisation(id).then(async (response) => {
          this.item = response;
          this.bindTableData(response.organisationContPerDtls);
          this.contactpersontableComponent.refresh();
          this.patchOrganisationMatSelectsFromItem();
          this.bindState();
          this.bindCity();
          if (this.item.isTpaApplicable) {
            this.getTpiData();
          }
          this.groupCompanyData = JSON.parse(response.groupCompanyId);
          this.selectedTpiData = JSON.parse(response.tpaId);
          this.item.organisationAgreements = response.organisationAgreements;
          this.item.organisationAgreementTariffsClaimPatternsDtls =
            response.organisationAgreementTariffsClaimPatternsDtls;
          this.item.organisationWiseOpdVisit =
            response.organisationWiseOpdVisit;
        });
      } else {
        this.BindMasterData();
        this.item = new OrganisationModel();
        this.item.organisationAgreements = new Array<AgreementDetailsModel>();
        this.item.organisationContPerDtls =
          new Array<OrganisationContactPersonDetailsModel>();
        this.item.organisationAgreementTariffsClaimPatternsDtls =
          new Array<AgreementTariffsClaimPatternDetailsModel>();
        this.item.organisationWiseOpdVisit =
          new Array<OrganisationFacilityDetailsModel>();
        this.groupCompanyData = [];
        this.selectedTpiData = [];
        this.item.status = "Active";
      }
    });
    this.BindFormGroup();

    this.organisationService.fetchOdata("", "*").then((res) => {
      this.orgnisationData = res.value;
      const basedata = this.orgnisationData.find(
        (x) => x.baseRateOrganization === true && x.tenantId === this.tenantId
      );
      if (basedata) {
        if (this.item.id && basedata.id === this.item.id) {
          this.isbaserate = false;
        } else {
          this.isbaserate = true;
        }
      } else {
        this.isbaserate = false;
      }
    });
    // this.getorganisationData();
  }

  async getAccountData() {
    await this.accountMasterTenentService.fetchOdata("", "").then((res) => {
      this.AccountCodeData = res.value;
    });
  }

  async getDoctorshareParameter() {
    await this.sharedservice
      .fetch_Enum_From_accountService("DoctorShareParameter")
      .then((res) => {
        this.DoctorshareParameterData = res;
      });
  }

  async getTpiData() {
    const data = await this.sharedservice.getTpiodata("", "");
    this.tpiData = data.value;
  }

  async getorganisationData() {
    // await this.organisationService.fetchOdata("", "*").then((res) => {
    //   this.orgnisationData = res.value;
    //   const basedata = this.orgnisationData.find(x => x.baseRateOrganization === true && x.tenantId === this.tenantId);
    //   if(basedata) {
    //     this.isbaserate = true;
    //   }
    // })
  }

  onBaseRateOrgChange(item) {
    this.item.baseRateOrganization = !item.baseRateOrganization;
  }

  async onTPIApplicableChange(item) {
    this.item.isTpaApplicable = !item.isTpaApplicable;
    if (this.item.isTpaApplicable) {
      if (this.tpiData.length == 0 || this.tpiData == undefined) {
        this.getTpiData();
      }
    } else {
      this.selectedTpiData = [];
      this.item.tpaId = null;
    }
  }

  doctorShareParameterChange(event) {
    this.item.doctorShareParameter = event;
  }

  onItemSelect(item: any, select: boolean) {
    if (select) {
      // this.selectedTpiData.push(item)
    } else {
      const index = this.selectedTpiData.findIndex((t) => t.id === item.id);
      if (index !== -1) {
        this.selectedTpiData.splice(index, 1);
      }
      // let index = this.selectedTpiData.indexOf(item.id)
      // this.selectedTpiData.splice(index, 1)
    }
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getCountryList("", ""),
        this.sharedservice.getOrganizationType("", ""),
        this.sharedservice.getprefix("", ""),
        this.sharedservice.fetchOdataDesignation("", ""),
      ]).then(function (response: any) {
        current.CountryData = response[0].value;
        current.organisationData = response[1].value;
        current.prefixData = response[2].value;
        current.designation = response[3].value;
        resolve();
      });
    });
  }

  BindFormGroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(null),
      Name: new FormControl(null, Validators.required),
      contactName: new FormControl(null),
      organisationName: new FormControl(""),
      organisationType: new FormControl("", Validators.required),
      accountCode: new FormControl(""),
      postBoxNo: new FormControl(""),
      cityId: new FormControl("", Validators.required),
      stateId: new FormControl("", Validators.required),
      countryId: new FormControl("", Validators.required),
      zipCode: new FormControl("", Validators.pattern("^[0-9]+$")),
      faxNumber: new FormControl("", Validators.pattern("^[0-9]+$")),
      phone1: new FormControl(null, Validators.pattern("^[0-9]+$")),
      phone2: new FormControl(null, Validators.pattern("^[0-9]+$")),
      emailId: new FormControl(null, Validators.email),
      website: new FormControl(null, Validators.pattern(this.website)),
      Status: new FormControl(null),
      prefixId: new FormControl(null),
      destination: new FormControl(null),
      officephn: new FormControl(null, Validators.pattern("^[0-9]+$")),
      ext: new FormControl(null, Validators.pattern("^[0-9]+$")),
      email: new FormControl(null, Validators.email),
      mobilephn: new FormControl(null, Validators.pattern("^[0-9]+$")),
      address: new FormControl(null),
      AccountCode: new FormControl(null),
      doctorShareParameter: new FormControl(null),
    });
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

  onaccountCodeSelection(event) {
    this.item.accountCode = event.id;
  }

  redirectToEdit(row: OrganisationContactPersonDetailsModel) {
    this.item.organisationContPerDtls.forEach((s) => (s.iseditmode = false));
    this.item.organisationContPerDtls.find((x) => x == row).iseditmode = true;
    this.openContact(row);
  }

  openContact(editrow) {
    if (editrow == undefined) {
      this.item.organisationContPerDtls.forEach((element) => {
        element.iseditmode = false;
      });
    }
    this.contactDetails = new OrganisationContactPersonDetailsModel();
    this.showDataOnForm();
  }

  showDataOnForm() {
    if (this.item.organisationContPerDtls.find((x) => x.iseditmode == true)) {
      this.contactDetails = this.item.organisationContPerDtls.find(
        (x) => x.iseditmode == true
      );
      this.IsEditMode = true;
      this.edititemIndex = this.item.organisationContPerDtls.findIndex(
        (x) => x.iseditmode == true
      );
    }
  }

  AddContactPersonDetails() {
    if (this.IsEditMode) {
      this.item.organisationContPerDtls[this.edititemIndex] =
        this.contactDetails;
      this.item.organisationContPerDtls[this.edititemIndex].iseditmode = false;
    } else {
      if (this.contactDetails != null) {
        this.item.organisationContPerDtls.push(this.contactDetails);
      }
    }
    this.IsEditMode = false;
    this.bindTableData(this.item.organisationContPerDtls);
    this.contactpersontableComponent.refresh();
    this.contactDetails = new OrganisationContactPersonDetailsModel();
  }

  bindTableData(data) {
    this.contactpersontableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData().then(() => {
            data.forEach((element: OrganisationContactPersonDetailsModel) => {
              const contactdesignation = this.designation.find(
                (x) => x.id === element.designation
              );
              if (contactdesignation) {
                element.designationDisplayName = contactdesignation.displayName;
              }
            });
          });
          resolve(data);
        })
    );
  }

  selectGroupCompanyData(value) {
    if (value.select) {
      this.groupCompanyData.push(value.item);
    } else {
      let index = this.groupCompanyData.indexOf(value.item.id);
      this.groupCompanyData.splice(index, 1);
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onStatusChange(status) {
    this.item.status = status;
    if (this.item.status !== "ACTIVE") {
      this.contractOrganisationComponent.FacilitiesformGroup.get(
        "InactivtedBy"
      ).setValidators(Validators.required);
      this.contractOrganisationComponent.FacilitiesformGroup.get(
        "DateandTime"
      ).setValidators(Validators.required);
      this.contractOrganisationComponent.FacilitiesformGroup.get(
        "InactivationReason"
      ).setValidators(Validators.required);
      this.contractOrganisationComponent.FacilitiesformGroup.markAllAsTouched();
    } else {
      this.contractOrganisationComponent.FacilitiesformGroup.get(
        "InactivtedBy"
      ).setValidators(null);
      this.contractOrganisationComponent.FacilitiesformGroup.get(
        "DateandTime"
      ).setValidators(null);
      this.contractOrganisationComponent.FacilitiesformGroup.get(
        "InactivationReason"
      ).setValidators(null);
      this.contractOrganisationComponent.FacilitiesformGroup.get(
        "InactivtedBy"
      ).markAsUntouched();
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onContactDetailsChange(field) {
    this.contactDetails[field.text] = field.value;
  }

  onPrefixChange(id) {
    this.contactDetails.salutation = id;
  }

  onDesignationChange(id) {
    this.contactDetails.designation = id;
  }

  public onCountrySelectedChange(event) {
    this.item.countryId = event;
    this.stateListComponent.clear();
    this.bindState();
  }

  onTypeChange(event) {
    this.item.organisationType = event;
  }

  bindState() {
    if (this.item.countryId) {
      this.sharedservice
        .getStateList("CountryID eq " + this.item.countryId, "")
        .then((response: any) => {
          this.stateListComponent.setDataSource(response.value);
          this.patchOrganisationStateIdControl();
        });
    }
  }

  oncitySelectedChange(id) {
    this.item.cityId = id;
  }

  onStateSelectedChange(event) {
    this.item.stateId = event;
    this.CityListComponent.clear();
    this.bindCity();
  }

  onEmployeeChange(event) {
    if (event.fieldvalue == "by") {
      this.item.inactivatedBy = event.field;
    }
    if (event.fieldvalue == "datetime") {
      this.item.inactivationDateTime = event.field.target.value;
    }
    if (event.fieldvalue == "reason") {
      this.item.inactivationReason = event.field.value;
    }
  }

  bindCity() {
    if (this.item.stateId) {
      this.sharedservice
        .getStatetViseCityList("stateId eq " + this.item.stateId, "")
        .then((response: any) => {
          this.CityListComponent.setDataSource(response.value);
          this.patchOrganisationCityIdControl();
        });
    }
  }

  /** gc-mat-select uses `fControl`; sync organisation type, location, and doctor-share dropdowns from `item`. */
  private patchOrganisationMatSelectsFromItem(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const z = "00000000-0000-0000-0000-000000000000";
    const idOrEmpty = (v: string | null | undefined) =>
      v && v !== z ? v : "";
    this.formGroup.patchValue(
      {
        organisationType: idOrEmpty(this.item.organisationType),
        countryId: idOrEmpty(this.item.countryId),
        doctorShareParameter:
          (this.item as any).doctorShareParameter != null &&
          (this.item as any).doctorShareParameter !== ""
            ? (this.item as any).doctorShareParameter
            : null,
      },
      { emitEvent: false },
    );
  }

  private patchOrganisationStateIdControl(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const z = "00000000-0000-0000-0000-000000000000";
    const idOrEmpty = (v: string | null | undefined) =>
      v && v !== z ? v : "";
    this.formGroup.patchValue(
      { stateId: idOrEmpty(this.item.stateId) },
      { emitEvent: false },
    );
  }

  private patchOrganisationCityIdControl(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const z = "00000000-0000-0000-0000-000000000000";
    const idOrEmpty = (v: string | null | undefined) =>
      v && v !== z ? v : "";
    this.formGroup.patchValue(
      { cityId: idOrEmpty(this.item.cityId) },
      { emitEvent: false },
    );
  }

  addFacility(value) {
    if (value.isActive) {
      let index = this.item.organisationWiseOpdVisit.indexOf(value.id);
      if (index == -1) {
        this.item.organisationWiseOpdVisit.push(value);
      } else {
        this.item.organisationWiseOpdVisit[index] = value;
      }
    } else {
      let index = this.item.organisationWiseOpdVisit.indexOf(value.id);
      if (index == -1) {
        this.item.organisationWiseOpdVisit.push(value);
      } else {
        this.item.organisationWiseOpdVisit[index] = value;
      }
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);

    let agreeDate = new Date(
      this.agreementDetailsComponent.agreeItem.agreementDate
    );
    let effDate = new Date(
      this.agreementDetailsComponent.agreeItem.effectiveDate
    );
    let validDate = new Date(
      this.agreementDetailsComponent.agreeItem.validUpto
    );

    if (this.groupCompanyData == null) {
      this.groupCompanyData = [];
    }

    if (this.groupCompanyData.length > 0) {
      this.item.groupCompanyId = JSON.stringify(this.groupCompanyData);
    }

    if (this.selectedTpiData == null) {
      this.selectedTpiData = [];
    }

    if (this.selectedTpiData.length > 0) {
      this.item.tpaId = JSON.stringify(this.selectedTpiData);
    }

    const saveButton =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);

    this.formGroup.markAllAsTouched();
    this.agreementDetailsComponent.agreementdetailsformGroup.markAllAsTouched();
    this.agreementTariffsComponent.formGroup.markAllAsTouched();
    this.contractOrganisationComponent.FacilitiesformGroup.markAllAsTouched();
    this.submitted = true;
    if (
      this.formGroup.invalid ||
      this.agreementDetailsComponent.agreementdetailsformGroup.invalid ||
      this.agreementTariffsComponent.formGroup.invalid ||
      this.contractOrganisationComponent.FacilitiesformGroup.invalid
    ) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    } else {
      if (effDate >= agreeDate) {
        if (effDate > validDate) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "showSuccessToast.enddatevalidation"
            )
          );
          (buttonElement as HTMLElement).removeAttribute("disabled");
          return;
        }
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "showSuccessToast.effectivedatevalidation"
          )
        );
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }
      if (
        this.agreementTariffsComponent.tariffItem.stdTariffModificationType ==
        "Percentage"
      ) {
        if (this.agreementTariffsComponent.formGroup.get("Value").value > 100) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.PercentageValidation")
          );
          (buttonElement as HTMLElement).removeAttribute("disabled");
          return;
        }
      }
    }
    if (this.item.accountCode == null) {
      this.item.accountCode = "00000000-0000-0000-0000-000000000000";
    }

    if (this.item.id) {
      this.organisationService.update(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (buttonElement as HTMLElement).removeAttribute("disabled");
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.agreementDetailsComponent.item.push(
        this.agreementDetailsComponent.agreeItem
      );
      this.agreementTariffsComponent.item.push(
        this.agreementTariffsComponent.tariffItem
      );
      this.item.organisationWiseOpdVisit =
        this.contractOrganisationComponent.item;
      this.organisationService.create(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (buttonElement as HTMLElement).removeAttribute("disabled");
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["accounts/organisationlist"]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Ctrl+S: Save
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      const saveButton = document.querySelector('.card-footer button[type="submit"], gc-footer-button button[type="submit"], button.btn-add[type="submit"]') as HTMLButtonElement;
      if (saveButton && !saveButton.disabled) {
        saveButton.click();
      }
      return;
    }

    // Alt+Shift+X: Cancel
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }

    // Escape: Cancel/Back
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}
