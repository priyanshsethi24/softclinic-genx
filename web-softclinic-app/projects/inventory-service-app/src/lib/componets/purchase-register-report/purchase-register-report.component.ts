import { DatePipe } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonDropdownModel, CommonMethod, CsvExportService, Filter, TableColumn, TableComponent } from 'pck-general-components';
import { filter } from 'rxjs/operators';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'invt-purchase-register-report',
  templateUrl: './purchase-register-report.component.html',
  styleUrls: ['./purchase-register-report.component.scss']
})
export class PurchaseRegisterReportComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  tableListName: string = "PurchaseRegisterReport";
  fromdate: any = new Date();
  todate: any = new Date();
  supplierId: string = '';
  itemId: string = '';
  voucherNo: string = '';

  constructor(public common: CommonMethod,
    private spinner: NgxSpinnerService,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService,
    private sharedService: SharedService) { }

  formGroup = new FormGroup({
    FormDate: new FormControl(""),
    ToDate: new FormControl("")
  });

  ngOnInit(): void {
    this.prepareDataSource();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromdate") {
      this.fromdate = datevalue;
    } else if (fieldName === "todate") {
      this.todate = datevalue;
    }
  }

  searchingbutton() {
    SwalLoaderUtility.showLoader();
    this.prepareDataSource();
  }

  clear() { }

  prepareDataSource() {
    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        this.ProcessDataMapping(filter).then((response: any) => {
          SwalLoaderUtility.hideLoader();
          resolve(response);
        })
      }).catch((reason) => {
        SwalLoaderUtility.hideLoader();
      })
    );
    this.tableComponent.refresh();
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.fromdate === undefined && this.todate === undefined) {
        this.fromdate = new Date(this.fromdate).toDateString();
        this.todate = new Date(this.todate).toDateString();
      }
      this.sharedService.getpurchaseRegisterReport(filter, this.datepipe.transform(this.fromdate, 'yyyy-MM-dd'), this.datepipe.transform(this.todate, 'yyyy-MM-dd'), this.supplierId, this.itemId, this.voucherNo).then((res: any) => {
        res.body.forEach(element => {
          element.voucherDate = this.datepipe.transform(element.voucherDate, this.common.dateTimepipeFormat);
          element.invoiceDate = this.datepipe.transform(element.invoiceDate, this.common.dateTimepipeFormat);
          element.expiryDate = this.datepipe.transform(element.expiryDate, this.common.datepipeFormat);
        })
        resolve(res);
      }, (error) => {
        reject(error);
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "itemName") {
      if (selectedColumn) this.itemId = selectedColumn.id;
      else this.itemId = "";
    }
    if (event.columnName === "supplierName") {
      if (selectedColumn) this.supplierId = selectedColumn.id;
      else this.supplierId = "";
    }
    if (event.columnName === "voucherNo") {
      if (selectedColumn) this.voucherNo = selectedColumn.id;
      else this.voucherNo = "";
    }
    this.tableComponent.refresh();
  }


  async ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        "PurchaseRegisterReport"
      );
    });
  }

  public infodetailColumns: TableColumn[] = [
    { label: "Item.ItemName", name: "itemName", orderBy: "itemName", isFilterAllowed: true, isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.GRNNO", name: "voucherNo", orderBy: "voucherNo", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.GrnDateTime", name: "voucherDate", orderBy: "voucherDate", isDefaultColumn: true, visible: true },
    { label: "AccSupplierItems.SupplierName", name: "supplierName", orderBy: "supplierName", isFilterAllowed: true, isDefaultColumn: true, visible: true },
    { label: "GstReports.InvoiceNo", name: "invoiceNo", orderBy: "invoiceNo", isDefaultColumn: true, visible: true },
    { label: "PharmacyReturn.InvoiceDateTime", name: "invoiceDate", orderBy: "invoiceDate", isDefaultColumn: true, visible: true },
    { label: "PORequisition.ItemCode", name: "itemCode", orderBy: "itemCode", isDefaultColumn: true, visible: true },
    { label: "Drug.DrugName", name: "drugName", orderBy: "drugName", isDefaultColumn: true, visible: true },
    { label: "currentStockSummary.ItemCategory", name: "itemCategory", orderBy: "itemCategory", isDefaultColumn: true, visible: true },
    { label: "Item.HSNCode", name: "hsnCode", orderBy: "hsnCode", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.BatchNo", name: "batchNo", orderBy: "batchNo", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.ExpiryDate", name: "expiryDate", orderBy: "expiryDate", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.Quantity", name: "quantity", orderBy: "quantity", isDefaultColumn: true, visible: true },
    { label: "PurchaseReturn.Rate", name: "rate", orderBy: "rate", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.TaxableAmt", name: "taxableAmount", orderBy: "taxableAmount", isDefaultColumn: true, visible: true },
    { label: "GstReports.CGST", name: "cgst", orderBy: "cgst", isDefaultColumn: true, visible: true },
    { label: "GstReports.SGST", name: "sgst", orderBy: "sgst", isDefaultColumn: true, visible: true },
    { label: "GstReports.IGCT", name: "igst", orderBy: "igst", isDefaultColumn: true, visible: true },
    { label: "GstReports.TotalTax", name: "totalTax", orderBy: "totalTax", isDefaultColumn: true, visible: true },
    { label: "PurchaseReturn.netAmount", name: "netAmount", orderBy: "netAmount", isDefaultColumn: true, visible: true }
  ];

}
