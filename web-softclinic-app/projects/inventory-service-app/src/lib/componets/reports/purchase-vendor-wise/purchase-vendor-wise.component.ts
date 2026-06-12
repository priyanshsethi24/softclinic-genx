import { DatePipe } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonMethod, CsvExportService, Filter } from 'pck-general-components';
import { NgxSpinnerService } from 'ngx-spinner';
import { SharedService } from '../../../services/shared.service';

interface VendorGroup {
  supplierName: string;
  totalAmount: number;
  totalTax: number;
  totalQuantity: number;
  items: any[];
}

@Component({
  selector: 'invt-purchase-vendor-wise',
  templateUrl: './purchase-vendor-wise.component.html',
  styleUrls: ['./purchase-vendor-wise.component.css']
})
export class PurchaseVendorWiseComponent implements OnInit {
  @Input() public noDataFoundString: string = "No Records Found";

  fromdate: any = new Date();
  todate: any = new Date();
  supplierId: string = '';
  itemId: string = '';
  vendorGroups: VendorGroup[] = [];
  paginatedData: VendorGroup[] = [];
  expandedVendors: Set<string> = new Set();
  pageSize: number = 10;
  currentPage: number = 1;
  totalCount: number = 0;
  vendorList: any[] = [];
  selectedVendor: any = null;

  Math = Math;

  formGroup = new FormGroup({
    FormDate: new FormControl(""),
    ToDate: new FormControl(""),
    Vendor: new FormControl("")
  });

  constructor(
    public common: CommonMethod,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService,
    private sharedService: SharedService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.loadVendors();
    this.searchingbutton();
  }

  loadVendors() {
    this.sharedService.getVendorsSupplier('', 'id,name,displayName', true).then((res: any) => {
      if (res && res.value) {
        this.vendorList = res.value;
      } else {
        this.vendorList = res || [];
      }
      console.log('Vendor list loaded:', this.vendorList);
    }).catch(err => {
      console.error('Error loading vendors:', err);
      this.vendorList = [];
    });
  }

  onVendorChange(vendorId: any) {
    this.supplierId = vendorId || '';
    console.log('Vendor selected ID:', this.supplierId);
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromdate") this.fromdate = datevalue;
    else if (fieldName === "todate") this.todate = datevalue;
  }

  searchingbutton() {
    this.currentPage = 1;
    this.loadData();
  }

  private loadData() {
    this.spinner.show('POSummatyReportSpinner');
    const filter = new Filter();
    filter.page = this.currentPage;
    filter.perPage = this.pageSize;

    this.sharedService.getpurchaseRegisterReport(
      filter,
      this.datepipe.transform(this.fromdate, 'yyyy-MM-dd'),
      this.datepipe.transform(this.todate, 'yyyy-MM-dd'),
      this.supplierId,
      this.itemId,
      ''
    ).then((res: any) => {
      this.groupByVendor(res.body);
      this.totalCount = res.headers?.has('TotalCount') ? +res.headers.get('TotalCount') : res.body.length;
      this.spinner.hide('POSummatyReportSpinner');
    }).catch(() => this.spinner.hide('POSummatyReportSpinner'));
  }

  groupByVendor(data: any[]) {
    const grouped = data.reduce((acc, item) => {
      if (!acc[item.supplierName]) {
        acc[item.supplierName] = {
          supplierName: item.supplierName,
          totalAmount: 0,
          totalTax: 0,
          totalQuantity: 0,
          items: []
        };
      }
      acc[item.supplierName].items.push(item);
      acc[item.supplierName].totalAmount += item.netAmount;
      acc[item.supplierName].totalTax += item.totalTax;
      acc[item.supplierName].totalQuantity += item.quantity;
      return acc;
    }, {});

    this.vendorGroups = Object.values(grouped);
    this.paginatedData = this.vendorGroups;
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.loadData();
  }

  onPageSizeChange(size: number) {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadData();
  }

  toggleVendor(vendorName: string) {
    if (this.expandedVendors.has(vendorName)) {
      this.expandedVendors.delete(vendorName);
    } else {
      this.expandedVendors.add(vendorName);
    }
  }

