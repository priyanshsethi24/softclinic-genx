import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'ipd-print-preview',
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

  isGrouped: boolean = true;
  @Output() groupChange = new EventEmitter<boolean>();

  onGroupChange(value: boolean) {
    this.isGrouped = value;
    this.groupChange.emit(value);
  }

  updatePdfView(): void {
    this.base64String = this.data?.base64String;
    this.selectedFormat = this.data?.format || 'LETTERHEAD';

    // Clear previous PDF first to force refresh
    this.pdfSrc = null;

    if (this.base64String) {
      this.pdfSrc = this.sanitizer.bypassSecurityTrustResourceUrl(`data:application/pdf;base64,${this.base64String}`);
    }
  }

  onClose(): void {
    this.activeModal.dismiss('cancel');
  }

  onPrint(): void {
    this.activeModal.close({ action: 'print', format: this.selectedFormat, isGrouped: this.isGrouped, data: this.data });
  }


  // @Input() content: string = '';
  // @Input() fileNameOfPdf: string = 'document';
  // @Input() isVisible: boolean = false;

  // @Output() onCloseClick = new EventEmitter<any>();
  // @Output() onPrintClick = new EventEmitter<any>();

  // selectedOption: string = 'print';
  // selectedFormat: string = 'plain';
  // multipleReportPerPage: boolean = false;

  // onOptionChange(option: string) {
  //   this.selectedOption = option;
  // }

  // onFormatChange(format: string) {
  //   this.selectedFormat = format;
  // }

  // onMultipleReportChange(event: any) {
  //   this.multipleReportPerPage = event.target.checked;
  // }

  // onPrint() {
  //   const printData = {
  //     option: this.selectedOption,
  //     format: this.selectedFormat,
  //     multipleReportPerPage: this.multipleReportPerPage,
  //     content: this.content
  //   };
  //   this.onPrintClick.emit(printData);
  // }

  // onClose() {
  //   this.onCloseClick.emit();
  // }
}