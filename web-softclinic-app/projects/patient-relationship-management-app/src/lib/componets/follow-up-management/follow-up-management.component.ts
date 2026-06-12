import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Filter } from 'pck-general-components';
import { FeedbackService } from '../../services/feedback.service';
import { ReminderModel } from '../../models/feedback.model';

/** Option shape for gc-mat-select (value + displayName) */
interface SelectOption {
  id: string;
  displayName: string;
}

@Component({
  selector: 'app-follow-up-management',
  templateUrl: './follow-up-management.component.html',
  styleUrls: ['follow-up-management.component.scss'],
})
export class FollowUpManagementComponent implements OnInit {
  list: ReminderModel[] = [];
  filteredList: ReminderModel[] = [];
  isLoading = false;
  currentPage = 1;
  pageSize = 10;
  totalCount = 0;

  filterFromDate = '';
  filterToDate = '';
  filterStatus = '';
  filterChannel = '';
  searchPatientName = '';

  /** View: All | Upcoming | Past (for reporting past reminders and responses) */
  timeRangeFilter: 'All' | 'Upcoming' | 'Past' = 'All';

  /** Form group for filter controls (gc-mat-select / gc-mask-date-input / gc-mat-textbox) */
  filtersForm = new FormGroup({
    View: new FormControl('All'),
    FromDate: new FormControl(null),
    ToDate: new FormControl(null),
    Status: new FormControl(''),
    Channel: new FormControl(''),
    SearchPatientName: new FormControl(''),
  });

  /** Options for gc-mat-select - same pattern as Feedback Sent List / Nursing Dashboard */
  viewOptions: SelectOption[] = [
    { id: 'All', displayName: 'All' },
    { id: 'Upcoming', displayName: 'Upcoming' },
    { id: 'Past', displayName: 'Past (for reporting)' },
  ];
  statusOptionsForSelect: SelectOption[] = [
    { id: '', displayName: 'All' },
    ...['PENDING', 'SENT', 'DELIVERED', 'FAILED', 'RESPONDED'].map((s) => ({ id: s, displayName: s })),
  ];
  channelOptionsForSelect: SelectOption[] = [
    { id: '', displayName: 'All' },
    ...['SMS', 'Email', 'Push', 'Voice'].map((c) => ({ id: c, displayName: c })),
  ];

  /** Reminder configuration panel (when and how: SMS, Email, Push) */
  showConfigPanel = false;
  configChannelSms = true;
  configChannelEmail = true;
  configChannelPush = false;
  configDaysBefore = 1;
  configMessageTemplate = 'Reminder: Your follow-up is scheduled. Please confirm or reschedule if needed.';

  /** View: list or calendar (uses existing getCalendarReminders API) */
  listView = true;
  calendarMonth: Date;
  calendarReminders: ReminderModel[] = [];
  calendarLoading = false;

  statusOptions = ['PENDING', 'SENT', 'DELIVERED', 'FAILED', 'RESPONDED'];
  channelOptions = ['SMS', 'Email', 'Push', 'Voice'];

  get totalPages(): number {
    return this.totalCount <= 0 ? 1 : Math.ceil(this.totalCount / this.pageSize);
  }

  get totalReminders(): number {
    return this.list.length;
  }
  get sentCount(): number {
    return this.list.filter((r) => /SENT|DELIVERED|RESPONDED/i.test(r.reminderStatus || '')).length;
  }
  get pendingCount(): number {
    return this.list.filter((r) => /PENDING/i.test(r.reminderStatus || '')).length;
  }
  get respondedCount(): number {
    return this.list.filter((r) => /RESPONDED/i.test(r.reminderStatus || '')).length;
  }

  constructor(private feedbackService: FeedbackService) {
    const d = new Date();
    this.calendarMonth = new Date(d.getFullYear(), d.getMonth(), 1);
  }

  ngOnInit() {
    this.loadList();
  }

  setListView(value: boolean) {
    this.listView = value;
    if (!value) this.loadCalendarReminders();
  }

  get calendarMonthLabel(): string {
    return this.calendarMonth ? this.calendarMonth.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '';
  }

