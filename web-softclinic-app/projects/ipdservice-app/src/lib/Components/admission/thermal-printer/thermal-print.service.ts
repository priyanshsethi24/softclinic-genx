import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThermalPrintService {

  constructor() { }

  // Method to adjust thermal print width dynamically
  adjustThermalWidth(width: string = '80mm'): string {
    const validWidths = ['58mm', '80mm', '110mm'];
    return validWidths.includes(width) ? width : '80mm';
  }

  // Method to get responsive font sizes based on width
  getResponsiveFontSizes(width: string) {
    const sizes = {
      '58mm': { body: '8px', table: '7px', header: '9px' },
      '80mm': { body: '10px', table: '9px', header: '10px' },
      '110mm': { body: '12px', table: '11px', header: '12px' }
    };
    return sizes[width] || sizes['80mm'];
  }

  printThermalFormat(content: string, thermalWidth: string = '80mm', dynamicSettings?: { fontSize?: number, margin?: number }) {
    const adjustedWidth = this.adjustThermalWidth(thermalWidth);

    try {
      const printWindow = window.open('', '_blank', `width=${adjustedWidth === '58mm' ? '220' : adjustedWidth === '110mm' ? '420' : '300'},height=600,scrollbars=yes,resizable=yes`);

      if (!printWindow) {
        this.fallbackPrint(content, adjustedWidth, dynamicSettings);
        return;
      }

      this.openPrintWindow(printWindow, content, adjustedWidth, dynamicSettings);
    } catch (error) {
      console.error('Print window error:', error);
      this.fallbackPrint(content, adjustedWidth, dynamicSettings);
    }
  }

  private openPrintWindow(printWindow: Window, content: string, adjustedWidth: string, dynamicSettings?: { fontSize?: number, margin?: number }) {
    console.log('Original content:', content);
    const cleanContent = this.formatThermalContent(content);
    console.log('Clean content:', cleanContent);

    // Use dynamic settings or fallback to default values
    const fontSize = dynamicSettings?.fontSize || (adjustedWidth === '58mm' ? 9 : adjustedWidth === '110mm' ? 14 : 12);
    const margin = dynamicSettings?.margin || 2;
    const tableFontSize = fontSize - 1;
    const headerFontSize = fontSize + 1;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=${adjustedWidth}">
        <title>Thermal Print - ${adjustedWidth}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: 'Courier New', monospace;
            font-size: ${fontSize}px;
            line-height: 1.1;
            width: ${adjustedWidth};
            margin: 0;
            padding: 0;
            background: white;
            overflow-wrap: break-word;
            word-wrap: break-word;
            word-break: break-word;
            overflow: auto;
          }
          .thermal-content {
            padding: ${margin}mm;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 1px 0;
            font-size: ${tableFontSize}px;
          }
          th, td {
            padding: 1px;
            text-align: left;
            font-size: ${tableFontSize}px;
            border: none;
            word-break: break-word;
            word-wrap: break-word;
            overflow-wrap: break-word;
            white-space: normal;
            max-width: 0;
          }
          th {
            font-weight: bold;
            border-bottom: 1px solid #000;
          }
          .header {
            text-align: center;
            margin-bottom: 3px;
            font-weight: bold;
            font-size: ${headerFontSize}px;
          }
          .services table {
            border: 1px solid #000;
          }
          .services th, .services td {
            border: 1px solid #000;
            padding: 1px;
            font-size: ${Math.max(tableFontSize - 2, 6)}px;
          }
          .totals {
            margin: 2px 0;
            font-weight: bold;
            font-size: ${Math.max(tableFontSize - 2, 6)}px;
          }
          .signatures {
            margin-top: 5px;
            border-top: 1px solid #000;
            padding-top: 2px;
            font-size: ${Math.max(tableFontSize - 3, 5)}px;
          }
          .patient-info table td:first-child {
            width: 40%;
            font-weight: bold;
          }
          .patient-info table td:last-child {
            width: 60%;
          }
          .signatures table td:first-child {
            width: 50%;
          }
          .signatures table td:last-child {
            width: 50%;
            text-align: right;
          }
          @media print {
            @page { 
              size: ${adjustedWidth} auto;
              margin: 0;
              -webkit-print-color-adjust: exact;
            }
            body { 
              width: ${adjustedWidth};
              max-width: ${adjustedWidth};
              margin: 0;
              padding: 0;
              font-size: ${fontSize}px;
              background: white;
            }
            .thermal-content {
              padding: ${margin}mm;
            }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="thermal-content">
          ${cleanContent}
        </div>
        </div>
        <div class="no-print" style="text-align: center; margin: 10px 0;">
          <button onclick="window.print();">Print</button>
          <button onclick="window.close();">Close</button>
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
  }

  private fallbackPrint(content: string, adjustedWidth: string, dynamicSettings?: { fontSize?: number, margin?: number }) {
    alert('Popup blocked. Please allow popups or copy the content manually.');
    console.log('Thermal print content:', content);

    const fontSize = dynamicSettings?.fontSize || 12;
    const margin = dynamicSettings?.margin || 20;

    // Create a temporary div to show content
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = content;
    tempDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      border: 2px solid #000;
      padding: ${margin}px;
      z-index: 10000;
      max-width: ${adjustedWidth};
      max-height: 80vh;
      overflow: auto;
      font-family: 'Courier New', monospace;
      font-size: ${fontSize}px;
    `;

    const closeBtn = document.createElement('button');
    closeBtn.textContent = 'Close';
    closeBtn.style.cssText = 'position: absolute; top: 5px; right: 5px;';
    closeBtn.onclick = () => document.body.removeChild(tempDiv);

    tempDiv.appendChild(closeBtn);
    document.body.appendChild(tempDiv);
  }

  testPrint() {
    const testContent = `
      <div class="thermal-receipt">
        <div class="header">Test Print</div>
        <div class="patient-info">
          <table>
            <tr><td><strong>Test:</strong></td><td>Working</td></tr>
          </table>
        </div>
      </div>
    `;
    this.printThermalFormat(testContent);
  }

  private formatThermalContent(content: string): string {
    if (!content) return '';

    let formatted = content;

    // Remove all inline styles but keep class attributes
    formatted = formatted.replace(/style="[^"]*"/g, '');

    // Ensure proper structure
    if (!formatted.includes('<div class="thermal-receipt">')) {
      formatted = `<div class="thermal-receipt">${formatted}</div>`;
    }

    return formatted;
  }
}