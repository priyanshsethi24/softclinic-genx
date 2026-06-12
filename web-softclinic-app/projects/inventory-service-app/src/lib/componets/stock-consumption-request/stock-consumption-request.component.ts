import { DatePipe } from "@angular/common";
import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { StockConsumptionRequestModel } from "../../models/stock-consumption-request-model";
import { StockConsumptionRequestService } from "../../services/stockconsumption-request-service.";
import { FormControl, FormGroup } from "@angular/forms";
import { faFilter } from "@fortawesome/free-solid-svg-icons";

@Component({
  selector: "invt-stock-consumption-request",
  templateUrl: "./stock-consumption-request.component.html",
  styleUrls: ["./stock-consumption-request.component.css"],
})
export class StockConsumptionRequestComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Stock-Consumption-Request-list";
  faFilter = faFilter;
  item: StockConsumptionRequestModel = new StockConsumptionRequestModel();
  documentStatusData: any;
  storeData: any;
  userData: any;
  departmentData: any;
  fromdate: any = "";
  todate: any = "";
  storeId: any = "";
  userId: any;
  configuarationData: any;
  timezoneData: any;
  facilityId: any;
  departmentId: any = "";
  documentStatus: string = "";
  showFilter: boolean = false;
  formGroup = new FormGroup({
    fromdate: new FormControl(null),
    todate: new FormControl(null),
    storeId: new FormControl(null),
    departmentId: new FormControl(null),
    documentStatus: new FormControl(null),
  });

  constructor(
    private router: Router,
    public common: CommonMethod,
    private datePipe: DatePipe,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public stockConsumptionRequestService: StockConsumptionRequestService,
    private sharedService: SharedService
  ) {}

  async ngOnInit() {
    this.userId = this.common.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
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
          filter.direction = "desc";
          const selectedId = "";
          this.stockConsumptionRequestService
            .getConsumptionListData(
              filter,
              this.fromdate,
              this.todate,
              this.storeId,
              this.departmentId,
              this.documentStatus,
              selectedId
            )
            .then((response: any) => {
              if (response.body && response.body.length > 0) {
                var userids =
                  response.body.length > 0
                    ? response.body.map((x) => x.createdBy)
                    : ["00000000-0000-0000-0000-000000000000"];
                var facilityIds =
                  response.body.length > 0
                    ? response.body.map((x) => x.facilityId)
                    : ["00000000-0000-0000-0000-000000000000"];
                this.BindMasterData(userids, facilityIds).then(
                  (mainresponse) => {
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

                      const userFullname = this.userData.find(
                        (x) => x.id === element.createdBy
                      );
                      if (userFullname) {
                        element.consumptionByName = userFullname.name;
                      }

                      const departmentshow = this.departmentData.find(
                        (x) => x.id === element.departmentId
                      );
                      if (departmentshow) {
                        element.departmentName = departmentshow.displayName;
                      }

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
                  }
                );
              } else {
                resolve([]);
              }
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );

    this.tableComponent.refresh();
  }

  create() {
    this.router.navigate(["inventory/stockconsumptionrequest/create"]);
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.View",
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
      title: "StockConsumptionRequest.Approve",
      click: (row: any) => {
        this.redirectToApprove(row);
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
    // {
    //   icon: "cancel",
    //   title: "StockConsumptionRequest.Cancelled",
    //   click: (row: any) => {
    //     this.redirectToApprove(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.documentStatus == 'DOCUMENTPARTIALAPPROVED' || row.documentStatus == 'DOCUMENTSUBMITTED') {
    //       return true;
    //     }
    //     else {
    //       return false;
    //     }
    //   },
    // },
    // {
    //   icon: "cancel",
    //   title: "StockConsumptionRequest.Closed",
    //   click: (row: any) => {
    //     this.redirectToApprove(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.documentStatus == 'DOCUMENTSUBMITTED') {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // }
  ];

  private BindMasterData(userids, facilityIds): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod(
          "StockConsumptionDocumentStatus"
        ),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.getUserListDistinct(userids),
        this.sharedService.getDepartmentList(
          "facilityId in (" + facilityIds + ")",
          "id,name,displayName,facilityId"
        ),
      ]).then(function (response: any) {
        current.documentStatusData = response[0];
        current.storeData = response[1].value;
        current.userData = response[2];
        current.departmentData = response[3].value;
        resolve();
      });
    });
  }

  redirectToView(row: StockConsumptionRequestModel) {
    this.router.navigate([
      "inventory/stockconsumptionrequest/edit/" + row.id + "/false",
    ]);
  }

  redirectToApprove(row: StockConsumptionRequestModel) {
    this.router.navigate([
      "inventory/stockconsumptionrequest/edit/" + row.id + "/true",
    ]);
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
          this.departmentId =
            response.departmentId && response.departmentId != null
              ? response.departmentId
              : null;
        }
      });
    } else {
      this.fromdate =
        this.todate =
        this.storeId =
        this.departmentId =
        this.documentStatus =
          "";
      this.tableComponent.refresh();
    }
  }

  search() {
    this.tableComponent.refresh();
  }

  onStoreChange(event) {
    this.storeId = event;
  }

  onDepartmentChange(event) {
    this.departmentId = event;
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
