import {
  AfterViewInit,
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  MatSelectComponent,
} from "pck-general-components";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { GoodReceiptModel } from "../../../models/goods-receipt-model";
import { SharedService } from "../../../services/shared.service";
import { ActivatedRoute } from "@angular/router";

@Component({
  selector: "invt-goods-general",
  templateUrl: "./goods-general.component.html",
  styleUrls: ["./goods-general.component.css"],
})
export class GoodsGeneralComponent implements OnInit, AfterViewInit, OnChanges {
  @ViewChild("storelist", { static: false })
  public StoreComponent: MatSelectComponent;
  @ViewChild("documentstatus", { static: false })
  public DocumentComponent: MatSelectComponent;

  @Input() item: GoodReceiptModel;
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  grnData: CommonDropdownModel[] = [];
  searchList: CommonDropdownModel[] = [];
  SupplierTypeData: CommonDropdownModel[] = [];
  facilityData: any;
  module: string = "GOODS_RECEIPT_NOTE";
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  searchFailed = false;
  vendorData: any;
  onceVendorSelected: boolean = true;
  userId:any;

  constructor(
    private sharedService: SharedService,
    public commonmethod: CommonMethod,
    public route: ActivatedRoute
  ) {}

  async ngOnInit(): Promise<void> {
    this.userId = this.commonmethod.getTokenValue("UserId");

    this.item.documentDate = this.item.documentDate || new Date();
    this.item.dueDate = this.item.dueDate || new Date();
    if (!this.item.id) {
      this.item.documentStatus = this.item.documentStatus || "DOCUMENTAPPROVED";
    }
    this.formGroup.controls["documentDate"].disable();
    this.formGroup.controls["documentStatus"].setValue(this.item.documentStatus || "", {
      emitEvent: false,
    });

    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);
      if (response) {
        this.item.facilityId = response?.facilityId;
        this.item.storeId = response?.storeId;
      }
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes["item"] || !this.formGroup) {
      return;
    }
    const cur = changes["item"].currentValue as GoodReceiptModel | undefined;
    if (!cur?.id) {
      return;
    }
    this.formGroup.patchValue(
      {
        documentStatus: cur.documentStatus || "",
        facilityId: cur.facilityId || "",
        storeId: cur.storeId || "",
        grnType: cur.grnType || "",
        supplierType: cur.supplierType || "",
      },
      { emitEvent: false },
    );
  }

  ngAfterViewInit(): void {
    void this.bootstrapDropdownsAfterView();
  }

  private async bootstrapDropdownsAfterView(): Promise<void> {
    await this.BindMasterData();
    this.route.params.subscribe((params) => {
      const id = params["id"];
      this.item.purchaseOrderId = id;
      if (id) {
        this.item.grnType = "POGRN";
      } else {
        this.item.grnType = "REGULAR";
      }
      this.formGroup.controls["grnType"].setValue(this.item.grnType);
      this.onGrnChange(this.item.grnType);
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onStatus(event) {
    this.item.documentStatus = event;
  }

  onGrnChange(event) {
    this.item.grnType = event;
  }

  onsupplierTypeSelection(id) {
    this.item.supplierType = id;
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === "documentDate") {
      this.item.documentDate = datevalue;
    } else if(fieldName === "challanDate") {
      this.item.challanDate = datevalue;
    } else if(fieldName === "invoiceDate") {
      this.item.invoiceDate = datevalue;
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if(field.text === "rate") {
      //this.onBlurEvent(field.value);
    }
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onStoreSelection(event) {
    this.item.storeId = event;
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
    this.sharedService
      .getStoreMaster("facilityId eq " + event, "")
      .then((response: any) => {
        this.StoreComponent.setDataSource(response.value);
      });
  }

  onSearchSelection(event) {
    this.item.vendorId = event.item.id;
    this.item.vendorName = event.item.name;
    this.formGroup.controls["vendorId"].disable();
    this.item.supplierType = event.item.supplierType;
    this.formGroup.controls["supplierType"].disable();
  }

  formatter(value: any) {
    if(value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  changeVendor() {}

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
        //this.sharedservice.getAllStockSearch("status eq 'ACTIVE' and contains(tolower(displayName), tolower('" + term + "'))", "", false, null, 20)
      ]).then(function (response: any) {
        current.searchList = response[0].value;
        resolve();
      });
    });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.fetch_Enum_From_stockIssueMethod("GrnType"),
        this.sharedService.getVendorsSupplier(
          "vendorType in ('SUPPLIER','VENDOR')",
          "*",
          false
        ),
        this.sharedService.getFacilityList("", ""),
        this.sharedService.fetch_Enum_From_stockIssueMethod("SupplierTypeList"),
      ]).then(function (response: any) {
        current.DocumentComponent?.setDataSource(response[0]);
        current.StoreComponent?.setDataSource(response[1].value);
        current.grnData = response[2];
        current.vendorData = response[3].value;

        const vendorName = current.vendorData.find(
          (x) => x.id === current.item.vendorId
        );
        if(vendorName) {
          current.item.vendorName = vendorName.displayName;
          current.invName = vendorName.displayName;
        }
        current.facilityData = response[4].value;
        current.SupplierTypeData = response[5];
        resolve();
      });
    });
  }
}
