import { Component, OnInit } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import jsPDF from 'jspdf';
import { CommonMethod, Filter } from 'pck-general-components';
import { VitalConfigurationDTO } from '../../models/vital-configuration-model';
import { VitalDailyDataDTO } from '../../models/vital-daily-data-model';
import { VitalMasterModel } from '../../models/vital-master-model';
import { VitalConfigurationService } from '../../services/vital-configuration-service';
import { VitalDailyDataService } from '../../services/vital-daily-data-service';
import { VitalMasterService } from '../../services/vital-master-service';
import { SharedService } from '../../services/shared.service';
import { VitalConfigurationDetailsComponent } from '../vital-configuration-details/vital-configuration-details.component';
import { VitalGraphDetailsComponent } from '../vital-graph-details/vital-graph-details.component';

/** Column key and display label (e.g. "Height-Test (cm)") for vital sheet table */
export interface VitalColumn {
  key: string;
  displayLabel: string;
}

@Component({
  selector: 'cpoe-vital-detail-data',
  templateUrl: './vital-detail-data.component.html',
  styleUrls: ['./vital-detail-data.component.css']
})
export class VitalDetailDataComponent implements OnInit {

  patientName: string;
  ageGender: string;
  bedWard: string;
  ipdNo: string;
  patientId: string;
  admissionId: string;
  admissionDate: string;
  doctorName: string;
  referalName: string;
  /** Parsed patient gender code: 'MALE' | 'FEMALE' | '' */
  patientGender: string = '';

  /** Min date for the date input (yyyy-MM-dd). Dates before admission are disabled. */
  minDateString: string | null = null;

  /** Time slot labels: 12:00 AM, 2:00 AM, ..., 10:00 PM (2-hour steps) */
  timeSlots: string[] = [
    '12:00 AM', '2:00 AM', '4:00 AM', '6:00 AM', '8:00 AM', '10:00 AM',
    '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM', '10:00 PM'
  ];

  /** Vital columns from API: key = vital parameter id, displayLabel = displayText (unit) */
  vitalColumns: VitalColumn[] = [];

  /** Raw API vitals (used by configuration modal) */
  vitalParameters: VitalMasterModel[] = [];

  /** Cached daily data rows loaded from backend, keyed by timeSlot string */
  private dailyDataByTimeSlot: Map<string, VitalDailyDataDTO> = new Map<string, VitalDailyDataDTO>();

  /** Configured min/max per vitalId (from VitalConfigurationDetails when available). */
  private configuredMinValueMap: Record<string, number> = {};
  private configuredMaxValueMap: Record<string, number> = {};

  private readonly emptyGuid = '00000000-0000-0000-0000-000000000000';

  /**
   * Returns true when the given entered value is outside the configured [min,max] range
   * for that vitalId.
   */
  public isValueOutOfRange(vitalId: string, rawValue: any): boolean {
    if (!vitalId) return false;
    if (rawValue === null || rawValue === undefined) return false;
    const s = String(rawValue).trim();
    if (!s) return false;

    const val = Number(s);
    if (isNaN(val)) return false;

    const hasMin = Object.prototype.hasOwnProperty.call(this.configuredMinValueMap, vitalId);
    const hasMax = Object.prototype.hasOwnProperty.call(this.configuredMaxValueMap, vitalId);
    if (!hasMin || !hasMax) return false;

    const min = this.configuredMinValueMap[vitalId];
    const max = this.configuredMaxValueMap[vitalId];
    if (min === undefined || max === undefined) return false;

    // If either side is 0 (including 0.0), treat it as "not configured" and don't show red border.
    // Client wants highlight only when BOTH min and max are non-zero.
    const epsilon = 1e-9;
    if (Math.abs(min) < epsilon || Math.abs(max) < epsilon) return false;

    return val < min || val > max;
  }

  /** Initial value for native date input (yyyy-MM-dd). */
  private static todayDateString(): string {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /** Parse "HH:mm" or ISO time to minutes since midnight for sorting. */
  private static parseTimeToMinutes(timeStr: string): number {
    if (!timeStr || typeof timeStr !== 'string') return 0;
    const s = timeStr.trim();
    const match = s.match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      const h = parseInt(match[1], 10);
      const m = parseInt(match[2], 10);
      return (h % 24) * 60 + (m % 60);
    }
    const iso = new Date(s);
    if (!isNaN(iso.getTime())) {
      return iso.getUTCHours() * 60 + iso.getUTCMinutes();
    }
    return 0;
  }

