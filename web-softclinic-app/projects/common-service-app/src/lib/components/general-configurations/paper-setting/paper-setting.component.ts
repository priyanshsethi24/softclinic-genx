import { Component, EventEmitter, Input, OnInit, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonDropdownModel } from 'pck-general-components';
import { ReportTemplateConfig } from '../../../models/report-template-config-model';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cmn-paper-setting',
  templateUrl: './paper-setting.component.html',
  styleUrls: ['./paper-setting.component.css']
})
export class PaperSettingComponent implements OnInit, OnChanges {
  private static readonly paperFieldKeys: (keyof ReportTemplateConfig)[] = [
    "defaultPrint",
    "pageType",
    "headerHeight",
    "footerHeight",
    "plainHeader",
    "plainFooter",
    "plainLeft",
    "plainRight",
    "letterHeader",
    "letterFooter",
    "letterLeft",
    "letterRight",
  ];

  @Input() submitted: boolean;
  @Input() PaperSettingformgroup: FormGroup;
  @Input() item: any;
  @Output() paperSettingsApply = new EventEmitter<Partial<ReportTemplateConfig>>();
  defaultPrintData: CommonDropdownModel[] = [];
  defaultPageTypeData: any = [{ "id": "A4", "name": "A4" }, { "id": "A5", "name": "A5" }];

  constructor(private sharedService: SharedService) { }

  ngOnInit(): void {
    this.sharedService.fetch_Enum_From_Language("DefaultPrint").then((response) => {
      this.defaultPrintData = response;
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['item'] && this.item) {
      console.log('Item updated:', this.item);
      // Set default values only if they don't exist
      if (!this.item.plainHeader) this.item.plainHeader = '0.5';
      if (!this.item.plainFooter) this.item.plainFooter = '0.5';
      if (!this.item.plainRight) this.item.plainRight = '0.5';
      if (!this.item.plainLeft) this.item.plainLeft = '0.5';
      if (!this.item.letterHeader) this.item.letterHeader = '0.5';
      if (!this.item.letterFooter) this.item.letterFooter = '0.5';
      if (!this.item.letterLeft) this.item.letterLeft = '0.5';
      if (!this.item.letterRight) this.item.letterRight = '0.5';
    }
  }

  get f() {
    return this.PaperSettingformgroup.controls;
  }

  onTextValueChange(event) {
    this.item[event.text] = event.value;
  }

  onPrintChange(event) {
    this.item.defaultPrint = event;
  }

  onPageTypeChange(event) {
    this.item.pageType = event;
  }

  applyPaperSettings(): void {
    if (!this.item) {
      return;
    }
    const payload: Partial<ReportTemplateConfig> = {};
    for (const key of PaperSettingComponent.paperFieldKeys) {
      const v = this.item[key];
      if (v !== undefined) {
        (payload as any)[key] = v;
      }
    }
    this.paperSettingsApply.emit(payload);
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

  removeNonDigitInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = input.value.replace(/[^0-9.]/g, '');
    input.value = sanitized;
  }


}
