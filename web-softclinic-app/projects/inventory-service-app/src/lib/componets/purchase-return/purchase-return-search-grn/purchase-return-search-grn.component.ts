import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonMethod, Filter, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { DatePipe } from '@angular/common';
import { SharedService } from '../../../services/shared.service';
import { GoodsReceiptService } from '../../../services/goodsreceipt-service';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { NgxSpinnerService } from 'ngx-spinner';


@Component({
  selector: 'invt-purchase-return-search-grn',
  templateUrl: './purchase-return-search-grn.component.html',
  styleUrls: ['./purchase-return-search-grn.component.scss']
})
export class PurchaseReturnSearchGrnComponent implements OnInit {
  @ViewChild('listTable', { static: true }) public tableComponent: InlineEditableTableComponent;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @Output() closeModal = new EventEmitter();
  @Input() public vendorId;
  @Input() public facilityId;
  @Input() public id;

  billData: any = [];
  invoiceData: any = [];

  isSaveDisabled: boolean = false;
  submitted = false;
  selectedItemData: any = [];
  Count: number;
  pageSize: number = 20;
  filter: Filter = new Filter(1, this.pageSize);
  dataSource: MatTableDataSource<any>;
  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Del', 'Delete'];


  formGroup = new FormGroup({
    fromDate: new FormControl("", Validators.required),
    toDate: new FormControl("", Validators.required),
    grnNo: new FormControl("")
  });

  constructor(
    public common: CommonMethod,
    private datePipe: DatePipe,
    private spinner: NgxSpinnerService,
    public sharedservice: SharedService,
    public formValidationService: FormValidationService,
    private goodsReceiptService: GoodsReceiptService,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit(): void {
    if (this.id) {
      this.onSearchSelection();
    }
  }

  ngAfterViewInit() {
    this.tableComponent.dataSource.paginator = this.paginator;
  }



  close() {
    this.closeModal.emit([]);
  }


  async onSearchSelection() {
    this.spinner.show("POSummatyReportSpinner");
    try {
      this.filter.perPage = this.pageSize;
      this.filter.page = this.filter.page;
      
      const response: any = await this.goodsReceiptService.getDocumentItem(this.id);

      // Process each item and add additional properties
      for (const element of response.itemDetail) {
        const itemdata = await this.sharedservice.getitemdata(element.itemId);

        // Add new properties to existing element
        element.invoiceNo = response.code;
        element.itemName = itemdata?.name;
        element.batchNumber = element.itemBatch?.[0]?.batchNumber;
        element.displayexpiryDate = this.datePipe.transform(element.itemBatch?.[0]?.expiryDate, this.common.datepipeFormat);
        element.returnableQuantity = (element.itemBatch?.[0]?.batchQuantity || 0) - (element.itemBatch?.[0]?.prQty || 0);
        element.returnedQuantity = (element.itemBatch?.[0]?.batchQuantity || 0) - (element.itemBatch?.[0]?.prQty || 0);
        element.rate = element.itemBatch?.[0]?.batchRate || element.purchaseRate;
        element.discount = element.discountAmount;
        element.finalamount = (element.itemBatch?.[0]?.batchQuantity || 0) * (element.itemBatch?.[0]?.batchRate || element.purchaseRate) - (element.discountAmount || 0);
        element.select = false;
      }

      this.Count = response.itemDetail.length;
      this.dataSource = new MatTableDataSource(response.itemDetail);
      this.tableComponent.dataSource.data = response.itemDetail;
      this.spinner.hide("POSummatyReportSpinner");
    } catch (error) {
      console.error('Error loading data:', error);
      this.spinner.hide("POSummatyReportSpinner");
    }
  }



  selectGRN() {
    const selectedGRNData = this.tableComponent.dataSource.data.filter(x => x.isChecked == true);

    if (selectedGRNData.length > 0) {
      const grnId = selectedGRNData[0].id;
      this.goodsReceiptService.getDocumentItem(grnId).then((response) => {
        selectedGRNData[0].itemDetail = response.itemDetail;
        selectedGRNData[0].fullDetails = response;
        this.closeModal.emit(selectedGRNData);
      });
    } else {
      this.closeModal.emit(selectedGRNData);
    }
  }

  selectcheck(event, row) {
    if (event.checked) {
      this.tableComponent.dataSource.data.forEach(x => x.id == row.id ? row.select = true : false);
      // this.Modalpopup();
    }
    else {
      this.tableComponent.dataSource.data.forEach(x => x.id == row.id ? row.select = false : true);
    }
    // row.select = !row.select;
    this.tableComponent.checkForIsChecked.next(undefined);
    this.saveData(row);
    this.filterTableBasedOnCheckbox();
  }

  async filterTableBasedOnCheckbox() {
    this.selectedItemData = this.tableComponent.dataSource.data.filter(x => x.select === true);
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.tableComponent.dataSource.data.forEach((x) => (x.select = isSelected));
    this.filterTableBasedOnCheckbox();
  }

  //  (element.itemBatch?.[0]?.batchQuantity || 0) - (element.itemBatch?.[0]?.prQty || 0);

  saveData(row: any) {
    if (row.select) {
      if (row.returnedQuantity !== undefined && row.returnableQuantity !== undefined) {
        if (Number(row.returnedQuantity) <= 0) {
          this.formValidationService.showFailerToast(this.translationService.translate('PharmacyReturn.ReturnQuantityRequired'));
          this.isSaveDisabled = true;
          return;
        }
        if (Number(row.returnableQuantity) < Number(row.returnedQuantity)) {
          this.formValidationService.showFailerToast(this.translationService.translate('PharmacyReturn.ReturnQuantityvalidation'));
          this.isSaveDisabled = true;
          return;
        }
      }
    }
    this.submitted = true;
    this.isSaveDisabled = false;
  }

  save() {
    if (this.selectedItemData.length == 0) {
      this.formValidationService.showFailerToast(this.translationService.translate('PharmacyReturn.SelectAtleastOneItem'));
      this.isSaveDisabled = true;
      return;
    }

    for (let row of this.selectedItemData) {
      if (row.returnedQuantity !== undefined) {
        if (Number(row.returnedQuantity) <= 0) {
          this.formValidationService.showFailerToast(this.translationService.translate('PharmacyReturn.ReturnQuantityRequired'));
          this.isSaveDisabled = true;
          return;
        }
        if (Number(row.returnableQuantity) < Number(row.returnedQuantity)) {
          this.formValidationService.showFailerToast(this.translationService.translate('PharmacyReturn.ReturnQuantityvalidation'));
          this.isSaveDisabled = true;
          return;
        }
      }
    }
    this.isSaveDisabled = false;

    this.closeModal.emit(this.selectedItemData);
  }

  // numberOnly(event) {
  //   const charCode = (event.which) ? event.which : event.keyCode;
  //   if (charCode > 31 && (charCode < 48 || charCode > 57))
  //     return false;
  //   return true;
  // }

  numberOnly(event) {
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [current.slice(0, position), event.key == 'Decimal' ? '.' : event.key, current.slice(position)].join('');
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
  }


}