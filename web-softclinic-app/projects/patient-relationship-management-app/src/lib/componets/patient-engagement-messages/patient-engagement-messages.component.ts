import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Filter } from 'pck-general-components';
import { FeedbackService } from '../../services/feedback.service';
import { EngagementMessageModel } from '../../models/feedback.model';
import Swal from 'sweetalert2';

export interface EngagementTemplate {
  id: string;
  name: string;
  occasion: string;
  body: string;
  segmentHint: string;
}

/** Option shape for gc-mat-select */
interface SelectOption {
  id: string;
  displayName: string;
}

@Component({
  selector: 'app-patient-engagement-messages',
  templateUrl: './patient-engagement-messages.component.html',
  styleUrls: ['./patient-engagement-messages.component.scss'],
})
export class PatientEngagementMessagesComponent implements OnInit {
  /** Pre-built templates (birthday, festival) - fully customizable per segment */
  templates: EngagementTemplate[] = [
    { id: 'birthday', name: 'Birthday Wishes', occasion: 'Birthday', body: 'Wishing you a very Happy Birthday! Thank you for being part of our care family. Stay healthy!', segmentHint: 'Patients with birthday in selected period' },
    { id: 'diwali', name: 'Diwali Greetings', occasion: 'Diwali', body: 'Wishing you and your family a Happy Diwali! May this festival bring joy and good health.', segmentHint: 'All or by segment' },
    { id: 'newyear', name: 'New Year Greetings', occasion: 'New Year', body: 'Happy New Year! We look forward to serving you in the year ahead. Best wishes for good health.', segmentHint: 'All or by segment' },
    { id: 'custom', name: 'Custom', occasion: 'Other', body: '', segmentHint: 'Select segment' },
  ];

  selectedTemplateId = '';
  messageBody = '';
  segmentFilter = 'all';
  segmentOptions = ['all', 'OPD', 'IPD', 'Last 30 days visit', 'High value'];
  scheduleDate = '';
  scheduleTime = '09:00';
  showPreview = false;
  imageUrl = '';
  isSaving = false;

  /** Form group for create form (gc-mat-select / gc-mask-date-input) */
  createForm = new FormGroup({
    TemplateId: new FormControl(''),
    Segment: new FormControl('all'),
    MessageBody: new FormControl(''),
    ScheduleDate: new FormControl(null),
    ScheduleTime: new FormControl('09:00'),
  });

  /** Form group for log filters */
  logFiltersForm = new FormGroup({
    Occasion: new FormControl(''),
    Status: new FormControl(''),
  });

  /** Options for gc-mat-select - same pattern as Feedback Sent List / Nursing Dashboard */
  templateOptionsForSelect: SelectOption[] = [];
  segmentOptionsForSelect: SelectOption[] = [
    { id: 'all', displayName: 'All patients' },
    { id: 'OPD', displayName: 'OPD' },
    { id: 'IPD', displayName: 'IPD' },
    { id: 'Last 30 days visit', displayName: 'Last 30 days visit' },
    { id: 'High value', displayName: 'High value' },
  ];
  logOccasionOptions: SelectOption[] = [
    { id: '', displayName: 'All occasions' },
    { id: 'Birthday', displayName: 'Birthday' },
    { id: 'Diwali', displayName: 'Diwali' },
    { id: 'New Year', displayName: 'New Year' },
  ];
  logStatusOptions: SelectOption[] = [
    { id: '', displayName: 'All statuses' },
    { id: 'Pending', displayName: 'Pending' },
    { id: 'Sent', displayName: 'Sent' },
    { id: 'Delivered', displayName: 'Delivered' },
    { id: 'Failed', displayName: 'Failed' },
  ];

  /** Log of sent messages (content, recipient, delivery status) */
  logList: EngagementMessageModel[] = [];
  logPage = 1;
  logPageSize = 10;
  filterLogStatus = '';
  filterLogOccasion = '';

  get selectedTemplate(): EngagementTemplate | undefined {
    return this.templates.find((t) => t.id === this.selectedTemplateId);
  }

  get totalLogPages(): number {
    const n = this.filteredLog.length;
    return n <= 0 ? 1 : Math.ceil(n / this.logPageSize);
  }

  get filteredLog(): EngagementMessageModel[] {
    let items = [...this.logList];
    if (this.filterLogStatus) {
      items = items.filter((e) => (e.deliveryStatus || '').toLowerCase() === this.filterLogStatus.toLowerCase());
    }
    if (this.filterLogOccasion) {
      items = items.filter((e) => (e.occasion || '').toLowerCase() === this.filterLogOccasion.toLowerCase());
    }
    return items;
  }

