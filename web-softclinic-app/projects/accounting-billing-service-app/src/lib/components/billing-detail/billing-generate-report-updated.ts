  generateReport(event: any) {
    if (!this.tableComponent?.dataSource?.data?.length) {
      alert("No invoices to generate report");
      return;
    }
    const tableData = this.tableComponent.dataSource.data;
    const firstInv = tableData[0];
    this.defaultfooter = false;
    this.fileNameOfPdf = "Billing-Report-" + new Date().getTime();
    this.ToUserMail = firstInv.emailId;

    let html =
      '<table style="width:100%; border-collapse: collapse;"><thead><tr style="background-color: #f5f5f5;">';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Invoice</th>';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Date</th>';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Patient</th>';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Doctor</th>';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Amount</th>';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Tax</th>';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Discount</th>';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Net</th>';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Paid</th>';
    html += '<th style="border: 1px solid #ddd; padding: 8px;">Due</th>';
    html += "</tr></thead><tbody>";

    tableData.forEach((row) => {
      html +=
        '<tr><td style="border: 1px solid #ddd; padding: 8px;">' +
        (row.inoviceCode || "") +
        "</td>";
      html +=
        '<td style="border: 1px solid #ddd; padding: 8px;">' +
        (row.invoiceDateDisplay || "") +
        "</td>";
      html +=
        '<td style="border: 1px solid #ddd; padding: 8px;">' +
        (row.firstName || "") +
        "</td>";
      html +=
        '<td style="border: 1px solid #ddd; padding: 8px;">' +
        (row.doctorName || "") +
        "</td>";
      html +=
        '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' +
        (row.serviceAmount || "0") +
        "</td>";
      html +=
        '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' +
        (row.inoviceTax || "0") +
        "</td>";
      html +=
        '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' +
        (row.inoviceDiscount || "0") +
        "</td>";
      html +=
        '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' +
        (row.inoviceNetAmount || "0") +
        "</td>";
      html +=
        '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' +
        (row.inovicePaidAmount || "0") +
        "</td>";
      html +=
        '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' +
        (row.inoviceDueAmount || "0") +
        "</td></tr>";
    });

    const footerRow = this.calculateFooterRow(tableData);
    html += '<tfoot><tr style="background-color: #EEFAE6; color: #c52e2e; font-weight: bold;">';
    html += '<td style="border: 1px solid #ddd; padding: 8px;">Total</td>';
    html += '<td style="border: 1px solid #ddd; padding: 8px;"></td>';
    html += '<td style="border: 1px solid #ddd; padding: 8px;"></td>';
    html += '<td style="border: 1px solid #ddd; padding: 8px;"></td>';
    html += '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' + (footerRow.serviceAmount || "0") + '</td>';
    html += '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' + (footerRow.inoviceTax || "0") + '</td>';
    html += '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' + (footerRow.inoviceDiscount || "0") + '</td>';
    html += '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' + (footerRow.inoviceNetAmount || "0") + '</td>';
    html += '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' + (footerRow.inovicePaidAmount || "0") + '</td>';
    html += '<td style="border: 1px solid #ddd; padding: 8px; text-align: right;">' + (footerRow.inoviceDueAmount || "0") + '</td>';
    html += "</tr></tfoot>";
    html += "</tbody></table>";

    this.contentdata = html;
    this.sharedService.getFacility(firstInv.facilityId).then((facilityData) => {
      this.labHeader = this.buildFacilityHeader(facilityData);
      this.htmlHeaderData = this.labHeader;
      if (facilityData?.base64FooterHead)
        this.footerImage = this.sanitizer.bypassSecurityTrustUrl(
          facilityData.base64FooterHead
        );
    });
  }
