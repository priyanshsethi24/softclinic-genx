import { filter } from 'rxjs/operators';
import { DatePipe } from '@angular/common';
import { Component, ElementRef, Input, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonDropdownModel, CommonMethod } from 'pck-general-components';
import { SharedService } from '../../../../services/shared.service';
import { PORequisitionService } from '../../../../services/po-requisition-service';
import moment from 'moment';
import { StockTransferModel } from 'projects/inventory-service-app/src/lib/models/stock-transfer-model';

@Component({
  selector: 'invt-stock-transfer-print',
  templateUrl: './stock-transfer-print.component.html',
  styleUrls: ['./stock-transfer-print.component.css']
})
export class StockTransferPrintComponent implements OnInit {

  @ViewChild("printelement", { static: false }) printelement: ElementRef;
  @ViewChild("printreportheader", { static: false }) reportheader: ElementRef;
  @ViewChild("printreportFooter", { static: false }) reportfooter: ElementRef;

  @Input() item: any;
  @Input() facilityPrintRecord: any;
  @Input() jsonvalue: any;

  facilityImage: any;
  facilityAddress: string;
  printnow: boolean = false;
  footerImage: any;
  storeData: any;
  userData: any;
  documentStatusData: any;
  cityList: CommonDropdownModel[] = [];
  statList: CommonDropdownModel[] = [];
  countryList: CommonDropdownModel[] = [];
  zipcode: any;
  userId: string;
  facilityId: string;
  facilityName: string;
  TransitStoreName: string;

  constructor(
    public sanitizer: DomSanitizer,
    private sharedService: SharedService,
    public common: CommonMethod,
    public datepipe: DatePipe,
    public poRequisitionService: PORequisitionService,
    private cdr: ChangeDetectorRef,
  ) { }

  ngOnInit(): void {
    this.sharedService.getCountryList("", "")
      .then((response: any) => {
        this.countryList = response.value;
      });

    this.sharedService.getStateList("", "")
      .then((response: any) => {
        this.statList = response.value;
      });
    this.sharedService.getStatetViseCityList("", "")
      .then((response: any) => {
        this.cityList = response.value;
      });

    this.userId = this.common.getTokenValue("UserId");
    if (this.userId) {
      this.sharedService.getSystemSetting(this.userId).then((response) => {
        if (response) {
          this.facilityId = response.facilityId;
        }
      });
    }
  }

  setData(rowData: any): Promise<void> {
    return new Promise((resolve) => {
      this.item = rowData;

      // Format date for display
      this.item.documentDate = moment(this.item.documentDateShow)
        .format("YYYY-MM-DD hh:mm A");

      // Get unique IDs for batch API calls
      let uomIds = [...new Set(this.item.stocktransferitemdetail.map(x => x.uomId))];
      let itemIds = [...new Set(this.item.stocktransferitemdetail.map(x => x.itemId))];

      // Load UOM and Item data in parallel
      Promise.all([
        this.loadUOMData(uomIds),
        this.loadItemData(itemIds),
        this.loadFacilityData(this.facilityId),
        this.getFacilityName(this.item.facilityId),
        this.getTransitStoreName(this.item.transitStoreId)
      ]).then(() => {
        resolve();
      }).catch(() => {
        resolve(); // Continue even if some data fails to load
      });
    });
  }

  private loadUOMData(uomIds: any): Promise<void> {
    if (!uomIds.length) return Promise.resolve();

    return this.sharedService.getBaseUOMList(
      `uomTypeId eq 'INVENTORYUOM' and id in (${(uomIds as string[]).map(id => `'${id}'`).join(',')})`,
      "id,displayName"
    ).then((response) => {
      this.item.stocktransferitemdetail.forEach(element => {
        const foundUom = response.value.find(x => x.id === element.uomId);
        if (foundUom) {
          element.uomName = foundUom.displayName;
        }
      });
    });
  }

  private loadItemData(itemIds: any): Promise<void> {
    if (!itemIds.length) return Promise.resolve();

    return this.sharedService.getItemsData(
      `id in (${(itemIds as string[]).map(id => `'${id}'`).join(',')})`,
      "id,displayName,code"
    ).then((response) => {
      this.item.stocktransferitemdetail.forEach(element => {
        const foundItem = response.value.find(x => x.id === element.itemId);
        if (foundItem) {
          element.itemName = foundItem.displayName;
          element.itemCode = foundItem.code;
        }
      });
    });
  }

