import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  MatSelectComponent,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import moment from "moment";
import { NgxSpinnerService } from "ngx-spinner";
import { HttpResponse } from "@angular/common/http";
import { DatePipe } from "@angular/common";

@Component({
  selector: "invt-itemledser",
  templateUrl: "./itemledser.component.html",
  styleUrls: ["./itemledser.component.css"],
})
export class ItemledserComponent implements OnInit {
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("ItemLegderTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Item-Ledger-list";
  @ViewChild("StoreDll") public StoreDLLComponent: MatSelectComponent;
  @ViewChild("ItemType") public ItemNameComponent: MatSelectComponent;
  @ViewChild("TransactionType")
  public TransactionTypeComponent: MatSelectComponent;

  item: any = {};
  StoreName: string;
  ItemName: any[] = [];
  TransactionName: any[] = [];
  fromDate: any = new Date();
  toDate: any = new Date();

  public frmdt: any;
  configuarationData: any;
  timezoneData: any;
  public todt: any;
  public fid: string;
  public storeid: string;
  public itemid: string = "";
  public transationType: string;
  selectedNameId: string = "";

  formGroup = new FormGroup({
    FacilityName: new FormControl("", Validators.required),
    Store: new FormControl("", Validators.required),
    ItemType: new FormControl("", Validators.required),
    TransationType: new FormControl("", Validators.required),
    FromDate: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required),
  });

  constructor(
    public commonmethod: CommonMethod,
    public sharedService: SharedService,
    private spinner: NgxSpinnerService,
    private datepipe: DatePipe,
    private csvexportservice: CsvExportService
  ) {}

  async ngOnInit() {
    this.item.fromDate = new Date();
    this.item.toDate = new Date();

    this.item.userId = this.commonmethod.getTokenValue("UserId");
    if (this.item.userId) {
      const response = await this.sharedService.getSystemSetting(
        this.item.userId
      );

      if (response) {
        this.item.facilityId = response.facilityId;
        const facilities = await this.getFacility();
        this.FacilityNameComponent.setDataSource(facilities);
        if (this.item.facilityId) {
          this.selectChangeHandler(this.item.facilityId);
        }
      }
    }

    await this.sharedService
      .getApplicationConfigurationList(
        "facilityId eq " + this.item.facilityId,
        "timezoneId"
      )
      .then(async (res) => {
        this.configuarationData = res;

        const timeZone = res.find((x) => x.TimezoneId);
        await this.sharedService
          .getTimeZoneData(timeZone.TimezoneId)
          .then((timezone) => {
            this.timezoneData = timezone;
          });
      });
  }

