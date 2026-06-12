import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatPaginator } from "@angular/material/paginator";
import { MatSort } from "@angular/material/sort";
import { MatTableDataSource } from "@angular/material/table";
import { v4 as uuidv4 } from "uuid";
import { Router } from "@angular/router";
import {
  CommonMethod,
  Filter,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
} from "pck-general-components";
import { PurchaseOrderService } from "../../../../services/purchase-order-service";
import { SharedService } from "../../../../services/shared.service";
import moment from "moment";
import { DatePipe } from "@angular/common";
@Component({
  selector: "invt-purchase-dynamic-item-list",
  templateUrl: "./purchase-dynamic-item-list.component.html",
  styleUrls: ["./purchase-dynamic-item-list.component.css"],
})
export class PurchaseDynamicItemListComponent implements OnInit {
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @Output() action = new EventEmitter();
  @Input() actionColumnsList: TableActionColumn[] = [];
  @Input() columns: any = [];
  @Input() dataset: any = [];
  @Input() item: any;
  @Input() totalCount: number;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  dateValue: any = [];

  dataSource: MatTableDataSource<any>;
  selection: any = [];
  displayedColumns: string[] = [];
  value: string;
  showActionColumn: boolean = true;

  tableMaxHeight: string = "570px";
  footerFontColor: string = "#666666";
  footerBgColor: string = "#FFFFFF";
  showPagination: boolean = true;
  rowHeight: string = "40px";

  headerRowHeight: string = "40px";
  headerFontColor: string = "#666666";
  headerBgColor: string = "#FFFFFF";
  headerFontSize: string = "14px";

  formGroup: FormGroup;
  datemask = [/\d/, /\d/, "/", /\d/, /\d/, "/", /\d/, /\d/, /\d/, /\d/];
  public mask = {
    guide: true,
    showMask: true,
    datemask: [/\d/, /\d/, "/", /\d/, /\d/, "/", /\d/, /\d/, /\d/, /\d/],
  };

  pageSize = 10;
  public filter: Filter = new Filter(1, 10);
  private filterData: (filter: Filter) => Promise<any>;

  constructor(
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    public datepipe: DatePipe,
    private formValidationService: FormValidationService,
    public sharedservice: SharedService,
    public purchaseOrderService: PurchaseOrderService
  ) { }

  ngOnInit(): void {
    /*this.formGroup = new FormGroup({
      batchNumber: new FormControl(""),
      expiryDateShow: new FormControl(""),
      batchMrp: new FormControl(""),
      batchSellingPrice: new FormControl(""),
    });*/

    this.displayedColumns = this.displayedColumns.concat(
      this.columns.map((x) => x.header)
    ); // pre-fix static
    //console.log(this.displayedColumns)
    if (this.showActionColumn) {
      this.displayedColumns.push("actionColumn");
    }
    // add action column
    //this.displayedColumns.push("action");
    //console.log(this.dataset)
    this.setUniqueIdentifierOfRow(this.dataset);
    this.dataSource = new MatTableDataSource<any>(this.dataset);

    // set pagination
    this.dataSource.paginator = this.paginator;
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
  }

