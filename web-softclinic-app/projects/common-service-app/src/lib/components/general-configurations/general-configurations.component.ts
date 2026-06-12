import { EmployeeAddressEtailsComponent } from './employee-address-etails/employee-address-etails.component';
import { ApplicationConfigurationsService } from './../../services/application-configurations-service';
import { GeneralApplicationConfigurationModel } from './../../models/general-application-configuration-model';

import { CommonDropdownModel, FormValidationService, ResourceTranslationService, Filter } from 'pck-general-components';
import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { SharedService } from '../../services/shared.service';
import { RejectedResponse } from 'pck-api';
import { ReportTemplateConfig } from '../../models/report-template-config-model';
import { ReportSettingComponent } from './report-setting/report-setting.component';
import { LabelPrintSettingComponent } from './label-print-setting/label-print-setting.component';
import { LabelFieldSelectionModel } from '../../models/Label-Print-Setting';
import { LabelPrintSettingService } from '../../services/Label-Print-Setting-Service';
import { ThermalPrinterSettingComponent } from './thermal-printer-setting/thermal-printer-setting.component';

@Component({
  selector: 'cmn-general-configurations',
  templateUrl: './general-configurations.component.html',
  styleUrls: ['./general-configurations.component.scss']
})
export class GeneralConfigurationsComponent implements OnInit {
  @ViewChild("empaddress", { static: true }) private employeeAddressEtailsComponent: EmployeeAddressEtailsComponent;
  @ViewChild("reportSetting", { static: true }) private ReportSettingComponent: ReportSettingComponent;
  @ViewChild("LabelPrintSetting", { static: true }) private LabelPrintSetting: LabelPrintSettingComponent;
  @ViewChild("ThermalPrintSettingDetails", { static: true }) private ThermalPrintSettingDetails: ThermalPrinterSettingComponent;

  step: boolean = true;
  submitted = false;
  saveHideButton: boolean = false;
  editHideButton: boolean = false;
  saveHideButtonOne: boolean = false;
  editHideButtonOne: boolean = false;
  cancelButton: boolean = false;
  cancelButtonTwo: boolean = false;
  saveHideOne: boolean = false;
  editHideOne: boolean = false;
  cancelHideOne: boolean = false;
  saveHidePincodeConfiguration: boolean = false;
  cancelHidePincodeConfiguration: boolean = false;
  editHideOnePincodeConfiguration: boolean = false;
  showOrederNoAndPreparedBy: boolean = false;
  cancelOrederNoAndPreparedBy: boolean = false;
  editOredrNoAndPreparedBy: boolean = false;
  showPatientPrefixMandatory: boolean = false;
  cancelPatientPrefixMandatory: boolean = false;
  editPatientPrefixMandatory: boolean = false;
  showAdmission: boolean = false;
  cancelAdmission: boolean = false;
  editAdmission: boolean = false;
  isOpen: boolean = true;
  hospitalData: CommonDropdownModel[] = [];
  FacilitySelection: CommonDropdownModel[] = [];
  LabelFieldSelection: Array<LabelFieldSelectionModel>;
  EmployeeAddressDetails: boolean = true;
  ApplicationDateTimeFormats: boolean = true;
  EmployeeLanguageDetail: boolean = true;
  PincodeOrZipcodeConfiguration: boolean = true;
  EnableOrederNoAndPreparedBy: boolean = true;
  EnablePatientPrefixMandatory: boolean = true;
  EnableAdmission: boolean = true;
  item: GeneralApplicationConfigurationModel = new GeneralApplicationConfigurationModel();
  filter = new Filter();
  expansionPanelIndex: any;
  PapersettingDetail: boolean = true;
  saveHidePa: boolean = false;
  editHidePa: boolean = false;
  cancelHidePa: boolean = false;
  saveHideReport: boolean = false;
  saveHideLabelPrintSetting: boolean = false;
  editHideReport: boolean = false;
  editHideLabelPrintSetting: boolean = false;
  cancelHideReport: boolean = false;
  cancelHideLabelPrintSetting: boolean = false;
  saveHideThermalPrintSetting: boolean = false;
  cancelHideThermalPrintSetting: boolean = false;
  editHideThermalPrintSetting: boolean = false;
  ThermalPrintSetting: boolean = false;

  ReportSettingDetail: boolean = true;
  ReportLabelPrintSetting: boolean = true;
  ReportItem: ReportTemplateConfig;

