import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { BedStatusType } from '../../models/bed-browser.model';

/** Runtime-enriched bed object passed from the parent bed-browser component. */
export interface IBed {
  id: string;
  name: string;
  displayName: string;
  bedClassName?: string;
  bedGender?: string;
  bedStatus?: string;
  bedMasterStatusModel?: { bedStatus: string };
  patientName?: string;
  patientage?: string;
  admissionNo?: string;
  admissionData?: string;
  consultantId?: string;
  doctorTreatingId?: string;
  doctorName?: string;
}

@Component({
  selector: 'ipd-bed-card',
  templateUrl: './bed-card.component.html',
  styleUrls: ['./bed-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BedCardComponent {

  @Input() bed: IBed;
  @Output() bedSelect = new EventEmitter<IBed>();

  get status(): BedStatusType {
    const s = (this.bed?.bedMasterStatusModel?.bedStatus || this.bed?.bedStatus || '').toUpperCase();
    return (s as BedStatusType) || 'VACANT';
  }

  get isVacant(): boolean { return this.status === 'VACANT'; }
  get isOccupied(): boolean { return this.status === 'OCCUPIED'; }

  get statusLabel(): string {
    const map: Record<string, string> = {
      VACANT: 'Vacant', OCCUPIED: 'Occupied',
      MAINTENANCE: 'Maintenance', RESERVED: 'Reserved', HOUSEKEEPING: 'Housekeeping'
    };
    return map[this.status] || this.bed?.bedStatus || 'Unknown';
  }

  get borderColor(): string {
    const colors: Record<string, string> = {
      VACANT: '#22c55e', OCCUPIED: '#ef4444',
      MAINTENANCE: '#f59e0b', RESERVED: '#3b82f6'
    };
    return colors[this.status] || '#9ca3af';
  }

  get tooltip(): string {
    if (!this.isOccupied) return '';
    const lines: string[] = [];
    if (this.bed?.patientName) lines.push('Patient: ' + this.bed.patientName);
    if (this.bed?.doctorName) lines.push('Doctor: ' + this.bed.doctorName);
    if (this.admissionDateFormatted) lines.push('Admitted: ' + this.admissionDateFormatted);
    if (this.lengthOfStay >= 0) lines.push('Stay: ' + this.lengthOfStay + (this.lengthOfStay === 1 ? ' day' : ' days'));
    if (this.bed?.admissionNo) lines.push('Adm #: ' + this.bed.admissionNo);
    return lines.join('\n');
  }

  get admissionDateFormatted(): string {
    if (!this.bed?.admissionData) return '';
    const d = new Date(this.bed.admissionData);
    if (isNaN(d.getTime())) return '';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()}`;
  }

  get lengthOfStay(): number {
    if (!this.bed?.admissionData) return -1;
    const adm = new Date(this.bed.admissionData);
    if (isNaN(adm.getTime())) return -1;
    return Math.floor((Date.now() - adm.getTime()) / 86400000);
  }

  onClick(): void {
    if (this.isVacant) {
      this.bedSelect.emit(this.bed);
    }
  }
}
