import { Injectable } from '@angular/core';

export type TriggerLogLevel = 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR';

export interface TriggerLogEntry {
  timestamp: string;       // ISO-8601 full datetime
  level: TriggerLogLevel;
  event: string;           // e.g. "TRIGGER_SCHEDULE", "SMS_SEND", "EMAIL_SEND"
  patientId?: string;
  patientName?: string;
  triggerEventId?: string;
  triggerEventName?: string;
  channel?: string;        // SMS | Email | WhatsApp
  category?: string;
  subCategory?: string;
  delayMinutes?: number;
  feedbackSentId?: string;
  feedbackLink?: string;
  deliveryStatus?: string;
  errorMessage?: string;
  detail?: string;         // free-form extra info
}

/**
 * TriggerEventLogService
 *
 * Captures in-memory log entries for every trigger event action:
 *   - Trigger schedule fired after patient create
 *   - SMS / Email / WhatsApp send attempt
 *   - Feedback form link generated
 *   - Feedback submitted
 *   - Re-send prevention check
 *
 * Entries are stored newest-first (descending by timestamp).
 * Call downloadLogFile() to export all entries as a dated .log text file.
 *
 * Usage (inject in any component/service):
 *   this.triggerLogService.info('TRIGGER_SCHEDULE', { patientId, triggerEventName, ... });
 *   this.triggerLogService.success('SMS_SEND', { channel: 'SMS', patientName, ... });
 *   this.triggerLogService.error('EMAIL_SEND', { errorMessage: err.message, ... });
 *   this.triggerLogService.downloadLogFile();
 */
@Injectable({ providedIn: 'root' })
export class TriggerEventLogService {
  private entries: TriggerLogEntry[] = [];

  /** Maximum entries kept in memory (oldest are dropped when exceeded). */
  private readonly MAX_ENTRIES = 2000;

  // ── Write methods ─────────────────────────────────────────

  info(event: string, data?: Partial<TriggerLogEntry>) {
    this.write('INFO', event, data);
  }

  success(event: string, data?: Partial<TriggerLogEntry>) {
    this.write('SUCCESS', event, data);
  }

  warn(event: string, data?: Partial<TriggerLogEntry>) {
    this.write('WARN', event, data);
  }

  error(event: string, data?: Partial<TriggerLogEntry>) {
    this.write('ERROR', event, data);
  }

  private write(level: TriggerLogLevel, event: string, data?: Partial<TriggerLogEntry>) {
    const entry: TriggerLogEntry = {
      timestamp: new Date().toISOString(),
      level,
      event,
      ...data,
    };
    // Prepend so newest is first
    this.entries.unshift(entry);
    if (this.entries.length > this.MAX_ENTRIES) {
      this.entries.length = this.MAX_ENTRIES;
    }
  }

  // ── Read methods ──────────────────────────────────────────

  /** Returns all entries sorted newest-first. */
  getAll(): TriggerLogEntry[] {
    return [...this.entries];
  }

  /** Returns entries filtered by level. */
  getByLevel(level: TriggerLogLevel): TriggerLogEntry[] {
    return this.entries.filter(e => e.level === level);
  }

  /** Returns entries filtered by event name (partial match, case-insensitive). */
  getByEvent(event: string): TriggerLogEntry[] {
    const q = event.toLowerCase();
    return this.entries.filter(e => e.event.toLowerCase().includes(q));
  }

  /** Returns entries for a specific patient. */
  getByPatient(patientId: string): TriggerLogEntry[] {
    return this.entries.filter(e => e.patientId === patientId);
  }

  /** Returns entries within a date range (inclusive). */
  getByDateRange(from: Date, to: Date): TriggerLogEntry[] {
    return this.entries.filter(e => {
      const t = new Date(e.timestamp).getTime();
      return t >= from.getTime() && t <= to.getTime();
    });
  }

  /** Total count of entries. */
  get count(): number {
    return this.entries.length;
  }

  /** Count of ERROR entries. */
  get errorCount(): number {
    return this.entries.filter(e => e.level === 'ERROR').length;
  }

  /** Clears all log entries from memory. */
  clear() {
    this.entries = [];
  }

  // ── File export ───────────────────────────────────────────