  constructor(private sharedservice: SharedService,
    public applicationConfigurationsService: ApplicationConfigurationsService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public labelprintsettingservice: LabelPrintSettingService,
  ) { }

  formGroup = new FormGroup({
    Facility: new FormControl(""),
    ApplicationLanguageDetail: new FormGroup({
      Primarylanguage: new FormControl(""),
      Secondarylanguage: new FormControl(""),
      ScreenFeatureOrientation: new FormControl(""),
    }),
    PaperSetting: new FormGroup({
      defaultPrint: new FormControl(""),
      pageType: new FormControl(""),
      headerHeight: new FormControl(""),
      footerHeight: new FormControl(""),
      plainHeader: new FormControl(""),
      plainFooter: new FormControl(""),
      plainLeft: new FormControl(""),
      plainRight: new FormControl(""),
      letterHeader: new FormControl(""),
      letterFooter: new FormControl(""),
      letterLeft: new FormControl(""),
      letterRight: new FormControl("")
    }),
    EmployeeAddresseDtails: new FormGroup({
      Country: new FormControl(""),
      State: new FormControl(""),
      City: new FormControl(""),
      Dist: new FormControl(""),
      TownofCity: new FormControl(""),
      Language: new FormControl("")
    }),
    ApplicationDateTimeFormats: new FormGroup({
      DateFormat: new FormControl(""),
      TimeFormat: new FormControl(""),
      TimeZone: new FormControl("")
    }),
    PatientBannerFormate: new FormGroup({
      PatientBanner: new FormControl(""),
    }),
    pincodeconfigurationformGroup: new FormGroup({
      PincodeLength: new FormControl(""),
    }),
    ReportSettingformGroup: new FormGroup({

    }),
    ThermalPrintSettingformGroup: new FormGroup({
      pageType: new FormControl(""),
      FontSize: new FormControl(""),
      margin: new FormControl(""),
      thermalprinter: new FormControl("")
    }),
  });
  ReportSettingformGroup: FormGroup;
  PaperSettingformgroup: FormGroup;
  ApplicationLanguageDetailformGroup: FormGroup;
  EmployeeAddresseDtailsformgroup: FormGroup;
  ApplicationDateTimeFormatsrmgroup: FormGroup;
  PatientBannerFormateformgroup: FormGroup;
  pincodeconfigurationformGroup: FormGroup;
  ThermalPrintSettingformGroup: FormGroup;


  ngOnInit(): void {
    this.BindPaperSettingformgroup();
    this.BindapplicationLanguageDetailformgroup();
    this.BindEmployeeAddresseDtailsformgroup();
    this.BindApplicationDateTimeFormats();
    this.BindPatientBannerFormate();
    this.ReportSettingformat();
    this.BindpincodeconfigurationformGroup();
    this.BindThermalPrintSettingformGroup();
    this.item.primaryLanguageId = "ENGLISH";
    this.item.language = "ENGLISH";
    this.item.status = "ACTIVE";
    this.sharedservice.getFacilityList("", "").then((response: any) => {
      this.hospitalData = response.value;
    });
  }

  BindpincodeconfigurationformGroup() {
    this.pincodeconfigurationformGroup = this.formGroup.get("pincodeconfigurationformGroup") as FormGroup;
  }

  BindPaperSettingformgroup() {
    this.PaperSettingformgroup = this.formGroup.get("PaperSetting") as FormGroup;
  }

  BindapplicationLanguageDetailformgroup() {
    this.ApplicationLanguageDetailformGroup = this.formGroup.get("ApplicationLanguageDetail") as FormGroup;
  }

  BindEmployeeAddresseDtailsformgroup() {
    this.EmployeeAddresseDtailsformgroup = this.formGroup.get("EmployeeAddresseDtails") as FormGroup;
  }

  BindApplicationDateTimeFormats() {
    this.ApplicationDateTimeFormatsrmgroup = this.formGroup.get("ApplicationDateTimeFormats") as FormGroup;
  }

  BindPatientBannerFormate() {
    this.PatientBannerFormateformgroup = this.formGroup.get("PatientBannerFormate") as FormGroup;
  }

  ReportSettingformat() {
    this.ReportSettingformGroup = this.formGroup.get("ReportSettingformGroup") as FormGroup;
  }

