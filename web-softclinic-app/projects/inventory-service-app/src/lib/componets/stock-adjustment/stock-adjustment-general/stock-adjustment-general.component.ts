import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, MatSelectComponent } from 'pck-general-components';
import { StockAdjustmentModel } from '../../../models/stock-adjustment-model';
import { SharedService } from '../../../services/shared.service';
import { StockAjustmentService } from '../../../services/stockadjustment-service';

@Component({
  selector: 'invt-stock-adjustment-general',
  templateUrl: './stock-adjustment-general.component.html',
  styleUrls: ['./stock-adjustment-general.component.css']
})
export class StockAdjustmentGeneralComponent implements OnInit {

  @ViewChild('storelist', { static: false }) public StoreComponent: MatSelectComponent;
  @ViewChild('documentstatus', { static: false }) public DocumentComponent: MatSelectComponent;

  @Input() item: StockAdjustmentModel;
  @Input() formGroup: FormGroup;

  module = "STOCKADJUSTMENT";
  adjustmentData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  submitted: boolean = false;
  employeeData: any;
  adjustmentTypeDisable: boolean = false;

  constructor(private sharedService: SharedService,
    public stockAjustmentService: StockAjustmentService,
    public common: CommonMethod) {
    this.stockAjustmentService.itemInfoDetails.subscribe((value) => {
      this.addItemToAdjustment(value);
    })
    this.stockAjustmentService.deletePurchaseItem.subscribe((value) => {
      this.deleteItemToAdjustment(value);
    })
  }

  ngOnInit(): void {
    if(this.item.id) {
    } else {
      this.item.stockAdjustmentDetail = [];
    }

    this.item.documentDate = new Date();
    this.item.documentStatus = 'DOCUMENTAPPROVED';
    this.formGroup.controls["documentDate"].disable();
    this.item.expenseAccount = '';
    this.item.adjustmentAccountCode = 0;
    this.item.stockadjustedBy = this.common.getTokenValue("UserId");
    this.radioChangeService('DIRECTSTOCKADJUSTMENT');
    this.BindMasterData();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getStoreMaster("", ""),
        this.sharedService.getUser(this.item.stockadjustedBy),
        this.sharedService.fetch_Enum_From_stockIssueMethod("AdjustmentType"),
        this.sharedService.getFacilityList("", ""),
      ]).then(function (response: any) {
        current.DocumentComponent.setDataSource(response[0]);
        if (!current.formGroup.get('documentStatus')?.value) {
          current.formGroup.patchValue({ documentStatus: current.item.documentStatus });
        }
        current.StoreComponent.setDataSource(response[1].value);
        current.employeeData = response[2];

        current.item.stockadjustedByName = current.employeeData.name;
        current.adjustmentData = response[3];
        current.facilityData = response[4].value;
        resolve();
      });
    });
  }

  addItemToAdjustment(data) {
    var editindex = this.item.stockAdjustmentDetail.findIndex(x => x == data);
    if(editindex >= 0) {
      this.item.stockAdjustmentDetail[editindex] = data
    } else {
      this.item['stockAdjustmentDetail'].push(data);
    }
    this.item.stockAdjustmentDetail.forEach(element => {
      this.item.adjustmentValue += element.adjustmentAmount
    });
    this.adjustmentTypeDisable = true;
  }

  deleteItemToAdjustment(index) {
    if(this.item.stockAdjustmentDetail.length > 0) {
      this.item.stockAdjustmentDetail.forEach(element => {
        this.item.adjustmentValue += Number(element.adjustmentAmount)
      });
    } else {
      this.adjustmentTypeDisable = false;
      this.item.adjustmentValue = 0;
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
  }

  onStatus(event) {
    this.item.documentStatus = event;
  }

  radioChangeService(val) {
    this.item.documentSource = val;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onStoreSelection(event) {
    this.item.storeId = event;
  }

  onAdjustedTypeChange(event) {
    this.item.adjustmentType = event;
  }

  onDateChange(datevalue, fieldName) { }

  onstockadjustedBy(event) { }
  onExpenseAmount(event) { }
}


