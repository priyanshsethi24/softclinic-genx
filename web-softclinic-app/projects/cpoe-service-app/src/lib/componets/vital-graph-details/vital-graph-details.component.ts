import { ChangeDetectorRef, Component, ElementRef, Input, OnChanges, OnInit, ViewChild } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { VitalColumn } from '../vital-detail-data/vital-detail-data.component';

import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/** One vital series for ngx-charts (plus key for selection / stable colors). */
export interface VitalChartSeriesRow {
  vitalKey: string;
  name: string;
  series: Array<{ name: string; value: number }>;
}

@Component({
  selector: 'cpoe-vital-graph-details',
  templateUrl: './vital-graph-details.component.html',
  styleUrls: ['./vital-graph-details.component.css']
})
export class VitalGraphDetailsComponent implements OnInit, OnChanges {
  @Input() patientName: string = '';
  @Input() admissionDate: string = '';
  @Input() selectedDate: string = '';
  @Input() timeSlots: string[] = [];
  @Input() vitalColumns: VitalColumn[] = [];
  /** Reactive-form rows raw values: each index corresponds to timeSlots index */
  @Input() rowValues: Array<Record<string, any>> = [];

  @ViewChild('exportArea', { static: false }) exportArea?: ElementRef;

  // ngx-charts configs
  showXAxis: boolean = true;
  showYAxis: boolean = true;
  gradient: boolean = false;
  /** Built-in ngx-charts legend is single-select; we use a custom multi-select legend instead */
  showLegend: boolean = false;
  showXAxisLabel: boolean = true;
  showYAxisLabel: boolean = true;
  legendTitle: string = '';
  schemeType: string = 'ordinal';

  chartColorScheme = {
    domain: [
      '#1E90FF', '#2FA4E7', '#775DD0', '#FEB019', '#EA728A',
      '#26A69A', '#FF7043', '#AB47BC', '#42A5F5', '#9CCC65',
      '#FFCA28', '#78909C', '#EC407A', '#5C6BC0', '#29B6F6',
      '#66BB6A', '#FFA726'
    ],
  };

  /** Maps each vital display name to a fixed color (stable when subset is shown). */
  chartCustomColors: Array<{ name: string; value: string }> = [];

  /** Full series list; selection filters `displayedChartResults`. */
  allChartResults: VitalChartSeriesRow[] = [];

  /** Subset passed to ngx-charts (selected vitals only). */
  displayedChartResults: Array<{ name: string; series: Array<{ name: string; value: number }> }> = [];

  /** Which vital keys are shown on the chart / included in PDF. */
  selectedVitalKeys = new Set<string>();

  /** While true, unselected legend rows are hidden so PDF only lists chosen vitals. */
  isPdfExporting = false;

  /** Disabled briefly during PDF capture so ngx-charts SVG finishes layout for html2canvas. */
  chartAnimations = true;

  /** Min chart height; grows with vital series count so the right legend stays vertical and fully visible in PDF */
  private readonly chartBaseWidth = 850;
  private readonly chartMinHeight = 380;
  private readonly legendRowApproxPx = 30;

  /**
   * Must stay a stable reference between rebuilds — a getter that returned a new [w,h] every change-detection
   * cycle caused ngx-charts to thrash and blocked PDF export.
   */
  chartView: [number, number] = [850, 380];

  constructor(
    public activeModal: NgbActiveModal,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.rebuildChart();
  }

  ngOnChanges(): void {
    this.rebuildChart();
  }

  private rebuildChart(): void {
    const vitals = this.vitalColumns || [];
    const rows = this.rowValues || [];
    const slots = this.timeSlots || [];

    if (!vitals.length || !slots.length) {
      this.allChartResults = [];
      this.displayedChartResults = [];
      this.chartCustomColors = [];
      this.selectedVitalKeys = new Set();
      this.updateChartViewSize();
      return;
    }

    this.allChartResults = vitals.map(v => {
      const series: Array<{ name: string; value: number }> = [];
      for (let i = 0; i < slots.length; i++) {
        const slotLabel = slots[i];
        const row = rows[i] || {};
        const raw = row[v.key];
        const value = raw == null ? NaN : Number(String(raw).trim());
        if (!isNaN(value)) {
          series.push({ name: slotLabel, value });
        }
      }
      return { vitalKey: v.key, name: v.displayLabel, series };
    });

    this.syncSelectionWithVitals(vitals);
    this.rebuildCustomColors();
    this.refreshDisplayedResults();
    this.updateChartViewSize();
  }

  private syncSelectionWithVitals(vitals: VitalColumn[]): void {
    const valid = new Set(vitals.map(v => v.key));
    const next = new Set<string>();
    for (const k of this.selectedVitalKeys) {
      if (valid.has(k)) {
        next.add(k);
      }
    }
    for (const v of vitals) {
      if (!next.has(v.key)) {
        next.add(v.key);
      }
    }
    if (next.size === 0 && vitals.length) {
      vitals.forEach(v => next.add(v.key));
    }
    this.selectedVitalKeys = next;
  }

  private rebuildCustomColors(): void {
    const palette = this.chartColorScheme.domain;
    this.chartCustomColors = this.allChartResults.map((r, i) => ({
      name: r.name,
      value: palette[i % palette.length]
    }));
  }

  private refreshDisplayedResults(): void {
    this.displayedChartResults = this.allChartResults
      .filter(r => this.selectedVitalKeys.has(r.vitalKey))
      .map(({ name, series }) => ({ name, series }));
  }

  isVitalSelected(vitalKey: string): boolean {
    return this.selectedVitalKeys.has(vitalKey);
  }

