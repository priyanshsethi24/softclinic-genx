import { Component, Input, OnInit, Output, ViewChild, EventEmitter, AfterViewChecked, AfterViewInit } from '@angular/core';
import { NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { FormValidationService, InlineEditableTableComponent, ResourceTranslationService, PaymentwithOptionComponent, Filter, CommonMethod } from 'pck-general-components';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError, merge, map } from 'rxjs/operators';
import { OrderdetailModal, RequisitionsModel } from '../../../models/requisitions-model';
import { InvestigationService } from '../../../services/investigation-service';
import { SharedService } from '../../../services/shared.service';
import { DecimalPipe } from '@angular/common';
@Component({
  selector: 'lab-investigation-order-detail',
  templateUrl: './investigation-order-detail.component.html',
  styleUrls: ['./investigation-order-detail.component.scss']
})
export class InvestigationOrderDetailComponent implements OnInit {
  @ViewChild('stateTable', { static: true })
  public tableComponent: InlineEditableTableComponent;

  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;
  @ViewChild('InvestigationTable', { static: true }) public InvestigationTable: InlineEditableTableComponent;
  @ViewChild('paymentComponent', { static: false }) paymentComponent: PaymentwithOptionComponent;


  @Input() item: OrderdetailModal[];
  @Input() investigationArray: any;
  @Input() hideLabinvestgation

  @Output() changesInOrder = new EventEmitter();
  @Output() setItemPaymentValue = new EventEmitter();
  @Output() setItemPayment = new EventEmitter();
  @Output() getPayment = new EventEmitter();
  public selectedFacility: any;
  faPlus = faPlus;

  itemOrderdetail: OrderdetailModal = new OrderdetailModal();
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching: boolean;
  searchFailed: boolean;
  customLargeWidth = '650px';
  invName: any;
  investigationList: any;
  FacilityData: any;
  currencyList: any;
  tariffData: any;
  servicesData: any;
  standardTariff: any;
  requisitionorderEntryDtl: OrderdetailModal;
  discountData: any[] = [];
  isDiscountApplicable: boolean = false;
  isSave: boolean = true;
  allServiceData: any;
  usertenantid = this.common.getTokenValue("TenantId");
  @Output() allData = new EventEmitter<any>();

  constructor(public translationService: ResourceTranslationService,
    private investigationService: InvestigationService,
    private sharedService: SharedService,
    private _decimalPipe: DecimalPipe,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
  ) {
  }

  ngOnInit(): void {
    var filter = new Filter();
    this.sharedService.getAllDiscountMaster(filter, '').then((res) => {
      var data = res.body;
      data.forEach((ele) => {
        if(ele.tenantId === this.usertenantid) {
          this.isDiscountApplicable = true;
          this.discountData.push(ele);
        }
      });
    });
    this.bindcompo();
    this.footetDataLoad();
  }

