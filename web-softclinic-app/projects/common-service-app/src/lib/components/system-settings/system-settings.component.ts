import { Component, OnInit, Injectable, ViewChild } from "@angular/core";
import { SystemSettingService } from "../../services/system-setting-service";
import { SystemSettingModel } from "../../models/system-setting-model";
import { LicenseService } from "../../services/license-service";
import {
  CommonMethod,
  FormValidationService,
  InlineEditableTableComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { ErrorResponse, RejectedResponse } from "pck-api";
import { Router } from "@angular/router";
import { SharedService } from "../../services/shared.service";
import { ipListing, IPSettingModel } from "../../models/ipsetting-model";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { FormControl, FormGroup, Validators } from "@angular/forms";

@Component({
  selector: "cmn-system-settings",
  templateUrl: "./system-settings.component.html",
  styleUrls: ["./system-settings.component.scss"],
})
@Injectable()
export class SystemSettingsComponent implements OnInit {
  flags =
    '{"service": { "serviceTrarrif": true, "serviceAdditional": false },"namespace": { "namespace": true },"address": { "address": false },"referral": { "referral": true, "hospital": false }}';
  serviceInformation: string = "";
  serviceTarrif: string = "";
  servicePerformingLocations: string = "";
  serviceRequisitionRestrictions: string = "";
  serviceEquipmentDetailsMandatoryQuestionnairesAndTerminology: string = "";
  serviceAdditionalDocuments: string = "";
  settinglist: {
    name: string;
    value: string;
    selected: boolean;
  }[] = [
    {
      // name: "Service Information",
      name: (this.serviceInformation = this.translationService.translate(
        "Common.ServiceInformation"
      )),
      value: "serviceinformation",
      selected: false,
    },
    {
      // name: "Service Tarrif",
      name: (this.serviceTarrif = this.translationService.translate(
        "Common.ServiceTarrif"
      )),
      value: "servicetarrif",
      selected: false,
    },
    {
      // name: "Service Performing Locations",
      name: (this.servicePerformingLocations =
        this.translationService.translate("Common.ServicePerformingLocations")),
      value: "serviceperforminglocations",
      selected: false,
    },
    {
      // name: "Service Requisition Restrictions",
      name: (this.serviceRequisitionRestrictions =
        this.translationService.translate(
          "Common.ServiceRequisitionRestrictions"
        )),
      value: "servicerequisitionrestrictions",
      selected: false,
    },
    {
      // name: "Service Equipment Details, Mandatory Questionnaires And Terminology",
      name: (this.serviceEquipmentDetailsMandatoryQuestionnairesAndTerminology =
        this.translationService.translate(
          "Common.ServiceEquipmentMandatoryQuestionnairesTerminology"
        )),
      value: "serviceequipmentmandatoryterminology",
      selected: false,
    },
    {
      // name: "Service Additional Documents",
      name: (this.serviceAdditionalDocuments =
        this.translationService.translate("Common.ServiceAdditionalDocuments")),
      value: "serviceadditional",
      selected: false,
    },
  ];

  selecteditems: string[];
  item: SystemSettingModel = new SystemSettingModel();
  // id = "d57fccbf-eba3-42c4-9aed-dfb98712ca17";
  IsModuleEnabled: boolean;
  isDisabled: boolean = false;

  @ViewChild("ipTable", { static: true })
  public tableComponent: InlineEditableTableComponent;
  ipListing: ipListing[] = [];
  formGroup = new FormGroup({
    Status: new FormControl(null),
  });
  IpList = new FormGroup({
    ipAddress: new FormControl("", Validators.required),
  });
  ipMainitem: IPSettingModel = new IPSettingModel();
  public errors: ErrorResponse[] = [];
  systemSetting: string;
  ipSetting: string;

  constructor(private systemSettingService: SystemSettingService,
    private licenseService: LicenseService,
    private formValidationService: FormValidationService,
    private router: Router,
    public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    public commonMethod: CommonMethod) {}

  ngOnInit() {
    this.fetchData();
    this.systemSetting = this.translationService.translate(
      "SubMenu.systemsetting"
    );
    this.ipSetting = this.translationService.translate("Common.IpSetting");

    this.radioChange("Active");

    this.systemSettingService.getSystemSetting("service").then((response) => {
      if(response != null) {
        this.item = response;
        var selectedvalue = JSON.parse(response["settings"]);
        selectedvalue.forEach((element) => {
          this.settinglist.find(
            (f) => f.value == element.toLowerCase()
          ).selected = true;
        });
        this.selecteditems = this.settinglist
          .filter((item) => item.selected)
          .map((item) => item.name);
      }
    });
    this.disabledResetTenant();

    this.sharedService.ipGetList().then((response) => {
      if(response) {
        this.ipMainitem = response;
        this.ipListing = response.ipListing;
        this.fetchData();
        this.tableComponent.refresh();
      }
    });
  }

  public fetchData() {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          var sortedData = this.ipListing.sort((n1, n2) => {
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
  }

  async getFlag({
    licenseModule,
    key,
  }: {
    licenseModule: string;
    key: string;
  }) {
    await this.systemSettingService
      .getSystemSetting("service")
      .then((response) => {
        if(response != undefined) {
          var keyvalue = JSON.parse(response["settings"]).find(
            (obj) => obj == key
          );
          if (this.licenseService.isEnabled(licenseModule) && keyvalue == key) {
            return (this.IsModuleEnabled = true);
          }
        }
        return (this.IsModuleEnabled = false);
      });
    return this.IsModuleEnabled;
  }

  saveServiceSettings() {
    // this.item.id = this.id;
    if(this.item && this.item.id) {
      this.item.modulename = "service";
      this.item.settings = JSON.stringify(this.selecteditems);
      this.systemSettingService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.router.navigate(["/dashboard/home"]);
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "showSuccessToast.somethingwentwrong"
            )
          );
        }
      );
    } else {
      this.item.modulename = "service";
      this.item.settings = JSON.stringify(this.selecteditems);
      this.systemSettingService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.router.navigate(["/dashboard/home"]);
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "showSuccessToast.somethingwentwrong"
            )
          );
        }
      );
    }
  }

  onAreaListControlChanged(list) {
    this.selecteditems = list.selectedOptions.selected.map(
      (item) => item.value
    );
  }

  onBackClick() {
    this.router.navigate(["/dashboard/home"]);
  }

  resetTenantData() {
    var currentTenantRemove = this.translationService.translate(
      "Common.YouWantToRemoveAllDataInCurrentTenant"
    );
    Swal.fire({
      title: "Warning",
      text: currentTenantRemove,
      icon: "question",
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok",
    }).then((result) => {
      if(result.value) {
        this.sharedService.resetTenantData().then((response) => {});
      }
    });
  }
  disabledResetTenant() {
    var Tenantid = this.commonMethod.getTokenValue("TenantId");
    if (Tenantid == "00000000-0000-0000-0000-000000000000")
      this.isDisabled = true;
    else this.isDisabled = false;
  }

  public additem() {
    let ipitem = new ipListing();
    ipitem.id = "00000000-0000-0000-0000-000000000000";
    ipitem.srNo = 0;
    ipitem.ipAddress = "";
    this.tableComponent.addItem(ipitem);
    ipitem.srNo = this.getSRNumber();
  }

  getSRNumber() {
    let TableRecord = this.tableComponent.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math,
        TableRecord.map(function (o) {
          return o.srNo;
        })
      );
    }
    return srno + 1;
  }

  public geterror(rowIndex: number, fieldName: String) {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(
        (x) => x.field.indexOf("[" + rowIndex + "]." + fieldName) !== -1
      );
      if (error) return error.message;
    }
    return "";
  }

  onStatusChange(status) {
    this.ipMainitem.status = status;
  }

  translationServicefuc(transstring) {
    return this.translationService.translate(transstring);
  }

  finalSave(event) {
    if(this.ipMainitem.id) {
      this.ipMainitem.ipListing = this.ipListing;
      console.log("aaddd");
      console.log(this.ipMainitem);

      this.sharedService.ipUpdate(this.ipMainitem).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.tableComponent.refresh();
      });
    } else {
      console.log("update");
      console.log(this.ipMainitem);
      this.ipMainitem.ipListing = this.ipListing;

      this.sharedService.ipCreate(this.ipMainitem).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.tableComponent.refresh();
      });
    }
    this.router.navigate(["/dashboard/home"]);
  }

  radioChange(val) {
    if(val === "Active") {
      this.ipMainitem.status = "Active";
    } else if(val === "Inactive") {
      this.ipMainitem.status = "Inactive";
    }
  }
}

