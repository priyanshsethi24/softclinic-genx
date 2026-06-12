import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  MatSelectComponent,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../../services/shared.service";
import {
  PurchaseReturnModel,
  PurchaseSearchModel,
} from "../../../models/purchase-return-model";
import { DatePipe } from "@angular/common";
import { PurchaseReturnService } from "../../../services/purchase-return-service";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";

@Component({
  selector: "invt-purchase-return-list",
  templateUrl: "./purchase-return-list.component.html",
  styleUrls: ["./purchase-return-list.component.css"],
})
export class PurchaseReturnListComponent implements OnInit {
  @Input()
  tableListName: string = "Purchase-Return-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("storelist") public StoreComponent: MatSelectComponent;
  @ViewChild("documentstatus") public DocumentComponent: MatSelectComponent;
  @ViewChild("BaseCurrencyList", { static: true })
  private BaseCurrencyListComponent: MatSelectComponent;

  item: PurchaseReturnModel;
  itemPurchaseSearch: PurchaseSearchModel = new PurchaseSearchModel();
  searchList: CommonDropdownModel[] = [];
  documentData: any;
  vendorData: any;
  UserData: any = [];

  sid: string = "";
  did: string = "";
  vid: string = "";
  frmdate: any = new Date();
  todate: any = new Date();
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  searchFailed = false;
  timezoneData: any;
  configuarationData: any;
  facilityId: any;
  userId: any;

  formGroup = new FormGroup({
    storeId: new FormControl("", Validators.required),
    documentStatus: new FormControl(null),
    fromDate: new FormControl("", Validators.required),
    toDate: new FormControl("", Validators.required),
    supplierId: new FormControl(null),
  });

  constructor(
    private router: Router,
    private datePipe: DatePipe,
    public commonmethod: CommonMethod,
    private purchaseReturnService: PurchaseReturnService,
    private sharedService: SharedService
  ) { }

