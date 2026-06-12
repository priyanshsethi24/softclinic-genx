import {
  Component,
  Input,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { Observable, Subject } from "rxjs";
import { SharedService } from "../../../services/shared.service";
import {
  GoodReceiptModel,
  ItemBatchInfoModel,
  ItemDetailModel,
} from "../../../models/goods-receipt-model";
import { id } from "date-fns/locale";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  take,
  tap,
} from "rxjs/operators";
import { ItemService } from "../../../services/ItemService";
import { DatePipe } from "@angular/common";
import moment from "moment";
import { PurchaseReturnService } from "../../../services/purchase-return-service";
import { PurchaseReturnModel } from "../../../models/purchase-return-model";
import { ManufacturevendorsService } from "../../../services/manufacturevendors-service";
import { GstReportsModel, ItemSearch } from "../../../models/gst-reports-model";
import { addDaysWithExclusions } from "angular-calendar/modules/common/util";
import { HttpHeaders, HttpResponse } from "@angular/common/http";

@Component({
  selector: "invt-gst-reports",
  templateUrl: "./gst-reports.component.html",
  styleUrls: ["./gst-reports.component.css"],
})
export class GstReportsComponent implements OnInit {
  @ViewChild("StoreDll") public StoreDLLComponent: MatSelectComponent;
  @ViewChild("TransactionTypeDDl")
  public TransactionTypeComponent: MatSelectComponent;
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  @ViewChild("ReportTypeDDl") public ReportTypeComponent: MatSelectComponent;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Gst-Reports-list";
  item: ItemSearch = new ItemSearch();

  gstresport: GstReportsModel[] = [];

  focus$ = new Subject<string>();
  click$ = new Subject<string>();

  itemdata: any[] = [];
  patientdata: any[] = [];
  ReportTYPEData: CommonDropdownModel[] = [];
  TransactionType: CommonDropdownModel[] = [];
  itemList: any;
  categoryData: any;
  itamData: any;
  getItemsCategoryData: any;
  getUomadata: any;
  locationTypeSTORE: any;
  VendorsSupplier: any;
  itemBatchData: any[];
  TaxConfigurations: any;
  isLoop: boolean = false;
  walkinpatientdata: any[];

  constructor(
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private manufacturevendorsService: ManufacturevendorsService,
    private csvexportservice: CsvExportService,
    public commonmethod: CommonMethod,
    private purchaseReturnService: PurchaseReturnService,
    public common: CommonMethod,
    private datePipe: DatePipe,
    public itemService: ItemService,
    public sharedService: SharedService
  ) {}

  formGroup = new FormGroup({
    Store: new FormControl(""),
    ReportType: new FormControl(""),
    TransactionType: new FormControl(""),
    FormDate: new FormControl(""),
    ToDate: new FormControl(""),
    Hospital: new FormControl(""),
    Name: new FormControl(""),
  });

  private syncGstFormControls() {
    this.formGroup.patchValue(
      {
        Hospital: this.item?.facilityId ?? "",
        Store: this.item?.storeId ?? "",
        ReportType: this.item?.grnType ?? "",
        TransactionType: this.item?.transactionType ?? "",
      },
      { emitEvent: false }
    );
  }

  async ngOnInit(): Promise<void> {
    this.item.fromdate = new Date();
    this.item.todate = new Date();

    this.item = new ItemSearch();

    await this.sharedService.getFacilityList("", "").then((response) => {
      this.hospitalComponent.setDataSource(response.value);
    });

    this.BindMasterData().then(async () => {
      this.item.userId = this.commonmethod.getTokenValue("UserId");
      if (this.item.userId) {
        await this.sharedService
          .getSystemSetting(this.item.userId)
          .then((response) => {
            if (response) {
              this.item = response;
              this.item.fromdate = new Date();
              this.item.todate = new Date();
              this.syncGstFormControls();
              this.sharedService
                .getStoreMaster(
                  "facilityId in(" + this.item.facilityId + ")",
                  "id,name,displayName"
                )
                .then((response: any) => {
                  if (response) {
                    this.locationTypeSTORE = response.value;
                    this.item.transactionType = this.TransactionType[0].id;
                    this.item.grnType = this.ReportTYPEData[0].id;
                    if (response.value.length == 1) {
                      this.item.storeId = response.value[0].id;
                      this.selectStoreChange(this.item.storeId);
                    }
                    this.syncGstFormControls();
                  }
                });
            } else {
              this.item.transactionType = this.TransactionType[0].id;
              this.item.grnType = this.ReportTYPEData[0].id;
              this.syncGstFormControls();
            }
          });
        this.bindgride();
      }
    });
  }