  /** Format "HH:mm" or ISO to display label e.g. "12:30 AM", "2:00 PM". */
  private static formatTimeSlotDisplay(timeStr: string): string {
    let hours: number;
    let minutes: number;
    const s = (timeStr || '').trim();
    const match = s.match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      hours = parseInt(match[1], 10) % 24;
      minutes = parseInt(match[2], 10) % 60;
    } else {
      const d = new Date(s);
      if (isNaN(d.getTime())) return timeStr || '';
      hours = d.getUTCHours();
      minutes = d.getUTCMinutes();
    }
    return VitalDetailDataComponent.minutesToDisplayLabel(hours * 60 + minutes);
  }

  /** Format minutes since midnight (0–1439) to e.g. "12:00 AM", "12:30 AM", "1:00 AM". */
  private static minutesToDisplayLabel(totalMinutes: number): string {
    const m = Math.max(0, Math.min(1439, totalMinutes % (24 * 60)));
    const hours = Math.floor(m / 60);
    const mins = m % 60;
    const am = hours < 12;
    const h12 = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
    const mm = String(mins).padStart(2, '0');
    return `${h12}:${mm} ${am ? 'AM' : 'PM'}`;
  }

  /** Build time slot labels from interval in minutes: e.g. 60 → 12:00 AM, 1:00 AM...; 30 → 12:00 AM, 12:30 AM... */
  private static buildTimeSlotsFromIntervalMinutes(intervalMinutes: number): string[] {
    if (intervalMinutes <= 0 || intervalMinutes > 24 * 60) intervalMinutes = 60;
    const slots: string[] = [];
    for (let m = 0; m < 24 * 60; m += intervalMinutes) {
      slots.push(VitalDetailDataComponent.minutesToDisplayLabel(m));
    }
    return slots;
  }

  /** Parse date string (e.g. "16/03/2026") to yyyy-MM-dd for input min. */
  private static toYyyyMmDd(value: string): string | null {
    if (!value || !value.trim()) return null;
    const parts = value.trim().split(/[/-]/);
    if (parts.length >= 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
        const d = new Date(year, month, day);
        if (!isNaN(d.getTime())) {
          return year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
        }
      }
    }
    return null;
  }

  vitalDetailForm = new FormGroup({
    selectedDate: new FormControl(VitalDetailDataComponent.todayDateString(), [Validators.required]),
    rows: new FormArray([])
  });

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private vitalMasterService: VitalMasterService,
    private sharedService: SharedService,
    private vitalConfigurationService: VitalConfigurationService,
    private vitalDailyDataService: VitalDailyDataService,
    private commonMethod: CommonMethod,
    private modalService: NgbModal
  ) { }

  get rowsArray(): FormArray {
    return this.vitalDetailForm.get('rows') as FormArray;
  }

  private createRowGroup(): FormGroup {
    const group: Record<string, FormControl> = {};
    this.vitalColumns.forEach(col => {
      group[col.key] = new FormControl('');
    });
    return new FormGroup(group);
  }

  private buildVitalRows(): void {
    this.rowsArray.clear();
    this.timeSlots.forEach(() => this.rowsArray.push(this.createRowGroup()));
    // After rebuilding the grid, apply any loaded daily values
    this.patchDailyDataIntoForm();
  }

  /** Convert a display label like "12:30 AM" back to slot index minutes, matching our build logic. */
  private getTimeSlotKeyByIndex(index: number): string | null {
    if (index < 0 || index >= this.timeSlots.length) return null;
    // Our backend uses "HH:mm" as slot key, starting from 00:00 and stepping intervalMinutes.
    // Derive key from index using inferred interval from current list.
    if (this.timeSlots.length <= 1) return '00:00';
    const totalMinutesInDay = 24 * 60;
    const intervalMinutes = Math.floor(totalMinutesInDay / this.timeSlots.length);
    const minutesFromMidnight = index * intervalMinutes;
    const hh = String(Math.floor(minutesFromMidnight / 60)).padStart(2, '0');
    const mm = String(minutesFromMidnight % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  /** Fetch vital daily data for current patient, admission, and selected date. Returns list for the selected date. */
  private loadDailyDataForCurrentDate(): Promise<VitalDailyDataDTO[]> {
    const dateStr = this.vitalDetailForm?.get('selectedDate')?.value as string;
    if (!this.patientId || !this.admissionId) return Promise.resolve([]);
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = 1000;
    return this.vitalDailyDataService
      .getVitalDailyData(filter, '', this.patientId, this.admissionId)
      .then((resp) => {
        const list: VitalDailyDataDTO[] = resp?.body ?? [];
        if (!dateStr) return list;
        const dateOnly = dateStr.split('T')[0];
        return list.filter((d) => {
          const dVal = d.date;
          const dStr = typeof dVal === 'string' ? dVal.split('T')[0] : (dVal as Date)?.toISOString?.()?.split('T')[0] ?? '';
          return dStr === dateOnly;
        });
      })
      .catch(() => []);
  }

  private getSelectedDateIso(): string {
    const dateStr = (this.vitalDetailForm?.get('selectedDate')?.value as string) || '';
    if (!dateStr) return new Date().toISOString();
    return `${dateStr}T00:00:00.000Z`;
  }

  private getRowPayloadByIndex(rowIndex: number): VitalDailyDataDTO | null {
    const slotKey = this.getTimeSlotKeyByIndex(rowIndex);
    if (!slotKey || !this.patientId || !this.admissionId) return null;
    const rowGroup = this.rowsArray.at(rowIndex) as FormGroup;
    if (!rowGroup) return null;

    const existing = this.dailyDataByTimeSlot.get(slotKey);
    const details = this.vitalColumns
      .map((col) => {
        const raw = rowGroup.get(col.key)?.value;
        const value = raw == null ? '' : String(raw).trim();
        return { vitalId: col.key, value };
      })
      .filter((d) => d.value !== '')
      .map((d) => {
        const existingDetail = existing?.vitalDailyDetails?.find((x) => x.vitalId === d.vitalId);
        return {
          id: existingDetail?.id || '00000000-0000-0000-0000-000000000000',
          vitalDailyDataId: existing?.id || '00000000-0000-0000-0000-000000000000',
          vitalId: d.vitalId,
          value: d.value
        };
      });

    // If no values in this row, skip auto-save for now
    if (details.length === 0) return null;

    const tenantId = this.commonMethod.getTokenValue('TenantId') || this.emptyGuid;

    // CommonDTO fields are validated by backend BaseDtoValidator.
    // Ensure these are not empty when auto-saving.
    const defaultDailyDataName = 'Vital Daily Data';
    const defaultDailyDataCode = 'VITAL_DAILY_DATA';
    const defaultDailyDataDisplayName = 'Vital Daily Data';
    return {
      id: existing?.id || '00000000-0000-0000-0000-000000000000',
      tenantId,
      status: 'Active',
      name: existing?.name || defaultDailyDataName,
      code: existing?.code || defaultDailyDataCode,
      displayName: existing?.displayName || defaultDailyDataDisplayName,

      patientId: this.patientId,
      admissionId: this.admissionId,
      date: this.getSelectedDateIso(),
      timeSlot: slotKey,
      vitalDailyDetails: details
    };
  }

  private saveRowByIndex(rowIndex: number): void {
    const dto = this.getRowPayloadByIndex(rowIndex);
    if (!dto) return;
    const isUpdate = !!this.dailyDataByTimeSlot.get(dto.timeSlot)?.id;
    const request = isUpdate
      ? this.vitalDailyDataService.update(dto.id, dto).then(() => dto)
      : this.vitalDailyDataService.create(dto);

    request
      .then((saved: VitalDailyDataDTO) => {
        this.dailyDataByTimeSlot.set(saved.timeSlot, {
          ...dto,
          ...saved,
          vitalDailyDetails: saved.vitalDailyDetails || dto.vitalDailyDetails
        });
      })
      .catch(() => {
        // keep editing uninterrupted; do not block UI on transient save errors
      });
  }

  onVitalValueBlur(rowIndex: number): void {
    this.saveRowByIndex(rowIndex);
  }

  /** True if the row has at least one non-empty vital cell (used to show copy-from-above on the next row). */
  rowHasVitalData(rowIndex: number): boolean {
    if (rowIndex < 0 || rowIndex >= this.rowsArray.length) {
      return false;
    }
    const row = this.rowsArray.at(rowIndex) as FormGroup;
    if (!row) {
      return false;
    }
    for (const col of this.vitalColumns) {
      const v = row.get(col.key)?.value;
      if (v != null && String(v).trim() !== '') {
        return true;
      }
    }
    return false;
  }

  /** Copies all vital values from the row above into this row and saves. */
  copyFromRowAbove(targetRowIndex: number, event?: Event): void {
    event?.stopPropagation();
    event?.preventDefault();
    if (targetRowIndex < 1) {
      return;
    }
    const src = this.rowsArray.at(targetRowIndex - 1) as FormGroup;
    const dest = this.rowsArray.at(targetRowIndex) as FormGroup;
    if (!src || !dest) {
      return;
    }
    for (const col of this.vitalColumns) {
      const val = src.get(col.key)?.value;
      dest.get(col.key)?.setValue(val == null ? '' : val);
    }
    this.onVitalValueBlur(targetRowIndex);
  }

  /** Fill form controls from loaded VitalDailyData records. */
  private patchDailyDataIntoForm(): void {
    if (!this.dailyDataByTimeSlot || this.dailyDataByTimeSlot.size === 0) {
      return;
    }
    this.timeSlots.forEach((_, rowIndex) => {
      const slotKey = this.getTimeSlotKeyByIndex(rowIndex);
      if (!slotKey) return;
      const dto = this.dailyDataByTimeSlot.get(slotKey);
      if (!dto || !dto.vitalDailyDetails) return;
      const rowGroup = this.rowsArray.at(rowIndex) as FormGroup;
      dto.vitalDailyDetails.forEach(d => {
        if (rowGroup.contains(d.vitalId)) {
          rowGroup.get(d.vitalId)?.setValue(d.value);
        }
      });
    });
  }

  /** True if vital matches patient gender and is applicable for charting */
  private matchesGenderAndCharting(v: VitalMasterModel): boolean {
    const gender = (this.patientGender || '').trim().toUpperCase();
    const applicableGender = ((v.applicableGender || 'BOTH') + '').trim().toUpperCase();
    const genderOk =
      applicableGender === 'BOTH' || !gender || applicableGender === gender;
    const chartingOk = v.applicableforCharting === true;
    return genderOk && chartingOk;
  }

  /** Load vital parameters and UOM; if config API returns data use it for columns, else use existing flow. Both flows apply applicableGender and applicableforCharting. */
  private loadVitalColumns(): void {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = 1000;

    const configFilter = new Filter();
    configFilter.page = 1;
    configFilter.perPage = 100;

    Promise.all([
      this.vitalConfigurationService.getVitalConfigurations(
        configFilter,
        '',
        this.patientId || '',
        this.admissionId || ''
      ),
      this.vitalMasterService.getVitalmasterMasters(filter, '', ''),
      this.sharedService.getUOMList(
        "uomTypeId eq 'VITALSIGNS' and Status eq 'ACTIVE'",
        'displayname,id,name'
      ),
      this.loadDailyDataForCurrentDate()
    ])
      .then(([configResponse, vitalResponse, uomResponse, dailyDataList]: [any, any, any, VitalDailyDataDTO[]]) => {
        this.dailyDataByTimeSlot.clear();
        this.configuredMinValueMap = {};
        this.configuredMaxValueMap = {};
        (dailyDataList || []).forEach((d) => this.dailyDataByTimeSlot.set(d.timeSlot, d));
        const body: VitalMasterModel[] = vitalResponse?.body ?? [];
        this.vitalParameters = body;
        const uomList: { id: string; name?: string; displayName?: string }[] =
          uomResponse?.value ?? [];
        const uomMap: Record<string, string> = {};
        uomList.forEach(u => {
          uomMap[u.id] = u.displayName ?? u.name ?? '';
        });

        const vitalById = new Map<string, VitalMasterModel>();
        const displayLabelByVitalId: Record<string, string> = {};
        body.forEach(p => {
          const unitLabel = p.unitofMeasurement
            ? (uomMap[p.unitofMeasurement] || '')
            : '';
          p.unit = unitLabel;
          vitalById.set(p.id, p);
          const text = (p.displayText || (p as any).displayName || (p as any).name || '') as string;
          displayLabelByVitalId[p.id] = unitLabel ? `${text} (${unitLabel})` : text;
        });

        const defaultTimeSlots = [
          '12:00 AM', '2:00 AM', '4:00 AM', '6:00 AM', '8:00 AM', '10:00 AM',
          '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM', '10:00 PM'
        ];
        const configs: VitalConfigurationDTO[] = configResponse?.body ?? [];
        if (configs.length > 0) {
          const timesFromConfig = configs
            .map(c => c.time)
            .filter((t): t is string => !!t && typeof t === 'string');
          const minutesSorted = [...new Set(timesFromConfig)]
            .map(t => VitalDetailDataComponent.parseTimeToMinutes(t))
            .sort((a, b) => a - b);
          let intervalMinutes = 60;
          if (minutesSorted.length >= 2) {
            let minGap = 24 * 60;
            for (let i = 1; i < minutesSorted.length; i++) {
              const gap = minutesSorted[i] - minutesSorted[i - 1];
              if (gap > 0 && gap < minGap) minGap = gap;
            }
            if (minGap < 24 * 60) intervalMinutes = minGap;
          } else if (minutesSorted.length === 1) {
            const stored = minutesSorted[0];
            intervalMinutes = stored > 0 && stored <= 24 * 60 ? stored : 60;
          }
          this.timeSlots = VitalDetailDataComponent.buildTimeSlotsFromIntervalMinutes(intervalMinutes);
        } else {
          this.timeSlots = [...defaultTimeSlots];
        }
        if (configs.length > 0 && configs[0].vitalConfigurationDetails?.length) {
          const details = configs[0].vitalConfigurationDetails;
          this.vitalColumns = details
            .filter(d => d.activeStatus)
            .map(d => {
              const master = vitalById.get(d.vitalId);
              if (!master || !this.matchesGenderAndCharting(master)) return null;
              const displayLabel = displayLabelByVitalId[d.vitalId];
              if (!displayLabel) return null;
              // Use configured min/max from VitalConfigurationDetails for range highlighting.
              this.configuredMinValueMap[d.vitalId] = Number(d.minValue ?? master.minimumValue ?? 0);
              this.configuredMaxValueMap[d.vitalId] = Number(d.maxValue ?? master.maximumValue ?? 0);
              return { key: d.vitalId, displayLabel };
            })
            .filter((c): c is VitalColumn => c != null);
        } else {
          this.vitalColumns = body
            .filter(p => this.matchesGenderAndCharting(p))
            .map(p => ({
              key: p.id,
              displayLabel: displayLabelByVitalId[p.id] || (p.displayText as string) || ''
            }));
          // Fallback: use master min/max for range highlighting.
          this.vitalColumns.forEach(c => {
            const master = vitalById.get(c.key);
            if (!master) return;
            this.configuredMinValueMap[c.key] = Number(master.minimumValue ?? 0);
            this.configuredMaxValueMap[c.key] = Number(master.maximumValue ?? 0);
          });
        }
        this.buildVitalRows();
      })
      .catch(() => {
        this.timeSlots = [
          '12:00 AM', '2:00 AM', '4:00 AM', '6:00 AM', '8:00 AM', '10:00 AM',
          '12:00 PM', '2:00 PM', '4:00 PM', '6:00 PM', '8:00 PM', '10:00 PM'
        ];
        this.vitalColumns = [];
        this.vitalParameters = [];
        this.buildVitalRows();
      });
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.patientName = params['patientName'] || '';
      this.ageGender = params['ageGender'] || '';
      this.bedWard = params['bedWard'] || '';
      this.ipdNo = params['ipdNo'] || '';
      this.patientId = params['patientId'] || '';
      this.admissionId = params['admissionId'] || '';
      this.admissionDate = params['admissionDate'] || '';
      this.doctorName = params['doctorName'] || '';
      this.referalName = params['referalName'] || '';

      this.minDateString = VitalDetailDataComponent.toYyyyMmDd(this.admissionDate);
      if (this.minDateString) {
        const current = this.vitalDetailForm.get('selectedDate')?.value as string;
        if (current && current < this.minDateString) {
          this.vitalDetailForm.patchValue({ selectedDate: this.minDateString });
        }
      }
      const ag = (this.ageGender || '').toLowerCase();
      if (ag.includes('female')) {
        this.patientGender = 'FEMALE';
      } else if (ag.includes('male')) {
        this.patientGender = 'MALE';
      } else {
        this.patientGender = '';
      }
      this.loadVitalColumns();
    });

    this.vitalDetailForm.get('selectedDate')?.valueChanges.subscribe(() => {
      this.loadVitalColumns();
    });
  }

  onClose(): void {
    this.router.navigate(['/cpoe/wardmanagement']);
  }

  onOpenSettings(): void {
    const modalRef = this.modalService.open(VitalConfigurationDetailsComponent, {
      size: 'xl',
      backdrop: 'static',
      centered: true,
      windowClass: 'vital-config-modal'
    });

    modalRef.componentInstance.vitals = this.vitalParameters || [];
    modalRef.componentInstance.vitalColumns = this.vitalColumns || [];
    modalRef.componentInstance.patientId = this.patientId || '';
    modalRef.componentInstance.admissionId = this.admissionId || '';
    modalRef.componentInstance.patientGender = this.patientGender || '';

    // When configuration is saved and modal closes successfully, reload columns and time slots
    modalRef.result
      .then(() => {
        this.loadVitalColumns();
      })
      .catch(() => {
        // dismissed: no need to refresh
      });
  }

  onOpenGraph(): void {
    const modalRef = this.modalService.open(VitalGraphDetailsComponent, {
      size: 'xl',
      backdrop: 'static',
      centered: true,
      windowClass: 'vital-config-modal vital-graph-modal'
    });

    modalRef.componentInstance.patientName = this.patientName || '';
    modalRef.componentInstance.admissionDate = this.admissionDate || '';
    modalRef.componentInstance.selectedDate = this.vitalDetailForm.get('selectedDate')?.value || '';
    modalRef.componentInstance.timeSlots = this.timeSlots || [];
    modalRef.componentInstance.vitalColumns = this.vitalColumns || [];
    modalRef.componentInstance.rowValues = this.rowsArray.getRawValue() || [];
  }

  onSave(): void {
    // Keep compatibility: manual save still triggers same row-wise save logic.
    this.timeSlots.forEach((_, idx) => this.saveRowByIndex(idx));
  }

  onPrintAll(): void {
    void this.exportVitalPdf('all');
  }

  onSaveAndPrint(): void {
    this.onSave();
    void this.exportVitalPdf('single');
  }

  /** PDF export: current screen date only, or all dates for this patient/admission. */
  private async exportVitalPdf(mode: 'single' | 'all'): Promise<void> {
    if (!this.vitalColumns.length || !this.timeSlots.length) {
      return;
    }

    const doc = new jsPDF('l', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 10;
    const bottomSafe = 12;

    let y = margin;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('Vital Data', pageWidth / 2, y, { align: 'center' });
    y += 7;

    doc.setDrawColor(160, 160, 160);
    doc.setLineWidth(0.35);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;

    doc.setDrawColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    y = this.drawPdfPatientInfoGrid(doc, margin, y, pageWidth, mode === 'single');

    doc.setDrawColor(160, 160, 160);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;
    doc.setDrawColor(0, 0, 0);

    const sections = await this.buildPdfSections(mode);
    if (!sections.length) {
      doc.setFontSize(10);
      doc.text('No vital data found for this admission.', margin, y + 6);
      doc.save(this.buildPdfFileName(mode));
      return;
    }

    for (let s = 0; s < sections.length; s++) {
      const sec = sections[s];
      if (mode === 'all') {
        if (y > pageHeight - bottomSafe - 40) {
          doc.addPage();
          y = margin;
        }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text(sec.sectionTitle, pageWidth / 2, y, { align: 'center' });
        y += 8;
        doc.setFont('helvetica', 'normal');
      }

      y = this.drawPdfVitalTable(
        doc,
        margin,
        bottomSafe,
        pageWidth,
        pageHeight,
        y,
        sec.getValue
      );

      if (s < sections.length - 1) {
        y += 4;
      }
    }

    doc.save(this.buildPdfFileName(mode));
  }

  private buildPdfFileName(mode: 'single' | 'all'): string {
    const base = this.sanitizeFileName(this.patientName || 'Patient');
    if (mode === 'single') {
      const dateStr = (this.vitalDetailForm.get('selectedDate')?.value as string) || '';
      const d = this.formatLongDate(dateStr);
      return `${base}_${d}.pdf`;
    }
    return `${base}_vitaldata.pdf`;
  }

  private sanitizeFileName(name: string): string {
    const t = (name || '').replace(/[<>:"/\\|?*]+/g, '_').trim();
    return t || 'Patient';
  }

  /** e.g. "4 March 2026" from yyyy-MM-dd */
  private formatLongDate(yyyyMmDd: string): string {
    if (!yyyyMmDd) {
      return '';
    }
    const dayPart = yyyyMmDd.split('T')[0];
    const parts = dayPart.split('-');
    if (parts.length < 3) {
      return yyyyMmDd;
    }
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    if (isNaN(y) || isNaN(m) || isNaN(d)) {
      return yyyyMmDd;
    }
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return `${d} ${months[m]} ${y}`;
  }

  private extractDateKey(dateVal: string | Date): string {
    if (!dateVal) {
      return '';
    }
    if (dateVal instanceof Date) {
      const y = dateVal.getFullYear();
      const m = String(dateVal.getMonth() + 1).padStart(2, '0');
      const d = String(dateVal.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    return String(dateVal).split('T')[0];
  }

  /**
   * Compact demographic block: 2 fields per row, label + value on one line (wraps tightly).
   */
  private drawPdfPatientInfoGrid(
    doc: jsPDF,
    margin: number,
    y: number,
    pageWidth: number,
    includeSelectedDate: boolean
  ): number {
    const cols = 2;
    const gap = 2.5;
    const rowGap = 2.8;
    const lineH = 3.4;
    const contentW = pageWidth - margin * 2;
    const colW = (contentW - gap * (cols - 1)) / cols;

    const fields: { label: string; value: string }[] = [
      { label: 'Patient name', value: this.patientName || '—' },
      { label: 'Age / Gender', value: this.ageGender || '—' },
      { label: 'Bed / Ward', value: this.bedWard || '—' },
      { label: 'Admission No.', value: this.ipdNo || '—' },
      { label: 'Admission date', value: this.admissionDate || '—' },
      { label: 'Consultant', value: this.doctorName || '—' },
      { label: 'Referral', value: this.referalName || '—' }
    ];

    if (includeSelectedDate) {
      const ds = (this.vitalDetailForm.get('selectedDate')?.value as string) || '';
      fields.push({ label: 'Vital sheet date', value: this.formatLongDate(ds) || '—' });
    }

    let rowY = y;

    const drawCompactField = (leftX: number, topY: number, width: number, label: string, value: string): number => {
      const labelPart = `${label}: `;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(55, 55, 55);
      doc.text(labelPart, leftX, topY);
      const lw = doc.getTextWidth(labelPart);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(0, 0, 0);
      const maxW = Math.max(6, width - lw);
      const vLines = doc.splitTextToSize(value, maxW);
      for (let k = 0; k < vLines.length; k++) {
        doc.text(vLines[k], leftX + lw, topY + k * lineH);
      }
      return Math.max(lineH, vLines.length * lineH);
    };

    for (let i = 0; i < fields.length; i += cols) {
      const slice = fields.slice(i, i + cols);
      let rowHeight = lineH;

      for (let c = 0; c < slice.length; c++) {
        const f = slice[c];
        const x = margin + c * (colW + gap);
        const h = drawCompactField(x, rowY, colW, f.label, f.value);
        rowHeight = Math.max(rowHeight, h);
      }

      rowY += rowHeight + rowGap;
    }

    doc.setTextColor(0, 0, 0);
    return rowY;
  }

  private async buildPdfSections(mode: 'single' | 'all'): Promise<
    Array<{ sectionTitle: string; getValue: (rowIndex: number, vitalId: string) => string }>
  > {
    if (mode === 'single') {
      return [
        {
          sectionTitle: '',
          getValue: (rowIndex: number, vitalId: string) => {
            const row = this.rowsArray.at(rowIndex) as FormGroup;
            const raw = row?.get(vitalId)?.value;
            return raw == null ? '' : String(raw).trim();
          }
        }
      ];
    }

    const filter = new Filter();
    filter.page = 1;
    filter.perPage = 10000;

    let list: VitalDailyDataDTO[] = [];
    try {
      const resp = await this.vitalDailyDataService.getVitalDailyData(
        filter,
        '',
        this.patientId,
        this.admissionId
      );
      list = resp?.body ?? [];
    } catch {
      list = [];
    }

    const byDate = new Map<string, VitalDailyDataDTO[]>();
    for (const d of list) {
      const key = this.extractDateKey(d.date);
      if (!key) {
        continue;
      }
      if (!byDate.has(key)) {
        byDate.set(key, []);
      }
      byDate.get(key)!.push(d);
    }

    const sortedKeys = [...byDate.keys()].sort();
    return sortedKeys.map((dateKey) => {
      const records = byDate.get(dateKey) ?? [];
      const slotMap = new Map<string, VitalDailyDataDTO>();
      for (const rec of records) {
        slotMap.set(rec.timeSlot, rec);
      }
      return {
        sectionTitle: this.formatLongDate(dateKey),
        getValue: (rowIndex: number, vitalId: string) => {
          const slotKey = this.getTimeSlotKeyByIndex(rowIndex);
          if (!slotKey) {
            return '';
          }
          const dto = slotMap.get(slotKey);
          if (!dto?.vitalDailyDetails) {
            return '';
          }
          const det = dto.vitalDailyDetails.find((x) => x.vitalId === vitalId);
          return det?.value?.trim() ?? '';
        }
      };
    });
  }

  /**
   * Draws the vital grid with red borders for out-of-range values. Repeats header on new pages.
   */
  private drawPdfVitalTable(
    doc: jsPDF,
    margin: number,
    bottomSafe: number,
    pageWidth: number,
    pageHeight: number,
    startY: number,
    getValue: (rowIndex: number, vitalId: string) => string
  ): number {
    const timeColW = 18;
    const vitalCount = this.vitalColumns.length;
    const usableW = pageWidth - 2 * margin - timeColW;
    const vitalColW = usableW / Math.max(vitalCount, 1);

    const headerFont = vitalColW < 9 ? 5 : 6;
    const cellFont = vitalColW < 9 ? 5 : 6;

    const drawHeader = (yTop: number): number => {
      let x = margin;
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.15);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(headerFont);

      const headerLabels = ['Time', ...this.vitalColumns.map((c) => c.displayLabel)];
      const widths = [timeColW, ...this.vitalColumns.map(() => vitalColW)];

      let maxH = 6;
      const headerLines: string[][] = [];
      for (let i = 0; i < headerLabels.length; i++) {
        const lines = doc.splitTextToSize(headerLabels[i], widths[i] - 1);
        headerLines.push(lines);
        maxH = Math.max(maxH, lines.length * headerFont * 0.38 + 2.5);
      }

      let hx = x;
      for (let i = 0; i < headerLabels.length; i++) {
        doc.rect(hx, yTop, widths[i], maxH);
        doc.text(headerLines[i], hx + 0.5, yTop + 4);
        hx += widths[i];
      }

      doc.setFont('helvetica', 'normal');
      return maxH;
    };

    let y = startY;
    let headerH = drawHeader(y);
    y += headerH;

    doc.setFontSize(cellFont);

    for (let i = 0; i < this.timeSlots.length; i++) {
      const rowTexts: string[] = [
        this.timeSlots[i],
        ...this.vitalColumns.map((col) => getValue(i, col.key))
      ];
      const widths = [timeColW, ...this.vitalColumns.map(() => vitalColW)];

      let rowH = 5.5;
      doc.setFont('helvetica', 'normal');
      for (let c = 0; c < rowTexts.length; c++) {
        const lines = doc.splitTextToSize(rowTexts[c], widths[c] - 1.2);
        rowH = Math.max(rowH, lines.length * cellFont * 0.38 + 2);
      }

      if (y + rowH > pageHeight - bottomSafe) {
        doc.addPage();
        y = margin;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'italic');
        doc.text('(continued)', margin, y);
        y += 5;
        doc.setFont('helvetica', 'normal');
        headerH = drawHeader(y);
        y += headerH;
        doc.setFontSize(cellFont);
      }

      let cx = margin;
      for (let c = 0; c < rowTexts.length; c++) {
        const isTimeCol = c === 0;
        const vitalIdx = c - 1;
        const rawVal = isTimeCol ? rowTexts[c] : getValue(i, this.vitalColumns[vitalIdx].key);
        const out = !isTimeCol && this.isValueOutOfRange(this.vitalColumns[vitalIdx].key, rawVal);

        if (out) {
          doc.setDrawColor(220, 0, 0);
          doc.setLineWidth(0.35);
        } else {
          doc.setDrawColor(0, 0, 0);
          doc.setLineWidth(0.15);
        }

        doc.rect(cx, y, widths[c], rowH);

        const lines = doc.splitTextToSize(rowTexts[c], widths[c] - 1.2);
        const textY = y + 3.2;
        doc.setTextColor(0, 0, 0);
        doc.text(lines, cx + 0.6, textY);

        cx += widths[c];
      }

      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.15);
      y += rowH;
    }

    return y + 2;
  }
}