  getFacilityName(facilityId: any): Promise<void> {
    return new Promise(resolve => {
      if (!facilityId || facilityId == "00000000-0000-0000-0000-000000000000") {
        resolve();
        return;
      }
      this.sharedService.getFacility(facilityId).then((response) => {
        if (response) {
          console.log(response);
          this.facilityName = response?.name;
        }
        resolve();
      }).catch((reason) => {
        console.log(reason);
        resolve();
      });
    });
  }

  getTransitStoreName(id: any): Promise<void> {
    return new Promise(resolve => {
      if (!id || id == "00000000-0000-0000-0000-000000000000") {
        resolve();
        return;
      }
      this.sharedService.getStoreMaster("storeType eq 'INTRANSITSTORE'", "*").then((response: any) => {
        if (response && response?.value?.length > 0) {
          const store = response.value.find((x: any) => x.id === id);
          this.TransitStoreName = store?.name;
        }
        resolve();
      }).catch((reason) => {
        console.log(reason);
        resolve();
      });
    });
  }

  loadFacilityData(facilityId: string): Promise<void> {
    return new Promise(resolve => {
      if (facilityId && facilityId != "00000000-0000-0000-0000-000000000000") {
        this.sharedService.getFacility(facilityId).then(
          (response) => {
            if (response) {
              this.facilityPrintRecord = response;
              if (response.basecurrencyid) {
                if (response.base64LogoString != null) {
                  this.facilityPrintRecord.facilityLogo = this.sanitizer.bypassSecurityTrustUrl(response.base64LogoString);
                }

                if (response.base64LetterHead) {
                  this.facilityImage = this.sanitizer.bypassSecurityTrustUrl(response.base64LetterHead);
                } else {
                  this.facilityImage = '';
                }

                var countryid = response.facilityAddress.country;
                var cityid = response.facilityAddress.city;
                var stateId = response.facilityAddress.state;

                this.facilityPrintRecord.country = this.countryList.find(x => x.id === countryid) ? this.countryList.find(x => x.id === countryid).displayName : "";

                var state = this.statList.find(x => x.id === stateId);
                if (state) {
                  this.facilityPrintRecord.state = state.displayName;
                }
                else {
                  this.facilityPrintRecord.state = "";
                }

                var city = this.cityList.find(x => x.id === cityid);
                if (city) {
                  this.facilityPrintRecord.city = city.displayName;
                }
                else {
                  this.facilityPrintRecord.city = "";
                }

                this.zipcode = this.facilityPrintRecord.facilityAddress.zipcode;
                console.log("facility record :" + this.facilityPrintRecord);
                this.facilityAddress = this.sanitizer.bypassSecurityTrustUrl(this.facilityPrintRecord.facilityLogo) + "#,#" + this.facilityPrintRecord['displayName'] + "#,#" + this.facilityPrintRecord.facilityAddress['addressLine1'] + this.facilityPrintRecord.facilityAddress['addressLine2'] + this.facilityPrintRecord.city + this.zipcode + this.facilityPrintRecord.state + this.facilityPrintRecord.country + "#,#" + this.facilityPrintRecord.facilityAddress['phoneNumber1'] + "#,#" + this.facilityPrintRecord.facilityAddress['emailId'];
                this.printnow = true;

                if (this.facilityPrintRecord.base64FooterHead) {
                  this.footerImage = this.sanitizer.bypassSecurityTrustUrl(this.facilityPrintRecord.base64FooterHead);
                } else {
                  this.footerImage = '';
                }
              }
            }
            resolve();
          }).catch((reason) => {
            console.log(reason);
            resolve();
          });
      }
    });
  }

  getHtmlContent(): string {
    // Trigger change detection to ensure template is rendered
    this.cdr.detectChanges();

    // Return HTML content immediately since data is already available
    if (this.printelement?.nativeElement) {
      console.log('Returning HTML content');
      return this.printelement.nativeElement.innerHTML;
    } else {
      console.error('Print element not found');
      return '';
    }
  }

  public headerData() {
    return this.reportheader?.nativeElement?.innerHTML || '';
  }

  public footerData() {
    return this.reportfooter?.nativeElement?.innerHTML || '';
  }
}