  ExportCSV(event: any) {
    this.isLoop = false;
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body
      );
    });
  }

  bindgride() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        })
    );
    this.tableComponent.refresh();
  }

  private ProcessDataMapping(filter: Filter): Promise<any> {
    this.isLoop = false;
    return new Promise(async (resolve, reject) => {
      if (this.item.grnType == undefined ? "GRN" : this.item.grnType == "GRN") {
        this.gstresport = [];
        this.sharedService
          .getGstReports(
            filter,
            this.item.storeId,
            this.item.facilityId,
            this.item.fromdate,
            this.item.todate
          )
          .then(async (response: any) => {
            if (response.body.length > 0) {
              var itemids = response.body.flatMap((parent) =>
                parent.itemDetail.map((child) => child.itemId)
              );
              // this.itemService
              //   .fetchOdata(
              //     "id in (" + itemids + ")",
              //     "id,name,displayName,hsnCode"
              //   )

              this.itemService.getItemsList(itemids).then((item) => {
                this.itemdata = item;
                // });
                var vendorids = response.body.map((parent) => parent.vendorId);
                // this.manufacturevendorsService
                //   .fetchOdata("id in (" + vendorids + ")", "")
                //   .then((responsevend) => {
                //     this.VendorsSupplier = responsevend.value;

                this.sharedService
                  .getManufacturerVendor(vendorids)
                  .then((responsep: any) => {
                    this.VendorsSupplier = responsep?.body || responsep || [];

                    // });
                    if (this.isLoop === false) {
                      response.body.forEach((grnparent: GoodReceiptModel) => {
                        this.isLoop = true;
                        grnparent.itemDetail.forEach(
                          async (grnchild: ItemDetailModel) => {
                            grnchild.itemBatch.forEach(
                              async (grnbatchchild: ItemBatchInfoModel) => {
                                let gstreport = new GstReportsModel();
                                const storeid = this.locationTypeSTORE.find(
                                  (x) => x.id == grnparent.storeId
                                );
                                if (storeid) {
                                  gstreport.storeId = storeid.id;
                                  gstreport.displayStoreId =
                                    storeid.displayName;
                                }

                                gstreport.reportType = "GRN";

                                if (grnparent.grnType == "REGULAR") {
                                  gstreport.transactionType = "Direct";
                                }

                                const vendorname = this.VendorsSupplier.find(
                                  (x) => x.id == grnparent.vendorId
                                );
                                if (vendorname) {
                                  gstreport.vendorId = vendorname.id;
                                  gstreport.displayVendorName =
                                    vendorname.displayName;
                                }

                                gstreport.documentDate = grnparent.documentDate;
                                gstreport.displayDocumentDate =
                                  this.datePipe.transform(
                                    new Date(grnparent.documentDate),
                                    this.common.datepipeFormat
                                  );

                                gstreport.invoiceDate = grnparent.invoiceDate;
                                gstreport.displayInvoiceDate =
                                  this.datePipe.transform(
                                    new Date(grnparent.invoiceDate),
                                    this.common.datepipeFormat
                                  );

                                if (grnparent.invoiceNumber)
                                  gstreport.invoiceNumber =
                                    grnparent.invoiceNumber;

                                const itemd = this.itemdata.find(
                                  (x) => x.id == grnchild.itemId
                                );
                                if (itemd) {
                                  gstreport.itemId = itemd.id;
                                  gstreport.displayItemId = itemd.displayName;
                                  gstreport.hsnCode = itemd.hsnCode;
                                }

                                gstreport.batchQuantity =
                                  grnbatchchild.batchQuantity.toString();
                                gstreport.bachRate =
                                  grnbatchchild.batchRate.toString();

                                if (gstreport.batchQuantity) {
                                  gstreport.totPurBefDisc = (
                                    grnbatchchild.batchQuantity *
                                    grnbatchchild.batchRate
                                  ).toString();
                                  gstreport.netTaxable = (
                                    Number(gstreport.totPurBefDisc) -
                                    Number(grnchild.discountAmount)
                                  ).toString();
                                }

                                var uomId = this.getUomadata.find(
                                  (x) => x.id == grnchild.uomId
                                );
                                if (uomId) {
                                  gstreport.uomId = uomId.id;
                                  gstreport.displayUomId = uomId.displayName;
                                }

                                if (grnparent.supplierType == "LOCAL") {
                                  gstreport.sgstamt = parseFloat(
                                    (
                                      (grnchild.taxPercentage *
                                        Number(gstreport.netTaxable)) /
                                      100
                                    ).toFixed(3)
                                  );
                                  gstreport.cgstamt = gstreport.sgstamt;
                                  gstreport.cgst = parseFloat(
                                    (
                                      Number(grnchild.taxPercentage) / 2
                                    ).toFixed(3)
                                  );
                                  gstreport.cgsts = parseFloat(
                                    (
                                      Number(grnchild.taxPercentage) / 2
                                    ).toFixed(3)
                                  );
                                  gstreport.discountAmount = Number(
                                    grnbatchchild.discountAmount
                                  );
                                  gstreport.igst = 0;
                                  gstreport.igstamt = 0;
                                  gstreport.totPurchase = (
                                    gstreport.sgstamt +
                                    gstreport.cgstamt +
                                    Number(gstreport.netTaxable)
                                  ).toFixed(3);
                                } else if (
                                  grnparent.supplierType == "INTERSTATE"
                                ) {
                                  gstreport.sgstamt = 0;
                                  gstreport.cgstamt = 0;
                                  gstreport.cgst = 0;
                                  gstreport.cgsts = 0;
                                  gstreport.igst = parseFloat(
                                    Number(grnchild.taxPercentage).toFixed(3)
                                  );
                                  gstreport.igstamt = parseFloat(
                                    Number(
                                      (grnchild.taxPercentage *
                                        Number(gstreport.netTaxable)) /
                                        100
                                    ).toFixed(3)
                                  );
                                  gstreport.discountAmount = parseFloat(
                                    Number(
                                      grnbatchchild.discountAmount
                                    ).toFixed(3)
                                  );
                                  gstreport.totPurchase = (
                                    gstreport.igstamt +
                                    Number(gstreport.netTaxable)
                                  ).toFixed(3);
                                }
                                this.gstresport.push(gstreport);
                              }
                            );
                          }
                        );
                      });
                    }
                    //resolve(this.gstresport);
                    resolve(
                      new HttpResponse({
                        body: this.gstresport,
                        headers: response.headers,
                        status: 200,
                      })
                    );
                  });
              });
            } else {
              // resolve(this.gstresport);

              resolve(
                new HttpResponse({
                  body: this.gstresport,
                  headers: response.headers,
                  status: 200,
                })
              );
            }
          })
          .catch((reason) => {
            reject(reason);
          });
      }
      if (this.item.grnType == "PR") {
        this.gstresport = [];
        this.purchaseReturnService
          .getAllData(
            filter,
            this.item.storeId,
            "",
            "",
            this.item.fromdate,
            this.item.todate,
            this.item.facilityId
          )
          .then(async (response: any) => {
            if (response.body.length > 0) {
              var itemids = response.body.flatMap((parent) =>
                parent.purchaseitemdetail.map((child) => child.itemId)
              );
              // await this.itemService
              //   .fetchOdata(
              //     "id in (" + itemids + ")",
              //     "id,name,displayName,hsnCode"
              //   )

              await this.itemService.getItemsList(itemids).then((response) => {
                this.itemdata = response;
              });
              var vendorids = response.body.map((parent) => parent.vendorId);
              await this.manufacturevendorsService
                .fetchOdata("id in (" + vendorids + ")", "")
                .then((responsevend) => {
                  this.VendorsSupplier = responsevend.value;
                });
              response.body.forEach(async (prbinddata) => {
                prbinddata.purchaseitemdetail.forEach((itemdetail) => {
                  let gstreport = new GstReportsModel();
                  const storeid = this.locationTypeSTORE.find(
                    (x) => x.id == prbinddata.storeId
                  );
                  if (storeid) {
                    gstreport.storeId = storeid.id;
                    gstreport.displayStoreId = storeid.displayName;
                  }

                  gstreport.reportType = "PR";

                  if (prbinddata.purchaseType == "DIRECT")
                    gstreport.transactionType = "Direct";

                  const vendorname = this.VendorsSupplier.find(
                    (x) => x.id == prbinddata.vendorId
                  );
                  if (vendorname) {
                    gstreport.vendorId = vendorname.id;
                    gstreport.displayVendorName = vendorname.displayName;
                  }

                  // gstreport.documentDate = prbinddata.documentDate;
                  // gstreport.displayDocumentDate = this.datePipe.transform(new Date(prbinddata.documentDate), this.common.datepipeFormat);

                  gstreport.invoiceDate = prbinddata.purchaseReturnDate;
                  gstreport.displayInvoiceDate = this.datePipe.transform(
                    new Date(prbinddata.purchaseReturnDate),
                    this.common.datepipeFormat
                  );

                  if (prbinddata.invoiceNo)
                    gstreport.invoiceNumber = prbinddata.invoiceNo;

                  const itemd = this.itemdata.find(
                    (x) => x.id == itemdetail.itemId
                  );
                  if (itemd) {
                    gstreport.itemId = itemd.id;
                    gstreport.displayItemId = itemd.displayName;
                    gstreport.hsnCode = itemd.hsnCode;
                  }

                  gstreport.batchQuantity =
                    itemdetail.prReturnQuantity.toString();

                  if (gstreport.batchQuantity) {
                    gstreport.totPurBefDisc = (
                      itemdetail.prReturnQuantity * itemdetail.prReturnRate
                    ).toString();
                    gstreport.netTaxable = (
                      Number(gstreport.totPurBefDisc) - 0
                    ).toString();
                  }

                  var uomId = this.getUomadata.find(
                    (x) => x.id == itemdetail.uomId
                  );
                  if (uomId) {
                    gstreport.uomId = uomId.id;
                    gstreport.displayUomId = uomId.displayName;
                  }

                  gstreport.bachRate = itemdetail.prNetRate;

                  if (prbinddata.vendorType == "LOCAL") {
                    gstreport.sgstamt = parseFloat(
                      (
                        (itemdetail.taxPercentage *
                          Number(gstreport.netTaxable)) /
                        100
                      ).toFixed(3)
                    );
                    gstreport.cgstamt = gstreport.sgstamt;
                    gstreport.cgst = parseFloat(
                      (Number(itemdetail.taxPercentage) / 2).toFixed(3)
                    );
                    gstreport.cgsts = parseFloat(
                      (Number(itemdetail.taxPercentage) / 2).toFixed(3)
                    );
                    gstreport.discountAmount = 0;
                    gstreport.igst = 0;
                    gstreport.igstamt = 0;
                    gstreport.totPurchase = (
                      gstreport.sgstamt +
                      gstreport.cgstamt +
                      Number(gstreport.netTaxable)
                    ).toFixed(3);
                  } else if (prbinddata.vendorType == "INTERSTATE") {
                    gstreport.sgstamt = 0;
                    gstreport.cgstamt = 0;
                    gstreport.cgst = 0;
                    gstreport.cgsts = 0;
                    gstreport.igst = parseFloat(
                      Number(itemdetail.taxPercentage).toFixed(3)
                    );
                    gstreport.igstamt = parseFloat(
                      Number(
                        (itemdetail.taxPercentage *
                          Number(gstreport.netTaxable)) /
                          100
                      ).toFixed(3)
                    );
                    gstreport.discountAmount = 0;
                    gstreport.totPurchase = (
                      gstreport.igstamt + Number(gstreport.netTaxable)
                    ).toFixed(3);
                  }
                  this.gstresport.push(gstreport);
                });
              });
              resolve(
                new HttpResponse({
                  body: this.gstresport,
                  headers: response.headers,
                  status: 200,
                })
              );
            } else {
              resolve(
                new HttpResponse({
                  body: this.gstresport,
                  headers: response.headers,
                  status: 200,
                })
              );
            }
          })
          .catch((reason) => {
            reject(reason);
          });
      }
      if (this.item.grnType == "DISPENSE") {
        this.gstresport = [];
        this.sharedService
          .getRequisitionList(
            filter,
            "",
            "",
            this.item.facilityId,
            "",
            "",
            "",
            "",
            "",
            this.item.fromdate,
            this.item.todate,
            this.item.storeId
          )
          .then(async (response: any) => {
            if (response.body.length > 0) {
              var itemids = response.body.flatMap((parent) =>
                parent.inventoryItems.map((child) => child.itemId)
              );
              // await this.itemService
              //   .fetchOdata(
              //     "id in (" + itemids + ")",
              //     "id,name,displayName,hsnCode"
              //   )

              await this.itemService.getItemsList(itemids).then((responsei) => {
                this.itemdata = responsei;
              });
              var patientids = response.body.map((parent) => parent.patientId);
              // await this.sharedService
              //   .getPatientListDistinct(patientids)
              //   .then((responsep) => {
              //     //this.patientdata = responsep;
              //   });

              await this.sharedService
                .getPatientListDistinct(patientids)
                .then((responsep: any) => {
                  this.patientdata = responsep?.body || responsep || [];
                });

              await this.sharedService
                .getbyPatientIds(patientids)
                .then((responsep: any) => {
                  this.walkinpatientdata = this.patientdata.concat(
                    responsep?.body || responsep || []
                  );
                });

              response.body.forEach(async (disbinddata) => {
                disbinddata.inventoryItems.forEach((itemdetail) => {
                  let gstreport = new GstReportsModel();
                  const storeid = this.locationTypeSTORE.find(
                    (x) => x.id == disbinddata.storeId
                  );
                  if (storeid) {
                    gstreport.storeId = storeid.id;
                    gstreport.displayStoreId = storeid.displayName;
                  }

                  const patientname = this.patientdata.find(
                    (x) => x.id == disbinddata.patientId
                  );
                  if (patientname) {
                    gstreport.vendorId = patientname.id;
                    gstreport.displayVendorName = patientname.displayName;
                  } else {
                    const walkinpatientdata = this.walkinpatientdata.find(
                      (x) => x.id == disbinddata.patientId
                    );
                    if (walkinpatientdata) {
                      gstreport.vendorId = walkinpatientdata.id;
                      walkinpatientdata.displayName =
                        walkinpatientdata.firstName +
                        " " +
                        (walkinpatientdata.middleName
                          ? walkinpatientdata.middleName + " "
                          : "") +
                        (walkinpatientdata.lastName
                          ? walkinpatientdata.lastName
                          : "");
                      gstreport.displayVendorName =
                        walkinpatientdata.displayName;
                    }
                  }

                  gstreport.reportType = "DISPENSE";

                  if (disbinddata.dispenseType == "OPD")
                    gstreport.transactionType = "Opd";

                  // gstreport.documentDate = prbinddata.documentDate;
                  // gstreport.displayDocumentDate = this.datePipe.transform(new Date(prbinddata.documentDate), this.common.datepipeFormat);

                  gstreport.invoiceDate = disbinddata.createdAt;
                  gstreport.displayInvoiceDate = this.datePipe.transform(
                    new Date(disbinddata.createdAt),
                    this.common.datepipeFormat
                  );

                  // if (disbinddata.invoiceNo)
                  //   gstreport.invoiceNumber = prbinddata.invoiceNo;

                  const itemd = this.itemdata.find(
                    (x) => x.id == itemdetail.itemId
                  );
                  if (itemd) {
                    gstreport.itemId = itemd.id;
                    gstreport.displayItemId = itemd.displayName;
                    gstreport.hsnCode = itemd.hsnCode;
                  }

                  gstreport.batchQuantity = itemdetail.quantity.toString();
                  gstreport.bachRate = itemdetail.rate;

                  if (gstreport.batchQuantity) {
                    gstreport.totPurBefDisc = (
                      itemdetail.quantity * itemdetail.rate
                    ).toString();
                    gstreport.netTaxable = (
                      Number(gstreport.totPurBefDisc) - 0
                    ).toString();
                  }

                  var uomId = this.getUomadata.find(
                    (x) => x.id == itemdetail.uom
                  );
                  if (uomId) {
                    gstreport.uomId = uomId.id;
                    gstreport.displayUomId = uomId.displayName;
                  }

                  gstreport.sgstamt = parseFloat(
                    (
                      (itemdetail.taxPercantage *
                        Number(gstreport.netTaxable)) /
                      100
                    ).toFixed(3)
                  );
                  gstreport.cgstamt = gstreport.sgstamt;
                  gstreport.cgst = parseFloat(
                    (Number(itemdetail.taxPercantage) / 2).toFixed(3)
                  );
                  gstreport.cgsts = parseFloat(
                    (Number(itemdetail.taxPercantage) / 2).toFixed(3)
                  );
                  gstreport.discountAmount = 0;
                  gstreport.igst = 0;
                  gstreport.igstamt = 0;
                  gstreport.totPurchase = (
                    gstreport.sgstamt +
                    gstreport.cgstamt +
                    Number(gstreport.netTaxable)
                  ).toFixed(3);

                  this.gstresport.push(gstreport);
                });
              });
              // resolve(this.gstresport);
              resolve(
                new HttpResponse({
                  body: this.gstresport,
                  headers: response.headers,
                  status: 200,
                })
              );
            } else {
              // resolve(this.gstresport);
              resolve(
                new HttpResponse({
                  body: this.gstresport,
                  headers: response.headers,
                  status: 200,
                })
              );
            }
          })
          .catch((reason) => {
            reject(reason);
          });
      }
      if (this.item.grnType == "RETURN") {
        this.gstresport = [];
        this.sharedService
          .getDispEntryList(
            filter,
            "",
            "",
            this.item.facilityId,
            "",
            "",
            "",
            "",
            "",
            this.item.fromdate,
            this.item.todate,
            this.item.storeId
          )
          .then(async (response: any) => {
            if (response.body.length > 0) {
              var itemids = response.body.flatMap((parent) =>
                parent.pharmacyItems.map((child) => child.itemId)
              );
              // await this.itemService
              //   .fetchOdata(
              //     "id in (" + itemids + ")",
              //     "id,name,displayName,hsnCode"
              //   )
              await this.itemService.getItemsList(itemids).then((responsei) => {
                this.itemdata = responsei;
              });
              var patientids = response.body.map((parent) => parent.patientId);
              // await this.sharedService
              //   .getPatientListDistinct(patientids)
              //   .then((responsep) => {
              //     this.patientdata = responsep;
              //   });
              await this.sharedService
                .getPatientListDistinct(patientids)
                .then((responsep: any) => {
                  this.patientdata = responsep?.body || responsep || [];
                });

              response.body.forEach(async (disbinddata) => {
                disbinddata.pharmacyItems.forEach((itemdetail) => {
                  let gstreport = new GstReportsModel();
                  const storeid = this.locationTypeSTORE.find(
                    (x) => x.id == disbinddata.storeId
                  );
                  if (storeid) {
                    gstreport.storeId = storeid.id;
                    gstreport.displayStoreId = storeid.displayName;
                  }

                  const patientname = this.patientdata.find(
                    (x) => x.id == disbinddata.patientId
                  );
                  if (patientname) {
                    gstreport.vendorId = patientname.id;
                    gstreport.displayVendorName = patientname.displayName;
                  } else {
                    const walkinpatientdata = this.walkinpatientdata.find(
                      (x) => x.id == disbinddata.patientId
                    );
                    if (walkinpatientdata) {
                      gstreport.vendorId = walkinpatientdata.id;
                      walkinpatientdata.displayName =
                        walkinpatientdata.firstName +
                        " " +
                        (walkinpatientdata.middleName
                          ? walkinpatientdata.middleName + " "
                          : "") +
                        (walkinpatientdata.lastName
                          ? walkinpatientdata.lastName
                          : "");
                      gstreport.displayVendorName =
                        walkinpatientdata.displayName;
                    }
                  }
                  gstreport.reportType = "RETURN";

                  if (disbinddata.dispenseReturnType == "OPD")
                    gstreport.transactionType = "Opd";

                  // gstreport.documentDate = prbinddata.documentDate;
                  // gstreport.displayDocumentDate = this.datePipe.transform(new Date(prbinddata.documentDate), this.common.datepipeFormat);

                  gstreport.invoiceDate = disbinddata.createdAt;
                  gstreport.displayInvoiceDate = this.datePipe.transform(
                    new Date(disbinddata.createdAt),
                    this.common.datepipeFormat
                  );

                  // if (disbinddata.invoiceNo)
                  //   gstreport.invoiceNumber = prbinddata.invoiceNo;

                  const itemd = this.itemdata.find(
                    (x) => x.id == itemdetail.itemId
                  );
                  if (itemd) {
                    gstreport.itemId = itemd.id;
                    gstreport.displayItemId = itemd.displayName;
                    gstreport.hsnCode = itemd.hsnCode;
                  }

                  gstreport.batchQuantity = itemdetail.quantity.toString();
                  gstreport.bachRate = itemdetail.rate;

                  if (gstreport.batchQuantity) {
                    gstreport.totPurBefDisc = (
                      itemdetail.quantity * itemdetail.rate
                    ).toString();
                    gstreport.netTaxable = (
                      Number(gstreport.totPurBefDisc) - 0
                    ).toString();
                  }

                  var uomId = this.getUomadata.find(
                    (x) => x.id == itemdetail.uom
                  );
                  if (uomId) {
                    gstreport.uomId = uomId.id;
                    gstreport.displayUomId = uomId.displayName;
                  }

                  gstreport.sgstamt = parseFloat(
                    (
                      (itemdetail.tax * Number(gstreport.netTaxable)) /
                      100
                    ).toFixed(3)
                  );
                  gstreport.cgstamt = gstreport.sgstamt;
                  gstreport.cgst = parseFloat(
                    (Number(itemdetail.tax) / 2).toFixed(3)
                  );
                  gstreport.cgsts = parseFloat(
                    (Number(itemdetail.tax) / 2).toFixed(3)
                  );
                  gstreport.discountAmount = 0;
                  gstreport.igst = 0;
                  gstreport.igstamt = 0;
                  gstreport.totPurchase = (
                    gstreport.sgstamt +
                    gstreport.cgstamt +
                    Number(gstreport.netTaxable)
                  ).toFixed(3);

                  this.gstresport.push(gstreport);
                });
              });
              resolve(
                new HttpResponse({
                  body: this.gstresport,
                  headers: response.headers,
                  status: 200,
                })
              );
            } else {
              resolve(
                new HttpResponse({
                  body: this.gstresport,
                  headers: response.headers,
                  status: 200,
                })
              );
            }
          })
          .catch((reason) => {
            reject(reason);
          });
      }
    });
  }

  searchingbutton() {
    this.tableComponent.refresh();
  }

  selectOnChange(event) {
    this.item.itemId = event.item.id;
    this.item.itemName = event.item.name;
  }

  onSearch = (text$: Observable<string>) =>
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
              if (!this.item.storeId || !this.item.facilityId) {
                this.formValidationService.showFailerToast(
                  this.translationService.translate(
                    "StockAdjustment.FacilityStore"
                  )
                );
                return;
              }
              this.BindMasterSearchData(term).then(() => {
                resolve(this.itemList["body"]);
                return this.itemList["body"];
              });
            })
      ),
      catchError(() => {
        return [];
      })
    );

  private BindMasterSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getItemNameSearch(
          this.item.facilityId,
          this.item.storeId,
          term
        ),
        this.sharedService.getItemsCategoryData("groups eq false", ""),
      ]).then(function (response: any) {
        current.itemList = response[0];
        current.categoryData = response[1].value;
        resolve();
      });
    });
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  selectStoreChange(event) {
    this.item.storeId = event;
    this.syncGstFormControls();
  }

  clear() {}

  selectReportTypeChange(event) {
    this.item.grnType = event;
    if (this.item.grnType == "GRN") {
      this.item.transactionType = this.TransactionType.find(
        (x) => x.id == "DIR"
      ).id;
    }

    if (this.item.grnType == "PR") {
      this.item.transactionType = this.TransactionType.find(
        (x) => x.id == "DIRPOGRN"
      ).id;
    }

    if (this.item.grnType == "DISPENSE") {
      this.item.transactionType = this.TransactionType.find(
        (x) => x.id == "OPIPSALE"
      ).id;
    }

    if (this.item.grnType == "RETURN") {
      this.item.transactionType = this.TransactionType.find(
        (x) => x.id == "OPIPSALE1"
      ).id;
    }
    this.syncGstFormControls();
  }

  selectTransactionTypeeChange(event) {
    this.item.transactionType = event;
    this.item.transactionType = this.TransactionType.find(
      (x) => x.id == "DIR"
    ).id;
    this.syncGstFormControls();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "fromdate") {
      this.item.fromdate = datevalue;
    } else if (fieldName === "todate") {
      this.item.todate = datevalue;
    }
  }

  public actionColumns: TableActionColumn[] = [];

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "GstReports.StoreName",
      name: "displayStoreId",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.ReportType",
      name: "reportType",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.TransactionType",
      name: "transactionType",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.PatientName",
      name: "displayVendorName",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Date",
      name: "displayDocumentDate",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.VendorGstNo",
      name: "VendorGstNo",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.InvoiceDate",
      name: "displayInvoiceDate",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.InvoiceNo",
      name: "invoiceNumber",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.ChallanNo",
      name: "challanNumber",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.ItemName",
      name: "displayItemId",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.HSNNo",
      name: "hsnCode",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Quantity",
      name: "batchQuantity",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Uom",
      name: "displayUomId",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Rate",
      name: "bachRate",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.Discount",
      name: "discountAmount",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.NetTaxable",
      name: "netTaxabl",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.IGCT",
      name: "igst",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.CGST",
      name: "cgst",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.SGST",
      name: "cgsts",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.IGSTAMT",
      name: "igstamt",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.SGSTAMT",
      name: "sgstamt",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.CGSTAMT",
      name: "cgstamt",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.TotPurchase",
      name: "totPurchase",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.TotPurBefDisc",
      name: "totPurBefDisc",
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "GstReports.RefNo",
      name: "refNo",
      isDefaultColumn: true,
      visible: true,
    },
  ];

  selectfacilityIdHandler(event) {
    this.item.facilityId = event;
    this.sharedService
      .getStoreMaster(
        "facilityId in(" + this.item.facilityId + ")",
        "id,name,displayName"
      )
      .then((response: any) => {
        if (response) {
          this.locationTypeSTORE = response.value;
          if (response.value.length == 1) {
            this.item.storeId = response.value[0].id;
          }
          this.syncGstFormControls();
        }
      });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getItemsCategoryData("", ""),
        this.sharedService.getUommasters("", ""),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.fetch_Enum_From_stockIssueMethod("ReportType"),
        this.sharedService.fetch_Enum_From_stockIssueMethod("TransactionType"),
        this.manufacturevendorsService.fetchOdata("", ""),
      ]).then(function (response: any) {
        current.getItemsCategoryData = response[0].value;
        current.getUomadata = response[1].value;
        current.locationTypeSTORE = response[2].value;
        current.ReportTYPEData = response[3];
        current.ReportTypeComponent.setDataSource(response[3]);
        current.TransactionType = response[4];
        current.TransactionTypeComponent.setDataSource(response[4]);
        current.VendorsSupplier = response[5].value;
        resolve();
      });
    });
  }
}
