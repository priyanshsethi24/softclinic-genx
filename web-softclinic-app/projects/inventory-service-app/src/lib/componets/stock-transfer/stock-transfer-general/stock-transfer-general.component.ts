import { AfterViewInit, Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, MatSelectComponent } from 'pck-general-components';
import { StockTransferModel } from '../../../models/stock-transfer-model';
import { SharedService } from '../../../services/shared.service';
import { StockTransferService } from '../../../services/stocktransfer-service';

@Component({
  selector: 'invt-stock-transfer-general',
  templateUrl: './stock-transfer-general.component.html',
  styleUrls: ['./stock-transfer-general.component.css']
})
export class StockTransferGeneralComponent implements OnInit, AfterViewInit, OnChanges {

  @ViewChild('storelist', { static: false }) public StoreComponent: MatSelectComponent;
  @ViewChild('documentstatus', { static: false }) public DocumentComponent: MatSelectComponent;

  @Input() item: StockTransferModel;
  @Input() formGroup: FormGroup;

  module = "STOCKTRANSFER";
  submitted: boolean = false;
  employeeData: any;
  userId: any;
  storeData: any;
  facilityData: CommonDropdownModel[] = [];
  transferTypeData: any;
  grnList: boolean = true;
  transitStoreData: any;
  tostoreData: any = [];

  constructor(private sharedService: SharedService,
    public stockTransferService: StockTransferService,
    public common: CommonMethod) {
    this.stockTransferService.itemInfoDetails.subscribe((value) => {
      this.addItemToTransfer(value);
    })
    this.stockTransferService.deletePurchaseItem.subscribe((value) => {
      this.deleteItemToTransfer(value);
    })
  }

  ngOnInit(): void {
    this.userId = this.common.getTokenValue("UserId");

    this.item.documentDate = this.item.documentDate || new Date();
    if (!this.item.id) {
      this.item.documentStatus = this.item.documentStatus || "DOCUMENTAPPROVED";
      this.item.stockTransferItemDetail = this.item.stockTransferItemDetail || [];
    }
    this.formGroup.controls["documentDate"].disable();
    this.formGroup.controls["documentStatus"].setValue(this.item.documentStatus || "", {
      emitEvent: false,
    });
    this.item.transferredBy = this.common.getTokenValue("UserId");
    this.item.receivedStatus = "PENDING";
    this.radioChangeService("DIRECTSTOCKTRANSFER");
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes["item"] || !this.formGroup) {
      return;
    }
    const cur = changes["item"].currentValue as StockTransferModel | undefined;
    if (!cur?.id) {
      return;
    }
    this.formGroup.patchValue(
      {
        documentStatus: cur.documentStatus || "",
        sourceStore: cur.sourceStore || "",
        transitStoreId: cur.transitStoreId || "",
        destinationStore: cur.destinationStore || "",
        facilityId: cur.facilityId || "",
        remarks: cur.remarks || "",
      },
      { emitEvent: false },
    );
  }

  ngAfterViewInit(): void {
    void this.bootstrapAfterView();
  }

  private async bootstrapAfterView(): Promise<void> {
    await this.BindMasterData();
    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);
      if (response?.facilityId) {
        this.item.facilityId = response.facilityId;
        this.onFacilitySelection(response.facilityId);
      }
    }
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getStoreMaster("storeType ne 'INTRANSITSTORE'", ""),
        this.sharedService.getUser(this.item.transferredBy),
        this.sharedService.getFacilityList("", ""),
        this.sharedService.getStoreMaster("storeType eq 'INTRANSITSTORE'", "*"),
      ]).then(function (response: any) {
        current.DocumentComponent?.setDataSource(response[0]);
        current.StoreComponent?.setDataSource(response[1].value);
        current.storeData = response[1].value;

        if (current.item.id) {
          current.tostoreData = current.storeData;
        }

        current.employeeData = response[2];
        current.facilityData = response[3].value;
        current.item.transferredByName = current.employeeData.name;
        current.transitStoreData = response[4].value;
        resolve();
      });
    });
  }

  addItemToTransfer(data) {
    var editindex = this.item.stockTransferItemDetail.findIndex(x => x == data);
    if (editindex >= 0) {
      this.item.stockTransferItemDetail[editindex] = data
    } else {
      this.item['stockTransferItemDetail'].push(data);
    }
    /*this.item.stockTransferItemDetail.forEach(element => {
      this.item.adjustmentValue += element.adjustmentAmount
    });*/
    //this.adjustmentTypeDisable = true;
  }

  deleteItemToTransfer(index) {
    if (this.item.stockTransferItemDetail.length > 0) {
    } else {

    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onStatus(event) {
    this.item.documentStatus = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onStoreSelection(event) {
    console.log(event);
    this.item.sourceStore = event;
    this.tostoreData = [];
    this.storeData.forEach((element) => {
      if (element.id == event) {
        //this.storeData.splice(index, 1);
      } else {
        console.log(element)
        this.tostoreData.push(element);
      }
    });

  }

  onTransitStoreSelection(event) {
    this.item.transitStoreId = event;
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
    this.sharedService.getStoreMaster("storeType ne 'INTRANSITSTORE' and facilityId eq " + event, "").then((response: any) => {
      this.StoreComponent.setDataSource(response.value);
      this.storeData = response.value;
    });
  }

  onDestinationStore(event) {
    this.item.destinationStore = event;
  }

  onTransferType(event) {
    this.item.transferType = event;
  }

  radioChangeService(val) {
    if (val == 'GRNTRANSFER') {
      this.grnList = false;
    } else {
      this.grnList = true;
    }
    this.item.stockTransferType = val;
  }

  onDateChange(datevalue, fieldName) { }

  saveDocument(event) {
  }
}