  convertToTimeZone(
    utcDateTime: Date,
    offsetHours: number,
    offsetMinutes: number
  ): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }

  getFacility(): Promise<any[]> {
    return new Promise((resolve) => {
      this.sharedService.getfacilitylist("", "").then((response: any) => {
        this.FacilityNameComponent.setDataSource(response.value);
        resolve(response.value);
      });
    });
  }

  selectChangeHandler(event) {
    this.item.facilityId = event;
    this.prepareWidgets();
  }
  selectStoreChange(event) {}

  // selectItemTypeChange(event) { }

  selectTransationTypeChange(event) {
    console.log("transactiontype", event.name);
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;

    if (event.columnName === "itemName") {
      if (selectedColumn) this.itemid = selectedColumn.id;
      else this.itemid = "";
    }

    this.tableComponent.refresh();
  }

  private prepareWidgets() {
    this.sharedService
      .getstoreName(this.item.facilityId)
      .then((response: any) => {
        this.StoreName = response;
      });

    // this.sharedService.getAllItemName()
    //   .then((response: any[]) => {
    //     this.ItemName = this.getDistinctItemNames(response);
    //   });

    this.sharedService
      .getTransacsionName(this.item.facilityId)
      .then((response: any) => {
        this.TransactionName = this.getDistinctTransactions(response);
      });
  }

  getDistinctTransactions(transactions: any[]): any[] {
    const uniqueTypes = new Map(); // Using Map to store unique values
    return transactions.filter((transaction) => {
      if (!uniqueTypes.has(transaction.transactionType)) {
        uniqueTypes.set(transaction.transactionType, true);
        return true;
      }
      return false;
    });
  }

  private getDistinctItemNames(items: any[]): any[] {
    const uniqueItems = [];
    const itemSet = new Set();

    items.forEach((item) => {
      if (!itemSet.has(item.displayName)) {
        // Ensure 'displayName' is the key used
        itemSet.add(item.displayName);
        uniqueItems.push(item);
      }
    });

    return uniqueItems;
  }

  onDateChange(datevalue, fieldName) {
    const formattedDate = new Date(datevalue).toISOString().split("T")[0]; // Format as 'YYYY-MM-DD'
    if (fieldName === "FromDate") this.item.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.item.toDate = datevalue;
    }
  }

  searchOPD() {
    this.frmdt = moment(
      this.formGroup.controls["FromDate"].value,
      "DD/MM/YYYY"
    ).format("YYYY-MM-DD");
    this.todt = moment(
      this.formGroup.controls["ToDate"].value,
      "DD/MM/YYYY"
    ).format("YYYY-MM-DD");
    this.fid = this.formGroup.controls["FacilityName"].value;
    this.storeid = this.formGroup.controls["Store"].value;
    this.transationType = this.formGroup.controls["TransationType"].value;

    this.prepareDataSource();
  }
  clearOPD() {}

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    const response = await this.ProcessDataMapping(filter);
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      response.body,
      "",
      "Item Ledger Details"
    );
  }

  prepareDataSource(): void {
    this.spinner.show("ItemLedgerSpinner");
    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("ItemLedgerSpinner");
              resolve(response);
            })
            .catch((error) => {
              console.error("Error fetching data:", error);
              this.spinner.hide("ItemLedgerSpinner");
              reject(error);
            });
        })
    );

    this.tableComponent.refresh();
  }

  ProcessDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      this.sharedService
        .Itemledgentdata(
          filter,
          this.frmdt,
          this.todt,
          this.transationType,
          this.fid,
          this.storeid,
          this.itemid
        )
        .then((response: HttpResponse<any>) => {
          const transformedData = {
            ...response,
            body: response.body.map(this.transformServiceGroupData.bind(this)),
          };
          resolve(transformedData);
        })
        .catch((error) => {
          console.error("Error fetching service group data:", error);
          reject(error);
        });
    });
  }

  transformServiceGroupData(item: any): any {
    let transactionDate;

    if (this.item.facilityId) {
      const offset = this.timezoneData.value.split(":");
      const utcDateTime = new Date(item.transactionDate);
      const offsetHours = offset[0];
      const offsetMinutes = offset[1];
      const selectedTimeZoneDateTime = this.convertToTimeZone(
        utcDateTime,
        parseInt(offsetHours),
        parseInt(offsetMinutes)
      );
      transactionDate = this.datepipe.transform(
        selectedTimeZoneDateTime,
        this.commonmethod.dateTimepipeFormat
      );
    } else {
      transactionDate = this.datepipe.transform(
        new Date(item.transactionDate),
        this.commonmethod.dateTimepipeFormat
      );
    }

    return {
      transactionDate: transactionDate,
      patientCRNo: item.patientCRNo,
      patientName: item.patientName,
      storeName: item.storeName,
      itemName: item.itemName,
      facilityName: item.facilityName,
      transactionType: item.transactionType,
      vendorName: item.vendorName,
      uomName: item.uomName,
      transactionQty: item.transactionQty,
      rate: item.rate,
      amount: item.amount,
      wtavgCost: item.wtavgCost,
    };
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "GstReports.TransactionDate",
      name: "transactionDate",
      orderBy: "transactionDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Pharmacy.PatientCRNO",
      name: "patientCRNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.StoreName",
      name: "storeName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyReturn.ItemName",
      name: "itemName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Facility.FacilityName",
      name: "facilityName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.TransactionType",
      name: "transactionType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Commissions.VendorName",
      name: "vendorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyReturn.UOMName",
      name: "uomName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyReturn.TransactionQty",
      name: "transactionQty",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseReturn.Rate",
      name: "rate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseReturn.wtavgCost",
      name: "wtavgCost",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PurchaseReturn.Amount",
      name: "amount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
