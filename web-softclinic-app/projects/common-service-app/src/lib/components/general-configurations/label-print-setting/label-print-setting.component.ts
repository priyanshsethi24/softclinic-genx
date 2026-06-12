import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ChildLabelFieldDetail, LabelFieldSelectionModel } from '../../../models/Label-Print-Setting';
import { CommonDropdownModel, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { LabelPrintSettingService } from '../../../services/Label-Print-Setting-Service';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'cmn-label-print-setting',
  templateUrl: './label-print-setting.component.html',
  styleUrls: ['./label-print-setting.component.css']
})
export class LabelPrintSettingComponent implements OnInit {

  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;


  @Input() item: any;


  printertype: any;
  isNoDisabled = false;
  defaultPageTypeData: any = [{ "id": "A4", "name": "A4" }, { "id": "A5", "name": "A5" }];
  FontSize: any = [{ "id": "2", "name": "2" }, { "id": "5", "name": "5" }, { "id": "8", "name": "8" }, { "id": "9", "name": "9" }, { "id": "10", "name": "10" }, { "id": "11", "name": "11" }, { "id": "12", "name": "12" }, { "id": "14", "name": "14" }, { "id": "16", "name": "16" }, { "id": "18", "name": "18" }, { "id": "20", "name": "20" }, { "id": "22", "name": "22" }, { "id": "24", "name": "24" }, { "id": "26", "name": "26" }, { "id": "28", "name": "28" }, { "id": "36", "name": "36" }, { "id": "48", "name": "48" }, { "id": "72", "name": "72" }]
  PerSheet: any = [{ "id": "1", "name": "1" }, { "id": "12", "name": "12" }, { "id": "20", "name": "20" }, { "id": "24", "name": "24" }, { "id": "36", "name": "36" }, { "id": "38", "name": "38" }, { "id": "40", "name": "40" }]
  facilityId: string = '00000000-0000-0000-0000-000000000000';
  LabelFieldSelection: Array<LabelFieldSelectionModel>;
  item1: LabelFieldSelectionModel = new LabelFieldSelectionModel();
  LabelFieldData: CommonDropdownModel[] = [];
  checkboxFields: any[] = [];
  currentSettings: any = {};
  selectedPrinterType: string;
  selectedStickerType: string = 'IPD';



  PaperSettingformgroup = new FormGroup({
    defaultPrint: new FormControl(""),
    pageType: new FormControl(""),
    Height: new FormControl(""),
    Width: new FormControl(""),
    TopBottom: new FormControl(""),
    LeftRight: new FormControl(""),
    PageTopBottom: new FormControl(""),
    PageLeftRight: new FormControl(""),

    PaddingTop: new FormControl(""),
    PaddingBottom: new FormControl(""),
    PaddingRight: new FormControl(""),
    PaddingLeft: new FormControl(""),
    PeerSheet: new FormControl(""),
    FontSize: new FormControl(""),
    letterRight: new FormControl("")
  });

