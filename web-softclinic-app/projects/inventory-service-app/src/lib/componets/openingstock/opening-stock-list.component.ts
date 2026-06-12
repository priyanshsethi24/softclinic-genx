import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  SearchModel,
  StockDetailsModel,
} from "../../models/stockdetails-model";
import { OpeningstockService } from "../../services/openingstock-service";
import { SharedService } from "../../services/shared.service";
import { StoremasterService } from "../../services/storemaster.service";
import { DatePipe } from "@angular/common";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { Router } from "@angular/router";
@Component({
  selector: "invt-opening-stock-list",
  templateUrl: "./opening-stock-list.component.html",
  styleUrls: ["./opening-stock-list.component.css"],
})
export class OpeningStockListComponent implements OnInit {
  @Input() tableListName: string = "Opening-Stock-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  modalReference: NgbModalRef;
  item: StockDetailsModel;
  itemStockSearch: SearchModel = new SearchModel();
  documentStatus: any = [];
  storeData: any = [];
  UserData: any = [];

  formGroup = new FormGroup({
    storeId: new FormControl("", Validators.required),
    documentStatus: new FormControl(null),
    fromDate: new FormControl("", Validators.required),
    toDate: new FormControl("", Validators.required),
    documentNumber: new FormControl(null),
  });
  sid: string = "";
  did: string = "";
  frmdate: any = new Date();
  todate: any = new Date();
  dNumber: string = "";
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName1: string = "";
  documentNumberData: any;
  userId: any;
  configuarationData: any;
  timezoneData: any;
  facilityId: any;

  constructor(
    public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public OpeningstockService: OpeningstockService,
    private datePipe: DatePipe,
    private router: Router,
    public storemasterService: StoremasterService
  ) {}

  async ngOnInit() {
    if (!this.item) {
      this.item = new StockDetailsModel();
    }
    this.itemStockSearch.fromDate = new Date();
    this.itemStockSearch.toDate = new Date();
    this.itemStockSearch.documentStatus = "DOCUMENTAPPROVED";

    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
        this.itemStockSearch.storeId = response.storeId;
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

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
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

  create() {
    this.router.navigate(["inventory/openingstock/create"]);
  }

  redirectToView(row: any) {
    this.router.navigate(["inventory/openingstock/view", row.id]);
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = "";
          this.OpeningstockService.getStockItemList(
            filter,
            this.itemStockSearch.documentNumber,
            this.itemStockSearch.documentStatus,
            this.itemStockSearch.storeId,
            this.itemStockSearch.fromDate,
            this.itemStockSearch.toDate,
            selectedId
          )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: StockDetailsModel) => {
                    if (element.preparedBy) {
                      var uname = this.UserData.find(
                        (x) => x.id === element.preparedBy
                      )?.name;
                      element.preparedByName = uname;
                    }

                    const docstatus = this.documentStatus.find(
                      (x) => x.id === element.documentStatus
                    );
                    if (docstatus) {
                      element.documentStatusName = docstatus.displayName;
                    }

                    const storename = this.storeData.find(
                      (x) => x.id === element.storeId
                    );
                    if (storename) {
                      element.storeName = storename.displayName;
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
                        this.commonmethod.dateTimepipeFormat
                      );
                      //const timeOnly = formattedDateTime.split(" ")[1] + " " + formattedDateTime.split(" ")[2];
                      element.documentDate = formattedDateTime;
                    } else {
                      element.documentDate = this.datePipe.transform(
                        new Date(element.documentDate),
                        this.commonmethod.dateTimepipeFormat
                      );
                    }
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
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
        this.storemasterService.fetchOdata("", ""),
        this.sharedService.getuserlist("name", "name", ""),
      ]).then(function (response: any) {
        current.documentStatus = response[0];
        current.storeData = response[1].value;
        current.UserData = response[2];
        resolve();
      });
    });
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromDate") this.itemStockSearch.fromDate = datevalue;
    else if (fieldName === "toDate") {
      this.itemStockSearch.toDate = datevalue;
    }
  }

  formatterGRN(value: any) {
    if (value.code) {
      return value.code;
    } else {
      return value;
    }
  }

  searchOpen(event) {
    this.sid = event.storeId;
    this.did = event.documentStatus;
    this.frmdate = event.fromDate;
    this.todate = event.toDate;
    this.dNumber = event.grnNumber;
    this.tableComponent.refresh();
  }

  clearAll() {
    this.itemStockSearch = new SearchModel();
    this.itemStockSearch.fromDate = new Date();
    this.itemStockSearch.toDate = new Date();
    this.itemStockSearch.documentNumber = "";
    this.sid = "";
    this.did = "";
    this.dNumber = "";
    this.frmdate = new Date();
    this.todate = new Date();
    this.tableComponent.refresh();
  }

  changeStore(event) {
    this.itemStockSearch.storeId = event;
  }

  changeStatus(event) {
    this.itemStockSearch.documentStatus = event;
  }

  onOpnChange(event) {
    this.itemStockSearch.documentNumber = event.item.code;
  }

  searchDocuNo = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.searching = true;
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : new Promise((resolve, reject) => {
              term = term.toLowerCase();
              //var categoryid = this.item.item;
              this.BindMasterGRNData(term).then(() => {
                resolve(this.documentNumberData);
                return this.documentNumberData;
              });
            })
      ),
      catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterGRNData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getOpeningStockNo(term)]).then(
        function (response: any) {
          current.documentNumberData = response[0].value;
          resolve();
        }
      );
    });
  }
}
