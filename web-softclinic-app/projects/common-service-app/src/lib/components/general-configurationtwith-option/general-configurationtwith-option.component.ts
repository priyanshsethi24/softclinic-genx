import { CommonMethod, ResourceTranslationService } from 'pck-general-components';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'cmn-general-configurationtwith-option',
  templateUrl: './general-configurationtwith-option.component.html',
  styleUrls: ['./general-configurationtwith-option.component.scss']
})
export class GeneralConfigurationtwithOptionComponent implements OnInit {
  General: string;
  Laboratory: string;
  OutPatient: string;
  BedManagement: string;
  AccountBilling: string;
  PaperAndPrintSetting: string;
  inventoryNotificationSettings: string;
  Integration: string;
  tabindex: number = 0;
  isVisiblePaperPrint: boolean = false;

  constructor(public translationService: ResourceTranslationService,
    public commonMethod: CommonMethod) { }

  ngOnInit(): void {
    // this.General = "ApplicationConfigurations.General";
    // this.Laboratory = "LaboratoryApplicationConfiguration.Laboratory";
    // this.OutPatient = "SubMenu.OutPatientService";
    this.General = this.translationService.translate("ApplicationConfigurations.General");
    this.Laboratory = this.translationService.translate("LaboratoryApplicationConfiguration.Laboratory");
    this.OutPatient = this.translationService.translate("SubMenu.OutPatientService");
    this.AccountBilling = this.translationService.translate("SubMenu.PatientAccountBilling");
    this.BedManagement = this.translationService.translate("SubMenu.BedManagement");
    this.PaperAndPrintSetting = this.translationService.translate("SubMenu.PaperAndPrintSetting");
    this.inventoryNotificationSettings = this.translationService.translate("SubMenu.inventoryNotificationSettings");
    this.Integration = this.translationService.translate("SubMenu.IntegrationSetting");
    var Tenantid = this.commonMethod.getTokenValue("TenantId");
    if(Tenantid == "00000000-0000-0000-0000-000000000000") {
      this.isVisiblePaperPrint = true;
    }
  }
  onTabClick(event) {
    this.tabindex = Number(event.index);
  }


}