  async ngOnInit() {
    if (!this.item) {
      this.item = new PurchaseReturnModel();
    }
    this.itemPurchaseSearch.fromDate = new Date();
    this.itemPurchaseSearch.toDate = new Date();
    this.itemPurchaseSearch.documentStatus = "DOCUMENTAPPROVED";
    this.syncDocumentStatusControlValue(this.itemPurchaseSearch.documentStatus);
    //this.BindMasterData();  
    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
        this.itemPurchaseSearch.storeId = response.storeId;
        this.syncStoreControlValue(this.itemPurchaseSearch.storeId);
      }
    }

    this.timezone();
    this.prepareDataSource();
  }

  private syncStoreControlValue(storeId: string) {
    this.formGroup.controls["storeId"].setValue(storeId ?? "", { emitEvent: false });
  }

  private syncDocumentStatusControlValue(documentStatus: string) {
    this.formGroup.controls["documentStatus"].setValue(documentStatus ?? null, {
      emitEvent: false,
    });
  }


  timezone() {
    this.sharedService
      .getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
        "timezoneId",
      )
      .then((res) => {
        this.configuarationData = res;

        const timeZone = res.find((x) => x.TimezoneId);
        this.sharedService
          .getTimeZoneData(timeZone.TimezoneId)
          .then((timezone) => {
            this.timezoneData = timezone;
          });
      });
  }
  convertToTimeZone(
    utcDateTime: Date,
    offsetHours: number,
    offsetMinutes: number,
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
          this.purchaseReturnService
            .getAllData(
              filter,
              this.sid,
              this.did,
              this.vid,
              this.frmdate,
              this.todate,
              ""
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: PurchaseReturnModel) => {
                    const appTo = this.documentData.find(
                      (x) => x.id === element.documentStatus
                    );
                    if (appTo) {
                      element.documentStatusName = appTo.displayName;
                    }

                    if (element.preparedBy) {
                      var uname = this.UserData.find(
                        (x) => x.id === element.preparedBy
                      )?.name;
                      element.preparedByName = uname;
                    }

                    const vendorName = this.vendorData.find(
                      (x) => x.id === element.vendorId
                    );
                    if (vendorName) {
                      element.supplierName = vendorName.displayName;
                    }
                    const offset = this.timezoneData.value.split(":");
                    const utcDateTime = new Date(element.purchaseReturnDate);
                    const offsetHours = parseInt(offset[0]);
                    const offsetMinutes = parseInt(offset[1]);
                    const selectedTimeZoneDateTime = this.convertToTimeZone(
                      utcDateTime,
                      offsetHours,
                      offsetMinutes,
                    );
                    element.documentDate = this.datePipe.transform(
                      selectedTimeZoneDateTime,
                      this.commonmethod.dateTimepipeFormat,
                    );

                    // element.documentDate = this.datePipe.transform(
                    //   new Date(element.purchaseReturnDate),
                    //   this.commonmethod.dateTimepipeFormat
                    // );
                    element.purchaseType = element.purchaseType;
                  });
                  // Sort by document date in descending order
                  response.body.sort((a, b) => new Date(b.purchaseReturnDate).getTime() - new Date(a.purchaseReturnDate).getTime());
                  resolve(response.body);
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
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.View",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  searchReturn(event) {
    this.sid = event.stroreId;
    this.did = event.documentStatus;
    this.vid = event.supplierId;
    this.frmdate = event.fromDate;
    this.todate = event.toDate;
    this.tableComponent.refresh();
  }

  clearAll() {
    this.itemPurchaseSearch = new PurchaseSearchModel();
    this.itemPurchaseSearch.fromDate = new Date();
    this.itemPurchaseSearch.toDate = new Date();
    this.itemPurchaseSearch.documentStatus = "DOCUMENTAPPROVED";
    this.syncStoreControlValue(this.itemPurchaseSearch.storeId);
    this.syncDocumentStatusControlValue(this.itemPurchaseSearch.documentStatus);
    this.sid = "";
    this.did = "";
    this.vid = "";
    this.frmdate = new Date();
    this.todate = new Date();
    this.tableComponent.refresh();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromDate") this.itemPurchaseSearch.fromDate = datevalue;
    else if (fieldName === "toDate") {
      this.itemPurchaseSearch.toDate = datevalue;
    }
  }

  onSearchSelection(event) {
    this.itemPurchaseSearch.supplierId = event.item.id;
  }

  changeVendor() { }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  filtersearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.filterData = [];
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : new Promise((resolve, reject) => {
            term = term.toLowerCase();
            this.BindMasterAllSearchData(term).then(() => {
              resolve(this.searchList);
              return this.searchList;
            });
          })
      ),
      catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterAllSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getVendorsSupplier(
          "contains(tolower((name)),tolower('" +
          term +
          "')) and vendorType in ('SUPPLIER','VENDOR')",
          "*",
          false
        ),
      ]).then(function (response: any) {
        current.searchList = response[0].value;
        resolve();
      });
    });
  }

  selectChangeDepartmentId(id) { }

  changeStore(event) {
    this.itemPurchaseSearch.storeId = event;
    this.syncStoreControlValue(this.itemPurchaseSearch.storeId);
  }

  changeStatus(event) {
    this.itemPurchaseSearch.documentStatus = event;
    this.syncDocumentStatusControlValue(this.itemPurchaseSearch.documentStatus);
  }

  selectChangeVendor(event) { }

  close() {
    this.backToList();
  }
  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.getVendorsSupplier(
          "vendorType in ('SUPPLIER','VENDOR')",
          "*",
          false
        ),
        this.sharedService.getuserlist("name", "name", ""),
      ]).then(function (response: any) {
        current.DocumentComponent.setDataSource(response[0]);
        current.documentData = response[0];
        current.StoreComponent.setDataSource(response[1].value);
        current.vendorData = response[2].value;
        current.UserData = response[3];

        const storeData = response[1].value;
        if (
          (!current.itemPurchaseSearch?.storeId ||
            current.itemPurchaseSearch.storeId === "") &&
          storeData &&
          storeData.length === 1
        ) {
          current.itemPurchaseSearch.storeId = storeData[0].id;
          current.sid = current.itemPurchaseSearch.storeId;
        }
        if (current.itemPurchaseSearch?.storeId) {
          current.syncStoreControlValue(current.itemPurchaseSearch.storeId);
        }
        if (!current.itemPurchaseSearch?.documentStatus) {
          current.itemPurchaseSearch.documentStatus = "DOCUMENTAPPROVED";
        }
        current.syncDocumentStatusControlValue(current.itemPurchaseSearch.documentStatus);

        resolve();
      });
    });
  }

  redirectToEdit(row: PurchaseReturnModel) {
    this.router.navigate(["inventory/purchasereturn/view/" + row.id]);
  }
}
