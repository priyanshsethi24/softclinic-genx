import { DatePipe } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import Swal from "sweetalert2";
import { CommonDropdownModel, CommonMethod, CsvExportService, Filter, TableColumn, TableComponent } from 'pck-general-components';
import { filter } from 'rxjs/operators';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { SharedService } from '../../services/shared.service';
import { SafeDateFormatter } from 'common-service-app';

@Component({
  selector: 'invt-sales-register-report',
  templateUrl: './sales-register-report.component.html',
  styleUrls: ['./sales-register-report.component.css']
})
export class SalesRegisterReportComponent implements OnInit {

  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  tableListName: string = "SaleRegisterReport";
  fromdate: any = new Date();
  todate: any = new Date();
  storeId: string = '';
  storeData: any = [];
  billNo: string = '';
  itemId: string = '';


  constructor(public common: CommonMethod,
    private spinner: NgxSpinnerService,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService,
    private sharedService: SharedService,
    private fb: FormBuilder
  ) { }

  formGroup: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.sharedService.getStoreList("", "").then((response: any) => {
      this.storeData = response.value;
      if (response.value?.length > 0)
        this.storeId = response.value[0].id;
      this.formGroup.controls["StoreId"].setValue(this.storeId ?? "", {
        emitEvent: false,
      });

      this.prepareDataSource();
      this.tableComponent.refresh();
    });
  }

  initForm() {
    this.formGroup = this.fb.group({
      FormDate: [''],
      ToDate: [''],
      StoreId: [''],
    });
    //    new FormGroup({
    //   FormDate: new FormControl(""),
    //   ToDate: new FormControl(""),
    //   StoreId: new FormControl("")
    // });
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromdate") {
      this.fromdate = datevalue;
    } else if (fieldName === "todate") {
      this.todate = datevalue;
    }
  }

  selectStoreChangeHandler(event: any) {
    this.storeId = event;
    this.formGroup.controls["StoreId"].setValue(this.storeId ?? "", {
      emitEvent: false,
    });
  }


  searchingbutton() {
    SwalLoaderUtility.showLoader();
    this.tableComponent.refresh();
  }

  clear() { }

  prepareDataSource() {
    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        this.ProcessDataMapping(filter).then((response: any) => {
          SwalLoaderUtility.hideLoader();
          resolve(response);
        }).catch((reason) => {
          SwalLoaderUtility.hideLoader();
          reject(reason);
        });
      })
    );
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.fromdate === undefined && this.todate === undefined) {
        this.fromdate = new Date(this.fromdate).toDateString();
        this.todate = new Date(this.todate).toDateString();
      }
      this.sharedService.getSaleRegisterReport(filter, this.datepipe.transform(this.fromdate, 'yyyy-MM-dd'), this.datepipe.transform(this.todate, 'yyyy-MM-dd'), this.storeId, this.billNo, this.itemId).then((res: any) => {
        res.body.forEach(element => {
          element.billDate = SafeDateFormatter.format(this.datepipe, element.billDate, this.common.dateTimepipeFormat);
          element.expiryDate = SafeDateFormatter.format(this.datepipe, element.expiryDate, this.common.dateTimepipeFormat);
        })
        resolve(res);
      }, (error) => {
        reject(error);
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "medicineName") {
      if (selectedColumn) this.itemId = selectedColumn.id;
      else this.itemId = "";
    }
    if (event.columnName === "billNo") {
      if (selectedColumn) this.billNo = selectedColumn.id;
      else this.billNo = "";
    }
    this.tableComponent.refresh();
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;

    this.ProcessDataMapping(filter).then((response: any) => {
      const dates: Date[] = (response.body || [])
        .map((x: any) => this.parseBillDate(x?.billDate))
        .filter((d: Date | null): d is Date => !!d && !isNaN(d.getTime()));

      const fileName = this.buildSalesRegisterFileName(dates);

      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        fileName
      );
    });
  }

  private buildSalesRegisterFileName(dates: Date[]): string {
    if (!dates.length) return "SalesRegisterReport_InvalidDate";

    const minDate = new Date(Math.min(...dates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...dates.map(d => d.getTime())));

    const minMonth = minDate.toLocaleString("en-US", { month: "short" });
    const maxMonth = maxDate.toLocaleString("en-US", { month: "short" });
    const minYear = minDate.getFullYear();
    const maxYear = maxDate.getFullYear();

    if (minYear === maxYear && minMonth === maxMonth) {
      return `SalesRegisterReport_${minMonth}_${minYear}`;
    }

    if (minYear === maxYear) {
      return `SalesRegisterReport_${minMonth}-${maxMonth}_${minYear}`;
    }

    return `SalesRegisterReport_${minMonth}_${minYear}-${maxMonth}_${maxYear}`;
  }


  getMonthName(dateValue: any): string {
    const date = this.parseBillDate(dateValue);
    if (!date) return "InvalidDate";

    return date.toLocaleString("en-US", { month: "short" });
  }

  private parseBillDate(dateValue: any): Date | null {
    if (!dateValue) return null;

    if (dateValue instanceof Date && !isNaN(dateValue.getTime())) return dateValue;

    const s = String(dateValue).trim();

    const isIso = /^\d{4}-\d{2}-\d{2}(T.*)?$/.test(s);
    if (isIso) {
      const isoDate = new Date(s);
      return isNaN(isoDate.getTime()) ? null : isoDate;
    }

    const parts = s.split(" ");
    if (parts.length < 2) return null;

    const [dmy, time, ampmRaw] = parts;
    const d = dmy.split("/");
    const t = time.split(":");

    if (d.length !== 3 || t.length !== 2) return null;

    const day = Number(d[0]);
    const month = Number(d[1]);
    const year = Number(d[2]);

    let hour = Number(t[0]);
    const minute = Number(t[1]);

    if ([day, month, year, hour, minute].some(n => Number.isNaN(n))) return null;

    if (ampmRaw) {
      const ampm = ampmRaw.toUpperCase();
      if (ampm === "PM" && hour < 12) hour += 12;
      if (ampm === "AM" && hour === 12) hour = 0;
    }

    const parsed = new Date(year, month - 1, day, hour, minute, 0, 0);
    return isNaN(parsed.getTime()) ? null : parsed;
  }


  public infodetailColumns: TableColumn[] = [
    { label: "BillingMain.BillNo", name: "billNo", orderBy: "billNo", isDefaultColumn: true, visible: true },
    { label: "Billing.BillDate", name: "billDate", orderBy: "billNo", isDefaultColumn: true, visible: true },
    { label: "mainBilling.patientname", name: "patientName", orderBy: "patientName", isDefaultColumn: true, visible: true },
    { label: "Common.CaseType", name: "caseType", orderBy: "caseType", isDefaultColumn: true, visible: true },
    { label: "Common.DoctorName", name: "doctorName", orderBy: "doctorName", isDefaultColumn: true, visible: true },
    { label: "Medicationdetails.MedicineName", name: "medicineName", orderBy: "medicineName", isDefaultColumn: true, visible: true },
    { label: "Item.HSNCode", name: "hsnCode", orderBy: "hsnCode", isDefaultColumn: true, visible: true },
    { label: "Medicationdetails.MedicineType", name: "medicineType", orderBy: "medicineType", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.BatchNo", name: "batchNo", orderBy: "batchNo", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.ExpiryDate", name: "expiryDate", orderBy: "expiryDate", isDefaultColumn: true, visible: true },
    { label: "DurationMaster.Qty", name: "qty", orderBy: "qty", isDefaultColumn: true, visible: true },
    { label: "StockExpiryReport.MRP", name: "mrp", orderBy: "mrp", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.DisplayNetAmount", name: "netAmount", orderBy: "netAmount", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.PriceOn", name: "priceOn", orderBy: "priceOn", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.PurchaseRate", name: "purchasePrice", orderBy: "purchasePrice", isDefaultColumn: true, visible: true },
    { label: "GoodsReceipt.PurchaseAmount", name: "purchaseAmount", orderBy: "purchaseAmount", isDefaultColumn: true, visible: true },
  ];

}
