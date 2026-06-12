import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CommonDropdownModel, Filter, InlineEditableTableComponent } from 'pck-general-components';
import { StockConsumptionRequestService } from '../../../../services/stockconsumption-request-service.';
import { StockConsumptionModel } from '../../../../models/stock-consumption-model';
import { SharedService } from '../../../../services/shared.service';
import { MatPaginator } from '@angular/material/paginator';
import { ItemDetailModel } from '../../../../models/stock-consumption-model';

@Component({
  selector: 'invt-load-stock-consumption-request',
  templateUrl: './load-stock-consumption-request.component.html',
  styleUrls: ['./load-stock-consumption-request.component.css']
})
export class LoadStockConsumptionRequestComponent implements OnInit {

  @ViewChild('listTable', { static: true }) private tableComponent: InlineEditableTableComponent;
  @Output() closeModal = new EventEmitter<any[]>();
  @Input() item: StockConsumptionModel;
  @Input() itemDetail: ItemDetailModel[];
  // @ViewChild(MatPaginator) paginator: MatPaginator;

  stockConsumptionRequestData: any = [];
  stockConsumptionRequestItemDetail: any;
  onLoad: boolean = false;
  pageSize: number = 10;
  filter: Filter = new Filter(1, this.pageSize);
  Count: any;
  itemData: any = [];
  userData: any = [];
  uomData: any;
  selectedItems: any = [];

  constructor(private stockConsumptionRequestService: StockConsumptionRequestService,
    private sharedService: SharedService) {
  }

  ngOnInit(): void {
    this.prepareDataSource()
  }

  prepareDataSource() {
    this.tableComponent.bind(() => {
      return new Promise((resolve, reject) => {
        this.processDataMapping()
          .then(() => {
            resolve(this.stockConsumptionRequestItemDetail);
          })
          .then(() => {
            this.initializeSelections()
          })
          .catch((error) => {
            console.error('Error in bindLoadRequisitionTable:', error);
            reject(error);
          });
      })
    })
  }

  // ngAfterViewInit() {
  //   this.tableComponent.dataSource.paginator = this.paginator;
  // }

  async processDataMapping(): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        let ids = [];
        if (this.itemDetail.length > 0) {
          ids = [...new Set(this.itemDetail.map((x) => x.itemId))]
        }
        this.filter.page = 1;
        this.filter.perPage = this.pageSize;
        this.stockConsumptionRequestItemDetail = [];
        await this.stockConsumptionRequestService.loadApprovedRequest(this.filter, this.item.storeId, this.item.departmentId, this.item.facilityId).then((res) => {
          console.log('Approved Request:', res);
          if (res != null && res.length > 0) {
            if (ids.length > 0) {
              res = res.filter(x => !ids.includes(x.itemId));
            }
            var itemIds = [...new Set(res.map((x) => x.itemId))].join(",");
            var uomIds = [...new Set(res.map((x) => x.uomId))].join(",");
            var requestByIds = res.map((x) => x.requestBy);
            var approvedByUserId = res.map((x) => x.approvedByUserId);
            const userids = [...new Set([...requestByIds, ...approvedByUserId])].join(',');
            this.BindMasterData(itemIds, userids, uomIds, this.item.facilityId).then(() => {
              res.forEach(async (element) => {

                const uom = this.uomData.find(x => x.id === element.uomId);
                if (uom) {
                  element.uomName = uom.displayName;
                }

                const itemname = this.itemData.find(x => x.itemId === element.itemId);
                if (itemname) {
                  element.itemName = itemname.displayName;
                }

                const userFullname = this.userData.find(
                  (x) => x.id === element.requestBy
                );
                if (userFullname) {
                  element.requestByUserName = userFullname.name;
                }

                const approveUserFullname = this.userData.find(
                  (x) => x.id === element.approvedByUserId
                );
                if (approveUserFullname) {
                  element.approvedByUserName = userFullname.name;
                }

                if (element.batchDetails == null) {
                  element.colorCode = '#ff8080'
                }
              })

              this.stockConsumptionRequestItemDetail = res
            }).then(() => {
              const mergedMap = new Map<string, any>();

              this.stockConsumptionRequestItemDetail.forEach(item => {
                if (mergedMap.has(item.itemId)) {
                  mergedMap.get(item.itemId).consumptionRequestQty += item.consumptionRequestQty;
                  mergedMap.get(item.itemId).consumptionApprovedQty += item.consumptionApprovedQty;
                } else {
                  mergedMap.set(item.itemId, { ...item }); // make a shallow copy
                }
              });

              const result = Array.from(mergedMap.values());
              console.log(result);

              this.stockConsumptionRequestItemDetail = result;
              resolve(this.stockConsumptionRequestItemDetail);
            })
          }
        });
      } catch (error) {
        console.error('Error fetching patient order details:', error);
        reject(error);
      }
    });
  }

  private BindMasterData(itemIds, userids, alluoms, facilityId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getItemByIds(itemIds, facilityId),
        this.sharedService.getUserListDistinct(userids),
        this.sharedService.getBaseUOMList(
          "uomTypeId eq 'INVENTORYUOM' and id in (" + alluoms + ")",
          "id,name,displayName",
          true
        )
      ]).then(function (response: any) {
        current.itemData = response[0];
        current.userData = response[1];
        current.uomData = response[2].value;
        resolve();
      });
    });
  }

  initializeSelections() {
    this.tableComponent.dataSource.data.forEach(x => x.selectAll = false);
    this.tableComponent.checkForIsChecked.next(undefined);
    this.reapplySelectedRows();
    this.filterTableBasedOnCheckbox();
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.tableComponent.dataSource.data.forEach(x => {
      if (x.batchDetails != null) {
        x.selectAll = isSelected
      }
    });
    this.selectedItems = this.tableComponent.dataSource.data.filter(x => x.selectAll == true).map(x => x.itemId);
    this.filterTableBasedOnCheckbox();
  }

  async filterTableBasedOnCheckbox() {
    this.stockConsumptionRequestData = this.tableComponent.dataSource.data.filter(x => x.selectAll === true);
  }

  onSelectFilterCheckbox(event, row) {
    row.selectAll = !row.selectAll;
    if (this.selectedItems.includes(row.itemId)) {
      this.selectedItems = this.selectedItems.filter(id => id !== row.itemId);
    } else {
      this.selectedItems.push(row.itemId);
    }
    this.tableComponent.checkForIsChecked.next(undefined);
    this.filterTableBasedOnCheckbox();
  }

  reapplySelectedRows() {
    this.tableComponent.dataSource.data.forEach(row => {
      row.selectAll = this.selectedItems.includes(row.itemId);
    });
    this.tableComponent.checkForIsChecked.next(undefined);
  }


  onClosePopUp() {
    this.closeModal.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    this.closeModal.emit(this.stockConsumptionRequestData);
  }

  onPageChange(event) {
    this.onLoad = true;
    this.filter.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.tableComponent.refresh();
  }

}
