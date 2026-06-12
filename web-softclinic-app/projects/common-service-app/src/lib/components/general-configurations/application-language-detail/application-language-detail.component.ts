import { GeneralApplicationConfigurationModel } from './../../../models/general-application-configuration-model';
import { CommonDropdownModel } from 'pck-general-components';
import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cmn-application-language-detail',
  templateUrl: './application-language-detail.component.html',
  styleUrls: ['./application-language-detail.component.scss']
})
export class ApplicationLanguageDetailComponent implements OnInit {

  constructor(private sharedService: SharedService) { }

  @Input() submitted: boolean;
  @Input() ApplicationLanguageDetailformGroup: FormGroup;

  @Input() item: GeneralApplicationConfigurationModel = new GeneralApplicationConfigurationModel()

  PrimaryLanguageData: CommonDropdownModel[] = [];
  SecondaryLanguageData: CommonDropdownModel[] = [];


  ngOnInit(): void {

    this.sharedService.fetch_Enum_From_Language("Language").then((response) => {
      this.PrimaryLanguageData = response;
    });

    this.sharedService.fetch_Enum_From_Language("Language").then((response) => {
      this.SecondaryLanguageData = response;
    });

  }


  get f() {
    return this.ApplicationLanguageDetailformGroup.controls;
  }

  onPrimarylanguageChange(event) {
    this.item.primaryLanguageId = event;
  }

  onSecondarylanguageChange(event) {
    this.item.sacondaryLanguageId = event;
  }

  onScreenFeatureOrientationChange(event) {
    this.item.screenOrientationId = event;
  }

  applicationtooltipsuports(item) {
    this.item.isApplicationTooltip = !this.item.isApplicationTooltip;
  }

  applicationpsuports(item) {
    this.item.isApplicationSupportKey = !this.item.isApplicationSupportKey
  }

  PrimarySecondarycheckbox(item) {
    this.item.isApplicationSupportLabel = !this.item.isApplicationSupportLabel;
  }
}