  colorForVital(vitalKey: string): string {
    const idx = this.allChartResults.findIndex(r => r.vitalKey === vitalKey);
    if (idx < 0) {
      return '#888';
    }
    const palette = this.chartColorScheme.domain;
    return palette[idx % palette.length];
  }

  toggleVital(vitalKey: string): void {
    const next = new Set(this.selectedVitalKeys);
    if (next.has(vitalKey)) {
      if (next.size <= 1) {
        return;
      }
      next.delete(vitalKey);
    } else {
      next.add(vitalKey);
    }
    this.selectedVitalKeys = next;
    this.refreshDisplayedResults();
    this.updateChartViewSize();
  }

  trackByVitalKey(_index: number, row: VitalChartSeriesRow): string {
    return row.vitalKey;
  }

  private updateChartViewSize(): void {
    const n = this.allChartResults.length;
    const legendNeeded = 52 + n * this.legendRowApproxPx;
    const h = Math.max(this.chartMinHeight, legendNeeded);
    if (this.chartView[0] !== this.chartBaseWidth || this.chartView[1] !== h) {
      this.chartView = [this.chartBaseWidth, h];
    }
  }

  /** Selected date shown in export / PDF header, e.g. "4 March 2026" (from yyyy-MM-dd input). */
  get formattedSelectedDate(): string {
    const d = this.parseDateInput(this.selectedDate);
    if (!d) {
      return (this.selectedDate && String(this.selectedDate).trim()) || '';
    }
    const day = d.getDate();
    const month = d.toLocaleString('en-GB', { month: 'long' });
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  }

  private parseDateInput(raw: string | null | undefined): Date | null {
    if (raw == null || !String(raw).trim()) {
      return null;
    }
    const s = String(raw).trim();
    const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (iso) {
      const y = +iso[1];
      const m = +iso[2] - 1;
      const day = +iso[3];
      const d = new Date(y, m, day);
      if (d.getFullYear() === y && d.getMonth() === m && d.getDate() === day) {
        return d;
      }
      return null;
    }
    const t = Date.parse(s);
    return isNaN(t) ? null : new Date(t);
  }

  /** File segment like "4_march_2026" for the download name. */
  private formatSelectedDateForFileName(raw: string): string {
    const d = this.parseDateInput(raw);
    if (!d) {
      return '';
    }
    const day = d.getDate();
    const month = d.toLocaleString('en-GB', { month: 'long' }).toLowerCase();
    const year = d.getFullYear();
    return `${day}_${month}_${year}`;
  }

  private sanitizeFileNamePart(name: string): string {
    const s = name
      .trim()
      .replace(/[\\/:*?"<>|]+/g, '')
      .replace(/\s+/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
    return s || 'VitalGraph';
  }

  private buildPdfFileName(): string {
    const nameSeg = this.sanitizeFileNamePart(this.patientName || 'VitalGraph');
    const dateSeg = this.formatSelectedDateForFileName(this.selectedDate);
    if (dateSeg) {
      return `${nameSeg}_${dateSeg}.pdf`;
    }
    return `${nameSeg}.pdf`;
  }

  /**
   * Let ngx-charts finish layout/SVG paint before html2canvas runs.
   * Do not use ApplicationRef.isStable — it can hang forever if the zone never goes stable (timers, polling).
   */
  private async waitForChartPaint(): Promise<void> {
    await new Promise<void>(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
    await new Promise<void>(resolve => setTimeout(resolve, 500));
  }

  /**
   * Centered Bootstrap modals set `transform` on `.modal-dialog`, which breaks html2canvas
   * bounds/clipping. Temporarily remove it for capture only.
   */
  private stripModalTransformForCapture(el: HTMLElement): { dialog: HTMLElement; prev: string } | null {
    const dialog = el.closest('.modal-dialog') as HTMLElement | null;
    if (!dialog) {
      return null;
    }
    const prev = dialog.style.transform;
    dialog.style.transform = 'none';
    return { dialog, prev };
  }

  private restoreModalTransform(state: { dialog: HTMLElement; prev: string } | null): void {
    if (!state) {
      return;
    }
    state.dialog.style.transform = state.prev;
  }

  async exportPdf(): Promise<void> {
    try {
      if (!this.exportArea) {
        return;
      }
      this.isPdfExporting = true;
      this.chartAnimations = false;
      this.cdr.detectChanges();
      await this.waitForChartPaint();

      const element = this.exportArea.nativeElement as HTMLElement;
      const stripped = this.stripModalTransformForCapture(element);

      const dpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
      const scale = Math.min(2.5, Math.max(2, dpr));

      let canvas: HTMLCanvasElement;
      try {
        canvas = await html2canvas(element, {
          scale,
          backgroundColor: '#ffffff',
          useCORS: true,
          logging: false,
          foreignObjectRendering: false,
          imageTimeout: 20000,
          scrollX: 0,
          scrollY: -window.scrollY,
          windowWidth: document.documentElement.offsetWidth,
          windowHeight: document.documentElement.offsetHeight
        });
      } finally {
        this.restoreModalTransform(stripped);
      }

      if (!canvas.width || !canvas.height) {
        return;
      }

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      if (!isFinite(imgHeight) || imgHeight <= 0) {
        return;
      }

      let heightLeft = imgHeight;
      let position = 0;
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(this.buildPdfFileName());
    } catch {
      // export failed
    } finally {
      this.isPdfExporting = false;
      this.chartAnimations = true;
      this.cdr.detectChanges();
    }
  }

  onCancel(): void {
    this.activeModal.dismiss();
  }
}
