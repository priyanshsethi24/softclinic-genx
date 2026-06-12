import { DatePipe } from "@angular/common";
import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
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
// import { GoodReceiptModel } from '../../../models/goods-receipt-model';
import { GRNSearchModel } from "../../../models/purchase-return-model";
// import { GoodsReceiptService } from '../../../services/goodsreceipt-service';
import { SharedService } from "../../../services/shared.service";
import moment from "moment";
import { POGrnModel } from "../../../models/good-receipt-po-model";
import { POGrnService } from "../../../services/good-receipt-po-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { NgxPrinterService } from "ngx-printer";
import jsbarcodeModule from "jsbarcode";
const JsBarcode = (jsbarcodeModule as any).default ?? jsbarcodeModule;

@Component({
  selector: "invt-good-reciept-po-list",
  templateUrl: "./good-reciept-po-list.component.html",
  styleUrls: ["./good-reciept-po-list.component.css"],
})
export class GoodRecieptPoListComponent implements OnInit {
  @Input() tableListName: string = "Good-Reciept-PO-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("previewModal", { static: true }) previewModal: TemplateRef<any>;
  @Input() isPurchaseReturn: boolean;
  item: POGrnModel = new POGrnModel();
  itemGrnSearch: GRNSearchModel = new GRNSearchModel();

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  documentStatus: any = [];
  storeData: any = [];
  UserData: any = [];
  vendorData: any;
  itemList: CommonDropdownModel[] = [];
  batchData: any = [];
  grnData: CommonDropdownModel[] = [];

  sid: string = "";
  did: string = "";
  vid: string = "";
  frmdate: any = new Date();
  todate: any = new Date();
  itemId: string = "";
  batchNumber: string = "";
  grnNumber: string = "";
  invName: string = "";
  invName1: string = "";
  fileNameOfPdf: string;
  pdfSrc: any;
  is64string: boolean;
  barCodeData: any;
  selectedItem: any;
  quantityArray: any;
  modalReference: NgbModalRef;
  userId: any;

  formGroup = new FormGroup({
    storeId: new FormControl("", Validators.required),
    documentStatus: new FormControl(null),
    fromDate: new FormControl("", Validators.required),
    toDate: new FormControl("", Validators.required),
    supplierId: new FormControl(null),
    itemId: new FormControl(null),
    batchNumber: new FormControl(null),
    grnNumber: new FormControl(null),
  });

  constructor(
    public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    private router: Router,
    private datePipe: DatePipe,
    public POGrnService: POGrnService,
    public common: CommonMethod,
    private printerService: NgxPrinterService,
    private sharedService: SharedService
  ) {}

