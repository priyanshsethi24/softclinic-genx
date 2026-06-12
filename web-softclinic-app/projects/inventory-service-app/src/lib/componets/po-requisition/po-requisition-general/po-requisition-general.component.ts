import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, MatSelectComponent } from 'pck-general-components';
import { PORequisitionModel } from '../../../models/po-requisition-model';
import { FormGroup } from '@angular/forms';
import { SharedService } from '../../../services/shared.service';
import { PORequisitionService } from '../../../services/po-requisition-service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'invt-po-requisition-general',
  templateUrl: './po-requisition-general.component.html',
  styleUrls: ['./po-requisition-general.component.css']
})
export class PoRequisitionGeneralComponent implements OnInit {

  @ViewChild('storelist', { static: false }) public StoreComponent: MatSelectComponent;
  @ViewChild('documentstatus', { static: false }) public DocumentComponent: MatSelectComponent;

  @Input() item: PORequisitionModel;
  @Input() formGroup: FormGroup;

  module = "POREQUISITION";
  submitted: boolean = false;
  employeeData: any;
  storeData: any;
  facilityData: CommonDropdownModel[] = [];
  transferTypeData: any;
  grnList: boolean = true;
  transitStoreData: any;
  tostoreData: any = [];

  constructor(private sharedService: SharedService,
    public poRequisitionService: PORequisitionService,
    public common: CommonMethod,
    private route: ActivatedRoute) {
    this.poRequisitionService.itemInfoDetails.subscribe((value) => {
      this.addItemToTransfer(value);
    })
    this.poRequisitionService.deletePurchaseItem.subscribe((value) => {
      this.deleteItemToTransfer(value);
    })
  }

  private syncStoreControlValue(storeId: string) {
    this.formGroup?.controls?.["store"]?.setValue(storeId ?? "", { emitEvent: false });
  }

  private syncDocumentStatusControlValue(documentStatus: string) {
    this.formGroup?.controls?.["documentStatus"]?.setValue(documentStatus ?? null, {
      emitEvent: false,
    });
  }

  async ngOnInit() {
    this.item.documentDate = new Date();
    this.item.documentStatus = 'DOCUMENTSUBMITTED';
    this.syncDocumentStatusControlValue(this.item.documentStatus);
    this.formGroup.controls["documentDate"].disable();
    this.item.requestedBy = this.common.getTokenValue("UserId");
    await this.BindMasterData();
    this.selectDefaultFacilityAndStore();

    if(this.item.id) {
    } else {
      this.item.poRequisitionItemDetail = [];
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
        this.item.store = response != null && response.facilityId != null ? response.storeId : '00000000-0000-0000-0000-000000000000';
        this.syncStoreControlValue(this.item.store);
        if(this.item.store != '00000000-0000-0000-0000-000000000000') {
          this.onStoreSelection(this.item.store);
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

        // Patch default values into reactive controls so selects show defaults.
        if (
          (!current.item?.store || current.item.store === "") &&
          current.storeData &&
          current.storeData.length === 1
        ) {
          current.item.store = current.storeData[0].id;
        }
        current.syncStoreControlValue(current.item?.store);
        current.syncDocumentStatusControlValue(current.item?.documentStatus);

        resolve();
      });
    });
  }

  addItemToTransfer(data) {
    var editindex = this.item.poRequisitionItemDetail.findIndex(x => x == data);
    if(editindex >= 0) {
      this.item.poRequisitionItemDetail[editindex] = data
    } else {
      this.item['poRequisitionItemDetail'].push(data);
    }
  }

  deleteItemToTransfer(index) {
    if(this.item.poRequisitionItemDetail.length > 0) {
    } else {

    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onStatus(event) {
    this.item.documentStatus = event;
    this.syncDocumentStatusControlValue(this.item.documentStatus);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onStoreSelection(event) {
    console.log(event);
    this.item.store = event;
    this.syncStoreControlValue(this.item.store);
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
    this.item.store = event;
  }

  onDateChange(datevalue, fieldName) { }

  saveDocument(event) {
  }
}