  get paginatedLog(): EngagementMessageModel[] {
    const start = (this.logPage - 1) * this.logPageSize;
    return this.filteredLog.slice(start, start + this.logPageSize);
  }

  constructor(private feedbackService: FeedbackService) {}

  ngOnInit() {
    this.templateOptionsForSelect = [
      { id: '', displayName: '— Select template —' },
      ...this.templates.map((t) => ({ id: t.id, displayName: t.name })),
    ];
    this.loadLog();
  }

  onTemplateChange() {
    const t = this.selectedTemplate;
    if (t) this.messageBody = t.body || this.messageBody;
  }

  onTemplateSelected(value: string) {
    this.selectedTemplateId = value || '';
    this.createForm.controls['TemplateId'].setValue(this.selectedTemplateId);
    const t = this.templates.find((x) => x.id === this.selectedTemplateId);
    if (t) {
      this.messageBody = t.body || '';
      this.createForm.controls['MessageBody'].setValue(this.messageBody);
    }
  }

  onSegmentSelected(value: string) {
    this.segmentFilter = value || 'all';
    this.createForm.controls['Segment'].setValue(this.segmentFilter);
  }

  onScheduleDateChange() {
    const val = this.createForm.controls['ScheduleDate'].value;
    this.scheduleDate = this.normalizeDateToYyyyMmDd(val) || '';
  }

  onLogOccasionSelected(value: string) {
    this.filterLogOccasion = value || '';
    this.logFiltersForm.controls['Occasion'].setValue(this.filterLogOccasion);
    this.logPage = 1;
    this.loadLog();
  }

  onLogStatusSelected(value: string) {
    this.filterLogStatus = value || '';
    this.logFiltersForm.controls['Status'].setValue(this.filterLogStatus);
    this.logPage = 1;
    this.loadLog();
  }

  /** For gc-mask-date-input [inputvalue] */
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
      if (dmY) return `${dmY[3]}-${dmY[2]}-${dmY[1]}`;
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

  /** Preview message before scheduling */
  togglePreview() {
    this.showPreview = !this.showPreview;
  }

  /** Placeholder: image/logo upload (UI only; backend upload can be wired later) */
  onImageSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => { this.imageUrl = reader.result as string; };
      reader.readAsDataURL(file);
    }
    input.value = '';
  }

  removeImage() {
    this.imageUrl = '';
  }

  scheduleMessage() {
    this.scheduleDate = this.normalizeDateToYyyyMmDd(this.createForm.controls['ScheduleDate'].value) || '';
    this.scheduleTime = (this.createForm.controls['ScheduleTime'].value || '09:00').toString().trim();
    if (!this.messageBody.trim()) return;
    this.isSaving = true;
    const occasion = this.selectedTemplate?.occasion || 'Other';
    const scheduledAt = this.scheduleDate
      ? `${this.scheduleDate}T${this.scheduleTime || '09:00'}:00`
      : new Date().toISOString();
    const payload: EngagementMessageModel = {
      occasion,
      messageContent: this.messageBody.trim(),
      channel: 'SMS,Email,WhatsApp',
      scheduledAt,
      deliveryStatus: 'Pending',
      segmentFilter: this.segmentFilter,
      imageUrl: this.imageUrl || undefined,
    };
    this.feedbackService.createEngagementMessage(payload).then(
      () => {
        this.isSaving = false;
        this.showPreview = false;
        this.messageBody = '';
        this.selectedTemplateId = '';
        this.scheduleDate = '';
        this.imageUrl = '';
        this.createForm.controls['TemplateId'].setValue('');
        this.createForm.controls['MessageBody'].setValue('');
        this.createForm.controls['ScheduleDate'].setValue(null);
        Swal.fire({ icon: 'success', title: 'Scheduled', text: 'Message scheduled successfully.', timer: 1500, showConfirmButton: false });
        this.loadLog();
      },
      (err) => {
        this.isSaving = false;
        Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Failed to schedule message.' });
      }
    );
  }

  loadLog() {
    const filter = new Filter(1, 200);
    const options: any = {};
    if (this.filterLogOccasion) options.occasion = this.filterLogOccasion;
    if (this.filterLogStatus) options.deliveryStatus = this.filterLogStatus;
    this.feedbackService.getEngagementMessages(filter, options).then(
      (res) => { this.logList = res.body || []; },
      () => { this.logList = []; }
    );
  }

  getStatusClass(status: string): string {
    const s = (status || '').toLowerCase();
    if (s === 'delivered' || s === 'sent') return 'pem-status-sent';
    if (s === 'failed') return 'pem-status-failed';
    return 'pem-status-pending';
  }
}