  async ngOnInit(): Promise<void> {
    if (!this.item) {
      this.item = new POGrnModel();
    }

    await this.BindMasterData();

    this.userId = this.common.getTokenValue("UserId");

    this.itemGrnSearch.fromDate = new Date();
    this.itemGrnSearch.toDate = new Date();
    this.itemGrnSearch.documentStatus = "DOCUMENTAPPROVED";
    this.syncDocumentStatusControlValue(this.itemGrnSearch.documentStatus);

    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);
      if (response) {
        this.itemGrnSearch.storeId = response.storeId;
        this.syncStoreControlValue(this.itemGrnSearch.storeId);
      }
      if (this.itemGrnSearch.storeId) this.sid = this.itemGrnSearch.storeId;
    }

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

  public actionColumns: TableActionColumn[] = [
    /*{
      icon: "visibility",
      title: "Common.View",
      click: (row: any) => {
        //this.redirectToView(row);
      },
      
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },*/
    // {
    //   icon: "edit",
    //   title: "Common.Edit",
    //   click: (row: any) => {
    //     this.redirectToEdit(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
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
    {
      icon: "print",
      title: "Common.BarcodePrint",
      click: (row: any) => {
        this.redirectToBarcodePrint(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  public purchaseactionColumns: TableActionColumn[] = [
    /*{
      icon: "visibility",
      title: "Common.View",
      click: (row: any) => {
        //this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },*/
    {
      icon: "edit",
      title: "PurchaseReturn.InitiatePurchase",
      click: (row: any) => {
        this.redirectPurchase(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToBarcodePrint(row) {
    // this.router.navigate(["inventory/goods-receipt/edit/" + row.id]);
    //this.routeid = row.id;
    this.POGrnService.getBarCodeContent(row.id).then((data: any) => {
      this.barCodeData = data;
      this.modalReference = this.common.OpenNgbModal(
        this.modalContent,
        false,
        false,
        null,
        "lg",
        "appointment-custom"
      );
      this.modalReference.result.then(
        () => {},
        (resolve) => {}
      );
    });
  }

  openPreviewModal(item: any) {
    this.selectedItem = item;
    this.quantityArray = Array(this.selectedItem.qty)
      .fill(0)
      .map((x, i) => i + 1);

    this.common.OpenNgbModal(
      this.previewModal,
      false,
      false,
      null,
      "sm",
      "appointment-custom"
    );
    this.quantityArray.forEach((x, i) => {
      setTimeout(() => {
        this.showBarcode(this.selectedItem.barCode, `barcode-${i}`);
      }, 1000);
    });
  }

  showBarcode(barcode: string, elementId: string) {
    // Assuming you're using JsBarcode or similar library
    JsBarcode(`#${elementId}`, barcode, {
      format: "CODE128",
      displayValue: false,
      fontOptions: "bold",
      height: 40,
      width: 2,
    });
  }

  printBarcode() {
    // Implement print functionality here
    this.printerService.printDiv("barcode-container");
    // this.quantityArray.forEach((_, index) => {
    //   this.printerService.printDiv(`barcode-container-${index}`)
    // })
    this.OnModalContentClose();
    //console.log('Print item:', item);
  }

  redirectToEdit(row: POGrnModel) {
    this.router.navigate(["inventory/goods-receipt/edit/" + row.id]);
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  formatterGRN(value: any) {
    if (value.Code) {
      return value.Code;
    } else {
      return value;
    }
  }

  create() {
    this.router.navigate(["inventory/goods-receipt/create"]);
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = "";
          this.POGrnService.getDocumentItemList(
            filter,
            this.sid,
            this.did,
            this.vid,
            this.itemId,
            this.grnNumber,
            this.frmdate,
            this.todate,
            this.isPurchaseReturn
          )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  // const filteredServices = response.body.filter((element: POGrnModel) => element.grnType === 'POGRN');
                  const filteredServices = response.body.filter(
                    (element: POGrnModel) => element.grnType === "POGRN"
                  );
                  // filteredServices.forEach((element: POGrnModel) => {
                  // Fetch and bind PR No. for each element
                  const promises = filteredServices.map(
                    async (element: POGrnModel) => {
                      if (element.purchaseOrderId) {
                        const poNoResponse =
                          await this.POGrnService.getPurchaseOrderId(
                            element.purchaseOrderId
                          );
                        element.poNo = poNoResponse.code; // Adjust this based on actual API response structure
                      }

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
                        element.storename = storename.displayName;
                      }

                      const vendorName = this.vendorData.find(
                        (x) => x.id === element.vendorId
                      );
                      if (vendorName) {
                        element.vendorName = vendorName.displayName;
                      }
                      var datatest = moment
                        .utc(element.documentDate)
                        .local()
                        .format();
                      element.documentDate = this.datePipe.transform(
                        datatest,
                        this.commonmethod.dateTimepipeFormat
                      );

                      return element;
                    }
                  );
                  Promise.all(promises).then((updatedServices) => {
                    resolve(updatedServices);
                  });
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

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.getuserlist("name", "name", ""),
        this.sharedService.getVendorsSupplier(
          "vendorType in ('SUPPLIER','VENDOR')",
          "*",
          false
        ),
      ]).then(function (response: any) {
        current.documentStatus = response[0];
        current.storeData = response[1].value;
        current.UserData = response[2];
        current.vendorData = response[3].value;

        // Patch defaults after datasources load.
        if (
          (!current.itemGrnSearch?.storeId || current.itemGrnSearch.storeId === "") &&
          current.storeData &&
          current.storeData.length === 1
        ) {
          current.itemGrnSearch.storeId = current.storeData[0].id;
          current.sid = current.itemGrnSearch.storeId;
        }
        if (current.itemGrnSearch?.storeId) {
          current.syncStoreControlValue(current.itemGrnSearch.storeId);
        }
        if (!current.itemGrnSearch?.documentStatus) {
          current.itemGrnSearch.documentStatus = "DOCUMENTAPPROVED";
        }
        current.syncDocumentStatusControlValue(current.itemGrnSearch.documentStatus);

        resolve();
      });
    });
  }

  redirectToPrint(row: POGrnModel) {
    this.POGrnService.pdfServiceGenerate(row.id, "A4", "SAVE").then(
      (htmlresponse) => {
        //this.contentdata = htmlresponse.uiBodyHtml;
        //this.fileNameOfPdf = this.item.invoiceCode + "-" + this.item.firstName + "-" + this.displayDate;
        this.fileNameOfPdf = "grnIvoice-" + htmlresponse.uuid;
        this.pdfSrc = "data:text/html;base64," + htmlresponse.base64String;
        //this.clearAll();
        this.is64string = true;
      }
    );

    // this.router.navigate(["inventory/goods-receipt/edit/" + row.id]);
  }
  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromDate") this.itemGrnSearch.fromDate = datevalue;
    else if (fieldName === "toDate") {
      this.itemGrnSearch.toDate = datevalue;
    }
  }

  onSearchSelection(event) {
    console.log(event);
    this.itemGrnSearch.supplierId = event.item.id;
  }

  changeStore(event) {
    this.itemGrnSearch.storeId = event;
    this.syncStoreControlValue(this.itemGrnSearch.storeId);
  }

  changevendor(event) {
    this.itemGrnSearch.supplierId = event;
  }

  changeBatch(event) {
    this.itemGrnSearch.batchNumber = event;
  }

  changeStatus(event) {
    this.itemGrnSearch.documentStatus = event;
    this.syncDocumentStatusControlValue(this.itemGrnSearch.documentStatus);
  }

  onItemChange(event) {
    this.itemGrnSearch.itemId = event.item.id;
    this.sharedService.getBatchFromItem(event.item.code).then((response) => {
      this.batchData = response.body;
    });
  }

  onGrnChange(event) {
    this.itemGrnSearch.grnNumber = event.item.Code;
  }

  searchGRN(event) {
    this.sid = event.storeId;
    this.did = event.documentStatus;
    this.vid = event.supplierId;
    this.frmdate = event.fromDate;
    this.todate = event.toDate;
    this.itemId = event.itemId;
    this.batchNumber = event.batchNumber;
    this.grnNumber = event.grnNumber;
    this.tableComponent.refresh();
  }

  clearAll() {
    this.itemGrnSearch = new GRNSearchModel();
    this.itemGrnSearch.fromDate = new Date();
    this.itemGrnSearch.toDate = new Date();
    this.itemGrnSearch.documentStatus = "DOCUMENTAPPROVED";
    this.syncStoreControlValue(this.itemGrnSearch.storeId);
    this.syncDocumentStatusControlValue(this.itemGrnSearch.documentStatus);
    this.sid = "";
    this.did = "";
    this.vid = "";
    this.itemId = "";
    this.batchNumber = "";
    this.grnNumber = "";
    this.frmdate = new Date();
    this.todate = new Date();
    this.tableComponent.refresh();
  }

  redirectPurchase(row) {
    this.router.navigate(["inventory/purchasereturn/create/" + row.id]);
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

  searchGRNNo = (text$: Observable<string>) =>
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
                resolve(this.grnData);
                return this.grnData;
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
      Promise.all<any>([this.POGrnService.getItemNameSearch(term)]).then(
        function (response: any) {
          current.itemList = response[0];
          resolve();
        }
      );
    });
  }

  private BindMasterGRNData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getGRNNo(term)]).then(function (
        response: any
      ) {
        current.grnData = response[0];
        resolve();
      });
    });
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }
}
