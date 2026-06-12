import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { Subject } from 'rxjs';
import { StockDetailsModel } from '../../models/stockdetails-model';
import { OpeningstockService } from '../../services/openingstock-service';
import jwt_decode from 'jwt-decode';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe } from '@angular/common';

import moment from 'moment';
import Swal from 'sweetalert2';
import { OpeningStockItemComponent } from './opening-stock-item/opening-stock-item.component';
import { SharedService } from '../../services/shared.service';
@Component({
  selector: 'invt-opening-stock-detail',
  templateUrl: './opening-stock-detail.component.html',
  styleUrls: ['./opening-stock-detail.component.css']
})
export class OpeningStockDetailComponent implements OnInit {

  private itemListComponent: OpeningStockItemComponent;
  @ViewChild('itemDetail') set objectiveSearchcontent(content: OpeningStockItemComponent) {
    if (content && !this.itemListComponent) {
      this.itemListComponent = content;
    }
  }

  @ViewChild('storelist', { static: false }) public StoreComponent: MatSelectComponent;
  @ViewChild('documentstatus', { static: false }) public DocumentComponent: MatSelectComponent;


  item: StockDetailsModel;
  formGroup: FormGroup;
  module = "STOCKDETAIL";
  employeeData: any;
  facilityData: any;

  stockdetails: string;
  itemdetails: string;
  batchdetails: string;
  tabindex: number = 0;

  submitted = false;
  generalTab: string;
  itemTab: string;
  showSubmitButton: boolean = true;

  constructor(public translationService: ResourceTranslationService,
    public OpeningstockService: OpeningstockService,
    private formValidationService: FormValidationService,
    public commonmethod: CommonMethod,
    private router: Router,
    private sharedService: SharedService,
    private datePipe: DatePipe,
    private route: ActivatedRoute) { }

  async ngOnInit() {
    this.generalTab = this.translationService.translate("AuditLog.General");
    this.itemTab = this.translationService.translate("OpeningStock.ItemDetails");
    this.BindFormgroup();


    await this.route.params.subscribe(async (params) => {
      var id = params["id"];
      if (id) {
        this.showSubmitButton = false;
        await this.OpeningstockService.getStockDetail(id).then(async (response) => {
          this.item = response;
          await this.onFacilitySelection(this.item.facilityId);
          this.itemListComponent?.setItem(response.openingstockdetail);
        }).then(() => {
          this.BindMasterData();
        });
      } else {
        this.item = new StockDetailsModel();
        this.item.openingstockdetail = [];
        this.item.documentDate = new Date();
        this.item.documentStatus = 'DOCUMENTAPPROVED';
        this.formGroup.controls["documentDate"].disable();
        var token, decoded;
        token = localStorage.getItem("access_token");
        decoded = jwt_decode(token);
        this.item.preparedBy = decoded.UserId;
        await this.setFacilityAndStore(decoded.UserId);
        this.BindMasterData();
      }
    });
  }

  private async setFacilityAndStore(userId: string) {
    await this.sharedService.getSystemSetting(userId).then(async (response) => {
      if (response) {
        this.item.facilityId = response.facilityId ?? "00000000-0000-0000-0000-000000000000";
        await this.onFacilitySelection(this.item.facilityId);
        this.item.storeId = response.storeId ?? "00000000-0000-0000-0000-000000000000";
      }
    })
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("DocumentStatus"),
        this.sharedService.getUser(this.item.preparedBy),
        this.sharedService.getFacilityList("", ""),
      ]).then(function (response: any) {
        current.DocumentComponent.setDataSource(response[0]);
        if (!current.formGroup.get('documentStatus')?.value) {
          current.formGroup.patchValue({ documentStatus: current.item.documentStatus });
        }
        current.employeeData = response[1];

        current.item.preparedByName = current.employeeData.name;
        current.facilityData = response[2].value;
        resolve();
      });
    });
  }

  BindFormgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(""),
      storeId: new FormControl("", Validators.required),
      facilityId: new FormControl("", Validators.required),
      documentDate: new FormControl(null),
      documentStatus: new FormControl('', Validators.required),
      preparedBy: new FormControl('')
    });
  }

  onBackClick() {
    this.router.navigate(["inventory/openingstock"]);
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onStoreSelection(event) {
    this.item.storeId = event;
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
    this.sharedService.getStoreMaster("storeType ne 'INTRANSITSTORE' and facilityId eq " + this.item.facilityId, "").then((storeresponse: any) => {
      this.StoreComponent.setDataSource(storeresponse.value);
      //current.storeData = storeresponse.value;
    });
  }

  onStatus(event) {
    this.item.documentStatus = event;
  }

  onDateChange(datevalue, fieldName) { }

  onTabClick(event) {
    console.log(event.index)
    if (!this.item.storeId && event.index == 1) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("OpeningStock.StoreRequired")
      );
      return false;
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);

    console.log(this.formGroup)
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.item.openingstockdetail.length == 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("OpeningStock.ItemDetailEmpty")
      );
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.item.noOfRows = this.item.openingstockdetail.length;
    let total = 0;
    this.item.openingstockdetail.forEach((element: any) => {
      total += element.amount;
    });
    this.item.netAmount = total;
    this.item.openingAmount = 0;
    this.item.remark = '';

    if (this.item.id) {
      this.OpeningstockService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.OpeningstockService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }


}
