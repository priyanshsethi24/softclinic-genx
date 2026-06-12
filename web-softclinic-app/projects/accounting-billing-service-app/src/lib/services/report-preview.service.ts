import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ReportPreviewService {
  private readonly STORAGE_KEY = 'reportPreviewTableData';
  private readonly SELECTED_INVOICE_KEY = 'selectedInvoice';

  setTableData(data: any[]): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
  }

  getTableData(): any[] {
    const data = localStorage.getItem(this.STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  }

  clearTableData(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }

  setSelectedInvoice(invoice: any): void {
    localStorage.setItem(this.SELECTED_INVOICE_KEY, JSON.stringify(invoice));
  }

  getSelectedInvoice(): any {
    const invoice = localStorage.getItem(this.SELECTED_INVOICE_KEY);
    return invoice ? JSON.parse(invoice) : null;
  }

  clearSelectedInvoice(): void {
    localStorage.removeItem(this.SELECTED_INVOICE_KEY);
  }
}
