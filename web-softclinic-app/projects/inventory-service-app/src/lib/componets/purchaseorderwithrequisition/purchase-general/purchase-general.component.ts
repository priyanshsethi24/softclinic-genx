import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, MatSelectComponent } from 'pck-general-components';
import { Observable, Subject } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { PurchaseOrderModel } from '../../../models/purchase-order-model';
import { PurchaseOrderService } from '../../../services/purchase-order-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'invt-purchase-general',
  templateUrl: './purchase-general.component.html',
  styleUrls: ['./purchase-general.component.css']
})
export class PurchaseGeneralComponent implements OnInit {

  @ViewChild('storelist', { static: false }) public StoreComponent: MatSelectComponent;
  @ViewChild('purchasetype', { static: false }) public PurchaseTypeComponent: MatSelectComponent;
  @ViewChild('purchaseordertype', { static: false }) public PurchaseOrderTypeComponent: MatSelectComponent;
  @ViewChild('documentstatus', { static: false }) public DocumentComponent: MatSelectComponent;

  @Input() item: PurchaseOrderModel;
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  vendorData: any;
  SupplierTypeData: any;
  purchaseTypeData: any;
  purchaseOrderTypeData: any;
  facilityData: any;
  storeData: any;
  userId: any;
  searchList: CommonDropdownModel[] = [];
  invName: string;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searchFailed = false;
  module: string = 'PURCHASEORDER';

  constructor(private sharedService: SharedService,
    public common: CommonMethod,
    public purchaseOrderService: PurchaseOrderService) { }

  private syncControlValue(controlName: string, value: any) {
    this.formGroup?.controls?.[controlName]?.setValue(value, { emitEvent: false });
  }

  private syncDefaultsFromItem() {
    this.syncControlValue("storeId", this.item?.storeId ?? "");
    this.syncControlValue("documentStatus", this.item?.documentStatus ?? null);
    this.syncControlValue("purchaseOrderType", this.item?.purchaseOrderType ?? null);
    this.syncControlValue("organisationId", this.item?.organisationId ?? null);
    this.syncControlValue("purchaseType", this.item?.purchaseType ?? null);
    this.syncControlValue("vendorType", this.item?.vendorType ?? null);
  }

  private syncAdvanceCurrencyDefaults() {
    this.syncControlValue("advanceCurr", this.item?.purchaseAdvanceDetail?.advanceCurr ?? null);
    this.syncControlValue("amountCurr", this.item?.purchaseAdvanceDetail?.amountCurr ?? null);
    this.syncControlValue("balanceCurr", this.item?.purchaseAdvanceDetail?.balanceCurr ?? null);
  }