  BindThermalPrintSettingformGroup() {
    this.ThermalPrintSettingformGroup = this.formGroup.get("ThermalPrintSettingformGroup") as FormGroup;
  }
  onfacilityelection(id) {
    this.item.facilityId = id;
    this.ReportSettingComponent.facilityId = id;
    this.ReportSettingComponent.prepareDataSource();

    this.LabelPrintSetting.facilityId = id;
    this.LabelPrintSetting.prepareDataSource(id);
    this.ThermalPrintSettingDetails.prepareDataSource(id);
    this.filter.perPage = 50;
    if (id) {
      this.applicationConfigurationsService.getApplication(this.filter).then((response: any) => {
        if (response.body.length > 0) {
          var found = response.body.find(x => x.facilityId == id);
          if (found) {
            this.item = found;
            this.employeeAddressEtailsComponent.onCountryChange(this.item.defaultCountryId);
            this.employeeAddressEtailsComponent.onStateChange(this.item.defaultStateId);
            this.employeeAddressEtailsComponent.onDistChange(this.item.defaultDistrictId)
            this.employeeAddressEtailsComponent.onCityChange(this.item.defaultCityId)
          } else {
            this.item = new GeneralApplicationConfigurationModel();
            this.item.facilityId = id;

          }
        }
      })
    }

  }
  cancel(event) {
    if (event) {
      this.saveHideButton = false;
      this.editHideButton = false;
      this.cancelButton = false;
      this.EmployeeAddressDetails = true;
    } else {
      this.cancelButton = true;
      this.editHideButton = true;
      this.saveHideButton = true;
      this.EmployeeAddressDetails = false;
    }
  }

