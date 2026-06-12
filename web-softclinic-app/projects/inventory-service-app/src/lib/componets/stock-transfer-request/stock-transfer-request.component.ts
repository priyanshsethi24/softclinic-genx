import { DatePipe } from "@angular/common";
import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { StockTransferRequestModel } from "../../models/stock-transfer-request-model";
import { StockTransferRequestService } from "../../services/stocktransferrequest-service";
import { FormControl, FormGroup } from "@angular/forms";
import { faFilter } from "@fortawesome/free-solid-svg-icons";

@Component({
  selector: "invt-stock-transfer-request",
  templateUrl: "./stock-transfer-request.component.html",
  styleUrls: ["./stock-transfer-request.component.css"],
})
export class StockTransferRequestComponent implements OnInit {
  @Input() tableListName: string = "Stock-Transfer-Request-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  item: StockTransferRequestModel = new StockTransferRequestModel();

  faFilter = faFilter;
  documentStatusData: any;
  storeData: any;
  userData: any;
  userinfo: string;
  facilityId: string;
  timezoneData: any;
  timeZone: any;
  configuarationData: any;
  showFilter: boolean = false;
  fromdate: any = "";
  todate: any = "";
  storeId: any = "";
  documentStatus: string = "";
  formGroup = new FormGroup({
    fromdate: new FormControl(null),
    todate: new FormControl(null),
    storeId: new FormControl(null),
    documentStatus: new FormControl(null),
  });

  constructor(
    private router: Router,
    public common: CommonMethod,
    public stockTransferRequestService: StockTransferRequestService,
    private datePipe: DatePipe,
    private _router: Router,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService
  ) { }

  async ngOnInit() {
    this.userinfo = this.common.getTokenValue("UserId");
    //this.BindMasterData();
    this.prepareDataSource();
    if (this.userinfo) {
      const response = await this.sharedService.getSystemSetting(this.userinfo);

      if (response) {
        this.facilityId = response.facilityId;
      }
    }

    if (this.facilityId) {
      await this.timezone();
    }
  }

  async timezone() {
    try {
      if (!this.facilityId) {
        console.error("facilityId is not available");
        return;
      }
      const res = await this.sharedService.getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
        "timezoneId"
      );
      this.configuarationData = res;

      this.timeZone = this.configuarationData.find((x) => x.TimezoneId);
      if (this.timeZone) {
        this.timezoneData = await this.sharedService.getTimeZoneData(
          this.timeZone.TimezoneId
        );
      }

      console.log("Timezone data:", this.timezoneData);
    } catch (error) {
      console.error("Error in timezone function:", error);
    }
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
          filter.direction = "desc";
          const selectedId = "";
          this.stockTransferRequestService
            .getTransferData(
              filter,
              this.fromdate,
              this.todate,
              this.storeId,
              this.documentStatus,
              selectedId
            )
            .then((response: any) => {
              var userids =
                response.body.length > 0
                  ? response.body.map((x) => x.requestedBy)
                  : ["00000000-0000-0000-0000-000000000000"];
              this.BindMasterData(userids).then((mainresponse) => {
                response.body.forEach((element: any) => {
                  const docstatus = this.documentStatusData.find(
                    (x) => x.id === element.documentStatus
                  );
                  if (docstatus) {
                    element.documentStatusName = docstatus.displayName;
                  }

                  const storeName = this.storeData.find(
                    (x) => x.id === element.sourceStore
                  );
                  const descstoreName = this.storeData.find(
                    (x) => x.id === element.destinationStore
                  );
                  if (storeName) {
                    element.sourceStoreName = storeName.displayName;
                    element.destinationStoreName = descstoreName.displayName;
                  }

                  const userFullname = this.userData.find(
                    (x) => x.id === element.requestedBy
                  );
                  if (userFullname) {
                    element.transferredByName = userFullname.name;
                  }

                  if (this.timeZone != null) {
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
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "StockTransfer.ViewStockTransfer",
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
      title: "StockTransferRequest.ApproveTransfer",
      click: (row: any) => {
        this.acceptTransfer(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.documentStatus == "DOCUMENTAPPROVED") {
          return false;
        } else {
          return true;
        }
      },
    },
  ];

  private BindMasterData(userids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod(
          "StockConsumptionDocumentStatus"
        ),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.getUserListDistinct(userids),
      ]).then(function (response: any) {
        current.documentStatusData = response[0];
        current.storeData = response[1].value;
        current.userData = response[2];
        resolve();
      });
    });
  }

  redirectToView(row: StockTransferRequestModel) {
    this.router.navigate([
      "inventory/stocktransferrequest/edit/" + row.id + "/false",
    ]);
  }

  acceptTransfer(row: StockTransferRequestModel) {
    this.router.navigate([
      "inventory/stocktransferrequest/edit/" + row.id + "/true",
    ]);
  }

  create() {
    this.router.navigate(["inventory/stocktransferrequest/create"]);
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") {
      if (datevalue._d == undefined) {
        this.fromdate = datevalue;
      } else {
        this.fromdate = datevalue._d.toDateString();
      }
      if (this.fromdate == null || this.fromdate == undefined) {
        this.fromdate = "";
      }
    }
    if (fieldName === "ToDate") {
      if (datevalue._d == undefined) {
        this.todate = datevalue;
      } else {
        this.todate = datevalue._d.toDateString();
      }
      if (this.todate == null || this.todate == undefined) {
        this.todate = "";
      }
    }
  }

  onFilterSelect() {
    this.showFilter = !this.showFilter;
    if (this.showFilter) {
      let userId = this.common.getTokenValue("UserId");
      this.sharedService.getUserPreference(userId).then((response: any) => {
        this.fromdate = new Date();
        this.todate = new Date();
        if (response != null) {
          this.storeId =
            response.storeId && response.storeId != null
              ? response.storeId
              : null;
        }
      });
    } else {
      this.fromdate = this.todate = this.storeId = this.documentStatus = "";
      this.tableComponent.refresh();
    }
  }

  search() {
    this.tableComponent.refresh();
  }

  onStoreChange(event) {
    this.storeId = event;
  }

  onDocumentStatusChange(event) {
    this.documentStatus = event;
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}
