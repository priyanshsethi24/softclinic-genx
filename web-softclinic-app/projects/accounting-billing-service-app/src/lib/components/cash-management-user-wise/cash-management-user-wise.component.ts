import { DatePipe } from "@angular/common";
import { AfterViewInit, Component, HostListener, Input, OnInit, TemplateRef, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  ResourceTranslationService,
  TableColumn,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { CashManagementService } from "../../services/cash-management-service";
import { Router } from "@angular/router";
import { CashManagementModel } from "../../models/cash-management-model";
import moment from "moment";
import { FormControl, FormGroup } from "@angular/forms";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import jsPDF from "jspdf";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
@Component({
  selector: "acc-cash-management-user-wise",
  templateUrl: "./cash-management-user-wise.component.html",
  styleUrls: ["./cash-management-user-wise.component.css"],
})
export class CashManagementUserWiseComponent implements OnInit, AfterViewInit {
  @ViewChild("cashListTable", { static: false })
  private cashTableComponent: TableComponent;
  @ViewChild("operatorListTable", { static: false })
  private operatorTableComponent: TableComponent;
  @ViewChild("dailyOperatorListTable", { static: false })
  private dailyOperatorTableComponent: TableComponent;
  @ViewChild("detailModalContent", { static: true })
  detailModalContent: TemplateRef<any>;
  @Input()
  tableListName: string = "Cash-Management-User-Wise-list";

  isApiInProgress: boolean = false;
  public frmdt: string = "";
  public todt: string = "";
  itemSearch: CashManagementModel = new CashManagementModel();
  usersData: any = [];
  facilityData: any[] = [];
  selectedFacilityId: string = "";
  selectedReport: string = "cashManagementUserWise";
  selectedReportTitleKey: string = "SubMenu.CashManagementUserWise";
  reportOptions: any[] = [
    {
      id: "cashManagementUserWise",
      titleKey: "SubMenu.CashManagementUserWise",
      displayName: "Cash Management User Wise",
    },
    {
      id: "operatorwiseSummaryReceiptlist",
      titleKey: "SubMenu.OperatorwiseSummaryReceiptlist",
      displayName: "Operatorwise Summary Receiptlist",
    },
    {
      id: "dailyOperatorwiseReceiptlist",
      titleKey: "SubMenu.DailyOperatorwiseReceiptlist",
      displayName: "Daily Operatorwise Receiptlist",
    },
  ];
  cashTotals = {
    cashAmount: 0,
    chequeAmount: 0,
    cardAmount: 0,
    onlineAmount: 0,
    totalAmount: 0,
  };
  operatorTotals = {
    pharmacy: 0,
    outpatient: 0,
    directinvoice: 0,
    inpatient: 0,
    radiology: 0,
    laboratory: 0,
    homecare: 0,
    emergency: 0,
    total: 0,
  };
  dailyTotals = {
    totalAmount: 0,
  };
  detailRows: any[] = [];
  detailTotals = { totalAmount: 0 };
  selectedInvoiceById: string = "";
  selectedInvoiceByName: string = "";
  modalReference: NgbModalRef;

  formGroup = new FormGroup({
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
    report: new FormControl(null),
    facility: new FormControl(null),
  });

  constructor(
    public common: CommonMethod,
    public datepipe: DatePipe,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private cashManagementService: CashManagementService,
    private modalService: NgbModal,
    private router: Router,
    private csvexportservice: CsvExportService
  ) { }

  public operatorActionColumns: TableActionColumn[] = [
    {
      icon: "description",
      title: "Detail",
      click: (row: any) => {
        this.openDetailModal(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => !!row?.invoiceBy,
    },
  ];

  async ngOnInit(): Promise<void> {
    // this.sharedService.getuserlist("name", "name", "").then((response: any) => {
    //   this.usersData = response;
    // });

    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();
    await this.loadDefaultFacilityFromUserPreference();
    this.formGroup.controls["report"].setValue(this.selectedReport);
    this.loadFacilityData();

  }

  ngAfterViewInit(): void {
    this.prepareDataSource();
  }

  private async loadDefaultFacilityFromUserPreference(): Promise<void> {
    const userId = this.common.getTokenValue("UserId");
    if (!userId) {
      return;
    }

    try {
      const response = await this.sharedService.getSystemSetting(userId);
      this.selectedFacilityId = response?.facilityId || "";
      this.formGroup.controls["facility"].setValue(this.selectedFacilityId || null);
    } catch (error) {
      console.error("Error loading system settings:", error);
    }
  }

  private loadFacilityData() {
    this.sharedService.getfacilitylist("", "id,displayName").then((response: any) => {
      this.facilityData = response?.value || response || [];
    });
  }

  public prepareDataSource() {
    const table = this.getActiveTable();
    if (!table) {
      return;
    }

    table.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }

          this.isApiInProgress = true;

          SwalLoaderUtility.showLoader();
          this.ProcessDataMapping(filter).then((response: any) => {
            SwalLoaderUtility.hideLoader();
            this.isApiInProgress = false;
            resolve(response);
            this.bindActiveFooterRow();
          });
        })
    );
  }

  private bindActiveFooterRow() {
    const table = this.getActiveTable();
    if (!table) {
      return;
    }
    table.bindFooterRow(
      () =>
        new Promise((resolve) => {
          const data = table?.dataSource?.data || [];
          resolve(this.calculateFooterRowByReport(data));
        })
    );
  }

  private calculateFooterRowByReport(data: any[]) {
    if (this.selectedReport === "operatorwiseSummaryReceiptlist") {
      return {
        invoiceByName: "Total",
        pharmacy: this.operatorTotals.pharmacy,
        outpatient: this.operatorTotals.outpatient,
        directinvoice: this.operatorTotals.directinvoice,
        inpatient: this.operatorTotals.inpatient,
        radiology: this.operatorTotals.radiology,
        laboratory: this.operatorTotals.laboratory,
        homecare: this.operatorTotals.homecare,
        emergency: this.operatorTotals.emergency,
        total: this.operatorTotals.total,
      };
    }
    if (this.selectedReport === "dailyOperatorwiseReceiptlist") {
      return {
        invoiceByName: "Total",
        totalAmount: this.dailyTotals.totalAmount,
      };
    }
    return {
      date: "Total",
      cashAmount: this.cashTotals.cashAmount,
      chequeAmount: this.cashTotals.chequeAmount,
      cardAmount: this.cashTotals.cardAmount,
      onlineAmount: this.cashTotals.onlineAmount,
      totalAmount: this.cashTotals.totalAmount,
    };
  }

  private ProcessDataMapping(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      this.itemSearch.fromDate = moment(this.itemSearch.fromDate);
      this.itemSearch.toDate = moment(this.itemSearch.toDate);
      this.frmdt = new Date(this.itemSearch.fromDate).toDateString();
      this.todt = new Date(this.itemSearch.toDate).toDateString();

      if (this.selectedReport === "operatorwiseSummaryReceiptlist") {
        const fromDate = this.datepipe.transform(
          this.itemSearch.fromDate,
          "yyyy-MM-dd"
        );
        const toDate = this.datepipe.transform(
          this.itemSearch.toDate,
          "yyyy-MM-dd"
        );
        this.cashManagementService
          .getOperatorWiseSummary(
            this.selectedFacilityId || "",
            fromDate,
            toDate,
            filter,
            null
          )
          .then((operatorResponse: any) => {
            const rows =
              operatorResponse?.body ||
              operatorResponse?.data ||
              operatorResponse?.value ||
              operatorResponse;
            const data = Array.isArray(rows) ? rows : [];
            this.setOperatorTotals(data);
            resolve({
              body: data,
              headers: operatorResponse?.headers || { get: () => data.length },
            });
          });
        return;
      }

      if (this.selectedReport === "dailyOperatorwiseReceiptlist") {
        const fromDate = this.datepipe.transform(
          this.itemSearch.fromDate,
          "yyyy-MM-dd"
        );
        const toDate = this.datepipe.transform(
          this.itemSearch.toDate,
          "yyyy-MM-dd"
        );
        this.cashManagementService
          .getOperatorWiseSummaryDetail(
            this.selectedFacilityId || "",
            fromDate,
            toDate,
            filter
          )
          .then((dailyResponse: any) => {
            const rows =
              dailyResponse?.body ||
              dailyResponse?.data ||
              dailyResponse?.value ||
              dailyResponse;
            const formattedRows = Array.isArray(rows)
              ? rows.map((item: any) => ({
                ...item,
                invoiceDate: item?.invoiceDate
                  ? this.datepipe.transform(item.invoiceDate, "dd-MM-yyyy")
                  : item?.invoiceDate,
              }))
              : [];
            this.setDailyTotals(formattedRows);
            resolve({
              body: formattedRows,
              headers: dailyResponse?.headers || { get: () => formattedRows.length },
            });
          });
        return;
      }

      this.cashManagementService
        .getCashManagementUserWise(this.itemSearch)
        .then((response: any) => {
          if (response && response.length > 0) {
            var userIds = response.map((k) => k.userId);
            this.BindMasterData(userIds).then((user: any) => {
              response.forEach((element: any) => {
                element.date = this.datepipe.transform(
                  new Date(Date.parse(element.date)),
                  this.common.datepipeFormat
                );
                element.userName = this.usersData.find(
                  (x) => x.id === element.userId
                )?.name;
              });
              this.setCashTotals(response);
              resolve(response);
            });
          } else {
            this.setCashTotals([]);
            resolve([]);
          }
        });
    });
  }

  private BindMasterData(userIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getUserListDistinct(userIds),
      ]).then(function (response: any) {
        current.usersData = response[0];
        resolve();
      });
    });
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.itemSearch.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.itemSearch.toDate = datevalue;
    }
  }

  onReportChange(event: string) {
    this.selectedReport = event;
    this.formGroup.controls["report"].setValue(event);
    const selectedOption = this.reportOptions.find((x) => x.id === event);
    this.selectedReportTitleKey =
      selectedOption?.titleKey || "SubMenu.CashManagementUserWise";
    this.resetTotals();
    setTimeout(() => {
      this.prepareDataSource();
      this.getActiveTable()?.refresh();
    });
  }

  onFacilityChange(event: string) {
    this.selectedFacilityId = event || "";
    this.formGroup.controls["facility"].setValue(this.selectedFacilityId);
  }

  openDetailModal(row: any) {
    this.selectedInvoiceById = row?.invoiceBy || "";
    this.selectedInvoiceByName = row?.invoiceByName || "";
    SwalLoaderUtility.showLoader();
    this.loadOperatorDetailData().then(() => {
      SwalLoaderUtility.hideLoader();
      this.modalReference = this.modalService.open(this.detailModalContent, {
        size: "xl",
        backdrop: "static",
      });
    }).catch(() => {
      SwalLoaderUtility.hideLoader();
    });
  }

  closeDetailModal() {
    this.modalReference?.close();
  }

  private loadOperatorDetailData(): Promise<void> {
    return new Promise((resolve) => {
      const filter = new Filter();
      filter.page = 1;
      filter.perPage = 5000;
      const fromDate = this.datepipe.transform(this.itemSearch.fromDate, "yyyy-MM-dd");
      const toDate = this.datepipe.transform(this.itemSearch.toDate, "yyyy-MM-dd");
      this.cashManagementService
        .getOperatorWiseSummaryDetail(
          this.selectedFacilityId || "",
          fromDate,
          toDate,
          filter,
          this.selectedInvoiceById
        )
        .then((response: any) => {
          const rows = response?.body || response?.data || response?.value || response;
          this.detailRows = Array.isArray(rows)
            ? rows.map((item: any) => ({
              ...item,
              invoiceDate: item?.invoiceDate
                ? this.datepipe.transform(item.invoiceDate, "dd-MM-yyyy")
                : item?.invoiceDate,
            }))
            : [];
          this.detailTotals = {
            totalAmount: this.detailRows.reduce(
              (acc, row) => acc + Number(row?.totalAmount || 0),
              0
            ),
          };
          resolve();
        });
    });
  }

  exportDetailCSV() {
    SwalLoaderUtility.showLoader();
    const rows = [...this.detailRows];
    rows.push({
      invoiceByName: "Total",
      totalAmount: this.detailTotals.totalAmount,
    });
    this.csvexportservice.exportFileData(this.dailyOperatorWiseColumns, rows);
    SwalLoaderUtility.hideLoader();
  }

  exportDetailPdf() {
    SwalLoaderUtility.showLoader();
    const doc = new jsPDF("l", "mm", "a4");
    const facilityName = this.getSelectedFacilityName();
    const dateText = this.getPdfDateRangeText(this.itemSearch.fromDate, this.itemSearch.toDate);
    const reportLabel = `Daily Operatorwise Receiptlist - ${this.selectedInvoiceByName || "Detail"}`;
    const headerY = this.drawPdfHeader(doc, reportLabel, facilityName, dateText);
    const fields = [

      "invoiceDate",
      "patientName",
      "patientCode",
      "visitType",
      "status",
      "code",
      "totalAmount",
    ];
    const headers = [

      "Invoice Date",
      "Patient Name",
      "Patient Code",
      "Visit Type",
      "Status",
      "Code",
      "Total Amount",
    ];
    const lineHeight = 7;
    const pageHeight = 190;
    const left = 8;
    const right = doc.internal.pageSize.getWidth() - 8;
    const colWidth = (right - left) / headers.length;
    const y = this.renderDailyOperatorwiseGroupedPdf(
      doc,
      this.detailRows || [],
      headers,
      fields,
      headerY,
      lineHeight,
      pageHeight,
      left,
      right,
      colWidth,
      reportLabel,
      facilityName,
      dateText
    );
    const oldDaily = { ...this.dailyTotals };
    this.dailyTotals.totalAmount = this.detailTotals.totalAmount;
    this.drawPdfTotalRow(doc, fields, y, lineHeight);
    this.dailyTotals = oldDaily;
    doc.save(`operator-detail-${this.selectedInvoiceByName || "report"}.pdf`);
    SwalLoaderUtility.hideLoader();
  }

  ExportCSV(event: any) {
    SwalLoaderUtility.showLoader();
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.getActiveTable()?.totalCount || 0;
    this.ProcessDataMapping(filter).then((response: any) => {
      const dataToExport = response?.body || response || [];
      if (this.selectedReport === "operatorwiseSummaryReceiptlist") {
        const operatorCols = this.getOperatorWiseExportColumns(dataToExport);
        const exportRows = this.getCsvDataWithTotal(
          dataToExport,
          operatorCols
        );
        this.csvexportservice.exportFileData(operatorCols, exportRows);
      } else if (this.selectedReport === "dailyOperatorwiseReceiptlist") {
        const exportRows = this.getCsvDataWithTotal(dataToExport);
        this.csvexportservice.exportFileData(this.dailyOperatorWiseColumns, exportRows);
      } else {
        const exportRows = this.getCsvDataWithTotal(dataToExport);
        this.csvexportservice.exportFileData(this.infodetailColumns, exportRows);
      }
      SwalLoaderUtility.hideLoader();
    }).catch(() => {
      SwalLoaderUtility.hideLoader();
    });
  }

  /**
   * Drops operator-wise amount columns where every row value is 0 (Excel/PDF export).
   * Invoice By is always kept.
   */
  getOperatorWiseExportColumns(dataRows: any[]): TableColumn[] {
    const rows = Array.isArray(dataRows) ? dataRows : [];
    return this.operatorWiseColumns.filter((col) => {
      if (col.name === "invoiceByName") {
        return true;
      }
      if (!rows.length) {
        return true;
      }
      return rows.some((r) => Number(r?.[col.name] ?? 0) !== 0);
    });
  }

  private getCsvDataWithTotal(
    rows: any[],
    operatorExportColumns?: TableColumn[]
  ): any[] {
    const safeRows = Array.isArray(rows) ? [...rows] : [];

    if (this.selectedReport === "operatorwiseSummaryReceiptlist") {
      const cols =
        operatorExportColumns ||
        this.getOperatorWiseExportColumns(safeRows);
      const totalRow: any = { invoiceByName: "Total" };
      cols.forEach((c) => {
        if (c.name === "invoiceByName") {
          return;
        }
        const key = c.name as string;
        if (Object.prototype.hasOwnProperty.call(this.operatorTotals, key)) {
          totalRow[c.name] = (this.operatorTotals as any)[key];
        }
      });
      safeRows.push(totalRow);
      return safeRows;
    }

    if (this.selectedReport === "dailyOperatorwiseReceiptlist") {
      safeRows.push({
        invoiceByName: "Total",
        totalAmount: this.dailyTotals.totalAmount,
      });
      return safeRows;
    }

    safeRows.push({
      date: "Total",
      cashAmount: this.cashTotals.cashAmount,
      chequeAmount: this.cashTotals.chequeAmount,
      cardAmount: this.cashTotals.cardAmount,
      onlineAmount: this.cashTotals.onlineAmount,
      totalAmount: this.cashTotals.totalAmount,
    });
    return safeRows;
  }

  exportToPdf(event: any) {
    SwalLoaderUtility.showLoader();
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.getActiveTable()?.totalCount || 10;

    this.ProcessDataMapping(filter).then((response: any) => {
      const rows = response?.body || response || [];
      const safeRows = Array.isArray(rows) ? rows : [];
      const doc = new jsPDF("l", "mm", "a4");
      const reportLabel = this.reportOptions.find(
        (x) => x.id === this.selectedReport
      )?.displayName;
      const fromDate = this.itemSearch.fromDate;
      const toDate = this.itemSearch.toDate;
      const facilityName = this.getSelectedFacilityName();
      const dateText = this.getPdfDateRangeText(fromDate, toDate);

      const { headers, fields } = this.getPdfConfig(safeRows);
      const lineHeight = 7;
      const pageHeight = 190;
      const left = 8;
      const right = doc.internal.pageSize.getWidth() - 8;
      const tableWidth = right - left;
      const colWidth = tableWidth / Math.max(headers.length, 1);

      let y: number;
      if (this.selectedReport === "dailyOperatorwiseReceiptlist") {
        y = this.drawPdfHeader(doc, reportLabel || "Report", facilityName, dateText);
        y = this.renderDailyOperatorwiseGroupedPdf(
          doc,
          safeRows,
          headers,
          fields,
          y,
          lineHeight,
          pageHeight,
          left,
          right,
          colWidth,
          reportLabel || "Report",
          facilityName,
          dateText
        );
      } else {
        y = this.drawPdfHeader(
          doc,
          reportLabel || "Report",
          facilityName,
          dateText
        );
        doc.setFontSize(9);
        headers.forEach((header, index) => {
          doc.text(header, left + index * colWidth, y);
        });
        doc.line(left, y + 1, right, y + 1);
        y += lineHeight;
        safeRows.forEach((row) => {
          if (y > pageHeight) {
            doc.addPage();
            y = this.drawPdfHeader(
              doc,
              reportLabel || "Report",
              facilityName,
              dateText
            );
            headers.forEach((header, index) => {
              doc.text(header, left + index * colWidth, y);
            });
            doc.line(left, y + 1, right, y + 1);
            y += lineHeight;
          }
          fields.forEach((field, index) => {
            const value = row?.[field] != null ? String(row[field]) : "";
            const safeValue = value.length > 22 ? value.substring(0, 22) : value;
            doc.text(safeValue, left + index * colWidth, y);
          });
          y += lineHeight;
        });
      }

      this.drawPdfTotalRow(doc, fields, y, lineHeight);
      doc.save(`${this.selectedReport}.pdf`);
      SwalLoaderUtility.hideLoader();
    }).catch(() => {
      SwalLoaderUtility.hideLoader();
    });
  }

  /** Group daily rows by invoiceByName; PDF shows operator block + visit/status summary + collection per operator. */
  private renderDailyOperatorwiseGroupedPdf(
    doc: jsPDF,
    rows: any[],
    headers: string[],
    fields: string[],
    startY: number,
    lineHeight: number,
    pageHeight: number,
    left: number,
    right: number,
    colWidth: number,
    reportLabel: string,
    facilityName: string,
    dateText: string
  ): number {
    let y = startY;
    const groups = this.groupDailyRowsByInvoiceByName(rows);
    const operatorKeys = Array.from(groups.keys()).sort((a, b) =>
      a.localeCompare(b)
    );

    const drawMainHeader = () => {
      return this.drawPdfHeader(doc, reportLabel, facilityName, dateText);
    };

    const drawColumnHeader = () => {
      doc.setFontSize(9);
      headers.forEach((header, index) => {
        doc.text(header, left + index * colWidth, y);
      });
      doc.line(left, y + 1, right, y + 1);
      y += lineHeight;
    };

    const newPageWithHeader = () => {
      doc.addPage();
      y = drawMainHeader();
    };

    operatorKeys.forEach((operatorKey) => {
      const groupRows = groups.get(operatorKey) || [];
      if (y > pageHeight - 40) {
        newPageWithHeader();
      }

      doc.setFontSize(10);
      doc.setTextColor(0, 0, 139);
      doc.text(`Operator: ${operatorKey}`, left, y);
      doc.setTextColor(0, 0, 0);
      y += lineHeight + 1;

      if (y > pageHeight - 20) {
        newPageWithHeader();
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 139);
        doc.text(`Operator: ${operatorKey}`, left, y);
        doc.setTextColor(0, 0, 0);
        y += lineHeight + 1;
      }

      drawColumnHeader();

      groupRows.forEach((row) => {
        if (y > pageHeight) {
          newPageWithHeader();
          doc.setFontSize(10);
          doc.setTextColor(0, 0, 139);
          doc.text(`Operator: ${operatorKey} (cont.)`, left, y);
          doc.setTextColor(0, 0, 0);
          y += lineHeight + 1;
          drawColumnHeader();
        }
        fields.forEach((field, index) => {
          const value = row?.[field] != null ? String(row[field]) : "";
          const safeValue = value.length > 22 ? value.substring(0, 22) : value;
          doc.text(safeValue, left + index * colWidth, y);
        });
        y += lineHeight;
      });

      y += 2;
      doc.setFontSize(8);
      const summaries = this.buildDailyVisitTypeStatusSummary(groupRows);
      summaries.forEach((s) => {
        if (s.activeTotal > 0) {
          if (y > pageHeight) {
            newPageWithHeader();
          }
          doc.text(
            `${s.visitTypeLabel} Total Amount: ${s.activeTotal.toFixed(2)}`,
            left,
            y
          );
          y += lineHeight - 1;
        }
        if (s.refundTotal > 0) {
          if (y > pageHeight) {
            newPageWithHeader();
          }
          doc.text(
            `${s.visitTypeLabel} Total Refund: ${s.refundTotal.toFixed(2)}`,
            left,
            y
          );
          y += lineHeight - 1;
        }
      });
      const collection = groupRows.reduce(
        (acc, r) => acc + Number(r?.totalAmount || 0),
        0
      );
      if (y > pageHeight) {
        newPageWithHeader();
      }
      doc.setFontSize(9);
      doc.setTextColor(197, 46, 46);
      doc.text(
        `Invoice By Collection (${operatorKey}): ${collection.toFixed(2)}`,
        left,
        y
      );
      doc.setTextColor(0, 0, 0);
      y += lineHeight + 4;
    });

    return y;
  }

  private groupDailyRowsByInvoiceByName(rows: any[]): Map<string, any[]> {
    const map = new Map<string, any[]>();
    rows.forEach((row) => {
      const key = String(row?.invoiceByName ?? "").trim() || "(No Name)";
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key).push(row);
    });
    return map;
  }

  /** Per visit type: sum totalAmount where status is active vs not active (refund side). */
  private buildDailyVisitTypeStatusSummary(
    groupRows: any[]
  ): { visitTypeLabel: string; visitTypeKey: string; activeTotal: number; refundTotal: number }[] {
    const byVt = new Map<
      string,
      { activeTotal: number; refundTotal: number }
    >();
    groupRows.forEach((row) => {
      const vtKey = String(row?.visitType ?? "")
        .trim()
        .toUpperCase() || "OTHER";
      const amt = Number(row?.totalAmount || 0);
      if (!byVt.has(vtKey)) {
        byVt.set(vtKey, { activeTotal: 0, refundTotal: 0 });
      }
      const bucket = byVt.get(vtKey);
      if (this.isReceiptStatusActive(row?.status)) {
        bucket.activeTotal += amt;
      } else {
        bucket.refundTotal += Math.abs(amt);
      }
    });
    const keys = Array.from(byVt.keys()).sort();
    return keys.map((visitTypeKey) => {
      const b = byVt.get(visitTypeKey);
      return {
        visitTypeKey,
        visitTypeLabel: this.formatVisitTypeLabel(visitTypeKey),
        activeTotal: b.activeTotal,
        refundTotal: b.refundTotal,
      };
    });
  }

  private isReceiptStatusActive(status: any): boolean {
    const t = String(status ?? "")
      .trim()
      .toLowerCase();
    if (!t) {
      return true;
    }
    if (
      t.includes("inactive") ||
      t.includes("cancel") ||
      t.includes("void") ||
      t === "refund" ||
      t.includes("refund")
    ) {
      return false;
    }
    if (t === "active" || t.includes("active")) {
      return true;
    }
    return true;
  }

  private formatVisitTypeLabel(key: string): string {
    if (!key || key === "OTHER") {
      return "Other";
    }
    const lower = key.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }

  private drawPdfHeader(
    doc: jsPDF,
    reportTitle: string,
    facilityName: string,
    dateRange: string
  ): number {
    const centerX = doc.internal.pageSize.getWidth() / 2;
    doc.setFontSize(12);
    doc.text(facilityName || "-", centerX, 10, { align: "center" });
    doc.setFontSize(13);
    doc.text(reportTitle, centerX, 16, { align: "center" });
    doc.setFontSize(9);
    doc.text(dateRange || "-", centerX, 22, { align: "center" });
    doc.line(8, 24, doc.internal.pageSize.getWidth() - 8, 24);
    return 29;
  }

  private getSelectedFacilityName(): string {
    if (!this.selectedFacilityId) {
      return "";
    }
    const selected = this.facilityData.find((x) => x.id === this.selectedFacilityId);
    return selected?.displayName || "";
  }

  private drawPdfTotalRow(
    doc: jsPDF,
    fields: string[],
    currentY: number,
    lineHeight: number
  ) {
    const left = 8;
    const right = doc.internal.pageSize.getWidth() - 8;
    const pageHeight = 190;
    const tableWidth = right - left;
    const colWidth = tableWidth / Math.max(fields.length, 1);
    let y = currentY + 2;

    if (y > pageHeight) {
      doc.addPage();
      y = 20;
    }

    const totals = this.getPdfTotalsMap();
    doc.setFillColor(238, 250, 230);
    doc.rect(left, y - 4, tableWidth, 7, "F");
    doc.setTextColor(197, 46, 46);
    doc.setFontSize(9);

    fields.forEach((field, index) => {
      let value = "";
      if (index === 0) {
        value = "Total";
      } else if (totals[field] != null) {
        value = Number(totals[field]).toFixed(2);
      }
      doc.text(value, left + index * colWidth, y);
    });
    doc.setTextColor(0, 0, 0);
  }

  private getPdfTotalsMap(): any {
    if (this.selectedReport === "operatorwiseSummaryReceiptlist") {
      return { ...this.operatorTotals };
    }
    if (this.selectedReport === "dailyOperatorwiseReceiptlist") {
      return { totalAmount: this.dailyTotals.totalAmount };
    }
    return { ...this.cashTotals };
  }

  private getPdfDateRangeText(fromDate: any, toDate: any): string {
    const fromText = this.datepipe.transform(fromDate, "d MMMM yyyy") || "";
    const toText = this.datepipe.transform(toDate, "d MMMM yyyy") || "";
    if (!fromText && !toText) {
      return "";
    }
    if (fromText && toText && fromText === toText) {
      return fromText;
    }
    if (fromText && toText) {
      return `${fromText} - ${toText}`;
    }
    return fromText || toText;
  }

  private getPdfConfig(
    dataRows?: any[]
  ): { headers: string[]; fields: string[] } {
    if (this.selectedReport === "operatorwiseSummaryReceiptlist") {
      const cols = this.getOperatorWiseExportColumns(dataRows || []);
      return {
        headers: cols.map((c) =>
          this.translationService.translate(c.label)
        ),
        fields: cols.map((c) => c.name),
      };
    }

    return {
      headers: [

        "Invoice Date",
        "Patient Name",
        "Patient Code",
        "Visit Type",
        "Status",
        "Invoce No",
        "Total Amount",
      ],
      fields: [

        "invoiceDate",
        "patientName",
        "patientCode",
        "visitType",
        "status",
        "code",
        "totalAmount",
      ],
    };
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "CashManagement.Date",
      name: "date",
      orderBy: "date",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "CashManagement.UserId",
      name: "userName",
      orderBy: "userName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.CashAmount",
      name: "cashAmount",
      orderBy: "cashAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.ChequeAmount",
      name: "chequeAmount",
      orderBy: "chequeAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.CardAmount",
      name: "cardAmount",
      orderBy: "cardAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.OnlineAmount",
      name: "onlineAmount",
      orderBy: "onlineAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.Total",
      name: "totalAmount",
      orderBy: "totalAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
  ];

  public operatorWiseColumns: TableColumn[] = [
    {
      label: "Billing.InvoiceBy",
      name: "invoiceByName",
      orderBy: "invoiceByName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "SubMenu.Pharmacy",
      name: "pharmacy",
      orderBy: "pharmacy",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "NursingWorkBench.OutPatient",
      name: "outpatient",
      orderBy: "outpatient",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "WardManagement.DIRECTINVOICE",
      name: "directinvoice",
      orderBy: "directinvoice",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "NursingWorkBench.InPatient",
      name: "inpatient",
      orderBy: "inpatient",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Menu.Radiology",
      name: "radiology",
      orderBy: "radiology",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Menu.Laboratory",
      name: "laboratory",
      orderBy: "laboratory",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "WardManagement.HomeCare",
      name: "homecare",
      orderBy: "homecare",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "WardManagement.Emergency",
      name: "emergency",
      orderBy: "emergency",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.Total",
      name: "total",
      orderBy: "total",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
  ];

  public dailyOperatorWiseColumns: TableColumn[] = [
    {
      label: "IpdBilling.InvoiceBy",
      name: "invoiceByName",
      orderBy: "invoiceByName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Laboratory.InvoiceDate",
      name: "invoiceDate",
      orderBy: "invoiceDate",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "CashManagement.PatientName",
      name: "patientName",
      orderBy: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Receiptlist.PatientCrNo",
      name: "patientCode",
      orderBy: "patientCode",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Receiptlist.VisitType",
      name: "visitType",
      orderBy: "visitType",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "PatientCpoe.Status",
      name: "status",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "GstReports.InvoiceNo",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "IpdBilling.TotalAmount",
      name: "totalAmount",
      orderBy: "totalAmount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
  ];

  searchCashManagement(event) {
    this.getActiveTable()?.refresh();
  }

  clearAll() {
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();
    this.selectedFacilityId = "";
    this.formGroup.controls["facility"].setValue(null);
    this.resetTotals();
    this.getActiveTable()?.refresh();
  }

  private setCashTotals(rows: any[]) {
    this.cashTotals = rows.reduce(
      (acc: any, row: any) => {
        acc.cashAmount += Number(row?.cashAmount || 0);
        acc.chequeAmount += Number(row?.chequeAmount || 0);
        acc.cardAmount += Number(row?.cardAmount || 0);
        acc.onlineAmount += Number(row?.onlineAmount || 0);
        acc.totalAmount += Number(row?.totalAmount || 0);
        return acc;
      },
      {
        cashAmount: 0,
        chequeAmount: 0,
        cardAmount: 0,
        onlineAmount: 0,
        totalAmount: 0,
      }
    );
  }

  private setOperatorTotals(rows: any[]) {
    this.operatorTotals = rows.reduce(
      (acc: any, row: any) => {
        acc.pharmacy += Number(row?.pharmacy || 0);
        acc.outpatient += Number(row?.outpatient || 0);
        acc.directinvoice += Number(row?.directinvoice || 0);
        acc.inpatient += Number(row?.inpatient || 0);
        acc.radiology += Number(row?.radiology || 0);
        acc.laboratory += Number(row?.laboratory || 0);
        acc.homecare += Number(row?.homecare || 0);
        acc.emergency += Number(row?.emergency || 0);
        acc.total +=
          Number(row?.pharmacy || 0) +
          Number(row?.outpatient || 0) +
          Number(row?.directinvoice || 0) +
          Number(row?.inpatient || 0) +
          Number(row?.radiology || 0) +
          Number(row?.laboratory || 0) +
          Number(row?.homecare || 0) +
          Number(row?.emergency || 0);
        return acc;
      },
      {
        pharmacy: 0,
        outpatient: 0,
        directinvoice: 0,
        inpatient: 0,
        radiology: 0,
        laboratory: 0,
        homecare: 0,
        emergency: 0,
        total: 0,
      }
    );
  }

  private setDailyTotals(rows: any[]) {
    this.dailyTotals = {
      totalAmount: rows.reduce(
        (acc: number, row: any) => acc + Number(row?.totalAmount || 0),
        0
      ),
    };
  }

  private resetTotals() {
    this.setCashTotals([]);
    this.setOperatorTotals([]);
    this.setDailyTotals([]);
  }

  private getActiveTable(): TableComponent | undefined {
    if (this.selectedReport === "operatorwiseSummaryReceiptlist") {
      return this.operatorTableComponent;
    }
    if (this.selectedReport === "dailyOperatorwiseReceiptlist") {
      return this.dailyOperatorTableComponent;
    }
    return this.cashTableComponent;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.searchCashManagement(event);
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.clearAll();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }
}