  async ngOnInit() {

    this.userId = this.common.getTokenValue("UserId");

    if (!this.item) {
      this.item = new PurchaseOrderModel();
    }
    this.item.purchaseOrderDate = new Date();
    this.item.dueDate = new Date();
    this.item.validityDate = new Date();
    this.item.documentStatus = "DOCUMENTENTRY";
    this.syncControlValue("documentStatus", this.item.documentStatus);
    this.formGroup.controls["purchaseOrderDate"].disable();
    this.item.priceMatrixId = '00000000-0000-0000-0000-000000000000';
    this.item.billStructureId = '00000000-0000-0000-0000-000000000000';
    this.item.inspCommtId = '00000000-0000-0000-0000-000000000000';

    await this.BindMasterData();
    this.syncDefaultsFromItem();
    this.syncAdvanceCurrencyDefaults();

    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.item.storeId = response.storeId;
        this.onStoreSelection(response.storeId);
        this.syncControlValue("storeId", this.item.storeId);
      }

    }
  }

  get f() {
    return this.formGroup.controls;
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getStoreMaster("", "*"),
        this.sharedService.getVendorsSupplier("vendorType in ('SUPPLIER','VENDOR')", "*", false),
        this.sharedService.fetch_Enum_From_stockIssueMethod("SupplierTypeList"),
        this.sharedService.getFacilityList("", "id,code, name,displayName,basecurrencyid"),
        this.sharedService.fetch_Enum_From_stockIssueMethod("PurchaseType"),
        this.sharedService.fetch_Enum_From_stockIssueMethod("PurchaseOrderType"),
      ]).then(function (response: any) {
        current.DocumentComponent.setDataSource(response[0]);
        // current.StoreComponent.setDataSource(response[1].value);
        current.storeData = response[1].value
        current.vendorData = response[2].value;

        console.log(response[1].value);
        const vendorName = current.vendorData.find(
          (x) => x.id === current.item.vendorId
        );
        console.log(vendorName)
        if (vendorName) {
          current.item.vendorName = vendorName.displayName;
          current.invName = vendorName.displayName;
        }
        current.SupplierTypeData = response[3];
        current.facilityData = response[4].value;
        console.log(current.facilityData)
        current.purchaseOrderTypeData = response[6];
        current.purchaseTypeData = response[5];
        current.PurchaseOrderTypeComponent.setDataSource(response[6]);
        current.PurchaseTypeComponent.setDataSource(response[5]);

        // If store not set and only one store exists, default it and patch control.
        if (
          (!current.item?.storeId || current.item.storeId === "") &&
          current.storeData &&
          current.storeData.length === 1
        ) {
          current.item.storeId = current.storeData[0].id;
        }
        // If dropdowns have single option and item is empty, default them.
        if (
          (!current.item?.purchaseOrderType || current.item.purchaseOrderType === "") &&
          current.purchaseOrderTypeData &&
          current.purchaseOrderTypeData.length === 1
        ) {
          current.item.purchaseOrderType = current.purchaseOrderTypeData[0].id;
        }
        if (
          (!current.item?.purchaseType || current.item.purchaseType === "") &&
          current.purchaseTypeData &&
          current.purchaseTypeData.length === 1
        ) {
          current.item.purchaseType = current.purchaseTypeData[0].id;
        }

        current.syncDefaultsFromItem();
        resolve();
      });
    });
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onPurchaseTypeSelection(event) {
    this.item.purchaseType = event;
    this.syncControlValue("purchaseType", this.item.purchaseType);
  }

  onStatus(event) {
    this.item.documentStatus = event;
    this.syncControlValue("documentStatus", this.item.documentStatus);
  }

  onStoreSelection(event) {
    this.item.storeId = event;
    this.syncControlValue("storeId", this.item.storeId);
    console.log(this.storeData)
    const storeName = this.storeData.find(
      (x) => x.id === event
    );
    if (storeName) {
      this.item.organisationId = storeName.facilityId;
      this.item.facilityId = storeName.facilityId;
      this.syncControlValue("organisationId", this.item.organisationId);
      const facName = this.facilityData.find(
        (x) => x.id === this.item.organisationId
      );
      if (facName) {
        this.item.purchaseAdvanceDetail.advanceCurr = facName.basecurrencyid;
        this.item.purchaseAdvanceDetail.amountCurr = facName.basecurrencyid;
        this.item.purchaseAdvanceDetail.balanceCurr = facName.basecurrencyid;
        this.syncAdvanceCurrencyDefaults();
      }
    }
  }

  onsupplierTypeSelection(id) {
    this.item.vendorType = id;
  }

  onOrgSelection(event) {
    this.item.organisationId = event;
    this.syncControlValue("organisationId", this.item.organisationId);
  }

  onPurchaOrdSelection(event) {
    this.item.purchaseOrderType = event;
    this.syncControlValue("purchaseOrderType", this.item.purchaseOrderType);
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'purchaseOrderDate') {
      this.item.purchaseOrderDate = datevalue;
    } else if (fieldName === 'validityDate') {
      this.item.validityDate = datevalue;
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onGroupCheck(event) {
    if (event.checked == false) {
      this.item.isLetterCredit = false;
    } else {
      this.item.isLetterCredit = true;
    }
  }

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
      switchMap(term => (term === '' || term.toString().length < 3) ? [] :
        new Promise((resolve, reject) => {
          term = term.toLowerCase();
          this.BindMasterVendorData(term)
            .then(() => {
              resolve(this.searchList);
              return this.searchList;
            });

        })
      ), catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      })
    );

  private BindMasterVendorData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getVendorsSupplier("contains(tolower((name)),tolower('" + term + "')) and vendorType in ('SUPPLIER','VENDOR')", "*", false)
      ]).then(function (response: any) {
        current.searchList = response[0].value;
        resolve();
      });
    });
  }

  onSearchSelection(event) {
    this.item.vendorId = event.item.id;
    this.item.vendorName = event.item.name;
    this.formGroup.controls["vendorId"].disable();
    this.item.vendorType = event.item.supplierType;
    this.formGroup.controls["vendorType"].disable();
  }

  changeVendor() {
  }
}
