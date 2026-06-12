import { DatePipe } from "@angular/common";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { FormControl, FormGroup } from "@angular/forms";
import { SharedService } from "../../../services/shared.service";
import {
  OrganisationSearchModel,
  PatientinsurancedetailModel,
} from "../../../models/patientinsurancedetail-model";

@Component({
  selector: "psa-patientinsurance",
  templateUrl: "./patientinsurance.component.html",
  styleUrls: ["./patientinsurance.component.scss"],
})
export class PatientinsuranceComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("sponsorTypeDDL", { static: true })
  public sponsorTypeSelect: MatSelectComponent;
  @ViewChild("policyHolderRelationDDL", { static: false })
  public policyHolderRelatioComponent: MatSelectComponent;
  @Input() tableListName: string = "Patient-Insurance-list";
  @Input() item: PatientinsurancedetailModel[];
  @Input() submitted: boolean;
  @Input() patientinsuranceDetailFormGroup = new FormGroup({
    OrganizationName: new FormControl(null),
    SponsorType: new FormControl(null),
    Status: new FormControl(""),
    EmployeeNo: new FormControl(""),
    PolicyNo: new FormControl(""),
    StartDate: new FormControl(""),
    EndDate: new FormControl(""),
    PolicyHolderName: new FormControl(""),
    PatientOrganizationName: new FormControl(null),
    CertificateNumber: new FormControl(""),
    PolicyHolderRelation: new FormControl(""),
  });

  patInsuranceDetails: PatientinsurancedetailModel =
    new PatientinsurancedetailModel();
  organizationsTypeData: CommonDropdownModel[] = [];
  patientOrganizationsTypeData: CommonDropdownModel[] = [];
  SponsorTypeData: CommonDropdownModel[] = [];
  IsEditMode: boolean;
  edititemIndex: number = 0;
  sponserType: any;
  organisationSearch: OrganisationSearchModel = new OrganisationSearchModel();

  constructor(
    public common: CommonMethod,
    public datepipe: DatePipe,
    public sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit(): void {
    if (this.item != null) {
      this.bindTableData(this.item);
    } else {
      this.item = new Array<PatientinsurancedetailModel>();
      this.patInsuranceDetails = new PatientinsurancedetailModel();
    }
    this.BindMasterData();
    this.patInsuranceDetails.status = "Active";
    this.sharedService.getRelationship("", "").then((response: any) => {
      this.policyHolderRelatioComponent.setDataSource(response.value);
    });
  }

  get f() {
    return this.patientinsuranceDetailFormGroup.controls;
  }

  getpatientData() {
    this.item.forEach((x) => {
      this.patInsuranceDetails = x;
    });
  }

  organizationNameSelection(event) {
    const orgId = event;
    this.organisationSearch.organisationId = orgId;

    const orgName = this.organizationsTypeData.find((x) => x.id === orgId);
    if (orgName) {
      this.organisationSearch.organisationName = orgName.displayName;
    }
    this.getSponserType(orgId);
  }

  getSponserType(data) {
    this.sharedService.getOrganisation(data).then((res) => {
      const data = this.SponsorTypeData.filter(
        (x) => x.id == res.organisationType
      );
      if (data) {
        this.sponsorTypeSelect.setDataSource(data);
      }
      this.organisationSearch.sponserTypeName =
        this.patInsuranceDetails.sponsorType;
      const sponsorType = data.find((x) => x.displayName);
      this.organisationSearch.sponserTypeName = sponsorType.displayName;
      this.sponsorTypeSelection(this.organisationSearch.sponserTypeName);
    });
  }

  sponsorTypeSelection(event) {
    this.organisationSearch.sponserTypeName = event;
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToEdit(row: PatientinsurancedetailModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.openContact(row);
  }

  radioChangeService(value) {
    this.organisationSearch.status = value;
  }

  getSRNumber() {
    let TableRecord = this.tableComponent.dataSource.data;
    let srno = 0;
    if (TableRecord.length > 0) {
      srno = Math.max.apply(
        Math,
        TableRecord.map(function (o) {
          return o.srNo;
        })
      );
    }
    return srno + 1;
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        current.sharedService.getorganizations("", "*"),

        current.sharedService.getSponserType("", ""),
      ]).then(function (response: any) {
        // console.log('Organizations Response:', response[0].value);
        current.organizationsTypeData = response[0].value.filter(
          (org) => !org.baseRateOrganization
        );
        // current.organizationsTypeData = response[0].value;
        // console.log('Filtered Organizations (baseRateOrganization === false):', current.organizationsTypeData);
        current.SponsorTypeData = response[1].value;
        resolve();
      });
    });
  }

  openContact(editrow) {
    if (editrow == undefined) {
      this.item.forEach((element) => {
        element.iseditmode = false;
      });
    }
    this.organisationSearch = new OrganisationSearchModel();
    this.patInsuranceDetails = new PatientinsurancedetailModel();
    this.showDataOnForm();
  }

  showDataOnForm() {
    if (this.item.find((x) => x.iseditmode == true)) {
      this.patInsuranceDetails = this.item.find((x) => x.iseditmode == true);
      this.IsEditMode = true;
      this.organisationSearch.organisationId =
        this.patInsuranceDetails.organizationName;
      this.organisationSearch.sponserTypeName =
        this.patInsuranceDetails.sponsorType;
      this.organisationSearch.status = this.patInsuranceDetails.status;
      this.organisationSearch.srNO = this.patInsuranceDetails.srNo;
      this.organisationSearch.organisationName =
        this.patInsuranceDetails.eligibilityName;
      this.getSponserType(this.patInsuranceDetails.organizationName);
      this.edititemIndex = this.item.findIndex((x) => x.iseditmode == true);
      this.patientinsuranceDetailFormGroup.patchValue({
        OrganizationName: this.patInsuranceDetails.organizationName,
        SponsorType: this.patInsuranceDetails.sponsorType,
        PatientOrganizationName: this.patInsuranceDetails.patientOrganizationName,
        PolicyHolderRelation: this.patInsuranceDetails.policyHolderRelation,
      });
    }
  }

  AddPatientInsuranceDetails() {
    if (this.IsEditMode) {
      const existingItem = this.item.find(
        (x) =>
          x.organizationName == this.organisationSearch.organisationId &&
          x.sponsorType == this.organisationSearch.sponserTypeName &&
          x !== this.patInsuranceDetails
      );

      if (!existingItem) {
        this.getpatientInsData();
        this.item[this.edititemIndex] = this.patInsuranceDetails;
        this.item[this.edititemIndex].iseditmode = false;
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.orgNameExist")
        );
        this.patInsuranceDetails = new PatientinsurancedetailModel();
        return;
      }
    } else {
      if (this.patInsuranceDetails != null) {
        this.patInsuranceDetails.srNo = this.getSRNumber();
        this.getpatientInsData();
        if (
          this.patInsuranceDetails.organizationName != null &&
          this.patInsuranceDetails.sponsorType != null
        ) {
          if (this.item.length > 0) {
            const data = this.item.find(
              (x) =>
                x.organizationName ==
                  this.patInsuranceDetails.organizationName &&
                x.sponsorType == this.patInsuranceDetails.sponsorType
            );
            if (!data) {
              this.item.push(this.patInsuranceDetails);
            } else {
              this.formValidationService.showFailerToast(
                this.translationService.translate("Common.orgNameExist")
              );
            }
          } else {
            this.item.push(this.patInsuranceDetails);
          }
          this.organisationSearch = new OrganisationSearchModel();
          this.patInsuranceDetails = new PatientinsurancedetailModel();
        }
      }
    }
    this.radioChangeService(this.organisationSearch.status);
    this.IsEditMode = false;
    this.bindTableData(this.item);
    this.tableComponent.refresh();
    this.patientinsuranceDetailFormGroup.reset();
    this.patInsuranceDetails = new PatientinsurancedetailModel();
    this.organisationSearch = new OrganisationSearchModel();
  }

  getpatientInsData() {
    this.patInsuranceDetails.organizationName =
      this.organisationSearch.organisationId;
    this.patInsuranceDetails.sponsorType =
      this.organisationSearch.sponserTypeName;
    this.patInsuranceDetails.status = this.organisationSearch.status;
    this.patInsuranceDetails.eligibilityName =
      this.organisationSearch.organisationName;
  }

  bindTableData(data) {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          this.BindMasterData().then(() => {
            data.forEach((element) => {
              const orgName = this.organizationsTypeData.find(
                (x) => x.id === element.organizationName
              );
              if (orgName) {
                element.orgName = orgName.displayName;
              }
              element.startDateDisplay = this.datepipe.transform(
                element.startDate,
                this.common.datepipeFormat
              );
              element.endDateDisplay = this.datepipe.transform(
                element.endDate,
                this.common.datepipeFormat
              );
            });
            resolve(data);
            // this.tableComponent.refresh();
          });
        })
    );
  }

  onTextValueChange(field) {
    this.patInsuranceDetails[field.text] = field.value;
  }

  patientOrganizationNameSelection(event) {
    // const patientOrgId = event;
    // this.organisationSearch.pati = patientOrgId;
    // const orgName = this.organizationsTypeData.find((x) => x.id === orgId);
    // if(orgName) {
    //   this.organisationSearch.organisationName = orgName.displayName;
    // }
    // this.getSponserType(orgId);
  }

  onDateChange(datevalue, fieldName) {
    this.patInsuranceDetails[fieldName] = datevalue;
  }

  policyHolderRelationSelection(event) {
    this.patInsuranceDetails.policyHolderRelation = event;
  }
}
