import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { IBedSummary } from '../../models/bed-browser.model';

@Component({
  selector: 'ipd-bed-summary-bar',
  templateUrl: './bed-summary-bar.component.html',
  styleUrls: ['./bed-summary-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BedSummaryBarComponent {

  @Input() summary: IBedSummary = { total: 0, vacant: 0, occupied: 0, maintenance: 0 };
  @Output() statusFilter = new EventEmitter<string>();

  activeStatus = 'all';

  pills: { key: string; label: string; color: string; countKey: keyof IBedSummary }[] = [
    { key: 'all',         label: 'Total',       color: '#6b7280', countKey: 'total' },
    { key: 'vacant',      label: 'Vacant',      color: '#22c55e', countKey: 'vacant' },
    { key: 'occupied',    label: 'Occupied',     color: '#ef4444', countKey: 'occupied' },
    { key: 'maintenance', label: 'Maintenance',  color: '#f59e0b', countKey: 'maintenance' }
  ];

  onPillClick(key: string): void {
    this.activeStatus = key;
    this.statusFilter.emit(key);
  }
}
