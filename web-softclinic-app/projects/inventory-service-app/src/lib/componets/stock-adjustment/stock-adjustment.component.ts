import { DatePipe } from "@angular/common";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  MatSelectComponent,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  SearchModel,
  StockAdjustmentModel,
} from "../../models/stock-adjustment-model";
import { SharedService } from "../../services/shared.service";
import { StockAjustmentService } from "../../services/stockadjustment-service";

@Component({
  selector: "invt-stock-adjustment",
  templateUrl: "./stock-adjustment.component.html",
  styleUrls: ["./stock-adjustment.component.css"],
})
export class StockAdjustmentComponent implements OnInit {
  @ViewChild("storelist", { static: false })
  public StoreComponent: MatSelectComponent;
  @ViewChild("documentstatus", { static: false })
  public DocumentComponent: MatSelectComponent;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Stock-Adjustment-list";
  item: StockAdjustmentModel = new StockAdjustmentModel();
  adjustmentData: any;
  employeeData: any;
  documentSourceData: any;
  documentStatusData: any;
  userId: any;
  configuarationData: any;
  timezoneData: any;
  facilityId: any;
  storeData: any;
  userData: any;

  itemSearch: SearchModel = new SearchModel();
  public sid: string;
  public did: string;
  public docSourceid: string;
  public aid: string;
  frmdt: any = new Date();
  todt: any = new Date();

  formGroup = new FormGroup({
    storeId: new FormControl(),
    documentStatus: new FormControl(null),
    documentSource: new FormControl(null),
    stockadjustedBy: new FormControl(null),
    fromdate: new FormControl(null),
    todate: new FormControl(null),
  });
  constructor(
    private router: Router,
    public stockAjustmentService: StockAjustmentService,
    public common: CommonMethod,
    private datePipe: DatePipe,
    private sharedService: SharedService
  ) { }

  async ngOnInit() {
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();
    this.itemSearch.documentStatus = "DOCUMENTAPPROVED";
    this.itemSearch.stockadjustedBy = this.common.getTokenValue("UserId");
    //this.BindMasterData();

    this.userId = this.common.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
        this.itemSearch.storeId = response.storeId;
      }
    }

    await this.sharedService
      .getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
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

    this.prepareDataSource();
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

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = "";
          this.stockAjustmentService
            .getAdjustmentData(
              filter,
              selectedId,
              this.sid,
              this.did,
              this.aid,
              this.docSourceid,
              this.frmdt,
              this.todt
            )
            .then((response: any) => {
              console.log(response);
              this.BindMasterData().then(() => {
                response.body.forEach((element: any) => {
                  const docstatus = this.documentStatusData.find(
                    (x) => x.id === element.documentStatus
                  );
                  if (docstatus) {
                    element.documentStatusName = docstatus.displayName;
                  }

                  const storeName = this.storeData.find(
                    (x) => x.id === element.storeId
                  );
                  if (storeName) {
                    element.storeName = storeName.displayName;
                  }

                  if (element.stockAdjustedBy) {
                    element.stockadjustedByName = this.employeeData.displayName;
                  }
                  /*const empName = this.userData.find(
                    (x) => x.id === element.stockAdjustedBy
                  );
                  if(empName) {
                    element.stockadjustedByName = empName.displayName;
                  }*/

                  if (this.facilityId) {
                    const offset = this.timezoneData.value.split(":");
                    const utcDateTime = new Date(element.documentDate);
                    const offsetHours = offset[0];
                    const offsetMinutes = offset[1];
                    const selectedTimeZoneDateTime = this.convertToTimeZone(
                      utcDateTime,
                      parseInt(offsetHours),
                      parseInt(offsetMinutes)
                    );
                    const formattedDateTime = this.datePipe.transform(
                      selectedTimeZoneDateTime,
                      this.common.dateTimepipeFormat
                    );
                    //const timeOnly = formattedDateTime.split(" ")[1] + " " + formattedDateTime.split(" ")[2];
                    element.documentDateShow = formattedDateTime;
                  } else {
                    element.documentDateShow = this.datePipe.transform(
                      new Date(element.documentDate),
                      this.common.dateTimepipeFormat
                    );
                  }
                });
                resolve(response);
              });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
    this.tableComponent.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.fetch_Enum_From_stockIssueMethod("AdjustmentType"),
        this.sharedService.getUser(this.itemSearch.stockadjustedBy),
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentSource"),
        //this.sharedService.getuserlist("name", "name", ""),
      ]).then(function (response: any) {
        //current.DocumentComponent.setDataSource(response[0]);
        current.documentStatusData = response[0];
        current.StoreComponent.setDataSource(response[1].value);
        current.storeData = response[1].value;
        current.adjustmentData = response[2];
        current.employeeData = response[3];
        current.itemSearch.stockadjustedByName =
          current.employeeData.displayName;
        current.documentSourceData = response[4];
        //current.userData = response[5];
        resolve();
      });
    });
  }

  onStoreSelection(event) {
    this.itemSearch.storeId = event;
  }

  onStatus(event) {
    this.itemSearch.documentStatus = event;
  }

  onTextValueChange(field) {
    this.itemSearch[field.text] = field.value;
  }

  onDateChange(event, fieldName) {
    if (fieldName === "fromdate") {
      this.itemSearch.fromDate = event;
    } else if (fieldName === "todate") {
      this.itemSearch.toDate = event;
    }
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "StockAdjustment.View",
      click: (row: any) => {
        this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "StockAdjustment.Edit",
      click: (row: any) => {
        //this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
    {
      icon: "edit",
      title: "StockAdjustment.Send",
      click: (row: any) => {
        //this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
    {
      icon: "edit",
      title: "StockAdjustment.Approve",
      click: (row: any) => {
        //this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
    {
      icon: "edit",
      title: "StockAdjustment.Reject",
      click: (row: any) => {
        //this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
  ];

  clearAll() {
    this.itemSearch = new SearchModel();
    this.sid = "";
    this.did = "";
    this.docSourceid = "";
    this.aid = "";
    this.todt = "";
    this.frmdt = "";
    this.tableComponent.refresh();
  }

  searchStockAdjustment(event) {
    this.sid = event.storeId;
    this.did = event.documentStatus;
    this.docSourceid = event.documentSource;
    this.aid = event.stockadjustedBy;
    this.todt = event.toDate;
    this.frmdt = event.fromDate;
    this.tableComponent.refresh();
  }

  redirectToView(row: StockAdjustmentModel) {
    this.router.navigate(["inventory/stockadjustment/edit/" + row.id]);
  }

  create() {
    this.router.navigate(["inventory/stockadjustment/create"]);
  }

  changeSource(event) {
    this.itemSearch.documentSource = event;
  }
}
