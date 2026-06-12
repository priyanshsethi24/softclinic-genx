import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { PurchaseOrderModel } from '../../../../models/purchase-order-model';
import { CommonDropdownModel, CommonMethod, Filter, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { PORequisitionService } from '../../../../services/po-requisition-service';
import { MatPaginator } from '@angular/material/paginator';
import { SharedService } from '../../../../services/shared.service';

@Component({
  selector: 'invt-purchase-order-load-requisition',
  templateUrl: './purchase-order-load-requisition.component.html',
  styleUrls: ['./purchase-order-load-requisition.component.css']
})
export class PurchaseOrderLoadRequisitionComponent implements OnInit {

  @ViewChild("InvoicesServiceItem", { static: true }) public tableComponent: InlineEditableTableComponent;
  // @ViewChild(MatPaginator) paginator: MatPaginator;
  @Input() item: PurchaseOrderModel;
  @Output() closeModal = new EventEmitter<any[]>();
  @Input() itemDetail: any;
  invoiceServiceItemDetail: any;
  OtherService: any = [];
  InvestigationData: any = [];
  InvoiceServiceItemData: any = [];
  fromdate: any;
  todate: any;
  patientorder: any;
  isSaveDisabled: boolean = false;
  allSelected: boolean = true;
  formGroup = new FormGroup({
    fromdate: new FormControl(null),
    todate: new FormControl(null)
  })
  isVariable: boolean = false;
  isAllowMultiple: boolean = false;
  rateDetails: any;
  testPrice: number = 0;
  isTariff: boolean = false;
  Count: any;
  pageSize: number = 10;
  filter: Filter = new Filter(1, this.pageSize);
  itemData: any = [];
  userData: any = [];
  uomData: any;
  taxData: any;
  txName: any;
  taxPercentage: number = 0;
  selectedItems: any = [];
  onLoad: boolean = false;


  constructor(private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    public poRequisitionService: PORequisitionService,
    public sharedService: SharedService) { }

  ngOnInit(): void {
    this.bindLoadRequisitionTable();
  }

  // ngAfterViewInit() {
  //   this.tableComponent.dataSource.paginator = this.paginator;
  // }

  initializeSelections() {
    this.tableComponent.dataSource.data.forEach(x => x.selectAll = false);
    this.tableComponent.checkForIsChecked.next(undefined);
    this.reapplySelectedRows();
    this.filterTableBasedOnCheckbox();
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.tableComponent.dataSource.data.forEach(x => x.selectAll = isSelected);
    this.selectedItems = this.tableComponent.dataSource.data.map(x => x.itemId);
    this.filterTableBasedOnCheckbox();
  }

  async filterTableBasedOnCheckbox() {
    this.InvoiceServiceItemData = this.tableComponent.dataSource.data.filter(x => x.selectAll === true);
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

  searchRequisition() {
    if (this.fromdate != null && this.todate != null) {
      this.bindLoadRequisitionTable();
    }
  }

  onItemChange(event) {
    // this.batchShow = 1;
    // this.itemStock.itemId = event.item.itemId;
    // this.invName = event.item.name;
    // this.itemStock.itemCode = event.item.code;
    // this.itemStock.itemName = event.item.name;
    //this.itemStock.uomId = event.item.trackUomCode;
    //this.itemStock.itemCategory = event.item.itemCategoryCode;

    // var categoryda = this.categoryData.find(
    //   (x) => x.id === event.item.itemCategoryCode
    // );
    // if(categoryda != undefined) {
    //   this.itemStock.itemCategoryName = categoryda.displayName;
    // }

    // this.sharedservice
    //   .getBaseUOMList(
    //     "id eq " + this.itemStock.uomId,
    //     "id,name,displayName",
    //     true
    //   )
    //   .then((response) => {
    //     this.itemStock.uomName = response.value[0]["displayName"];
    //   });

    // this.sharedService
    //   .getItemTax(
    //     this.item.facilityId,
    //     event.itemId,
    //     "BOTH",
    //     event.itemCategory
    //   )
    //   .then((response) => {
    //     event.taxStructure = response.body[0].taxComponentId;
    //     this.txName = this.taxData.find(
    //       (x) => x.id == response.body[0].taxComponentId
    //     );
    //     if(this.txName) {
    //       event.taxStructure = this.txName.displayName;
    //       event.taxPercentage = this.txName.taxPercentage;
    //     } else {
    //       this.taxPercentage = response.body[0].standardTaxValue;
    //       event.taxPercentage = this.taxPercentage;
    //     }
    //   });
  }

  bindLoadRequisitionTable() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        this.getApprovedPORequest()
          .then(() => {
            resolve(this.invoiceServiceItemDetail);
          })
          .then(() => {
            this.initializeSelections()
          })
          .catch((error) => {
            console.error('Error in bindLoadRequisitionTable:', error);
            reject(error);
          });
      })
    );
    this.tableComponent.refresh();
  }

  async getApprovedPORequest(): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        let ids = [];
        if (this.itemDetail.length > 0) {
          ids = [...new Set(this.itemDetail.map((x) => x.itemId))]
        }
        this.filter.page = 1;
        this.filter.perPage = this.pageSize;
        this.invoiceServiceItemDetail = [];
        await this.poRequisitionService.loadApprovedRequest(this.filter, this.item.storeId).then((res) => {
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
                  element.itemName = itemname.displayName != null ? itemname.displayName : itemname.name;
                  element.itemCategory = itemname.itemCategoryCode;
                  element.taxStructure = itemname.taxComponentId;
                  element.taxPercentage = itemname.standardTaxValue;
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

              })

              this.invoiceServiceItemDetail = res
            }).then(() => {
              const mergedMap = new Map<string, any>();

              this.invoiceServiceItemDetail.forEach(item => {
                if (mergedMap.has(item.itemId)) {
                  mergedMap.get(item.itemId).requestQty += item.requestQty;
                  mergedMap.get(item.itemId).approvedQty += item.approvedQty;
                } else {
                  mergedMap.set(item.itemId, { ...item }); // make a shallow copy
                }
              });

              const result = Array.from(mergedMap.values());
              console.log(result);

              this.invoiceServiceItemDetail = result;
              resolve(this.invoiceServiceItemDetail);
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
        ),
        this.sharedService.gettaxs("", "id,name,displayName,taxPercentage"),
      ]).then(function (response: any) {
        current.itemData = response[0];
        current.userData = response[1];
        current.uomData = response[2].value;
        current.taxData = response[3].value;
        resolve();
      });
    });
  }

  onClosePopUp() {
    this.closeModal.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    this.closeModal.emit(this.InvoiceServiceItemData);
  }

  onPageChange(event) {
    this.onLoad = true;
    this.filter.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.tableComponent.refresh();

  }


  reapplySelectedRows() {
    this.tableComponent.dataSource.data.forEach(row => {
      row.selectAll = this.selectedItems.includes(row.itemId);
    });
    this.tableComponent.checkForIsChecked.next(undefined);
  }
}
