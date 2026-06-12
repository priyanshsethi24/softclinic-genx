import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ItemDetailModel, StockTransferModel } from '../../../../models/stock-transfer-model';
import { CommonDropdownModel, Filter, InlineEditableTableComponent } from 'pck-general-components';
import { MatPaginator } from '@angular/material/paginator';
import { StockTransferRequestService } from '../../../../services/stocktransferrequest-service';
import { SharedService } from '../../../../services/shared.service';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'invt-stock-transfer-load-request',
  templateUrl: './stock-transfer-load-request.component.html',
  styleUrls: ['./stock-transfer-load-request.component.css']
})
export class StockTransferLoadRequestComponent implements OnInit {

  @ViewChild('listTable', { static: true }) private tableComponent: InlineEditableTableComponent;
  @Output() closeModal = new EventEmitter<any[]>();
  @Input() item: StockTransferModel;
  @Input() itemDetail: ItemDetailModel[];
  // @ViewChild(MatPaginator) paginator: MatPaginator;

  stockTransferRequestData: any = [];
  stockTransferRequestItemDetail: any;
  onLoad: boolean = false;
  pageSize: number = 10;
  filter: Filter = new Filter(1, this.pageSize);
  Count: any;
  itemData: any = [];
  userData: any = [];
  uomData: any;
  selectedItems: any = [];

  // Filter properties
  selectedDocumentCode: string = '';
  selectedRequestedBy: string = '';
  selectedApprovedBy: string = '';
  selectedRequestNo: string = '';
  documentCodes: any[] = [];
  requestedByUsers: any[] = [];
  requestNumbers: any[] = [];
  approvedByUsers: any[] = [];
  originalData: any[] = [];

  constructor(private stockTransferRequestService: StockTransferRequestService,
    private spinner: NgxSpinnerService,
    private sharedService: SharedService) {
  }

  ngOnInit(): void {
    this.prepareDataSource()
  }

  prepareDataSource() {
    this.tableComponent.bind(() => {
      return new Promise((resolve, reject) => {
        this.spinner.show("POSummatyReportSpinner");
        this.processDataMapping()
          .then(() => {
            this.spinner.hide("POSummatyReportSpinner");
            resolve(this.stockTransferRequestItemDetail);
          })
          .then(() => {
            this.initializeSelections()
          })
          .catch((error) => {
            this.spinner.hide("POSummatyReportSpinner");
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
        this.stockTransferRequestItemDetail = [];
        await this.stockTransferRequestService.loadApprovedRequest(this.filter, this.item.sourceStore, this.item.facilityId, this.item.destinationStore, this.selectedRequestedBy, this.selectedApprovedBy, this.selectedRequestNo).then((res) => {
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
                  element.approvedByUserName = approveUserFullname.name;
                }

                if (element.batchDetails == null) {
                  element.colorCode = '#ff8080'
                }
              })

              this.stockTransferRequestItemDetail = res
            }).then(() => {
              const mergedMap = new Map<string, any>();

              this.stockTransferRequestItemDetail.forEach(item => {
                if (mergedMap.has(item.itemId)) {
                  mergedMap.get(item.itemId).transferRequestQty += item.transferRequestQty;
                  mergedMap.get(item.itemId).transferApprovedQty += item.transferApprovedQty;
                } else {
                  mergedMap.set(item.itemId, { ...item }); // make a shallow copy
                }
              });

              const result = Array.from(mergedMap.values());
              console.log(result);

              this.stockTransferRequestItemDetail = result;
              this.originalData = [...result]; // Store original data
              this.prepareFilterData(); // Prepare dropdown data
              resolve(this.stockTransferRequestItemDetail);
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
    this.stockTransferRequestData = this.tableComponent.dataSource.data.filter(x => x.selectAll === true);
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
    this.closeModal.emit(this.stockTransferRequestData);
  }

  onPageChange(event) {
    this.onLoad = true;
    this.filter.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.tableComponent.refresh();
  }

  // Filter methods
  prepareFilterData() {
    // Prepare DocumentCode dropdown (using itemCode as document code)
    const uniqueDocCodes = [...new Set(this.originalData.map(x => x.itemCode))]
      .filter(code => code)
      .map(code => ({ value: code, label: code }));
    this.documentCodes = uniqueDocCodes;

    // Prepare Request Numbers dropdown
    const uniqueRequestNos = [...new Set(this.originalData.map(x => x.code))]
      .filter(code => code)
      .map(code => ({ code: code }));
    this.requestNumbers = uniqueRequestNos;

    // Prepare Requested By dropdown
    const uniqueRequestedBy = [...new Set(this.originalData.map(x => x.requestBy))]
      .filter(id => id)
      .map(id => {
        const user = this.userData.find(u => u.id === id);
        return user ? { id: id, name: user.name } : null;
      })
      .filter(user => user);
    this.requestedByUsers = uniqueRequestedBy;

    // Prepare Approved By dropdown
    const uniqueApprovedBy = [...new Set(this.originalData.map(x => x.approvedByUserId))]
      .filter(id => id)
      .map(id => {
        const user = this.userData.find(u => u.id === id);
        return user ? { id: id, name: user.name } : null;
      })
      .filter(user => user);
    this.approvedByUsers = uniqueApprovedBy;
  }

  onFilterChange() {
    console.log('Filter Values:', {
      selectedRequestNo: this.selectedRequestNo,
      selectedRequestedBy: this.selectedRequestedBy,
      selectedApprovedBy: this.selectedApprovedBy
    });
    
    let filteredData = [...this.originalData];

    // Filter by Request No
    if (this.selectedRequestNo && this.selectedRequestNo !== '') {
      filteredData = filteredData.filter(x => x.code === this.selectedRequestNo);
      console.log('After Request No filter:', filteredData.length);
    }

    // Filter by Requested By
    if (this.selectedRequestedBy && this.selectedRequestedBy !== '') {
      filteredData = filteredData.filter(x => x.requestBy === this.selectedRequestedBy);
      console.log('After Requested By filter:', filteredData.length);
    }

    // Filter by Approved By
    if (this.selectedApprovedBy && this.selectedApprovedBy !== '') {
      filteredData = filteredData.filter(x => x.approvedByUserId === this.selectedApprovedBy);
      console.log('After Approved By filter:', filteredData.length);
    }

    // Filter by DocumentCode
    if (this.selectedDocumentCode && this.selectedDocumentCode !== '') {
      filteredData = filteredData.filter(x => x.itemCode === this.selectedDocumentCode);
      console.log('After Document Code filter:', filteredData.length);
    }

    console.log('Final filtered data:', filteredData.length);
    this.stockTransferRequestItemDetail = filteredData;
    this.tableComponent.refresh();
    this.initializeSelections();
  }

  onSearch() {
    console.log('Search clicked with values:', {
      selectedRequestNo: this.selectedRequestNo,
      selectedRequestedBy: this.selectedRequestedBy,
      selectedApprovedBy: this.selectedApprovedBy
    });
    // Refresh data from API with new filter values
    this.tableComponent.refresh();
  }

  onRequestNoChange(selectedValue: any) {
    this.selectedRequestNo = selectedValue;
    // Only store value, don't auto-filter
  }

  onRequestedByChange(selectedValue: any) {
    this.selectedRequestedBy = selectedValue;
    // Only store value, don't auto-filter
  }

  onApprovedByChange(selectedValue: any) {
    this.selectedApprovedBy = selectedValue;
    // Only store value, don't auto-filter
  }
}