  prevMonth() {
    this.calendarMonth = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() - 1, 1);
    this.loadCalendarReminders();
  }

  nextMonth() {
    this.calendarMonth = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() + 1, 1);
    this.loadCalendarReminders();
  }

  /** Uses existing getCalendarReminders API - no changes to backend */
  loadCalendarReminders() {
    const from = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth(), 1);
    const to = new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() + 1, 0);
    const fromStr = from.toISOString().slice(0, 10);
    const toStr = to.toISOString().slice(0, 10);
    this.calendarLoading = true;
    this.feedbackService.getCalendarReminders(fromStr, toStr).then(
      (items) => {
        this.calendarReminders = items || [];
        this.calendarLoading = false;
      },
      () => {
        this.calendarReminders = [];
        this.calendarLoading = false;
      }
    );
  }

  /** Calendar grid: get first day offset (0 = Sunday) for month */
  get calendarFirstDay(): number {
    return new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth(), 1).getDay();
  }

  get calendarDaysInMonth(): number {
    return new Date(this.calendarMonth.getFullYear(), this.calendarMonth.getMonth() + 1, 0).getDate();
  }

  /** Reminders for a given day (1-based day of month) */
  getRemindersForDay(day: number): ReminderModel[] {
    const dateStr = `${this.calendarMonth.getFullYear()}-${String(this.calendarMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return this.calendarReminders.filter((r) => {
      const d = (r.reminderDate || '').slice(0, 10);
      return d === dateStr;
    });
  }

  /** Build calendar rows: array of weeks, each week is array of { day: number | null, isCurrentMonth: boolean } */
  get calendarWeeks(): { day: number | null; isCurrent: boolean }[][] {
    const first = this.calendarFirstDay;
    const days = this.calendarDaysInMonth;
    const weeks: { day: number | null; isCurrent: boolean }[][] = [];
    let week: { day: number | null; isCurrent: boolean }[] = [];
    for (let i = 0; i < first; i++) week.push({ day: null, isCurrent: false });
    for (let d = 1; d <= days; d++) {
      week.push({ day: d, isCurrent: true });
      if (week.length === 7) {
        weeks.push(week);
        week = [];
      }
    }
    if (week.length) {
      while (week.length < 7) week.push({ day: null, isCurrent: false });
      weeks.push(week);
    }
    return weeks;
  }

  loadList() {
    this.isLoading = true;
    const filter = new Filter(1, 500);
    const options: { fromDate?: string; toDate?: string } = {};
    if (this.filterFromDate) options.fromDate = this.filterFromDate;
    if (this.filterToDate) options.toDate = this.filterToDate;

    this.feedbackService.getReminders(filter, options).then(
      (res) => {
        let items = (res.body || []) as ReminderModel[];
        const totalHeader = res.headers?.get?.('TotalCount');
        this.list = items;
        this.applyTableFilters();
        this.totalCount = this.filteredList.length;
        this.isLoading = false;
      },
      () => {
        this.list = [];
        this.filteredList = [];
        this.totalCount = 0;
        this.isLoading = false;
      }
    );
  }

  private applyTableFilters() {
    let items = [...this.list];
    if (this.filterStatus) {
      items = items.filter((r) => (r.reminderStatus || '').toUpperCase() === this.filterStatus.toUpperCase());
    }
    if (this.filterChannel) {
      items = items.filter((r) => (r.channel || '').toLowerCase().includes(this.filterChannel.toLowerCase()));
    }
    if (this.searchPatientName.trim()) {
      const term = this.searchPatientName.trim().toLowerCase();
      items = items.filter((r) => (r.patientName || (r as any).patientName || '').toLowerCase().includes(term));
    }
    this.filteredList = items;
  }

  get paginatedList(): ReminderModel[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredList.slice(start, start + this.pageSize);
  }

  applyFilters() {
    this.currentPage = 1;
    this.syncFiltersFromForm();
    this.applyTimeRangeFilter();
    this.loadList();
  }

  /** Sync filter state from form (used when filters use gc-mat-select / gc-mask-date-input) */
  private syncFiltersFromForm() {
    this.timeRangeFilter = (this.filtersForm.controls['View'].value || 'All') as 'All' | 'Upcoming' | 'Past';
    this.filterFromDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['FromDate'].value);
    this.filterToDate = this.normalizeDateToYyyyMmDd(this.filtersForm.controls['ToDate'].value);
    this.filterStatus = (this.filtersForm.controls['Status'].value || '').trim();
    this.filterChannel = (this.filtersForm.controls['Channel'].value || '').trim();
    this.searchPatientName = (this.filtersForm.controls['SearchPatientName'].value || '').trim();
  }

  /** Apply time range (Upcoming / Past / All) for viewing reminders and responses */
  applyTimeRangeFilter() {
    const today = new Date().toISOString().slice(0, 10);
    if (this.timeRangeFilter === 'Upcoming') {
      this.filterFromDate = today;
      this.filterToDate = '';
    } else if (this.timeRangeFilter === 'Past') {
      const past = new Date();
      past.setDate(past.getDate() - 365);
      this.filterFromDate = past.toISOString().slice(0, 10);
      this.filterToDate = today;
    }
    // All: leave filter dates as user set
  }

  setTimeRange(value: 'All' | 'Upcoming' | 'Past') {
    this.timeRangeFilter = value;
    this.filtersForm.controls['View'].setValue(value);
    this.applyFilters();
  }

  onViewSelected(value: string) {
    this.filtersForm.controls['View'].setValue((value || 'All') as 'All' | 'Upcoming' | 'Past');
    this.applyFilters();
  }

  onStatusSelected(value: string) {
    this.filtersForm.controls['Status'].setValue(value || '');
    this.applyFilters();
  }

  onChannelSelected(value: string) {
    this.filtersForm.controls['Channel'].setValue(value || '');
    this.applyFilters();
  }

  onFromDateValueChange() {
    setTimeout(() => this.applyFilters(), 0);
  }

  onToDateValueChange() {
    setTimeout(() => this.applyFilters(), 0);
  }

  onSearchPatientNameChange(event: { value: string }) {
    this.filtersForm.controls['SearchPatientName'].setValue(event?.value || '');
    this.applyFilters();
  }

  /** For gc-mask-date-input [inputvalue]: show YYYY-MM-DD or null */
  toMaskDateInput(value: any): string | null {
    if (value == null) return null;
    const str = this.normalizeDateToYyyyMmDd(value);
    return str || null;
  }

  private normalizeDateToYyyyMmDd(input: any): string {
    if (!input) return '';
    if (typeof input === 'string') {
      if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
      const dmY = input.match(/^(\d{2})[\/\-](\d{2})[\/\-](\d{4})$/);
      if (dmY) {
        const day = dmY[1];
        const month = dmY[2];
        const year = dmY[3];
        return `${year}-${month}-${day}`;
      }
    }
    if (typeof input === 'object' && input instanceof Date) {
      const y = input.getFullYear();
      const m = String(input.getMonth() + 1).padStart(2, '0');
      const d = String(input.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }
    try {
      const d = new Date(input);
      if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    } catch (_) {}
    return '';
  }

  toggleConfigPanel() {
    this.showConfigPanel = !this.showConfigPanel;
  }

  saveReminderConfig() {
    // UI-only for now; can be wired to backend settings API later
    this.showConfigPanel = false;
  }

  clearFilters() {
    this.filtersForm.controls['View'].setValue('All');
    this.filtersForm.controls['FromDate'].setValue(null);
    this.filtersForm.controls['ToDate'].setValue(null);
    this.filtersForm.controls['Status'].setValue('');
    this.filtersForm.controls['Channel'].setValue('');
    this.filtersForm.controls['SearchPatientName'].setValue('');
    this.filterFromDate = '';
    this.filterToDate = '';
    this.filterStatus = '';
    this.filterChannel = '';
    this.searchPatientName = '';
    this.timeRangeFilter = 'All';
    this.currentPage = 1;
    this.loadList();
  }

  getDateDisplay(d: string | undefined): string {
    if (!d) return '—';
    const date = new Date(d);
    return isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }

  getStatusDisplay(r: ReminderModel): string {
    return (r.reminderStatus || (r as any).reminderStatus || 'PENDING').trim();
  }

  getStatusClass(status: string): string {
    const s = (status || '').toUpperCase();
    if (s === 'SENT' || s === 'DELIVERED') return 'fum-status-sent';
    if (s === 'RESPONDED') return 'fum-status-responded';
    if (s === 'FAILED') return 'fum-status-failed';
    return 'fum-status-pending';
  }

  getPatientName(r: ReminderModel): string {
    return (r.patientName || (r as any).patientName || '').trim() || '—';
  }

  getFormName(r: ReminderModel): string {
    return (r.formName || (r as any).formName || '').trim() || '—';
  }

  getChannelDisplay(r: ReminderModel): string {
    return (r.channel || (r as any).channel || '').trim() || '—';
  }
}
