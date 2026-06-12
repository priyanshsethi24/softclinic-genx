import { Component, OnInit, Input, Output, EventEmitter } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { BillingService } from "../../../services/billing-service";
import { ReportPreviewService } from "../../../services/report-preview.service";
import { TableColumn } from "pck-general-components";

@Component({
  selector: "acc-report-preview",
  templateUrl: "./report-preview.component.html",
  styleUrls: ["./report-preview.component.scss"],
})
export class ReportPreviewComponent implements OnInit {
  @Input() tableData: any[] = [];
  @Input() contentdata: any;
  @Input() ToUserMail: string;
  @Input() fileNameOfPdf: string = "Invoice_Report.pdf";
  @Input() footerImage: any;
  @Input() footerApplication: boolean;
  @Input() htmlHeaderData: any;
  @Input() defaultfooter: any;
  @Output() closePreview = new EventEmitter<void>();

  invoiceId: string;

  isLoading: boolean = true;
  invoiceDetails: any[] = [];
  displayColumns: string[] = [];
  footerTotals: any = {
    totalTax: 0,
    totalDiscount: 0,
    totalAmount: 0,
    totalNet: 0,
    totalPaid: 0,
    totalDue: 0,
  };

  labelMap: { [key: string]: string } = {
    "mainBilling.Date": "Invoice Date",
    "mainBilling.patientname": "Patient Name",
    "mainBilling.doctorName": "Consultant",
    "mainBilling.Status": "Status",
    "AppointmentList.Mo": "Mobile",
    "Notification.RefDoctor": "Ref Doctor",
    "Billing.ServiceGroupName": "Service Name",
    "mainBilling.total": "Total",
    "mainBilling.Tax": "Tax",
    "mainBilling.Discount": "Discount",
    "mainBilling.Net": "Net",
    "mainBilling.Paid": "Paid",
    "mainBilling.Due": "Due",
  };

