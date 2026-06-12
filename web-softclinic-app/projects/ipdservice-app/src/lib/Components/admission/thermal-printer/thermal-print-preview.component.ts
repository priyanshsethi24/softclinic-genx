import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ThermalPrintService } from './thermal-print.service';
import { DirectAdmissionService } from '../../../services/directadmission-service';

@Component({
  selector: 'app-thermal-print-preview',
  templateUrl: './thermal-print-preview.component.html',
  styleUrls: ['./thermal-print-preview.component.scss']
})
export class ThermalPrintPreviewComponent implements OnInit {
  @Input() rowData: any;
  @Input() userId: string;
  @Input() reportConfigData: any;
  @Input() thermalWidth: string = '80mm';
  thermalData: any = {};
  isLoading: boolean = true;
  dynamicFontSize: number = 12;
  dynamicMargin: number = 5;
  
  constructor(
    public activeModal: NgbActiveModal,
    private thermalPrintService: ThermalPrintService,
    private directAdmissionService: DirectAdmissionService
  ) {}
  
  ngOnInit() {
    this.applyDynamicSettings();
    this.loadThermalData();
  }

  applyDynamicSettings() {
    if (this.reportConfigData) {
      // Set thermal width from pageSize (convert to mm)
      if (this.reportConfigData.pageSize) {
        this.thermalWidth = this.reportConfigData.pageSize + 'mm';
      }
      
      // Set font size
      if (this.reportConfigData.fontSize) {
        this.dynamicFontSize = this.reportConfigData.fontSize;
      }
      
      // Set margin
      if (this.reportConfigData.margin) {
        this.dynamicMargin = this.reportConfigData.margin;
      }
      
      console.log('Applied dynamic settings:', {
        thermalWidth: this.thermalWidth,
        fontSize: this.dynamicFontSize,
        margin: this.dynamicMargin
      });
    }
  }

  onThermalWidthChange() {
    // Update the preview when width changes
    const thermalPaper = document.querySelector('.thermal-paper') as HTMLElement;
    if (thermalPaper) {
      // Use dynamic font size from user input
      thermalPaper.style.fontSize = this.dynamicFontSize + 'px';
      thermalPaper.style.padding = `${this.dynamicMargin}mm`;
      
      // Update table font sizes (slightly smaller than body)
      const tables = thermalPaper.querySelectorAll('table');
      tables.forEach(table => {
        (table as HTMLElement).style.fontSize = (this.dynamicFontSize - 1) + 'px';
      });
      
      // Update header font sizes (slightly larger than body)
      const headers = thermalPaper.querySelectorAll('.header, h1, h2, h3, h4, h5, h6');
      headers.forEach(header => {
        (header as HTMLElement).style.fontSize = (this.dynamicFontSize + 1) + 'px';
      });
    }
  }

  loadThermalData() {
    this.isLoading = true;
    this.directAdmissionService
      .pdfServiceGenerateRuningBilling(this.rowData.id, "THERMAL", "SAVE", this.userId)
      .then((response) => {
        this.thermalData = response;
        this.isLoading = false;
        console.log('Thermal Data:', this.thermalData);
      })
      .catch((error) => {
        console.error('Error loading thermal data:', error);
        this.isLoading = false;
      });
  }
  
  confirmPrint() {
    const content = document.querySelector('.thermal-paper')?.innerHTML || '';
    
    if (!content.trim()) {
      alert('No content available for printing');
      return;
    }
    
    console.log('Printing content:', content);
    this.thermalPrintService.printThermalFormat(content, this.thermalWidth, {
      fontSize: this.dynamicFontSize,
      margin: this.dynamicMargin
    });
    
    this.activeModal.close({
      format: 'thermal',
      content: content,
      rowData: this.rowData,
      thermalData: this.thermalData,
      thermalWidth: this.thermalWidth,
      fontSize: this.dynamicFontSize,
      margin: this.dynamicMargin
    });
  }
}