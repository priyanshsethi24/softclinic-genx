import { Component, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { CommonMethod, CsvExportService, Filter, TableColumn, TableComponent } from 'pck-general-components';
import { SharedService } from '../../services/shared.service';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'invt-purchase-gst-report',
  templateUrl: './purchase-gst-report.component.html',
  styleUrls: ['./purchase-gst-report.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class PurchaseGstReportComponent implements OnInit {

  @ViewChild('listTable', { static: true }) private tableComponent: TableComponent;
  @Input()
  public noDataFoundString: string = "No Records Found";

  taxes: any[] = [];
  dynamicColumns: any[] = [];
  fromdate: any = new Date();
  todate: any = new Date();
  dataSource: any[] = [];
  totalCount: number = 0;
  pageSize: number = 10;
  currentPage: number = 1;
  isExportToCSV: boolean = false;
  displayedColumns: string[] = ['displayStoreId', 'reportType', 'transactionType', 'displayVendorName', 'displayStoreName', 'displayDocumentDate', 'netAmt'];

  constructor(
    public common: CommonMethod,
    private sharedservice: SharedService,
    private spinner: NgxSpinnerService,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService,

  ) { }

  formGroup = new FormGroup({
    FormDate: new FormControl(""),
    ToDate: new FormControl("")
  });


  async ngOnInit() {
    const tax = await this.sharedservice.gettaxs("", "id,name,displayName,taxPercentage");
    this.taxes = tax.value;
    this.generateDynamicColumns();
    this.bindSalesGstReport();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromdate") {
      this.fromdate = datevalue;
    } else if (fieldName === "todate") {
      this.todate = datevalue;
    }
  }

  searchingbutton() {

    this.bindSalesGstReport();
    //this.tableComponent.refresh();
  }

  clear() { }



  onPageChange(event: any) {
    this.currentPage = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.isExportToCSV = false;
    this.bindSalesGstReport();
  }


  generateDynamicColumns() {
    this.dynamicColumns = [];
    const dynamicColumnNames: string[] = [];

    // Sort taxes by percentage in ascending order
    const sortedTaxes = this.taxes.sort((a, b) => a.taxPercentage - b.taxPercentage);

    sortedTaxes.forEach((tax: any, index: number) => {
      const percentage = tax.taxPercentage;
      const cgstSgst = +percentage / 2;

      const columns = [
        { title: `${cgstSgst}% Base`, bind: `${cgstSgst}Base${index}` },
        { title: `${cgstSgst}% CGST`, bind: `${cgstSgst}CGST${index}` },
        { title: `${cgstSgst}% SGST`, bind: `${cgstSgst}SGST${index}` },
        { title: `0% IGST`, bind: `0IGST${index}` }
      ];

      this.dynamicColumns.push(...columns);
      dynamicColumnNames.push(...columns.map(col => col.bind));
    });

    this.displayedColumns = ['displayStoreId', 'reportType', 'transactionType', 'displayVendorName', 'displayStoreName', 'displayDocumentDate', ...dynamicColumnNames, 'netAmt'];
    console.log('dynamicColumns: ', this.dynamicColumns);
  }



  private bindSalesGstReport() {
    this.spinner.show('POSummatyReportSpinner');
    this.ProcessDataMapping(new Filter())
      .then((response: any) => {
        this.dataSource = response.body;
        this.totalCount = response.totalCount;
        this.spinner.hide('POSummatyReportSpinner');
      })
      .catch((error) => {
        this.spinner.hide('POSummatyReportSpinner');
        console.error('Error loading GST report data:', error);
      });
  }

  private ProcessDataMapping(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.isExportToCSV) {
        filter.page = this.currentPage;
        filter.perPage = this.pageSize;
      }

      const fromdate = this.datepipe.transform(this.fromdate, 'yyyy-MM-dd');
      const todate = this.datepipe.transform(this.todate, 'yyyy-MM-dd');

      this.sharedservice.PurchaseReportdata(filter, fromdate, todate).then(
        (response) => {


          const processedData = response.body.map(item => {
            item.originalBillDate = new Date(Date.parse(item.poDate));
            item.poDate = this.datepipe.transform(item.originalBillDate, this.common.datepipeFormat);

            // Map required display fields
            // item.displayStoreId = item.id;
            // item.reportType = 'GST Report';
            // item.transactionType = 'Purchase';
            item.pono = item.pono;
            item.supplierName = item.supplierName;
            item.supplierType = item.supplierType;
            item.storeName = item.storeName;
            item.gstinno = item.gstinno;
            item.netAmt = item.totalAmount;

            // Process slabs and map to dynamic columns - use same sorting as generateDynamicColumns
            const sortedTaxes = this.taxes.sort((a, b) => a.taxPercentage - b.taxPercentage);
            sortedTaxes.forEach((tax, taxIndex) => {
              const cgstSgst = tax.taxPercentage / 2;
              const matchingSlab = item.slabs?.find(slab => slab.taxRate === +tax.taxPercentage);

              if (matchingSlab) {
                item[`${cgstSgst}Base${taxIndex}`] = matchingSlab.baseAmount || 0;
                item[`${cgstSgst}CGST${taxIndex}`] = matchingSlab.cgstAmount || 0;
                item[`${cgstSgst}SGST${taxIndex}`] = matchingSlab.sgstAmount || 0;
              } else {
                item[`${cgstSgst}Base${taxIndex}`] = 0;
                item[`${cgstSgst}CGST${taxIndex}`] = 0;
                item[`${cgstSgst}SGST${taxIndex}`] = 0;
              }
              item[`0IGST${taxIndex}`] = 0; // IGST is 0 for CGST+SGST transactions
            });

            return item;
          }).sort((a, b) => b.originalBillDate.getTime() - a.originalBillDate.getTime());

          const totalCount = response.headers?.has('TotalCount') ? +response.headers.get('TotalCount') : processedData.length;
          resolve({ body: processedData, totalCount });
        })
        .catch((reason => {
          reject(reason);
        })
        )
    })
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    this.isExportToCSV = true;
    filter.page = 1;
    let response;
    filter.perPage = this.totalCount;
    response = await this.ProcessDataMapping(filter);

    // Combine static columns with dynamic GST columns, NetAmt at the end
    const dynamicCols = this.getDynamicExportColumns();
    const staticColumnsWithoutNetAmt = this.infodetailColumns.filter(col => col.name !== 'totalAmount');
    const netAmtColumn = this.infodetailColumns.find(col => col.name === 'totalAmount');
    const exportColumns = [...staticColumnsWithoutNetAmt, ...dynamicCols, netAmtColumn];

    // Custom CSV export to handle decimal point column names
    this.exportCustomCSV(exportColumns, response.body, 'Purchase GST Report');
  }

  private exportCustomCSV(columns: TableColumn[], data: any[], fileName: string) {
    // Create header row
    const headers = columns.map(col => col.label);

    // Create CSV content
    let csvContent = fileName + '\r\n';
    csvContent += headers.join(',') + '\r\n';

    // Add data rows
    data.forEach(row => {
      const values = columns.map(col => {
        const value = row[col.name];
        return value != null ? value.toString().replace(/,/g, ' ') : '';
      });
      csvContent += values.join(',') + '\r\n';
    });

    // Download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', fileName + '.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  private getDynamicExportColumns(): TableColumn[] {
    const dynamicExportColumns: TableColumn[] = [];

    // Sort taxes same as in generateDynamicColumns
    const sortedTaxes = this.taxes.sort((a, b) => a.taxPercentage - b.taxPercentage);

    sortedTaxes.forEach((tax, index) => {
      const cgstSgst = tax.taxPercentage / 2;

      dynamicExportColumns.push(
        {
          label: `${cgstSgst}% Base`,
          name: `${cgstSgst}Base${index}`,
          isFilterAllowed: false,
          isDefaultColumn: true,
          visible: true,
        },
        {
          label: `${cgstSgst}% CGST`,
          name: `${cgstSgst}CGST${index}`,
          isFilterAllowed: false,
          isDefaultColumn: true,
          visible: true,
        },
        {
          label: `${cgstSgst}% SGST`,
          name: `${cgstSgst}SGST${index}`,
          isFilterAllowed: false,
          isDefaultColumn: true,
          visible: true,
        },
        {
          label: `0% IGST`,
          name: `0IGST${index}`,
          isFilterAllowed: false,
          isDefaultColumn: true,
          visible: true,
        }
      );
    });

    return dynamicExportColumns;
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "PO NO",
      name: "pono",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PO Date",
      name: "poDate",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Supplier Type",
      name: "supplierType",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Supplier Name",
      name: "supplierName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Store Name",
      name: "storeName",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GSTIN NO",
      name: "gstinno",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },


    {
      label: "NetAmt",
      name: "totalAmount",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    }
  ];


}
