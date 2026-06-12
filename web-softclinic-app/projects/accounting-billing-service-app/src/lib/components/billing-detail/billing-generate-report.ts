generateReport(event: any) {
  if (this.tableComponent?.dataSource?.data?.length > 0) {
    const inv = this.tableComponent.dataSource.data[0];
    this.printinvoiceorder.invoiceData(inv.invoiceId, "A4", "PREVIEW", "BILL").then((res) => {
      if (res?.uiBodyHtml) {
        this.contentdata = res.uiBodyHtml;
        this.fileNameOfPdf = inv.inoviceCode + "-" + inv.firstName.replace(" ", "-") + "-" + new Date().getTime();
        this.ToUserMail = inv.emailId;
        this.defaultfooter = false;
        this.sharedService.getFacility(inv.facilityId).then((f) => {
          if (f?.base64FooterHead) this.footerImage = this.sanitizer.bypassSecurityTrustUrl(f.base64FooterHead);
        });
      }
    });
  }
}
