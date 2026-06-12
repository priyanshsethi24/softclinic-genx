import { Component, Input, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, MatSelectComponent } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';
import { StockTransferRequestModel } from '../../../models/stock-transfer-request-model';
import { StockTransferRequestService } from '../../../services/stocktransferrequest-service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'invt-stock-transfer-request-general',
  templateUrl: './stock-transfer-request-general.component.html',
  styleUrls: ['./stock-transfer-request-general.component.css']
})
export class StockTransferRequestGeneralComponent implements OnInit {

  @ViewChild('storelist', { static: false }) public StoreComponent: MatSelectComponent;
  @ViewChild('documentstatus', { static: false }) public DocumentComponent: MatSelectComponent;

  @Input() item: StockTransferRequestModel;
  @Input() formGroup: FormGroup;

  module = "STOCKTRANSFERREQUEST";
  submitted: boolean = false;
  employeeData: any;
  storeData: any;
  facilityData: CommonDropdownModel[] = [];
  transferTypeData: any;
  grnList: boolean = true;
  transitStoreData: any;
  tostoreData: any = [];

  constructor(private sharedService: SharedService,
    public stockTransferRequestService: StockTransferRequestService,
    public common: CommonMethod,
    private route: ActivatedRoute) {
    this.stockTransferRequestService.itemInfoDetails.subscribe((value) => {
      this.addItemToTransfer(value);
    })
    this.stockTransferRequestService.deletePurchaseItem.subscribe((value) => {
      this.deleteItemToTransfer(value);
    })
  }

  async ngOnInit() {
    this.item.documentDate = new Date();
    this.item.documentStatus = 'DOCUMENTSUBMITTED';
    this.formGroup.controls["documentDate"].disable();
    this.item.requestedBy = this.common.getTokenValue("UserId");
    await this.BindMasterData();
    this.selectDefaultFacilityAndStore();

    if(this.item.id) {
    } else {
      this.item.stocktransferrequestitemdetail = [];
    }
  }

  selectDefaultFacilityAndStore() {
    var path = "";
    this.route.url.subscribe((url) => {
      path = url[1].path
    })
    if(path === "create") {
      let userId = this.common.getTokenValue("UserId");
      this.sharedService.getUserPreference(userId).then((response: any) => {
        this.item.facilityId = response != null && response.facilityId != null ? response.facilityId : '00000000-0000-0000-0000-000000000000';
        this.item.sourceStore = response != null && response.facilityId != null ? response.storeId : '00000000-0000-0000-0000-000000000000';
        if(this.item.sourceStore != '00000000-0000-0000-0000-000000000000') {
          this.onStoreSelection(this.item.sourceStore);
        }
      });
    }
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("StockConsumptionDocumentStatus"),
        this.sharedService.getStoreMaster("storeType ne 'INTRANSITSTORE'", ""),
        this.sharedService.getUser(this.item.requestedBy),
        this.sharedService.getFacilityList("", ""),
        this.sharedService.getStoreMaster("storeType eq 'INTRANSITSTORE'", "*"),
      ]).then(function (response: any) {
        current.DocumentComponent.setDataSource(response[0]);
        current.StoreComponent.setDataSource(response[1].value);
        current.storeData = response[1].value;
        current.tostoreData = current.storeData;
        current.employeeData = response[2];
        current.facilityData = response[3].value;
        current.item.requestedByName = current.employeeData.name;
        current.transitStoreData = response[4].value;
        resolve();
      });
    });
  }

  addItemToTransfer(data) {
    var editindex = this.item.stocktransferrequestitemdetail.findIndex(x => x == data);
    if(editindex >= 0) {
      this.item.stocktransferrequestitemdetail[editindex] = data
    } else {
      this.item['stockTransferItemDetail'].push(data);
    }
  }

  deleteItemToTransfer(index) {
    if(this.item.stocktransferrequestitemdetail.length > 0) {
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
      if(element.id == event) {
        //this.storeData.splice(index, 1);
      } else {
        console.log(element)
        this.tostoreData.push(element);
      }
    });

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

  onDateChange(datevalue, fieldName) { }

  saveDocument(event) {
  }

}