  isExpanded(vendorName: string): boolean {
    return this.expandedVendors.has(vendorName);
  }

  async ExportCSV(event: any) {
    this.spinner.show('POSummatyReportSpinner');
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.totalCount > 0 ? this.totalCount : 999999;

    const res: any = await this.sharedService.getpurchaseRegisterReport(
      filter,
      this.datepipe.transform(this.fromdate, 'yyyy-MM-dd'),
      this.datepipe.transform(this.todate, 'yyyy-MM-dd'),
      this.supplierId,
      this.itemId,
      ''
    );
    
    if (res.body && res.body.length > 0) {
      const grouped = this.groupDataForExport(res.body);
      const columns = this.getColumns();
      const headers = columns.map(col => col.label);
      
      let csvContent = 'Purchase Vendor Wise Report\r\n';
      csvContent += headers.join(',') + '\r\n';
      
      grouped.forEach((vendor, index) => {
        if (index > 0) csvContent += '\r\n';
        csvContent += `Vendor: ${vendor.supplierName},Items: ${vendor.items.length},Total Qty: ${vendor.totalQuantity},Total Tax: ${vendor.totalTax.toFixed(2)},Total Amount: ${vendor.totalAmount.toFixed(2)}\r\n`;
        
        vendor.items.forEach(row => {
          const values = columns.map(col => {
            const value = row[col.name];
            return value != null ? value.toString().replace(/,/g, ' ') : '';
          });
          csvContent += values.join(',') + '\r\n';
        });
      });
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'PurchaseVendorWiseReport.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    this.spinner.hide('POSummatyReportSpinner');
  }

  groupDataForExport(data: any[]): VendorGroup[] {
    const grouped = data.reduce((acc, item) => {
      if (!acc[item.supplierName]) {
        acc[item.supplierName] = {
          supplierName: item.supplierName,
          totalAmount: 0,
          totalTax: 0,
          totalQuantity: 0,
          items: []
        };
      }
      acc[item.supplierName].items.push(item);
      acc[item.supplierName].totalAmount += parseFloat(item.netAmount) || 0;
      acc[item.supplierName].totalTax += parseFloat(item.totalTax) || 0;
      acc[item.supplierName].totalQuantity += parseFloat(item.quantity) || 0;
      return acc;
    }, {});
    return Object.values(grouped);
  }

  getColumns() {
    return [
      { label: "Voucher No", name: "voucherNo" },
      { label: "Supplier Name", name: "supplierName" },
      { label: "Invoice No", name: "invoiceNo" },
      { label: "Invoice Date", name: "invoiceDate" },
      { label: "Item Code", name: "itemCode" },
      { label: "Item Name", name: "itemName" },
      { label: "Item Category", name: "itemCategory" },
      { label: "HSN Code", name: "hsnCode" },
      { label: "Batch No", name: "batchNo" },
      { label: "Expiry Date", name: "expiryDate" },
      { label: "Quantity", name: "quantity" },
      { label: "Rate", name: "rate" },
      { label: "MRP", name: "mrp" },
      { label: "Taxable Amount", name: "taxableAmount" },
      { label: "CGST", name: "cgst" },
      { label: "SGST", name: "sgst" },
      { label: "IGST", name: "igst" },
      { label: "Total Tax", name: "totalTax" },
      { label: "Net Amount", name: "netAmount" },
      { label: "Payment Status", name: "paymentStatus" }
    ];
  }

  clear() {
    this.fromdate = new Date();
    this.todate = new Date();
    this.supplierId = '';
    this.itemId = '';
    this.selectedVendor = null;
    this.formGroup.controls['Vendor'].setValue(null);
    this.searchingbutton();
  }

  getTotalItems(): number {
    return this.vendorGroups.reduce((sum, vendor) => sum + vendor.items.length, 0);
  }

  getTotalQuantity(): number {
    return this.vendorGroups.reduce((sum, vendor) => sum + vendor.totalQuantity, 0);
  }

  getTotalTax(): number {
    return this.vendorGroups.reduce((sum, vendor) => sum + vendor.totalTax, 0);
  }

  getTotalAmount(): number {
    return this.vendorGroups.reduce((sum, vendor) => sum + vendor.totalAmount, 0);
  }
}