  footetDataLoad() {
    this.InvestigationTable.bindFooterRow(() =>
      new Promise((resolve, reject) => {
        var totldata = this.InvestigationTable.dataSource.data;
        var tax = 0;
        var netamt = 0;
        var price = 0;
        totldata.forEach(element => {
          price = price + parseFloat(element.price);
          netamt = netamt + parseFloat(element.price);
          tax = tax + parseFloat(element.tax);
        });
        var footerRow: any = {};
        footerRow['srNo'] = "Grand Total";
        footerRow['investigationName'] = "";
        footerRow['description'] = "";
        footerRow['displayPrice'] = price;
        footerRow['displaytax'] = tax;
        footerRow['displayNet'] = netamt;
        /*footerRow['price'] = price;
        footerRow['tax'] = tax;
        footerRow['net'] = netamt;*/

        resolve(footerRow);
      })
    );
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          term = term.toLowerCase();
          if(this.selectedFacility != undefined) {
            term = encodeURIComponent(term);
            this.BindMasterData(term)
              .then(() => {
                resolve(this.investigationList.sort((a, b) => (a.standardTariff < b.standardTariff) ? 1 : (b.standardTariff < a.standardTariff) ? -1 : 1));
                return this.investigationList;
              });
          }
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  public onInvestigationchange(event) {
    this.InvestigationTable.refresh();
    this.investigationService.getinvestigation(event.item.id).then((invResponse) => {
      this.itemOrderdetail = new OrderdetailModal();
      this.itemOrderdetail.serviceId = invResponse.serviceCode;
      this.itemOrderdetail.investigationId = invResponse.id;
      this.itemOrderdetail.investigationName = event.item.displayName;
      this.itemOrderdetail.price = event.item.standardTariff;
      this.itemOrderdetail.net = this.itemOrderdetail.price;

      if (this.item.findIndex(x => x.investigationId === this.itemOrderdetail.investigationId) === -1)
        this.additem();
      else
        return this.formValidationService.showFailerToast(this.translationService.translate("Common.Selectedentry"));

      this.invName = "";
      event.item.displayName = "";
      event.item.name = "";
      this.InvestigationTable.refresh();
      this.setItemPaymentValue.emit(this.itemOrderdetail.price);
    });

  }

  create() { }

  bindcompo() {
    this.InvestigationTable.bind(() =>
      new Promise((resolve, reject) => {
        this.allServiceData = this.item;
        this.itemOrderdetail.allService = this.allServiceData;
        this.itemOrderdetail.discountData = this.discountData;
        this.allData.emit(this.itemOrderdetail);
        resolve(this.item);
      })
    );

    this.InvestigationTable.validateRow = ((row: OrderdetailModal) => {
      var existingType = this.InvestigationTable.dataSource.data.filter((x) => x.investigationId === row.investigationId);
      if(existingType.length > 1) {
        return 'Selected entry aleady added.';
      }
      return;
    });

    this.tableComponent ? this.tableComponent.refresh() : "";

    if(this.InvestigationTable.onRowDeleteClick) {
      this.changesInOrder.emit();
    }

    this.InvestigationTable.refresh();
  }

  // bindInvestigationTable(investigationArray) {
  //   this.InvestigationTable.bind(() =>
  //     new Promise((resolve, reject) => {
  //       this.item = [];
  //       this.sharedService.getInvestigationList("id in (" + investigationArray + ")", "*").then(async (invResponse) => {
  //         for(let index = 0; index < invResponse.value.length; index++) {
  //           const element = invResponse.value[index];
  //           this.requisitionorderEntryDtl = new OrderdetailModal()
  //           this.requisitionorderEntryDtl.id = undefined;
  //           this.requisitionorderEntryDtl.investigationName = element.displayName;
  //           this.requisitionorderEntryDtl.investigationId = element.id;
  //           this.requisitionorderEntryDtl.serviceId = element.serviceCode;
  //           this.requisitionorderEntryDtl.description = "";

  //           var serviceId = element.serviceCode;
  //           await this.sharedService.getService(serviceId).then((response) => {
  //             this.standardTariff = response.serviceTariff.standardTariff;
  //           });

  //           this.requisitionorderEntryDtl.price = this.standardTariff;
  //           this.requisitionorderEntryDtl.net = this.standardTariff;
  //           this.requisitionorderEntryDtl.displayPrice = this.standardTariff;
  //           this.requisitionorderEntryDtl.displayNet = this.standardTariff;
  //           this.requisitionorderEntryDtl.displaytax = "0.00";
  //           this.requisitionorderEntryDtl.tax = 0.00;
  //           ////this.requisitionorderEntryDtl.srNo = element.srNo;
  //           this.item.push(this.requisitionorderEntryDtl)
  //         }
  //         var price = this.item.map(x => x.price);
  //         var totalPrice = 0;
  //         price.forEach(element => {
  //           totalPrice = totalPrice + element;
  //         });
  //         this.setItemPayment.emit(totalPrice);
  //         this.getPayment.emit(this.item)
  //         resolve(this.item);
  //       })
  //     }));
  //   this.InvestigationTable.refresh();
  // } 

  bindInvestigationTable() {
    this.item.forEach(async element => {
      var totalPrice = 0;

      for (let index = 0; index < this.item.length; index++) {
        const element = this.item[index];
        await this.sharedService.getInvestigationList("id eq " + element.investigationId, "*").then((invResponse) => {
          const investigation = invResponse.value[0];
          element.investigationName = investigation.displayName;
          element.investigationId = investigation.id;
          element.serviceId = investigation.serviceCode;
          element.description = "";

          totalPrice = totalPrice + element.price;

          element.displayPrice = this._decimalPipe.transform(Number(element.price), "1.2-2");
          element.displayNet = this._decimalPipe.transform(Number(element.price), "1.2-2");
          element.displaytax = "0.00";
        });
      }
      this.setItemPayment.emit(totalPrice);
      this.getPayment.emit(this.item)
      this.InvestigationTable.refresh();
    });
  }

  public getData() {
    return this.InvestigationTable.dataSource.data
  }

  additem() {
    let item = new OrderdetailModal();
    item.id = undefined;
    item.investigationId = this.itemOrderdetail.investigationId;
    item.investigationName = this.itemOrderdetail.investigationName;
    item.description = this.itemOrderdetail.description ? this.itemOrderdetail.description : "";
    item.price = this.itemOrderdetail.price ? this.itemOrderdetail.price : 0;
    item.net = this.itemOrderdetail.price ? this.itemOrderdetail.price + this.itemOrderdetail.tax : 0;
    item.srNo = this.getSRNumber();
    item.serviceId = this.itemOrderdetail.serviceId;

    item.displayPrice = this._decimalPipe.transform(Number(item.price), "1.2-2");
    item.displayNet = this._decimalPipe.transform(Number(item.net), "1.2-2");
    item.displaytax = this._decimalPipe.transform(Number(item.tax), "1.2-2");

    this.InvestigationTable.addItem(item);
    this.InvestigationTable.applyEdit(item);
    this.investigationService.calculateAmount.next(true);
  }

  getSRNumber() {
    let TableRecord = this.InvestigationTable.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
    }
    return srno + 1;
  }

