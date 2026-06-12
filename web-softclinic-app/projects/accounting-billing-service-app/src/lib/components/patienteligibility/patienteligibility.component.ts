import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  InlineEditableTableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { patientEligibility } from "../../models/billing-model";
import { InvoiceMaster } from "../../models/invoice-master";

@Component({
  selector: "acc-patienteligibility",
  templateUrl: "./patienteligibility.component.html",
  styleUrls: ["./patienteligibility.component.scss"],
})
export class PatienteligibilityComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: InlineEditableTableComponent;
  // @Input() patientid: string;
  @Input() item: InvoiceMaster;
  @Output() closeModal = new EventEmitter<any>();

  OrganisationData: any;
  patInsuraceData: any;
  patientid: string;
  // itemlist: AdmissionEligibilityModel = new AdmissionEligibilityModel();
  itemlist: patientEligibility = new patientEligibility();
  modalReference: any;
  selfOrgnisationData: any;
  isTariff: boolean = false;
  constructor(
    public common: CommonMethod,
    public sharedService: SharedService
  ) {}

  async ngOnInit(): Promise<void> {
    var tenantId = this.common.getTokenValue("TenantId");
    const data = await this.sharedService.getBussinessAcctountDetailsByTenantId(
      tenantId
    );
    if (data.tariffType.toLowerCase() === "tariff") {
      this.isTariff = true;
    }
    const orgData = await this.sharedService.getorganizations("", "*");
    // this.OrganisationData = orgData.value;
    this.OrganisationData = orgData.value.filter(
      (org) => !org.baseRateOrganization
    );
    this.selfOrgnisationData = orgData.value.find(
      (org) => org.baseRateOrganization
    );
    this.bindEligibilityTable();
    /*   if(!this.itemlist.organisationId) {
        this.itemlist.eligibilityType = 1;
      }
      this.onEligibilityTypeChange(this.itemlist) */
    if (!this.itemlist.eligibilityType) {
      this.itemlist.eligibilityType = 1;
      this.onEligibilityTypeChange({ value: 1 });
      this.updateParentComponent();
    } else {
      this.onEligibilityTypeChange({ value: this.itemlist.eligibilityType });
    }

    this.getAdmEligibilityData();
  }

  onEligibilityTypeChange(item) {
    /*   this.itemlist.eligibilityType = parseInt(item.value);
      if(this.itemlist.eligibilityType === 1) {
        if(this.isTariff) {
          this.itemlist.organisationId = this.selfOrgnisationData.id;
          this.itemlist.organisationName = this.selfOrgnisationData.displayName;
        } else {
          this.itemlist.organisationId = '00000000-0000-0000-0000-000000000000';
          this.itemlist.organisationName = 'Self'
          // this.itemlist.active = 'InActive'
        }
      } */

    const value = typeof item === "object" ? parseInt(item.value) : item;
    this.itemlist.eligibilityType = value;

    if (value === 1) {
      if (this.isTariff) {
        this.itemlist.organisationId = this.selfOrgnisationData?.id;
        this.itemlist.organisationName = this.selfOrgnisationData?.displayName;
      } else {
        this.itemlist.organisationId = "00000000-0000-0000-0000-000000000000";
        this.itemlist.organisationName = "Self";
      }
      this.updateParentComponent();
    }
  }

  onClosePopUp() {
    this.closeModal.emit();
  }

  getAdmEligibilityData() {
    this.itemlist.organisationId = this.item.organisationId;
    this.itemlist.organisationName = this.item.organizationName;
  }

  onRadioChange(row, value) {
    row.active = value;
    this.itemlist.organisationId = row.organizationName;
    this.itemlist.organisationName = row.orgName;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.updateParentComponent();
    this.closeModal.emit();
  }

  private updateParentComponent() {
    this.item.organisationId = this.itemlist.organisationId;
    this.item.organizationName = this.itemlist.organisationName;
  }

  bindEligibilityTable() {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          console.log(this.item);
          this.sharedService
            .getPatientregistration(this.item.patientId)
            .then((response: any) => {
              const pardata = response.patientInsuranceDetail.filter(
                (x) => x.status == "Active"
              );
              if (pardata) {
                this.patInsuraceData = pardata;
              }
              if (this.patInsuraceData) {
                // this.BindMasterData().then(() => {
                this.patInsuraceData.forEach((element) => {
                  const OrganisationName = this.OrganisationData.find(
                    (x) => x.id === element.organizationName
                  );
                  if (OrganisationName) {
                    element.orgName = OrganisationName.displayName;
                  }
                });
                resolve(this.patInsuraceData);
                // })
              }
            });
        })
    );
    this.tableComponent.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getorganizations("", ""),
      ]).then(function (response: any) {
        current.OrganisationData = response[0].value;
        current.OrganisationData = response[0].value.filter(
          (org) => !org.baseRateOrganization
        );
        current.selfOrgnisationData = response[0].value.find(
          (org) => org.baseRateOrganization
        );
        resolve();
      });
    });
  }
}