  ngAfterContentInit() {
    //this.refresh();
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  onPageChange(event) {
    this.filter.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.refresh();
  }

  public refresh(): Promise<Array<any>> {
    this.filter.searchColumns = [];
    this.filter.searchValue = "";
    //this.item.filters.page = this.filter.page;
    //this.BindMasterSearchData(this.item);
    return this.fetchData();
  }

  private fetchData<T>(): Promise<Array<T>> {
    const promise = new Promise<any>((resolve, reject) => {
      if (!this.filterData) {
        reject("No fetchdata function has been set on the datasource");
        return;
      }

      this.filter.perPage = this.pageSize;
      //console.log("PageSize Change:" + this.pageSize);
      //console.log(this.filter);
      this.filterData(this.filter)
        .then((response) => {
          let result: Array<any> = [];
          let totalCount: number = 0;
          if (response && response.headers && response.body) {
            result = !response.body ? [] : response.body;
            var count = response.headers.get("TotalCount");
            if (count) {
              totalCount = +response.headers.get("TotalCount");
            }
          } else {
            result = response;
            totalCount = response.length;
          }
          this.setData(result, totalCount);
          resolve(result as T[]);
        })
        .catch((e) => {
          console.error("Failed to bind in datasource", e);
          const result: Array<any> = [];
          this.setData(result, 0);
          resolve(result as T[]);
        });
    });

    return promise;
  }

  private setData(data: any, totalCount: number) {
    this.setUniqueIdentifierOfRow(data);
    this.dataSource = data;
    this.totalCount = totalCount;
  }

  getData() {
    return this.dataset;
  }

  public onActionItemClick(item: TableActionColumn, row: any) {
    item.click(row);
  }

  numberOnly(event, column) {
    if (column.columnDef == "batchMrp" ||
      column.columnDef == "batchSellingPrice" ||
      column.columnDef == "receivedQty"
    ) {
      const charCode = event.which ? event.which : event.keyCode;
      if (
        charCode > 31 &&
        (charCode < 48 || charCode > 57) &&
        charCode !== 46
      ) {
        return false;
      }
      return true;
    }
  }

  onDateChange(event, column) { }

  checkNew(row) {
    // Calculate sum of all received quantities for this item group
    let totalReceivedQty = 0;
    let relatedRows = this.dataset.filter(x => x.itemId == row.itemId);

    relatedRows.forEach(element => {
      totalReceivedQty += Number(element.receivedQty);
    });

    const groupTotalQty = relatedRows.reduce(
      (sum, r) => sum + Number(r.totalQty),
      0
    );

    // Check if we can create a new row
    let remainingQty = groupTotalQty - totalReceivedQty;

    if (remainingQty > 0) {
      const index = this.dataset.findIndex(x => x.rowIdentifier === row.rowIdentifier);
      const rowvalue = Object.assign({}, row);
      rowvalue.batchNumber = "";
      rowvalue.expiryDate = "";
      rowvalue.expiryDateShow = "";
      rowvalue.batchMrp = "";
      rowvalue.batchSellingPrice = "";
      rowvalue.receivedQty = remainingQty;
      rowvalue.totalQty = remainingQty;
      rowvalue.purchaseAmount = (Number(rowvalue.receivedQty) * Number(rowvalue.purchaseRate)).toFixed(3);
      rowvalue.discountAmount = ((Number(rowvalue.receivedQty) * Number(rowvalue.purchaseRate)) * (Number(rowvalue.discountPer) / 100));
      rowvalue.discountAmountTwo = (((Number(rowvalue.receivedQty) * Number(rowvalue.purchaseRate)) - ((Number(rowvalue.receivedQty) * Number(rowvalue.purchaseRate)) * (Number(rowvalue.discountPer) / 100))) * (Number(rowvalue.discountPerTwo) / 100));
      rowvalue.netAmount = (Number(rowvalue.receivedQty) * Number(rowvalue.purchaseRate)) - ((Number(rowvalue.receivedQty) * Number(rowvalue.purchaseRate)) * (Number(rowvalue.discountPer) / 100)) - (((Number(rowvalue.receivedQty) * Number(rowvalue.purchaseRate)) - ((Number(rowvalue.receivedQty) * Number(rowvalue.purchaseRate)) * (Number(rowvalue.discountPer) / 100))) * (Number(rowvalue.discountPerTwo) / 100));

      this.dataset.splice(index + 1, 0, rowvalue);
      this.setUniqueIdentifierOfRow(this.dataset);
      row.totalQty = Number(row.receivedQty);
      this.reload();
    }
  }

  onDeleteItem(element) {
    //console.log(element);
    let index = this.dataset.findIndex((x) => x == element);
    this.dataset.splice(index, 1);
    this.reload();
  }

  reload() {
    //console.log(this.dataset)
    this.dataSource = new MatTableDataSource<Element>(this.dataset);
  }

  onTextValueChangeBatch(event) {
    //console.log(this.dataset[0].itemId);
    //console.log(this.item);
    //console.log(event.target.value);
    if (event.target.value) {
      this.sharedservice
        .getStockBatch(
          "storeId eq " +
          this.item.storeId +
          " and facilityId eq " +
          this.item.facilityId +
          " and itemId eq " +
          this.dataset[0].itemId +
          " and batchNumber eq '" +
          event.target.value +
          "'",
          "*",
          false
        )
        .then((response) => {
          if (response.value[0]) {
            //this.batchStock.expiryDate = response.value[0].expiryDate;
          }
        });
    }
  }

  onTextValueChangeMRP(event, row) {
    const index = this.dataset.findIndex(
      (x) => x.rowIdentifier === row.rowIdentifier
    );
    //console.log(index);
    //console.log(event.target.value);
    const value = event.target.value;

    let batchratewithtax =
      Number(row.purchaseRate) +
      Number(row.purchaseRate) * (Number(row.taxPercentage) / 100);
    let batchtaxamount =
      Number(row.purchaseRate) * (Number(row.taxPercentage) / 100);
    row.taxAmount = batchtaxamount;

    if (
      row.batchMrp != "" &&
      Number(Number(row.batchMrp).toFixed(3)) <
      Number(Number(batchratewithtax).toFixed(3))
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.MRPValidation")
      );
      row.batchMrp = "";
      return;
    }
    //console.log(row.batchSellingPrice)
    if (
      row.batchSellingPrice != "" &&
      (Number(Number(batchratewithtax).toFixed(3)) <
        Number(Number(row.purchaseRate).toFixed(3)) ||
        Number(Number(batchratewithtax).toFixed(3)) >
        Number(Number(row.batchSellingPrice).toFixed(3)))
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("GoodsReceipt.SellingPriceValidation")
      );
      row.batchSellingPrice = "";
      return;
    }
  }

  onTextValueChangeQty(event, row) {
    if (row.receivedQty <= 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("PORequisition.Invalidqty"));
      row.receivedQty = row.totalQty;
      return;
    }

    // Calculate total received quantity for related rows (same itemId)
    let totalReceivedQty = 0;
    let relatedRows = this.dataset.filter(x =>
      x.itemId == row.itemId
    );

    relatedRows.forEach((element) => {
      totalReceivedQty += Number(element.receivedQty);
    });

    const groupTotalQty = relatedRows.reduce(
      (sum, r) => sum + Number(r.totalQty),
      0
    );

    // Validate against original total quantity
    if (totalReceivedQty > groupTotalQty) {
      const sumOther = totalReceivedQty - Number(row.receivedQty);
      const maxForThisRow = groupTotalQty - sumOther;
      row.receivedQty = Math.max(0, maxForThisRow);
      row.purchaseAmount = (Number(row.receivedQty) * Number(row.purchaseRate)).toFixed(3);
      row.discountAmount = ((Number(row.receivedQty) * Number(row.purchaseRate)) * (Number(row.discountPer) / 100));
      row.discountAmountTwo = (((Number(row.receivedQty) * Number(row.purchaseRate)) - ((Number(row.receivedQty) * Number(row.purchaseRate)) * (Number(row.discountPer) / 100))) * (Number(row.discountPerTwo) / 100));
      row.netAmount = (Number(row.receivedQty) * Number(row.purchaseRate)) - ((Number(row.receivedQty) * Number(row.purchaseRate)) * (Number(row.discountPer) / 100)) - (((Number(row.receivedQty) * Number(row.purchaseRate)) - ((Number(row.receivedQty) * Number(row.purchaseRate)) * (Number(row.discountPer) / 100))) * (Number(row.discountPerTwo) / 100));

      this.formValidationService.showFailerToast(
        "Total received quantity cannot exceed original total quantity of " + groupTotalQty
      );
      return;
    }

    // Continue with existing calculations
    relatedRows.forEach((element) => {
      element.purchaseAmount = (Number(element.receivedQty) * Number(element.purchaseRate)).toFixed(3);
      element.discountAmount = ((Number(element.receivedQty) * Number(element.purchaseRate)) * (Number(element.discountPer) / 100));
      element.discountAmountTwo = (((Number(element.receivedQty) * Number(element.purchaseRate)) - ((Number(element.receivedQty) * Number(element.purchaseRate)) * (Number(element.discountPer) / 100))) * (Number(element.discountPerTwo) / 100));
      element.netAmount = (Number(element.receivedQty) * Number(element.purchaseRate)) - ((Number(element.receivedQty) * Number(element.purchaseRate)) * (Number(element.discountPer) / 100)) - (((Number(element.receivedQty) * Number(element.purchaseRate)) - ((Number(element.receivedQty) * Number(element.purchaseRate)) * (Number(element.discountPer) / 100))) * (Number(element.discountPerTwo) / 100));
    });
  }


  // blurchange(event, row) {
  //   //console.log(event.target.value)
  //   row.expiryDateShow = this.datepipe.transform(
  //     event.target.value,
  //     "dd/MM/yyyy"
  //   );
  //   row.expiryDate =
  //     this.datepipe.transform(event.target.value, "yyyy-MM-dd") +
  //     "T00:00:00.000Z";
  // }

  onChange(event, row) {
    row.expiryDateShow = event.target.value;
    row.expiryDate = row.expiryDateShow;
  }

  private setUniqueIdentifier(item: any) {
    if (item) {
      item.rowIdentifier = uuidv4();
    }
  }

  private setUniqueIdentifierOfRow(data: Array<any>) {
    if (data) {
      data.forEach((item, index) => {
        this.setUniqueIdentifier(item);
      });
    }
  }

  private refreshLocalData() {
    this.dataSource.data = this.dataSource.data;
  }
}
