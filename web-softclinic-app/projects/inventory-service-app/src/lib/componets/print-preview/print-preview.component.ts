import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'invt-print-preview',
  templateUrl: './print-preview.component.html',
  styleUrls: ['./print-preview.component.css']
})
export class PrintPreviewComponent implements OnChanges {
  @Input() data: any;
  @Input() content: any;
  @Input() onFormatChange: (format: string) => Promise<any>;
  base64String: string = '';
  @Output() selectedPrint = new EventEmitter<any>();
  @Output() formatChange = new EventEmitter<any>();
  selectedFormat = '';
  pdfSrc: SafeResourceUrl | null = null;

  constructor(
    public activeModal: NgbActiveModal,
    private sanitizer: DomSanitizer
  ) { }

  ngOnInit(): void {
    this.updatePdfView();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && changes['data'].currentValue) {
      this.updatePdfView();
    }
  }

  updatePdfView(): void {
    this.base64String = this.data?.base64String;
    this.selectedFormat = this.data?.format || 'LETTERHEAD';

    // Clear previous PDF first to force refresh
    this.pdfSrc = null;

    if (this.base64String) {
      this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(`data:text/html;base64,${this.base64String}`);
    }
  }

  onClose(): void {
    this.activeModal.dismiss('cancel');
  }

  onPrint(): void {
    this.activeModal.close({ action: 'print', format: this.selectedFormat, data: this.data });
  }

  onFormatChangeHandler(format: string) {
    if (this.onFormatChange && typeof this.onFormatChange === 'function') {
      this.onFormatChange(format);
    }
  }
}