import { Component, ElementRef, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { NgxPrinterService } from 'ngx-printer';
@Component({
  selector: 'acc-printcheck',
  templateUrl: './printcheck.component.html',
  styleUrls: ['./printcheck.component.scss']
})
export class PrintcheckComponent implements OnInit {
  @ViewChild('PrintTemplate')
  private PrintTemplateTpl: TemplateRef<any>;
  @ViewChild('LittleDummyComponent', { read: ElementRef })
  PrintComponent: ElementRef;
  constructor(private printerService: NgxPrinterService) { }

  ngOnInit(): void {
  }


  checkChanged() {
    this.printerService.printPreviewOnly = !this.printerService.printPreviewOnly;
  }

  printDiv() {
    this.printerService.printDiv('printDiv');
  }

  printTemplate() {
    this.printerService.printAngular(this.PrintTemplateTpl);
  }

  printWindowCurrent() {
    this.printerService.printCurrentWindow();
  }

  printTemplateCurrent() {
    this.printerService.printOpenWindow = false;
    this.printerService.printAngular(this.PrintTemplateTpl);
    this.printerService.printOpenWindow = true;
  }

  printImage() {
    this.printerService.printOpenWindow = true;
    this.printerService.printImg('assets/bratwurst.jpg');
  }

  printImage2() {
    const printContent = <HTMLImageElement>document.getElementById('imId2');
    this.printerService.printOpenWindow = true;
    this.printerService.printImg(printContent.src);
  }

  printImageCurrent() {
    this.printerService.printOpenWindow = false;
    this.printerService.printImg('assets/bratwurst.jpg');
  }

  printComponent() {
    this.printerService.printDiv('printDiv');
  }

  printItem(event) {
  }

  printItems() {
  }

  printItemsWithClass() {
  }

  printItemCurrent(event) {
  }

  printDivToCurrent() {
    this.printerService.printOpenWindow = false;
    this.printerService.printDiv('printDiv');
    this.printerService.printOpenWindow = true;
  }

  printHTMLElementToCurrent() {
    this.printerService.printOpenWindow = false;
    this.printerService.printHTMLElement(this.PrintComponent.nativeElement);
    this.printerService.printOpenWindow = true;
  }

  printHTMLElementToCurrentWithCustomCSS() {
    this.printerService.printOpenWindow = false;
    this.printerService.renderClass = 'current-window';
    this.printerService.printHTMLElement(this.PrintComponent.nativeElement);
    this.printerService.printOpenWindow = true;
    this.printerService.renderClass = 'default';
  }

  printerMarkerClicked() {
    alert('Print marker clicked');
  }
}