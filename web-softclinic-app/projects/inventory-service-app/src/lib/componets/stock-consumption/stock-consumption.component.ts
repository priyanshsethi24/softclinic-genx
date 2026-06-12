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
import { StockConsumptionModel } from "../../models/stock-consumption-model";
import { SharedService } from "../../services/shared.service";
import { StockConsumptionService } from "../../services/stockconsumption-service";

@Component({
  selector: "invt-stock-consumption",
  templateUrl: "./stock-consumption.component.html",
  styleUrls: ["./stock-consumption.component.css"],
})
export class StockConsumptionComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Stock-Consumption-list";
  item: StockConsumptionModel = new StockConsumptionModel();
  documentStatusData: any;
  storeData: any;
  userId: any;
  configuarationData: any;
  timezoneData: any;
  facilityId: any;
  userData: any;
  departmentData: any;

  constructor(
    private router: Router,
    public common: CommonMethod,
    private _router: Router,
    private datePipe: DatePipe,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public stockConsumptionService: StockConsumptionService,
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
          const selectedId = "";
          this.stockConsumptionService
            .getConsumptionListData(filter, selectedId)
            .then((response: any) => {
              var userids =
                response.body.length > 0
                  ? response.body.map((x) => x.consumptionBy)
                  : ["00000000-0000-0000-0000-000000000000"];
              var facilityIds =
                response.body.length > 0
                  ? response.body.map((x) => x.facilityId)
                  : ["00000000-0000-0000-0000-000000000000"];
              this.BindMasterData(userids, facilityIds).then((mainresponse) => {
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
                    (x) => x.id === element.consumptionBy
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
                resolve(response.body);
              });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
    this.tableComponent.refresh();
  }

  create() {
    this.router.navigate(["inventory/stockconsumption/create"]);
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
  ];

  private BindMasterData(userids, facilityIds): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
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

  redirectToView(row: StockConsumptionModel) {
    this.router.navigate(["inventory/stockconsumption/edit/" + row.id]);
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}