  infodetailColumns: TableColumn[] = [
    {
      label: "mainBilling.Date",
      name: "invoiceDateDisplay",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.patientname",
      name: "firstName",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.doctorName",
      name: "doctorName",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.ServiceGroupName",
      name: "serviceName",
      orderBy: "code",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Notification.RefDoctor",
      name: "referalName",
      orderBy: "code",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "mainBilling.total",
      name: "serviceAmount",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Discount",
      name: "inoviceDiscount",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Tax",
      name: "inoviceTax",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Net",
      name: "inoviceNetAmount",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Paid",
      name: "inovicePaidAmount",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Due",
      name: "inoviceDueAmount",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private billingService: BillingService,
    private reportPreviewService: ReportPreviewService
  ) {}

  ngOnInit(): void {
    this.displayColumns = this.infodetailColumns
      .filter((col) => col.visible)
      .map((col) => col.name);
    this.route.params.subscribe((params) => {
      this.invoiceId = params["invoiceId"];
      const storedData = this.reportPreviewService.getTableData();

      if (storedData && storedData.length > 0) {
        this.invoiceDetails = storedData;
        this.calculateFooterTotals();
        this.isLoading = false;
      }
    });
  }

  calculateFooterTotals(): void {
    this.footerTotals = {
      totalTax: 0,
      totalDiscount: 0,
      totalAmount: 0,
      totalNet: 0,
      totalPaid: 0,
      totalDue: 0,
    };

    this.invoiceDetails.forEach((row) => {
      console.log("row", row);

      this.footerTotals.totalTax += parseFloat(row.inoviceTaxFooter) || 0;
      this.footerTotals.totalDiscount +=
        parseFloat(row.inoviceDiscountFooter) || 0;
      this.footerTotals.totalAmount +=
        parseFloat(row.inoviceNetAmountFooter) || 0;
      this.footerTotals.totalNet += parseFloat(row.inoviceNetAmountFooter) || 0;
      this.footerTotals.totalPaid +=
        parseFloat(row.inovicePaidAmountFooter) || 0;
      this.footerTotals.totalDue += parseFloat(row.inoviceDueAmountFooter) || 0;
    });
  }

  getDisplayLabel(label: string): string {
    return this.labelMap[label] || label;
  }

  private getColumnClass(columnName: string): string {
    switch (columnName) {
      case "invoiceDateDisplay":
        return "col-date";
      case "firstName":
        return "col-patient";
      case "doctorName":
        return "col-doctor";
      case "serviceName":
        return "col-service";
      case "referalName":
        return "col-referral";
      case "mobileNo":
        return "col-mobile";
      case "serviceAmount":
        return "col-amount";
      case "inoviceDiscount":
        return "col-discount";
      case "inoviceTax":
        return "col-tax";
      case "inoviceNetAmount":
        return "col-net";
      case "inovicePaidAmount":
        return "col-paid";
      case "inoviceDueAmount":
        return "col-due";
      default:
        return "";
    }
  }

  downloadPDF(): void {
    const htmlContent = this.generatePDFHTML();
    const printWindow = window.open("", "", "height=600,width=1000");
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
  }

  private generatePDFHTML(): string {
    let html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; margin: 8px; }
            .header { text-align: center; margin-bottom: 10px; }
            .header h2 { margin: 5px 0; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 10px; }
            th, td { border: 1px solid #000; padding: 4px 3px; text-align: center; }
            th { background-color: #f0f0f0; font-weight: bold; }
            .footer-row { background-color: #EEFAE6; font-weight: bold; color: #c52e2e; }
            .text-right { text-align: right; }
            .col-date { width: 8%; }
            .col-patient { width: 11%; }
            .col-doctor { width: 9%; }
            .col-service { width: 18%; }
            .col-referral { width: 9%; }
            .col-amount { width: 7%; }
            .col-discount { width: 7%; }
            .col-tax { width: 7%; }
            .col-net { width: 7%; }
            .col-paid { width: 7%; }
            .col-due { width: 7%; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>Invoice List</h2>
          </div>
          <table>
            <thead>
              <tr>`;

    this.infodetailColumns.forEach((col) => {
      if (col.visible) {
        const colClass = this.getColumnClass(col.name);
        html += `<th class="${colClass}">${this.getDisplayLabel(
          col.label
        )}</th>`;
      }
    });

    html += `</tr>
            </thead>
            <tbody>`;

    this.invoiceDetails.forEach((row) => {
      html += `<tr>`;
      this.infodetailColumns.forEach((col) => {
        if (col.visible) {
          const value = row[col.name] || "";
          const isNumeric = [
            "serviceAmount",
            "inoviceDiscount",
            "inoviceTax",
            "inoviceNetAmount",
            "inovicePaidAmount",
            "inoviceDueAmount",
          ].includes(col.name);
          const colClass = this.getColumnClass(col.name);
          html += `<td class="${colClass} ${
            isNumeric ? "text-right" : ""
          }">${value}</td>`;
        }
      });
      html += `</tr>`;
    });

    html += `</tbody>
            <tfoot>
              <tr class="footer-row">`;

    this.infodetailColumns.forEach((col, index) => {
      if (col.visible) {
        let cellContent = "";
        if (index === 0) cellContent = "Total";
        else if (col.name === "inoviceTax")
          cellContent = this.footerTotals.totalTax.toFixed(2);
        else if (col.name === "inoviceDiscount")
          cellContent = this.footerTotals.totalDiscount.toFixed(2);
        else if (col.name === "serviceAmount")
          cellContent = this.footerTotals.totalAmount.toFixed(2);
        else if (col.name === "inoviceNetAmount")
          cellContent = this.footerTotals.totalNet.toFixed(2);
        else if (col.name === "inovicePaidAmount")
          cellContent = this.footerTotals.totalPaid.toFixed(2);
        else if (col.name === "inoviceDueAmount")
          cellContent = this.footerTotals.totalDue.toFixed(2);

        const isNumeric = [
          "serviceAmount",
          "inoviceDiscount",
          "inoviceTax",
          "inoviceNetAmount",
          "inovicePaidAmount",
          "inoviceDueAmount",
        ].includes(col.name);
        const colClass = this.getColumnClass(col.name);
        html += `<td class="${colClass} ${
          isNumeric ? "text-right" : ""
        }">${cellContent}</td>`;
      }
    });

    html += `</tr>
            </tfoot>
          </table>
        </body>
      </html>`;

    return html;
  }

  goBack(): void {
    this.closePreview.emit();
    this.router.navigate(["/accounts/mainbilling"]);
  }
}