  clearItem() {
    this.item = [];
    this.InvestigationTable.refresh();
  }

  onRowDelete(item: any) {
    this.footetDataLoad();
    this.InvestigationTable.refresh();
    this.changesInOrder.emit();
    var dsrno = item.srNo;
    this.getData();
    this.InvestigationTable.dataSource.data.forEach(element => {
      if (element.srNo > dsrno) {
        element.srNo = element.srNo - 1;
      }
    });

    this.setItemPaymentValue.emit();

  }

  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      ////var id = "c21e8504-0272-47f1-9ca8-34364a3c818b";
      let current = this;
      Promise.all<any>([
        this.sharedService.getInvestigationList("status eq 'ACTIVE' and ((startswith(tolower(name), '" + term + "')" + " OR contains(tolower((name)),tolower('" + term + "'))) or contains(tolower((shortName)),tolower('" + term + "')))&$orderby=displayName", "id,code,name,serviceCode,displayName,shortName", false, null, 30),
        //this.investigationService.fetchOdata("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName,serviceCode", true),
        this.sharedService.fetchOdataFacilty("id eq " + this.selectedFacility + "", "id,name,displayname,basecurrencyId"),
        this.sharedService.getcurrencylistfetchOdata("", "Symbol,id"),
        //this.sharedService.fetctOdataServicesTenantMaster("", "id,serviceId", false, 'serviceTariff'),
      ]).then(function (response: any) {
        current.investigationList = response[0].value;
        current.FacilityData = response[1].value;
        current.currencyList = response[2].value;
        //var servicetenantmaster = response[3].value;


        var servicesIds = current.investigationList.map(k => k.serviceCode);
        current.BindMasterTariffData(servicesIds, current.investigationList, current.FacilityData, current.currencyList).then(function (response: any) {
          resolve();
        });

        /*current.investigationList.forEach(element => {
          element.symbol = current.currencyList.find(f => f.id == current.FacilityData[0].basecurrencyid).symbol;
          var data = servicetenantmaster.filter(x => x.serviceId == element.serviceCode)?.[0];
          if(data && data.serviceTariff) {
            if(response[1].value.length > 0) {
              if (response[1].value.find(x => x.id === data.serviceTariff.tariffFacilityId)) {
                element.facilityName = response[1].value.find(x => x.id === data.serviceTariff.tariffFacilityId).displayName;
              }
              else {
                element.facilityName = "";
              }
            }
            //element.standardTariff = data.serviceTariff.standardTariff;
          }
          else {
            element.facilityName = "";
            //element.standardTariff = 0;
          }
        });*/
      });
    });
  }


  private BindMasterTariffData(serviceIds, investigationList, facilitydata, currencydata): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.fetctOdataServicesTenantMaster("createdBy ne 00000000-0000-0000-0000-000000000000 and serviceId in (" + serviceIds + ")", "id,serviceId", false, 'serviceTariff')
      ]).then(function (response: any) {
        current.tariffData = response[0].value;

        investigationList.forEach(element => {
          element.symbol = currencydata.find(f => f.id == facilitydata[0].basecurrencyid).symbol;
          var data = current.tariffData.filter(x => x.serviceId == element.serviceCode)?.[0];
          if(data && data.serviceTariff) {
            if(facilitydata.length > 0) {
              if (facilitydata.find(x => x.id === data.serviceTariff.tariffFacilityId)) {
                element.facilityName = facilitydata.find(x => x.id === data.serviceTariff.tariffFacilityId).displayName;
              }
              else {
                element.facilityName = "";
              }
            }
            element.standardTariff = data.serviceTariff.standardTariff;
          }
          else {
            element.facilityName = "";
            element.standardTariff = 0;
          }
        });
        resolve();
      });
    });
  }
}