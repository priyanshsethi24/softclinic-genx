import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService, TableComponent } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'pharmacy-select-item-invoice',
  templateUrl: './select-item-invoice.component.html',
  styleUrls: ['./select-item-invoice.component.scss']
})
export class SelectItemInvoiceComponent implements OnInit {
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  @Input() invoiceData: any;
  @Output() closeModal = new EventEmitter();
  formGroup: FormGroup;
  submitted = false;
  isSaveDisabled: boolean = false;
  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Del', 'Delete'];

  itemdata: any = [];
  filteredItemData: any = [];
  searchText: string = '';
  billData: any = [];
  selectedItemData: any = [];
  constructor(public common: CommonMethod,
    private datePipe: DatePipe,
    private sharedservice: SharedService,
    public formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) { }

  async ngOnInit(): Promise<void> {
    this.billData = this.invoiceData;
    // this.billData.inventoryItems = [];
    await this.bindcompo();
  }

  close() {
    this.closeModal.emit(this.selectedItemData);
  }

  async bindcompo() {
    this.itemdata = [];

    for (const invoice of this.invoiceData) {
      const invoiceItems = invoice.inventoryItems;
      const itemids = invoiceItems.map(item => item.itemId);
      const itemData = await this.sharedservice.getAllStockSearch("id in(" + itemids + ")", "");

      invoiceItems.forEach(ele => {
        ele.displayexpiryDate = this.datePipe.transform(ele.expiryDate, this.common.datepipeFormat);
        ele.itemName = itemData.value.find(f => f.id == ele.itemId)?.displayName || null;
        ele.returnableQuantity = ele.quantity - (ele.returnQuantity || 0);
        ele.returnedQuantity = ele.returnableQuantity;
        ele.select = false;
        ele.invoiceNo = invoice.code;
        ele.docId = invoice.id;
        ele.docNumber = invoice.code;
        ele.finalamount = (ele.rate * ele.quantity) - ele.discount;
      });

      this.itemdata.push(...invoiceItems);
    }

    console.log("this.itemdata", this.itemdata);
    this.filteredItemData = [...this.itemdata];
    this.tableComponent.dataSource.data = this.filteredItemData;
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

  onSelectAllCheckBox(isSelected: boolean) {
    this.tableComponent.dataSource.data.forEach((x) => (x.select = isSelected));
    this.filterTableBasedOnCheckbox();
  }

  async filterTableBasedOnCheckbox() {
    this.selectedItemData = this.tableComponent.dataSource.data.filter(x => x.select === true);
  }

  saveData(row: any) {
    if (row.select) {
      if (row.quantity && row.returnQuantity) {
        if (Number(row.returnedQuantity <= 0)) {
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

  save() {
    if (this.selectedItemData.length == 0) {
      this.formValidationService.showFailerToast(this.translationService.translate('PharmacyReturn.SelectAtleastOneItem'));
      this.isSaveDisabled = true;
      return;
    }

    for (let row of this.selectedItemData) {
      if (row.quantity && row.returnQuantity) {
        if (Number(row.returnedQuantity <= 0)) {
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

    // Group selected items by invoice
    this.billData = this.invoiceData.map(invoice => ({
      ...invoice,
      inventoryItems: this.selectedItemData.filter(item => item.invoiceNo === invoice.code)
    })).filter(invoice => invoice.inventoryItems.length > 0);

    this.closeModal.emit(this.billData);
  }

  filterItems() {
    if (!this.searchText || this.searchText.trim() === '') {
      this.filteredItemData = [...this.itemdata];
    } else {
      this.filteredItemData = this.itemdata.filter(item => 
        item.itemName && item.itemName.toLowerCase().includes(this.searchText.toLowerCase())
      );
    }
    this.tableComponent.dataSource.data = this.filteredItemData;
  }
}
