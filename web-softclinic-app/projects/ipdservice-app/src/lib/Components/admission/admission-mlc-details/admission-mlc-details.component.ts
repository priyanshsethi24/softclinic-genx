import { Component, Input, OnInit, OnChanges, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import moment from 'moment';
import { AdmissionMLCDetailsModel, WoundDetailModel } from '../../../models/directadmission-model';

@Component({
  selector: 'ipd-admission-mlc-details',
  templateUrl: './admission-mlc-details.component.html',
  styleUrls: ['./admission-mlc-details.component.scss']
})
export class AdmissionMLCDetailsComponent implements OnInit, OnChanges {
  @Input() item: AdmissionMLCDetailsModel;
  @Input() formGroup: FormGroup;
  @Input() rootFormGroup: FormGroup;
  /** Admission number from parent (`item.code`); used when saved `mlcDetail.code` is empty on edit (root `Code` control is often unset). */
  @Input() admissionCode: string | null = null;
  /** When true (existing admission), MLC ID comes from saved MLC data; when false (create), mirror Admission Number from root form. */
  @Input() isEditMode: boolean = false;
  @Input() submitted: boolean = false;
  @Output() mlcCodeChange = new EventEmitter<string>();

  private static readonly WOUND_NON_DIGITS = /\D+/g;
  private static readonly WOUND_NON_ALPHA = /[^A-Za-z\s]/g;
  /** Non-global: safe for RegExp.prototype.test */
  private static readonly WOUND_HAS_INVALID_ALPHA = /[^A-Za-z\s]/;

  // Backend payload sometimes uses `Code` (PascalCase) instead of `code`.
  // On create, show the same value as Admission Number. On edit, if MLC `code` was never stored (null), fall back to admission number.
  get mlcCodeForMaskInput(): string | null {
    const rootCode =
      this.admissionCode != null && this.admissionCode !== ''
        ? this.admissionCode
        : ((this.rootFormGroup?.get('Code')?.value as string | null | undefined) ?? null);
    const anyItem = this.item as any;
    const local = (anyItem?.code ?? anyItem?.Code ?? anyItem?.mlcCode ?? null) as string | null;
    if (!this.isEditMode && rootCode != null && rootCode !== '') {
      return rootCode;
    }
    if (this.isEditMode) {
      if (local != null && local !== '') {
        return local;
      }
      if (rootCode != null && rootCode !== '') {
        return rootCode;
      }
    }
    return local;
  }

  yesNoOptions = [
    // gc-mat-select uses `title="name"` in the template, so provide `name`.
    { id: 'Yes', displayName: 'Yes', name: 'Yes' },
    { id: 'No', displayName: 'No', name: 'No' }
  ];

  broughtByOptions = [
    // gc-mat-select uses `title="name"` in the template, so provide `name`.
    { id: 'Self',      displayName: 'Self',      name: 'Self'      },
    { id: 'Police',    displayName: 'Police',    name: 'Police'    },
    { id: 'Relative',  displayName: 'Relative',  name: 'Relative'  },
    { id: 'Ambulance', displayName: 'Ambulance', name: 'Ambulance' },
    { id: 'Other',     displayName: 'Other',     name: 'Other'     }
  ];

  ngOnInit(): void {
    if (!this.item) { this.item = new AdmissionMLCDetailsModel(); }
    if (!this.item.woundDetails) { this.item.woundDetails = []; }
    this.patchFormValues();
  }

  ngOnChanges(changes: SimpleChanges): void {
    const itemChg = changes['item'];
    const admissionCodeChg = changes['admissionCode'];
    if (this.item && this.formGroup && (itemChg || admissionCodeChg)) {
      if (!this.item.woundDetails) { this.item.woundDetails = []; }
      this.patchFormValues();
    }
    if (changes['submitted'] && this.submitted) {
      this.updateInvalidFieldMessage();
    }
  }

  // Called by parent when MLC tab becomes active (lazy tab renders after ngOnChanges)
  refreshForm(): void {
    if (this.item && this.formGroup) {
      this.patchFormValues();
    }
    if (this.submitted) {
      this.updateInvalidFieldMessage();
    }
  }

  toYesNo(val: boolean): string | null {
    if (val === true) { return 'Yes'; }
    if (val === false) { return 'No'; }
    return null;
  }

  private parseLocalDate(val: any): Date | null {
    if (val == null || val === '') { return null; }
    if (val instanceof Date) {
      return isNaN(val.getTime()) ? null : new Date(val.getFullYear(), val.getMonth(), val.getDate());
    }
    if (moment.isMoment(val)) {
      if (!val.isValid()) { return null; }
      return new Date(val.year(), val.month(), val.date());
    }
    if (typeof val === 'string') {
      if (/^\d{2}\/\d{2}\/\d{4}$/.test(val)) {
        const [d, m, y] = val.split('/');
        const dt = new Date(+y, +m - 1, +d);
        return isNaN(dt.getTime()) ? null : dt;
      }
      const ms = Date.parse(val);
      if (!isNaN(ms)) {
        const tmp = new Date(ms);
        return isNaN(tmp.getTime()) ? null : new Date(tmp.getFullYear(), tmp.getMonth(), tmp.getDate());
      }
    }
    return null;
  }

  private toUtcMomentOrNull(val: any): moment.Moment | null {
    if (val == null || val === '') {
      return null;
    }
    const m = moment(val);
    return m.isValid() ? m.utc(true) : null;
  }

  private patchFormValues(): void {
    if (!this.item || !this.formGroup) { return; }
    // Normalize ISO date strings to plain Date objects for gc-mask-date-input [inputvalue] binding.
    // Do NOT put dates into the FormGroup — gc-mask-date-input owns its internal control.
    this.item.noticeDate        = this.parseLocalDate(this.item.noticeDate);
    this.item.examinationDate   = this.parseLocalDate(this.item.examinationDate);
    this.item.returnJoiningDate = this.parseLocalDate(this.item.returnJoiningDate);

    const codeVal = this.mlcCodeForMaskInput;
    (this.item as any).code = codeVal;
    // Only patch non-date fields into the FormGroup
    const anyItem = this.item as any;
    this.formGroup.patchValue({
      Code:                codeVal,
      mlcCode:             codeVal,
      mlcNo:               this.item.mlcNo ?? anyItem.MlcNo,
      noticeTime:          this.item.noticeTime,
      firNo:               this.item.firNo,
      esicInsuranceNo:     this.item.esicInsuranceNo,
      absentDays:          this.item.absentDays != null ? String(this.item.absentDays) : null,
      place:               this.item.place,
      examinationTime:     this.item.examinationTime,
      causeOfAccident:     this.item.causeOfAccident,
      natureOfInjury:      this.item.natureOfInjury,
      policeStation:       this.item.policeStation,
      broughtBy:           this.item.broughtBy,
      informedToPolice:    this.toYesNo(this.item.informedToPolice),
      declarationRequired: this.toYesNo(this.item.declarationRequired),
      policeDetails:       this.item.policeDetails,
      accompaniedByPC:     this.item.accompaniedByPC
    }, { emitEvent: false });
  }

  onTextValueChange(field: { text: string; value: any }): void {
    if (!this.item || !field.text) { return; }
    if (field.text === 'absentDays') {
      this.item.absentDays = field.value !== '' && field.value != null ? Number(field.value) : null;
    } else {
      this.item[field.text] = field.value;
    }
  }

  onMLCCodeChange(code: string): void {
    if (this.item && code !== "Auto generated") {
      this.item.code = code;
    }
    if (this.formGroup) {
      if (this.formGroup.controls['mlcCode']) { this.formGroup.controls['mlcCode'].setValue(code); }
      if (this.formGroup.controls['Code'])    { this.formGroup.controls['Code'].setValue(code); }
    }
    this.mlcCodeChange.emit(code);
  }

  onDateChange(dateValue: any, fieldName: string): void {
    if (!this.item) { return; }
    // Follow the same pattern as admission-information: store the raw emitted value directly.
    // Do NOT call ctrl.setValue() — gc-mask-date-input manages its own internal form control.
    // Calling setValue on the parent control triggers MaskedInputDirective.writeValue with a
    // Date object which causes the "value needs to be a string or number" error.
    this.item[fieldName] = dateValue;
  }

  onTimeValueChange(field: any, fieldName?: string): void {
    if (!this.item) { return; }
    const key = fieldName || (field && field.text);
    if (key) { this.item[key] = field.value !== undefined ? field.value : field; }
  }

  onSelectChange(event: any, fieldName: string): void {
    if (!this.item) { return; }
    if (fieldName === 'informedToPolice' || fieldName === 'declarationRequired') {
      this.item[fieldName] = (event === 'Yes' || event === true);
    } else {
      this.item[fieldName] = event;
    }
  }

  addWoundRow(): void {
    if (!this.item.woundDetails) { this.item.woundDetails = []; }
    this.item.woundDetails.push(new WoundDetailModel());
  }

  onWoundFieldChange(wound: WoundDetailModel, field: keyof WoundDetailModel, value: string): void {
    if (!wound) { return; }
    const raw = value ?? '';
    if (field === 'dimension' || field === 'ageOfWound') {
      wound[field] = raw.replace(AdmissionMLCDetailsComponent.WOUND_NON_DIGITS, '');
      return;
    }
    if (field === 'descriptionOfWound' || field === 'causativeWeapon') {
      wound[field] = raw.replace(AdmissionMLCDetailsComponent.WOUND_NON_ALPHA, '');
      return;
    }
    wound[field] = raw;
  }

  allowOnlyNumericKeyPress(event: KeyboardEvent): void {
    const allowed = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'];
    if (allowed.includes(event.key)) { return; }
    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  allowOnlyAlphaKeyPress(event: KeyboardEvent): void {
    const allowed = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End', ' '];
    if (allowed.includes(event.key)) { return; }
    if (!/^[A-Za-z]$/.test(event.key)) {
      event.preventDefault();
    }
  }

  onWoundPasteNumeric(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';
    if (!/^\d+$/.test(text)) {
      event.preventDefault();
    }
  }

  onWoundPasteAlpha(event: ClipboardEvent): void {
    const text = event.clipboardData?.getData('text') ?? '';
    if (!/^[A-Za-z\s]+$/.test(text)) {
      event.preventDefault();
    }
  }

  isAlphaValueInvalid(value: string): boolean {
    if (!value) { return false; }
    return AdmissionMLCDetailsComponent.WOUND_HAS_INVALID_ALPHA.test(value);
  }

  isNumericValueInvalid(value: string): boolean {
    if (!value) { return false; }
    return !/^\d+$/.test(value);
  }

  // Keep wound-level validation lightweight and field-wise:
  // - descriptionOfWound: alphabetic text
  // - dimension: numeric
  // - ageOfWound: numeric
  // - causativeWeapon: alphabetic text
  hasInvalidWoundDetails(): boolean {
    const wounds = this.item?.woundDetails ?? [];
    return wounds.some(w =>
      this.isAlphaValueInvalid(w?.descriptionOfWound) ||
      this.isNumericValueInvalid(w?.dimension) ||
      this.isNumericValueInvalid(w?.ageOfWound) ||
      this.isAlphaValueInvalid(w?.causativeWeapon));
  }

  removeWoundRow(index: number): void {
    if (this.item.woundDetails && index >= 0) {
      this.item.woundDetails.splice(index, 1);
    }
  }

  invalidFieldMessage: string = '';

  private static readonly FIELD_LABELS: { [key: string]: string } = {
    mlcNo: 'MLC No',
    noticeDate: 'Notice Date',
    noticeTime: 'Notice Time',
    firNo: 'FIR No',
    absentDays: 'Absent Days',
    returnJoiningDate: 'Return Joining Date',
    place: 'Place of Accident',
    examinationDate: 'Examination Date',
    examinationTime: 'Examination Time',
    causeOfAccident: 'Cause of Accident',
    natureOfInjury: 'Nature of Injury',
    policeStation: 'Police Station',
    broughtBy: 'Brought By',
    informedToPolice: 'Informed to Police',
    declarationRequired: 'Declaration Required'
  };

  updateInvalidFieldMessage(): void {
    if (!this.formGroup) { this.invalidFieldMessage = ''; return; }
    const invalid: string[] = [];
    const labels = AdmissionMLCDetailsComponent.FIELD_LABELS;
    Object.keys(labels).forEach(key => {
      const ctrl = this.formGroup.get(key);
      if (ctrl && ctrl.invalid) {
        invalid.push(labels[key]);
      }
    });
    this.invalidFieldMessage = invalid.join(', ');
  }

  getData(): AdmissionMLCDetailsModel {
    if (this.formGroup) {
      const v = this.formGroup.getRawValue();
      const codeVal = v.Code || v.mlcCode;
      // If codeVal is 'Auto generated' or blank → send null so backend auto-generates
      // If codeVal is a real code (edit scenario) → preserve it
      if (codeVal && codeVal !== 'Auto generated') {
        this.item.code = codeVal;
      } else if (!this.item.code || this.item.code === 'Auto generated') {
        this.item.code = null;  // backend will auto-generate
      }
      // else: keep existing item.code (edit scenario where gc-maskinput didn't re-emit)
      this.item.mlcNo               = v.mlcNo;
      this.item.noticeDate          = this.toUtcMomentOrNull(this.item.noticeDate);
      this.item.examinationDate     = this.toUtcMomentOrNull(this.item.examinationDate);
      this.item.returnJoiningDate   = this.toUtcMomentOrNull(this.item.returnJoiningDate);
      this.item.firNo               = v.firNo;
      this.item.esicInsuranceNo     = v.esicInsuranceNo;
      this.item.absentDays          = v.absentDays ? Number(v.absentDays) : null;
      this.item.place               = v.place;
      this.item.causeOfAccident     = v.causeOfAccident;
      this.item.natureOfInjury      = v.natureOfInjury;
      this.item.policeStation       = v.policeStation;
      this.item.policeDetails       = v.policeDetails;
      this.item.accompaniedByPC     = v.accompaniedByPC;
      this.item.broughtBy           = v.broughtBy;
      this.item.informedToPolice    = (v.informedToPolice === 'Yes' || v.informedToPolice === true);
      this.item.declarationRequired = (v.declarationRequired === 'Yes' || v.declarationRequired === true);
      if (v.noticeTime)      { this.item.noticeTime      = v.noticeTime; }
      if (v.examinationTime) { this.item.examinationTime = v.examinationTime; }
    }
    return this.item;
  }
}
