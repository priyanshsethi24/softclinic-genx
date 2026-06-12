import { DatePipe } from "@angular/common";
import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import {
  PurchaseOrderModel,
  PurchaseSearchModel,
  PurchaseUpdateModel,
} from "../../models/purchase-order-model";
import { GoodsReceiptService } from "../../services/goodsreceipt-service";
import { PurchaseOrderService } from "../../services/purchase-order-service";
import { SharedService } from "../../services/shared.service";
import { NgxPrinterService } from "ngx-printer";

@Component({
  selector: "invt-purchaseorder-list",
  templateUrl: "./purchaseorder-list.component.html",
  styleUrls: ["./purchaseorder-list.component.css"],
})
export class PurchaseorderListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  modalReference: NgbModalRef;
  @Input() tableListName: string = "Purchase-Order-list";
  @Input() isGRN: boolean = false;
  item: PurchaseOrderModel = new PurchaseOrderModel();
  documentStatusData: any;
  storeData: any;
  userData: any;
  vendorData: any;

  upArr: PurchaseUpdateModel = new PurchaseUpdateModel();

  itemPurchaseSearch: PurchaseSearchModel = new PurchaseSearchModel();
  formGroup = new FormGroup({
    storeId: new FormControl("", Validators.required),
    documentStatus: new FormControl(null),
    fromDate: new FormControl("", Validators.required),
    toDate: new FormControl("", Validators.required),
    supplierId: new FormControl(null),
    itemId: new FormControl(null),
    poNumber: new FormControl(null),
  });
  sid: string = "";
  did: string = "";
  vid: string = "";
  frmdate: any = new Date();
  todate: any = new Date();
  // frmdate: any = new Date("2002-04-12");
  // todate: any = new Date();
  itemId: string = "";
  poNumber: string = "";
  invName: string = "";
  invName1: string = "";
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  itemList: CommonDropdownModel[] = [];
  purchaseData: any;
  routeid: string;
  RoundOffData: any;
  purchase: string;
  userId: any;
  checkSattlementsPermission: boolean = false;
  configuarationData: any;
  timezoneData: any;
  facilityId: any;
  fileNameOfPdf: string;
  pdfSrc: any;
  is64string: boolean;
  isPurchaseOrderRequestScreen: boolean = false;

  constructor(
    private router: Router,
    private datePipe: DatePipe,
    public common: CommonMethod,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public goodsReceiptService: GoodsReceiptService,
    public purchaseOrderService: PurchaseOrderService,
    private printerService: NgxPrinterService,
    private activatedRoute: ActivatedRoute
  ) { }

  async ngOnInit() {
    this.userId = this.common.getTokenValue("UserId");

    this.activatedRoute.url.subscribe((url) => {
      this.isPurchaseOrderRequestScreen =
        url[0].path === "purchase-order-request";
    });
    this.itemPurchaseSearch.fromDate = new Date();
    this.itemPurchaseSearch.toDate = new Date();
    if (this.isGRN) {
      this.itemPurchaseSearch.documentStatus = "DOCUMENTAPPROVED";
      this.syncDocumentStatusControlValue(this.itemPurchaseSearch.documentStatus);
    }

    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
        this.itemPurchaseSearch.storeId = response.storeId;
        this.syncStoreControlValue(this.itemPurchaseSearch.storeId);
      }
      if (this.itemPurchaseSearch.storeId)
        this.sid = this.itemPurchaseSearch.storeId;
    }

    this.sharedService
      .getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
        "timezoneId"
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

    await this.sharedService.getRoundOffValue(this.facilityId).then((response) => {
      this.RoundOffData = response;
    });

    this.prepareDataSource();
  }

  private syncStoreControlValue(storeId: string) {
    this.formGroup.controls["storeId"].setValue(storeId ?? "", {
      emitEvent: false,
    });
  }

  private syncDocumentStatusControlValue(documentStatus: string) {
    this.formGroup.controls["documentStatus"].setValue(documentStatus ?? null, {
      emitEvent: false,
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



  private prepareDataSource() {
    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        const purchaseOrderBy = this.isGRN
          ? ""
          : this.isPurchaseOrderRequestScreen
            ? "REQUEST"
            : "DIRECT";
        const selectedId = "";
        this.purchaseOrderService
          .getPurchaseOrderFilterList(
            filter,
            this.sid,
            this.did,
            this.vid,
            this.itemId,
            this.poNumber,
            this.frmdate,
            this.todate,
            purchaseOrderBy
          )
          .then((response: any) => {
            if (this.isGRN === true) {
              response.body = response.body.filter(
                (x) => x.documentStatus != "DOCUMENTENTRY"
              );
              response.body = response.body.filter(
                (x) => x.documentStatus != "DOCUMENTSUBMITTED"
              );
            } else {
              response.body = response.body;
            }
            var userids =
              response.body.length > 0
                ? response.body.map((x) => x.preparedBy)
                : ["00000000-0000-0000-0000-000000000000"];
            var facilityIds =
              response.body.length > 0
                ? response.body.map((x) => x.facilityId)
                : ["00000000-0000-0000-0000-000000000000"];
            this.BindMasterData(userids, facilityIds)
              .then(() => {
                response.body.forEach((element: PurchaseOrderModel) => {
                  const docstatus = this.documentStatusData.find(
                    (x) => x.id === element.documentStatus
                  );
                  if (docstatus) {
                    element.documentStatusName = docstatus.displayName;
                  }
                  const supliername = this.vendorData.find(
                    (x) => x.id === element.vendorId
                  );
                  if (supliername) {
                    element.displayVendorName = supliername.displayName;
                  }
                  const offset = this.timezoneData.value.split(":");
                  const utcDateTime = new Date(element.purchaseOrderDate);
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

                  const userFullname = this.userData.find(
                    (x) => x.id === element.preparedBy
                  );
                  if (userFullname) {
                    element.preparedByName = userFullname.name;
                  }

                  const selectedId = "";
                  this.purchaseOrderService
                    .getPurchaseOrderFilterList(
                      filter,
                      this.sid,
                      this.did,
                      this.vid,
                      this.itemId,
                      this.poNumber,
                      this.frmdate,
                      this.todate
                    )
                    .then((response: any) => {
                      var userids =
                        response.body.length > 0
                          ? response.body.map((x) => x.preparedBy)
                          : ["00000000-0000-0000-0000-000000000000"];
                      var facilityIds =
                        response.body.length > 0
                          ? response.body.map((x) => x.facilityId)
                          : ["00000000-0000-0000-0000-000000000000"];

                      this.BindMasterData(userids, facilityIds)
                        .then(() => {
                          response.body.forEach(
                            (element: PurchaseOrderModel) => {
                              const docstatus = this.documentStatusData.find(
                                (x) => x.id === element.documentStatus
                              );
                              if (docstatus) {
                                element.documentStatusName =
                                  docstatus.displayName;
                              }

                              const storeName = this.storeData.find(
                                (x) => x.id === element.storeId
                              );
                              if (storeName) {
                                element.storeName = storeName.displayName;
                              }

                              const userFullname = this.userData.find(
                                (x) => x.id === element.preparedBy
                              );
                              if (userFullname) {
                                element.preparedByName = userFullname.name;
                              }
                              const supliername = this.vendorData.find(
                                (x) => x.id === element.vendorId
                              );
                              if (supliername) {
                                element.displayVendorName =
                                  supliername.displayName;
                              }

                              const offset = this.timezoneData.value.split(":");
                              const utcDateTime = new Date(
                                element.purchaseOrderDate
                              );
                              const offsetHours = offset[0];
                              const offsetMinutes = offset[1];
                              const selectedTimeZoneDateTime =
                                this.convertToTimeZone(
                                  utcDateTime,
                                  parseInt(offsetHours),
                                  parseInt(offsetMinutes)
                                );
                              const formattedDateTime = this.datePipe.transform(
                                selectedTimeZoneDateTime,
                                this.common.dateTimepipeFormat
                              );

                              element.documentDateShow = formattedDateTime;

                              element.displayAmount = 0;
                              element.purchaseorderdetail.forEach((x) => {

                                element.displayAmount =
                                  element.displayAmount +
                                  x.netAmount +
                                  x.taxAmount;


                                // element.displayAmount = this.calculateTotalAmount(element.displayAmount);
                              });
                              element.displayAmount = Number(
                                element.displayAmount
                              ).toFixed(3);
                            }
                          );

                          resolve(response);
                        })
                        .catch((reason) => {
                          reject(reason);
                        });
                    });
                  element.displayAmount = 0;
                  element.purchaseorderdetail.forEach((x) => {

                    element.displayAmount =
                      element.displayAmount + x.netAmount + x.taxAmount;
                    // element.displayAmount = this.calculateTotalAmount(element.displayAmount);
                  });
                  element.displayAmount = this.calculateTotalAmount(element.displayAmount);
                  element.displayAmount = Number(element.displayAmount).toFixed(
                    3
                  );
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
      }).catch((reason) => { })
    );
    this.tableComponent.refresh();
  }



  calculateTotalAmount(constTotalAmount) {
    //const constTotalAmount = Math.round(ele.serviceItemAmt * 100) / 100;
    const fraction = parseFloat((constTotalAmount - Math.floor(constTotalAmount)).toFixed(2));
    let dispencetype = "IPDCASH";
    let roundNames = [];

    if (this.RoundOffData != null) {
      this.RoundOffData.forEach((item1) => {
        const roundName = item1["roundName"]?.toString();
        if (roundName && !roundNames.includes(roundName)) {
          roundNames.push(roundName);
        }
      });
    }

    let displayAmount = 0;
    if (roundNames.includes(dispencetype)) {
      let roundingType = null;
      this.RoundOffData.forEach((item1) => {
        if (item1["roundName"]?.toString() === dispencetype) {
          roundingType = item1["roundType"]?.toString();
          return;
        }
      });
      let displayTotalAmount = constTotalAmount;

      switch (roundingType) {
        case "LOWER":
          displayTotalAmount = Math.floor(constTotalAmount); // Go to previous integer
          break;
        case "UPPER":
          displayTotalAmount = Math.ceil(constTotalAmount); // Standard round up
          break;
        case "NRCURRENCY":
          if (fraction >= 0.00 && fraction <= 0.49) {
            displayTotalAmount = Math.floor(constTotalAmount); // Treat as LOWER
          } else if (fraction >= 0.50 && fraction <= 0.99) {
            displayTotalAmount = Math.ceil(constTotalAmount);
          }
          break;
        case "NOROUND":
        default:
          displayTotalAmount = constTotalAmount;
          break;
      }
      displayAmount = displayTotalAmount;
    } else {
      displayAmount = constTotalAmount;
    }

    return displayAmount;
  }


  public actionColumnsGRN: TableActionColumn[] = [
    {
      icon: "edit",
      title: "GoodsReceipt.ViewPurchaseOrder",
      click: (row: any) => {
        this.redirectToHalfView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "GoodsReceipt.InitiatePurchaseOrder",
      click: (row: any) => {
        this.redirectToGRN(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.documentStatus == "POINITIATE") {
          return false;
        } else {
          return true;
        }
      },
    },
  ];

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "Common.View",
      click: (row: any) => {
        this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.documentStatus == "DOCUMENTSUBMITTED" ||
          row.documentStatus == "DOCUMENTENTRY" ||
          row.documentStatus == "DOCUMENTAPPROVED" ||
          row.documentStatus == "DOCUMENTREJECTED" ||
          row.documentStatus == "DOCUMENTCANCELLED" ||
          row.documentStatus == "POINITIATE"
        ) {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.documentStatus == "DOCUMENTSUBMITTED" ||
          row.documentStatus == "DOCUMENTENTRY"
        ) {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "Common.SubmitApproval",
      click: (row: any) => {
        this.redirectSubmit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.documentStatus == "DOCUMENTENTRY") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "Common.Amend",
      click: (row: any) => {
        //this.redirectReject(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
    {
      icon: "edit",
      title: "Common.Approve",
      click: (row: any) => {
        this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.documentStatus == "DOCUMENTSUBMITTED") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "Common.Cancel",
      click: (row: any) => {
        this.redirectCancel(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.documentStatus == "DOCUMENTSUBMITTED") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "Common.Reject",
      click: (row: any) => {
        this.redirectReject(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.documentStatus == "DOCUMENTAPPROVED") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "print",
      title: "Common.Print",
      click: (row: any) => {
        this.redirectToPrint(row);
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
        this.sharedService.getVendorsSupplier(
          "vendorType in ('SUPPLIER','VENDOR')",
          "*",
          false
        ),
      ]).then(function (response: any) {
        current.documentStatusData = response[0];
        current.storeData = response[1].value;
        current.userData = response[2];
        current.vendorData = response[3].value;

        // Keep reactive control in sync so the store default shows in the select.
        if (
          (!current.itemPurchaseSearch?.storeId ||
            current.itemPurchaseSearch.storeId === "") &&
          current.storeData &&
          current.storeData.length === 1
        ) {
          current.itemPurchaseSearch.storeId = current.storeData[0].id;
          current.sid = current.itemPurchaseSearch.storeId;
        }
        if (current.itemPurchaseSearch?.storeId) {
          current.syncStoreControlValue(current.itemPurchaseSearch.storeId);
        }

        // Ensure default document status is patched into the reactive control.
        if (current.isGRN && !current.itemPurchaseSearch?.documentStatus) {
          current.itemPurchaseSearch.documentStatus = "DOCUMENTAPPROVED";
        }
        current.syncDocumentStatusControlValue(
          current.itemPurchaseSearch?.documentStatus
        );

        resolve();
      });
    });
  }

  create() {
    var tokenPermission = this.common.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "CN" || x.Name == "Inventory Setup"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.common.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
    if (this.checkSattlementsPermission == true) {
      this.router.navigate([
        "inventory/purchase-order/create/" + this.isPurchaseOrderRequestScreen,
      ]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  redirectToEdit(row) {
    this.router.navigate([
      "inventory/purchase-order/edit/" +
      row.id +
      "/" +
      this.isPurchaseOrderRequestScreen,
    ]);
  }

  redirectToView(row) {
    this.router.navigate([
      "inventory/purchase-order/view/" +
      row.id +
      "/" +
      this.isPurchaseOrderRequestScreen,
    ]);
  }

  redirectSubmit(row) {
    this.upArr.documentStatus = "DOCUMENTSUBMITTED";
    this.purchaseOrderService
      .updatePurchaseStatus(this.upArr, row.id)
      .then((response: any) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("PurchaseOrder.StatusUpdate")
        );
        this.backlist();
      });
  }

  redirectCancel(row) {
    this.upArr.documentStatus = "DOCUMENTCANCELLED";
    this.purchaseOrderService
      .updatePurchaseStatus(this.upArr, row.id)
      .then((response: any) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("PurchaseOrder.StatusUpdate")
        );
        this.backlist();
      });
  }

  redirectReject(row) {
    this.upArr.documentStatus = "DOCUMENTREJECTED";
    this.purchaseOrderService
      .updatePurchaseStatus(this.upArr, row.id)
      .then((response: any) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("PurchaseOrder.StatusUpdate")
        );
        this.backlist();
      });
  }

  backlist() {
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;
    this.router.onSameUrlNavigation = "reload";
    if (this.isPurchaseOrderRequestScreen) {
      this.router.navigate(["inventory/purchase-order-request"]);
    } else {
      this.router.navigate(["inventory/purchase-order"]);
    }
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

  changeStore(event) {
    this.itemPurchaseSearch.storeId = event;
    this.syncStoreControlValue(this.itemPurchaseSearch.storeId);
  }

  changevendor(event) {
    this.itemPurchaseSearch.supplierId = event;
  }

  changeStatus(event) {
    this.itemPurchaseSearch.documentStatus = event;
    this.syncDocumentStatusControlValue(this.itemPurchaseSearch.documentStatus);
  }

  onItemChange(event) {
    this.itemPurchaseSearch.itemId = event.item.id;
  }

  onPoChange(event) {
    this.itemPurchaseSearch.poNumber = event.item.code;
  }

  searchPurchase(event) {
    this.sid = event.storeId;
    this.did = event.documentStatus;
    this.vid = event.supplierId;
    this.frmdate = event.fromDate;
    this.todate = event.toDate;
    this.itemId = event.itemId;
    this.poNumber = event.poNumber;

    // Below Line of Code Commented to resolve searching issue in PO Grid
    // this.tableComponent.refresh();
    this.prepareDataSource();
  }

  clearAll() {
    this.itemPurchaseSearch = new PurchaseSearchModel();
    this.itemPurchaseSearch.fromDate = new Date();
    this.itemPurchaseSearch.toDate = new Date();
    this.syncStoreControlValue(this.itemPurchaseSearch.storeId);
    if (this.isGRN) {
      this.itemPurchaseSearch.documentStatus = "DOCUMENTAPPROVED";
    }
    this.syncDocumentStatusControlValue(this.itemPurchaseSearch.documentStatus);
    this.sid = "";
    this.did = "";
    this.vid = "";
    this.itemId = "";
    this.poNumber = "";
    this.invName = "";
    this.invName1 = "";
    this.frmdate = new Date();
    this.todate = new Date();
    this.tableComponent.refresh();
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  formatterGRN(value: any) {
    if (value.code) {
      return value.code;
    } else {
      return value;
    }
  }

  search = (text$: Observable<string>) =>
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
            this.BindMasterSearchData(term).then(() => {
              resolve(this.itemList["body"]);
              return this.itemList["body"];
            });
          })
      ),
      catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.goodsReceiptService.getItemNameSearch(term)]).then(
        function (response: any) {
          current.itemList = response[0];
          resolve();
        }
      );
    });
  }

  searchPONo = (text$: Observable<string>) =>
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
            this.BindMasterPOData(term).then(() => {
              resolve(this.purchaseData);
              return this.purchaseData;
            });
          })
      ),
      catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterPOData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getPONo(term)]).then(function (
        response: any
      ) {
        current.purchaseData = response[0].value;
        resolve();
      });
    });
  }

  redirectToHalfView(row: any) {
    this.routeid = row.id;
    this.Modalpopup();
  }

  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  redirectToGRN(row) {
    this.router.navigate(["inventory/grn-initiate/" + row.id]);
  }

  redirectToPrint(row: PurchaseOrderModel) {
    this.purchaseOrderService
      .pdfServiceGenerate(row.id, "A4", "SAVE")
      .then((htmlresponse) => {
        //this.contentdata = htmlresponse.uiBodyHtml;
        //this.fileNameOfPdf = this.item.invoiceCode + "-" + this.item.firstName + "-" + this.displayDate;
        this.fileNameOfPdf = "purchaseorder-" + htmlresponse.uuid;
        this.pdfSrc = "data:text/html;base64," + htmlresponse.base64String;
        //this.clearAll();
        this.is64string = true;
      });

    // this.router.navigate(["inventory/goods-receipt/edit/" + row.id]);
  }
  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }
}
