import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import jsbarcodeModule from 'jsbarcode';
const JsBarcode = (jsbarcodeModule as any).default ?? jsbarcodeModule;

@Component({
  selector: 'acc-barcode',
  templateUrl: './barcode.component.html',
  styleUrls: ['./barcode.component.scss']
})
export class BarcodeComponent implements OnInit {

  @ViewChild('barcode', { static: true })
  private barcode!: ElementRef;
  elementType = 'svg';
  value = 'someValue12340987';
  format = 'CODE128';
  lineColor = '#000000';
  width = 1;
  height = 50;
  displayValue = true;
  fontOptions = '';
  font = 'monospace';
  textAlign = 'center';
  textPosition = 'bottom';
  textMargin = 2;
  fontSize = 12;
  background = '#ffffff';
  margin = 10;
  marginTop = 10;
  marginBottom = 10;
  marginLeft = 10;
  marginRight = 10;
  @Input() barname = "1234567890123456789012345";
  @Input() barcodeformat = "CODE128";
  @Input() lineColorCode = "#000000";
  @Input() codeWith = 1;
  @Input() codeHeight = 35;
  @Input() displaybarcodeValue = false;
  displaybarcode: boolean;
  imgURL: string;

  constructor() { }

  ngOnInit(): void {
    this.generateBarcode();
  }

  generateBarcode(barcodeVal?: any) {
    if(barcodeVal) {
      this.barname = barcodeVal.toString().trim();
    }
    if(this.barname == "") {
      this.displaybarcode = false;
    } else {
      this.displaybarcode = true;
      JsBarcode(this.barcode.nativeElement, this.barname, {
        format: this.barcodeformat,
        lineColor: this.lineColorCode,
        width: this.codeWith,
        height: this.codeHeight,
        displayValue: this.displaybarcodeValue,
        fontSize: 10
      });

      var svg = this.barcode.nativeElement;
      var xml = new XMLSerializer().serializeToString(svg);
      var base64 = 'data:image/svg+xml;base64,' + btoa(xml);
      this.imgURL = base64;
      // JsBarcode("#barcode")
      //   .options({ font: "OCR-B" }) // Will affect all barcodes
      //   .EAN13("1234567890128", { fontSize: 12, textMargin: 0 })
      //   .blank(20) // Create space between the barcodes
      //   .EAN5("12345", { height: 35, textPosition: "top", fontSize: 12, marginTop: 15 })
      //   .render();

    }
  }

  setbarcodeValue(barcodeValue: string) {
    if(barcodeValue) {
      JsBarcode(this.barcode.nativeElement, barcodeValue, {
        format: 'CODE128',
      });
    }
  }

  get values(): string[] {
    return this.value.split('\n');
  }

}