  cancelbutton(event) {
    if (event) {
      this.saveHideButtonOne = false;
      this.editHideButtonOne = false;
      this.cancelButtonTwo = false;
      this.ApplicationDateTimeFormats = true;
    } else {
      this.saveHideButtonOne = true;
      this.editHideButtonOne = true;
      this.cancelButtonTwo = true;
      this.ApplicationDateTimeFormats = false;
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if (event) {
      this.saveHideOne = false;
      this.cancelHideOne = false;
      this.editHideOne = false;
      this.saveHideButton = false;
      this.editHideButton = false;
      this.cancelButton = false;
      this.saveHideButtonOne = false;
      this.editHideButtonOne = false;
      this.cancelButtonTwo = false;
      this.saveHidePa = false;
      this.editHidePa = false;
      this.cancelHidePa = false;
      this.saveHideReport = false;
      this.saveHideLabelPrintSetting = false;
      this.saveHideThermalPrintSetting = false;
      this.editHideReport = false;
      this.editHideLabelPrintSetting = false;
      this.cancelHideReport = false;
      this.cancelHideLabelPrintSetting = false;
      this.saveHidePincodeConfiguration = false;
      this.showOrederNoAndPreparedBy = false;
      this.cancelHidePincodeConfiguration = false;
      this.editHideOnePincodeConfiguration = false;
      this.cancelOrederNoAndPreparedBy = false;
      this.editOredrNoAndPreparedBy = false;
      this.showAdmission = false;
      this.cancelAdmission = false;
      this.editAdmission = false;
      this.ReportSettingDetail = true;
      this.PapersettingDetail = true;
      this.ApplicationDateTimeFormats = true;
      this.EmployeeLanguageDetail = true;
      this.PincodeOrZipcodeConfiguration = true;
      this.EnableOrederNoAndPreparedBy = true;
      this.EnableAdmission = true;
    } else {

      this.saveHideOne = true;
      this.cancelHideOne = true;
      this.editHideOne = true;
      this.saveHideButton = true;
      this.saveHideButtonOne = true;
      this.editHideButtonOne = true;
      this.editHideButton = true;
      this.cancelButton = true;
      this.cancelButtonTwo = true;
      this.saveHidePa = true;
      this.editHidePa = true;
      this.cancelHidePa = true;
      this.saveHideReport = true;
      this.saveHideLabelPrintSetting = true;
      this.saveHideThermalPrintSetting = true;
      this.editHideReport = true;
      this.editHideLabelPrintSetting = true;
      this.cancelHideReport = true;
      this.cancelHideLabelPrintSetting = true;
      this.saveHidePincodeConfiguration = true;
      this.showOrederNoAndPreparedBy = true;
      this.cancelHidePincodeConfiguration = true;
      this.editHideOnePincodeConfiguration = true;
      this.cancelOrederNoAndPreparedBy = true;
      this.editOredrNoAndPreparedBy = true;
      this.ReportSettingDetail = false;
      this.PapersettingDetail = false;
      this.ApplicationDateTimeFormats = false;
      this.EmployeeLanguageDetail = false;
      this.PincodeOrZipcodeConfiguration = false;
      this.EnableOrederNoAndPreparedBy = false;
      this.showAdmission = true;
      this.cancelAdmission = true;
      this.editAdmission = true;
      this.EnableAdmission = false;
    }

    this.formGroup.markAllAsTouched();

    this.submitted = true;
    if (this.formGroup.invalid) {
      if (this.formGroup.controls["ApplicationLanguageDetail"] != null && this.formGroup.controls["ApplicationLanguageDetail"].invalid == true) {
        //this.step = 1;
      }
      else if (this.formGroup.controls["EmployeeAddresseDtails"] != null && this.formGroup.controls["EmployeeAddresseDtails"].invalid == true) {
        // this.step = 2;
      }
      else if (this.formGroup.controls["ApplicationDateTimeFormats"] != null && this.formGroup.controls["ApplicationDateTimeFormats"].invalid == true) {
        // this.step = 4;
      }
      else if (this.formGroup.controls["pincodeconfigurationformGroup"] != null && this.formGroup.controls["pincodeconfigurationformGroup"].invalid == true) {
        this.formValidationService.showFailerToast("Pincode length is required");
        return;
      }
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if (this.item.id) {
      this.applicationConfigurationsService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.applicationConfigurationsService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }



  }
  Edit(event) {
    if (event) {
      this.saveHideButton = true;
      this.editHideButton = true;
      this.cancelButton = true;
      this.EmployeeAddressDetails = false;
    } else {
      this.saveHideButton = false;
      this.editHideButton = false;
      this.cancelButton = false;
      this.EmployeeAddressDetails = true;

    }
  }

  EditButton(event) {
    if (event) {
      this.saveHideButtonOne = true;
      this.editHideButtonOne = true;
      this.cancelButtonTwo = true;
      this.ApplicationDateTimeFormats = false;

    } else {
      this.saveHideButtonOne = false;
      this.editHideButtonOne = false;
      this.cancelButtonTwo = false;
      this.ApplicationDateTimeFormats = true;

    }
  }

  EditButtonReport(event) {
    if (event) {
      this.saveHideReport = true;
      this.editHideReport = true;
      this.cancelHideReport = true;
      this.ReportSettingDetail = false;
    } else {
      this.saveHideReport = false;
      this.editHideReport = false;
      this.cancelHideReport = false;
      this.ReportSettingDetail = true;
    }
  }

  cancelButtonReport(event) {
    if (event) {
      this.saveHideReport = false;
      this.editHideReport = false;
      this.cancelHideReport = false;
      this.ReportSettingDetail = true;
    } else {
      this.saveHideReport = true;
      this.editHideReport = true;
      this.cancelHideReport = true;
      this.ReportSettingDetail = false;
    }
  }

  onBackClick() {
    this.backToList();
  }


  private backToList() {
    this.item = new GeneralApplicationConfigurationModel();
    this.ReportSettingComponent.facilityId = null;
    this.ReportSettingComponent.prepareDataSource();
  }

  EditButtonOne(event) {
    if (event) {
      this.saveHideOne = true;
      this.editHideOne = true;
      this.cancelHideOne = true;
      this.EmployeeLanguageDetail = false;

    } else {
      this.saveHideOne = false;
      this.editHideOne = false;
      this.cancelHideOne = false;
      this.EmployeeLanguageDetail = true;
    }
  }

  EditPincodeConfigurationButton(event) {
    if (event) {
      this.saveHidePincodeConfiguration = true;
      this.cancelHidePincodeConfiguration = true;
      this.editHideOnePincodeConfiguration = true;
      this.PincodeOrZipcodeConfiguration = false;
    } else {
      this.saveHidePincodeConfiguration = false;
      this.cancelHidePincodeConfiguration = false;
      this.editHideOnePincodeConfiguration = false;
      this.PincodeOrZipcodeConfiguration = true;
    }
  }

  cancelPincodeConfigurationButton(event) {
    if (event) {
      this.saveHidePincodeConfiguration = false;
      this.cancelHidePincodeConfiguration = false;
      this.editHideOnePincodeConfiguration = false;
      this.PincodeOrZipcodeConfiguration = true;
    } else {
      this.saveHidePincodeConfiguration = true;
      this.cancelHidePincodeConfiguration = true;
      this.editHideOnePincodeConfiguration = true;
      this.PincodeOrZipcodeConfiguration = false;
    }
  }

  EditOrederNoAndPreparedByButton(event) {
    if (event) {
      this.showOrederNoAndPreparedBy = true;
      this.cancelOrederNoAndPreparedBy = true;
      this.editOredrNoAndPreparedBy = true;
      this.EnableOrederNoAndPreparedBy = false;
    } else {
      this.showOrederNoAndPreparedBy = false;
      this.cancelOrederNoAndPreparedBy = false;
      this.editOredrNoAndPreparedBy = false;
      this.EnableOrederNoAndPreparedBy = true;
    }
  }

  cancelOrederNoAndPreparedByButton(event) {
    if (event) {
      this.showOrederNoAndPreparedBy = false;
      this.cancelOrederNoAndPreparedBy = false;
      this.editOredrNoAndPreparedBy = false;
      this.EnableOrederNoAndPreparedBy = true;
    } else {
      this.showOrederNoAndPreparedBy = true;
      this.cancelOrederNoAndPreparedBy = true;
      this.editOredrNoAndPreparedBy = true;
      this.EnableOrederNoAndPreparedBy = false;
    }
  }

  cancelButtonOne(event) {
    if (event) {
      this.saveHideOne = false;
      this.cancelHideOne = false;
      this.editHideOne = false;
      this.EmployeeLanguageDetail = true;
    } else {
      this.saveHideOne = true;
      this.cancelHideOne = true;
      this.editHideOne = true;
      this.EmployeeLanguageDetail = false;
    }
  }

  EditButtonPa(event) {
    if (event) {
      this.saveHidePa = true;
      this.editHidePa = true;
      this.cancelHidePa = true;
      this.PapersettingDetail = false;
    } else {
      this.saveHidePa = false;
      this.editHidePa = false;
      this.cancelHidePa = false;
      this.PapersettingDetail = true;
    }
  }

  EditButtonLabelPrintSetting(event) {
    if (event) {
      this.saveHideLabelPrintSetting = true;
      this.cancelHideLabelPrintSetting = true;
      this.editHideLabelPrintSetting = true;
      this.ReportLabelPrintSetting = false;
    } else {
      this.saveHideLabelPrintSetting = false;
      this.cancelHideLabelPrintSetting = false;
      this.editHideLabelPrintSetting = false;
      this.ReportLabelPrintSetting = true;
    }
  }

  EditButtonThermalPrintSetting(event) {
    if (event) {
      this.saveHideThermalPrintSetting = true;
      this.cancelHideThermalPrintSetting = true;
      this.editHideThermalPrintSetting = true;
      this.ThermalPrintSetting = false;
    } else {
      this.saveHideThermalPrintSetting = false;
      this.cancelHideThermalPrintSetting = false;
      this.editHideThermalPrintSetting = false;
      this.ThermalPrintSetting = true;
    }
  }

  cancelButtonPa(event) {
    if (event) {
      this.saveHidePa = false;
      this.cancelHidePa = false;
      this.editHidePa = false;
      this.PapersettingDetail = true;
    } else {
      this.saveHidePa = true;
      this.cancelHidePa = true;
      this.editHidePa = true;
      this.PapersettingDetail = false;
    }
  }



  cancelButtonLabelPrintSetting(event) {
    if (event) {
      this.saveHideLabelPrintSetting = false;
      this.cancelHideLabelPrintSetting = false;
      this.editHideLabelPrintSetting = false;
      this.ReportLabelPrintSetting = true;
    } else {
      this.saveHideLabelPrintSetting = true;
      this.cancelHideLabelPrintSetting = true;
      this.editHideLabelPrintSetting = true;
      this.ReportLabelPrintSetting = false;
    }
  }


  cancelButtonThermalPrintSetting(event) {
    if (event) {
      this.saveHideThermalPrintSetting = false;
      this.cancelHideThermalPrintSetting = false;
      this.editHideThermalPrintSetting = false;
      this.ThermalPrintSetting = true;
    } else {
      this.saveHideThermalPrintSetting = true;
      this.cancelHideThermalPrintSetting = true;
      this.editHideThermalPrintSetting = true;
      this.ThermalPrintSetting = false;
    }
  }

  saveThermalPrintSetting(event) {
    const thermalPrintData = {
      facilityId: this.item.facilityId,
      pagesize: this.ThermalPrintSettingformGroup.get('pageType')?.value,
      fontsize: this.ThermalPrintSettingformGroup.get('FontSize')?.value,
      margin: this.ThermalPrintSettingformGroup.get('margin')?.value,
      ThermalPrint: this.ThermalPrintSettingDetails.thermalItem.ThermalPrint
    };
    // Call the Save method from ThermalPrinterSettingComponent
    this.ThermalPrintSettingDetails.Save(thermalPrintData);

  }

  saveLabelPrintSetting(event) {

    const labelPrintData = {
      facilityId: this.item.facilityId,
      pageSize: this.LabelPrintSetting.PaperSettingformgroup.get('pageType')?.value,
      labelSizeHeight: this.LabelPrintSetting.PaperSettingformgroup.get('Height')?.value,
      labelSizeWidth: this.LabelPrintSetting.PaperSettingformgroup.get('Width')?.value,
      marginTopBottom: this.LabelPrintSetting.PaperSettingformgroup.get('TopBottom')?.value,
      marginLeftRight: this.LabelPrintSetting.PaperSettingformgroup.get('LeftRight')?.value,
      pagemarginTopBottom: this.LabelPrintSetting.PaperSettingformgroup.get('PageTopBottom')?.value,
      pagemarginLeftRight: this.LabelPrintSetting.PaperSettingformgroup.get('PageLeftRight')?.value,
      paddingTop: this.LabelPrintSetting.PaperSettingformgroup.get('PaddingTop')?.value,
      paddingBottom: this.LabelPrintSetting.PaperSettingformgroup.get('PaddingBottom')?.value,
      paddingRight: this.LabelPrintSetting.PaperSettingformgroup.get('PaddingRight')?.value,
      paddingLeft: this.LabelPrintSetting.PaperSettingformgroup.get('PaddingLeft')?.value,
      labelsPerSheet: this.LabelPrintSetting.PaperSettingformgroup.get('PeerSheet')?.value,
      fontSize: this.LabelPrintSetting.PaperSettingformgroup.get('FontSize')?.value,
      labelFieldSelections: this.LabelPrintSetting.item1.labelFieldSelections
    };

    // Call the Save method from LabelPrintSettingComponent
    this.LabelPrintSetting.Save(labelPrintData);
  }

  EditPatientPrefixMandatoryButton(event) {
    if (event) {
      this.showPatientPrefixMandatory = true;
      this.cancelPatientPrefixMandatory = true;
      this.editPatientPrefixMandatory = true;
      this.EnablePatientPrefixMandatory = false;
    } else {
      this.showPatientPrefixMandatory = false;
      this.cancelPatientPrefixMandatory = false;
      this.editPatientPrefixMandatory = false;
      this.EnablePatientPrefixMandatory = true;
    }
  }

  cancelPatientPrefixMandatoryButton(event) {
    if (event) {
      this.showPatientPrefixMandatory = false;
      this.cancelPatientPrefixMandatory = false;
      this.editPatientPrefixMandatory = false;
      this.EnablePatientPrefixMandatory = true;
    } else {
      this.showPatientPrefixMandatory = true;
      this.cancelPatientPrefixMandatory = true;
      this.editPatientPrefixMandatory = true;
      this.EnablePatientPrefixMandatory = false;
    }
  }

  EditAdmissionButton(event) {
    if (event) {
      this.showAdmission = true;
      this.cancelAdmission = true;
      this.editAdmission = true;
      this.EnableAdmission = false;
    } else {
      this.showAdmission = false;
      this.cancelAdmission = false;
      this.editAdmission = false;
      this.EnableAdmission = true;
    }
  }

  cancelAdmissionButton(event) {
    if (event) {
      this.showAdmission = false;
      this.cancelAdmission = false;
      this.editAdmission = false;
      this.EnableAdmission = true;
    } else {
      this.showAdmission = true;
      this.cancelAdmission = true;
      this.editAdmission = true;
      this.EnableAdmission = false;
    }
  }

}