  constructor(
    public labelprintsettingservice: LabelPrintSettingService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit(): void {
    this.labelprintsettingservice.fetch_Enum("PrintLabelFieldSelection").then((response) => {
      this.LabelFieldData = response;
      this.prepareDataSource();
    });
  }



  toggleField(fieldKey: string) {
    const field = this.checkboxFields.find(f => f.key === fieldKey);
    if (field) {
      field.isSelected = !field.isSelected;

      // Store in item1.childLabelFieldDetail
      if (!this.item1.labelFieldSelections) {
        this.item1.labelFieldSelections = [];
      }

      const existingField = this.item1.labelFieldSelections.find(f => f.fieldName === fieldKey);
      if (existingField) {
        existingField.isSelected = field.isSelected;
        existingField.sequenceNo = field.sequenceNo;
      } else {
        const newField = new ChildLabelFieldDetail();
        newField.fieldName = fieldKey;
        newField.isSelected = field.isSelected;
        newField.sequenceNo = field.sequenceNo;
        this.item1.labelFieldSelections.push(newField);

        console.log("item1", this.item1.labelFieldSelections);
        console.log("item1", this.item1);
      }
    }
  }

  onFieldSequenceChange(fieldKey: string, raw: string) {
    const digits = String(raw ?? '').replace(/\D/g, '');
    const parsed = digits === '' ? null : parseInt(digits, 10);
    const field = this.checkboxFields.find(f => f.key === fieldKey);
    if (field) {
      field.sequenceNo = Number.isNaN(parsed) ? null : parsed;
      this.syncLabelFieldSelectionRow(fieldKey);
    }
  }

  allowSequenceDigits(event: KeyboardEvent): void {
    if (!/^[0-9]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  isDuplicateSequence(sequenceNo: number | null, currentFieldKey: string): boolean {
    if (sequenceNo === null || sequenceNo === undefined || sequenceNo === 0) {
      return false;
    }
    
    const duplicateCount = this.checkboxFields.filter(field => 
      field.key !== currentFieldKey && 
      field.sequenceNo === sequenceNo && 
      field.sequenceNo !== null && 
      field.sequenceNo !== undefined
    ).length;
    
    return duplicateCount > 0;
  }

  /** Keep item1.labelFieldSelections aligned when sequence changes. */
  private syncLabelFieldSelectionRow(fieldKey: string): void {
    const cb = this.checkboxFields.find(f => f.key === fieldKey);
    if (!cb) {
      return;
    }
    if (!this.item1.labelFieldSelections) {
      this.item1.labelFieldSelections = [];
    }
    let row = this.item1.labelFieldSelections.find(f => f.fieldName === fieldKey);
    if (!row) {
      if (!cb.isSelected && cb.sequenceNo == null) {
        return;
      }
      row = new ChildLabelFieldDetail();
      row.fieldName = fieldKey;
      this.item1.labelFieldSelections.push(row);
    }
    row.isSelected = cb.isSelected;
    row.sequenceNo = cb.sequenceNo;
  }




  onRadioChange(event) {
    const next = event?.value === "General" ? "General" : "Sticker";
    this.selectedPrinterType = next;
    this.printertype = next;
    this.item1.printerType = next;
    this.applyPrinterRules();
    this.prepareDataSource(this.facilityId);
  }

  onRadioIPDChange(event: { value: string }) {
    this.selectedStickerType = event.value;
    this.item1.stickerType = event.value;
    this.prepareDataSource(this.facilityId);
  }

  get f() {
    return this.PaperSettingformgroup.controls;
  }

  labelSizeHeightChange(event) {
    this.item1[event.text] = event.value;
  }

  labelSizeWidthChange(event) {
    this.item1[event.text] = event.value;
  }

  marginTopBottomChange(event) {
    this.item1[event.text] = event.value;
  }

  marginLeftRightChange(event) {
    this.item1[event.text] = event.value;
  }


  pagemarginTopBottomChange(event) {
    this.item1[event.text] = event.value;
  }

  pagemarginLeftRightChange(event) {
    this.item1[event.text] = event.value;
  }

  paddingTopChange(event) {
    this.item1[event.text] = event.value;
  }

  paddingBottomChange(event) {
    this.item1[event.text] = event.value;
  }

  paddingLeftChange(event) {
    this.item1[event.text] = event.value;
  }

  paddingRightChange(event) {
    this.item1[event.text] = event.value;
  }

  fontSizeChange(event) {
    this.item1[event.text] = event.value;

    console.log("item", this.item1);
  }

  onPageTypeChange(event) {
    // When in Sticker mode, Page Size is not applicable.
    if (this.isStickerMode()) {
      this.item1.pageSize = null;
      this.PaperSettingformgroup.controls["pageType"].setValue(null, { emitEvent: false });
      return;
    }
    this.item1.pageSize = event;
  }

  onPerSheetChange(event) {
    if (this.isStickerMode()) {
      // Sticker mode always renders 1 label per sheet.
      this.item1.labelsPerSheet = "1" as any;
      this.PaperSettingformgroup.controls["PeerSheet"].setValue("1", { emitEvent: false });
      return;
    }
    if (this.currentSettings) {
      this.item1.labelsPerSheet = event;
    }
  }



  // Allow only digits 0-9 and dot (.)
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

    if (currentFacilityId) {
      const stickerForRequest = this.selectedStickerType || 'IPD';
      const printerForRequest = this.selectedPrinterType || this.printertype || 'General';
      this.LabelFieldSelection = await this.labelprintsettingservice.getreportDataByFacility(
        currentFacilityId,
        stickerForRequest,
        printerForRequest,
      );

      this.currentSettings = this.LabelFieldSelection;

      // Preserve user's radio selection; only use API value on initial load (when nothing is selected yet)
      this.selectedPrinterType = this.selectedPrinterType || this.currentSettings?.printerType || 'General';
      // Keep the tab user chose; API often omits stickerType or returns only IPD row — do not force IPD
      this.selectedStickerType =
        this.currentSettings?.stickerType || stickerForRequest;
      this.item1.stickerType = this.selectedStickerType;
      this.printertype = this.selectedPrinterType;

      this.item1.labelFieldSelections = [];
      this.checkboxFields = this.LabelFieldData.map(field => {
        //const savedField = this.currentSettings.labelFieldSelections.find(f => f.fieldName === field.id);
        const savedField = this.currentSettings?.labelFieldSelections?.find(f => f.fieldName === field.id);

        if (savedField) {
          const newField = new ChildLabelFieldDetail();
          newField.fieldName = savedField.fieldName;
          newField.isSelected = savedField.isSelected;
          newField.sequenceNo = savedField.sequenceNo ?? null;
          this.item1.labelFieldSelections.push(newField);
          console.log("item1", this.item1.labelFieldSelections);
        }

        return {
          key: field.id,
          label: field.displayName,
          isSelected: savedField ? savedField.isSelected : false,
          sequenceNo: savedField?.sequenceNo ?? null,
        };
      });

      this.PaperSettingformgroup.patchValue({
        pageType: this.currentSettings?.pageSize,
        Height: this.currentSettings?.labelSizeHeight,
        Width: this.currentSettings?.labelSizeWidth,
        TopBottom: this.currentSettings?.marginTopBottom,
        LeftRight: this.currentSettings?.marginLeftRight,
        PageTopBottom: this.currentSettings?.pageMarginTopBottom,
        PageLeftRight: this.currentSettings?.pageMarginLeftRight,
        PaddingTop: this.currentSettings?.paddingTop,
        PaddingBottom: this.currentSettings?.paddingBottom,
        PaddingRight: this.currentSettings?.paddingRight,
        PaddingLeft: this.currentSettings?.paddingLeft,
        PeerSheet: this.currentSettings?.labelsPerSheet,
        FontSize: this.currentSettings?.fontSize
      });

      // Keep backing model in sync so Save persists correct value
      this.item1.pageSize = this.currentSettings?.pageSize ?? this.item1.pageSize;
      this.item1.labelsPerSheet = (this.currentSettings?.labelsPerSheet?.toString?.() ?? this.item1.labelsPerSheet) as any;

    }

    this.applyPrinterRules();
    // this.tableComponent.refresh();
  }



  getLabelForField(fieldName: string): string {
    const fieldMap = this.LabelFieldData.find(f => f.id === fieldName);
    return fieldMap ? fieldMap.displayName : fieldName;
  }

  async Save(event: any) {
    // Check for duplicate sequences before saving
    const duplicateSequences = this.checkboxFields.filter(field => 
      field.sequenceNo !== null && field.sequenceNo !== undefined && field.sequenceNo !== 0 &&
      this.isDuplicateSequence(field.sequenceNo, field.key)
    );
    
    if (duplicateSequences.length > 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.DuplicateSequenceError")
      );
      return;
    }

    this.item1 = event;
    this.item1.facilityId = this.facilityId;
    this.item1.printerType = this.selectedPrinterType || this.printertype || "General";
    this.item1.stickerType = this.selectedStickerType;

    // Enforce rules before persistence
    this.applyPrinterRules();

    this.LabelFieldSelection = await this.labelprintsettingservice.getreportDataByFacility(
      this.facilityId,
      this.selectedStickerType,
      this.selectedPrinterType || this.printertype || 'General',
    );
    this.currentSettings = this.LabelFieldSelection;

    if (this.currentSettings && this.currentSettings.facilityId === this.facilityId) {
      this.item1.id = this.currentSettings.id;
      this.labelprintsettingservice.update(this.item1).then(() => {
        this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
      }, (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.PaperSettingformgroup, rejected);
      });
    } else {
      this.labelprintsettingservice.create(this.item1).then(() => {
        this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
      }, (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.PaperSettingformgroup, rejected);
      });
    }
  }

  private isStickerMode(): boolean {
    return (this.selectedPrinterType || this.printertype) === "Sticker";
  }

  private applyPrinterRules(): void {
    const pageTypeCtrl = this.PaperSettingformgroup.controls["pageType"];
    const perSheetCtrl = this.PaperSettingformgroup.controls["PeerSheet"];

    if (this.isStickerMode()) {
      // Sticker: page size not applicable, per-sheet must be 1
      pageTypeCtrl.disable({ emitEvent: false });
      pageTypeCtrl.setValue(null, { emitEvent: false });
      this.item1.pageSize = null;

      perSheetCtrl.disable({ emitEvent: false });
      perSheetCtrl.setValue("1", { emitEvent: false });
      this.item1.labelsPerSheet = "1" as any;
      return;
    }

    // General: allow page size and per-sheet selection
    pageTypeCtrl.enable({ emitEvent: false });
    perSheetCtrl.enable({ emitEvent: false });
    const pageSize = pageTypeCtrl.value || this.item1.pageSize || "A4";
    pageTypeCtrl.setValue(pageSize, { emitEvent: false });
    this.item1.pageSize = pageSize;

    // Ensure model follows control for save
    if (perSheetCtrl.value) {
      this.item1.labelsPerSheet = perSheetCtrl.value as any;
    }
  }

}
