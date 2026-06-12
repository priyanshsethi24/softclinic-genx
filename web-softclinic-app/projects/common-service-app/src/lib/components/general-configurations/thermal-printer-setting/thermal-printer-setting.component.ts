import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { ThermalPrinterModel } from '../../../models/thermal-printer-model';
import { FormControl, FormGroup } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { ThermalPrinterService } from '../../../services/thermal-printer-serivce';
import { FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cmn-thermal-printer-setting',
  templateUrl: './thermal-printer-setting.component.html',
  styleUrls: ['./thermal-printer-setting.component.css']
})
export class ThermalPrinterSettingComponent implements OnInit {
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;

  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() item: any;
  @Input() ThermalPrintSettingformGroup: FormGroup;

  defaultPageTypeData: any = [{ "id": "58mm", "name": "58" }, { "id": "80mm", "name": "80" }, { "id": "110mm", "name": "110" }];

  thermalItem: ThermalPrinterModel = new ThermalPrinterModel();
  thermalprinterSelection: Array<ThermalPrinterModel>;
  facilityId: string = '00000000-0000-0000-0000-000000000000';
  currentSettings: any = {};


  // PaperSettingformgroup will be replaced by ThermalPrintSettingformGroup input

  constructor(
    public thermalprinerservice: ThermalPrinterService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit(): void {
    this.prepareDataSource(this.facilityId);
  }


  onPageTypeChange(event) {
    this.thermalItem.pagesize = event;
  }

  FontSizeChange(event) {
    this.thermalItem.fontsize = event.value;
  }

  MarginChange(event) {
    this.thermalItem.margin = event.value;
  }

  thermalprinterChange(event) {
    this.thermalItem.ThermalPrint = !this.thermalItem.ThermalPrint;
  }

  allowOnlyDigits(event: KeyboardEvent): void {
    const key = event.key;
    if (!/^[0-9.]$/.test(key)) {
      event.preventDefault();
    }
  }

  blockNonDigitPaste(event: ClipboardEvent): void {
    const pastedText = event.clipboardData?.getData('text') || '';
    if (!/^[0-9.]+$/.test(pastedText)) {
      event.preventDefault();
    }
  }



  // Sanitize input to remove anything except digits and dot
  removeNonDigitInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/[^0-9.]/g, '');
    input.value = sanitized;   // <- important: update the textbox value
  }

  async prepareDataSource(facilityId?: string) {
    const currentFacilityId = facilityId || this.facilityId;
    this.thermalItem.facilityId = currentFacilityId;

    if (currentFacilityId) {
      this.thermalprinterSelection = await this.thermalprinerservice.getreportDataByFacility(currentFacilityId);
      this.currentSettings = this.thermalprinterSelection;

      if (this.currentSettings) {
        this.thermalItem.pagesize = this.currentSettings.pageSize ? this.currentSettings.pageSize + 'mm' : null;
        this.thermalItem.fontsize = this.currentSettings.fontSize || null;
        this.thermalItem.margin = this.currentSettings.margin || null;
        this.thermalItem.ThermalPrint = this.currentSettings.thermalPrint || false;

        if (this.ThermalPrintSettingformGroup) {
          this.ThermalPrintSettingformGroup.patchValue({
            pageType: this.currentSettings.pageSize ? this.currentSettings.pageSize + 'mm' : null,
            FontSize: this.currentSettings.fontSize || null,
            margin: this.currentSettings.margin || null
          });
        }
      } else {
        this.thermalItem.pagesize = null;
        this.thermalItem.fontsize = null;
        this.thermalItem.margin = null;
        this.thermalItem.ThermalPrint = false;

        if (this.ThermalPrintSettingformGroup) {
          this.ThermalPrintSettingformGroup.patchValue({
            pageType: null,
            FontSize: null,
            margin: null
          });
        }
      }
    }
  }

  async Save(event: any) {
    this.thermalItem = event;
    // this.thermalItem.facilityId = this.facilityId;

    // Remove 'mm' from pagesize if present
    if (this.thermalItem.pagesize && this.thermalItem.pagesize.includes('mm')) {
      this.thermalItem.pagesize = this.thermalItem.pagesize.replace('mm', '');
    }

    this.thermalprinterSelection = await this.thermalprinerservice.getreportDataByFacility(this.thermalItem.facilityId);
    this.currentSettings = this.thermalprinterSelection;

    if (this.currentSettings) {
      this.thermalItem.id = this.currentSettings.id;
      this.thermalprinerservice.update(this.thermalItem).then(() => {
        this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
      }, (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.ThermalPrintSettingformGroup, rejected);
      });
    } else {
      this.thermalprinerservice.create(this.thermalItem).then(() => {
        this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
      }, (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.ThermalPrintSettingformGroup, rejected);
      });
    }
  }


}