  /**
   * Downloads all log entries as a plain-text .log file.
   * File name format: trigger-event-log-YYYY-MM-DD_HH-MM-SS.log
   * Entries are written oldest-first (ascending) so the file reads top-to-bottom chronologically.
   */
  downloadLogFile(filenamePrefix = 'trigger-event-log') {
    const now = new Date();
    const stamp = this.formatDateTimeForFilename(now);
    const filename = `${filenamePrefix}-${stamp}.log`;

    const lines: string[] = [
      '='.repeat(80),
      `SoftClinic GenX — Trigger Event Notification Log`,
      `Generated : ${now.toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} ${now.toLocaleTimeString('en-GB')}`,
      `Total Entries : ${this.entries.length}`,
      `Errors : ${this.errorCount}`,
      '='.repeat(80),
      '',
    ];

    // Write oldest-first for chronological reading
    const sorted = [...this.entries].reverse();
    for (const e of sorted) {
      lines.push(this.formatEntry(e));
    }

    lines.push('');
    lines.push('='.repeat(80));
    lines.push('END OF LOG');
    lines.push('='.repeat(80));

    const content = lines.join('\r\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Downloads log entries as CSV — useful for importing into Excel / spreadsheet tools.
   * File name format: trigger-event-log-YYYY-MM-DD_HH-MM-SS.csv
   */
  downloadLogCsv(filenamePrefix = 'trigger-event-log') {
    const now = new Date();
    const stamp = this.formatDateTimeForFilename(now);
    const filename = `${filenamePrefix}-${stamp}.csv`;

    const headers = [
      'Timestamp', 'Level', 'Event',
      'Patient ID', 'Patient Name',
      'Trigger Event ID', 'Trigger Event Name',
      'Channel', 'Category', 'Sub Category',
      'Delay (min)', 'Feedback Sent ID', 'Feedback Link',
      'Delivery Status', 'Error Message', 'Detail',
    ];

    const sorted = [...this.entries].reverse();
    const rows = sorted.map(e => [
      e.timestamp,
      e.level,
      e.event,
      e.patientId || '',
      e.patientName || '',
      e.triggerEventId || '',
      e.triggerEventName || '',
      e.channel || '',
      e.category || '',
      e.subCategory || '',
      e.delayMinutes != null ? String(e.delayMinutes) : '',
      e.feedbackSentId || '',
      e.feedbackLink || '',
      e.deliveryStatus || '',
      e.errorMessage || '',
      e.detail || '',
    ]);

    const escape = (v: string) =>
      v.includes(',') || v.includes('"') || v.includes('\n')
        ? `"${v.replace(/"/g, '""')}"`
        : v;

    const csvLines = [
      headers.join(','),
      ...rows.map(r => r.map(escape).join(',')),
    ];

    const content = csvLines.join('\r\n');
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ── Helpers ───────────────────────────────────────────────

  private formatEntry(e: TriggerLogEntry): string {
    const dt = this.formatDateTimeDisplay(new Date(e.timestamp));
    const level = e.level.padEnd(7);
    let line = `[${dt}] [${level}] ${e.event}`;

    if (e.patientName) line += ` | Patient: ${e.patientName}`;
    if (e.patientId)   line += ` (${e.patientId})`;
    if (e.triggerEventName) line += ` | Trigger: ${e.triggerEventName}`;
    if (e.channel)     line += ` | Channel: ${e.channel}`;
    if (e.category)    line += ` | Category: ${e.category}`;
    if (e.subCategory) line += ` | SubCategory: ${e.subCategory}`;
    if (e.delayMinutes != null) line += ` | Delay: ${e.delayMinutes}min`;
    if (e.deliveryStatus) line += ` | Delivery: ${e.deliveryStatus}`;
    if (e.feedbackSentId) line += ` | SentId: ${e.feedbackSentId}`;
    if (e.feedbackLink)   line += `\n  Link: ${e.feedbackLink}`;
    if (e.errorMessage)   line += `\n  ERROR: ${e.errorMessage}`;
    if (e.detail)         line += `\n  Detail: ${e.detail}`;

    return line;
  }

  private formatDateTimeDisplay(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
           `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  private formatDateTimeForFilename(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
           `_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}`;
  }
}
