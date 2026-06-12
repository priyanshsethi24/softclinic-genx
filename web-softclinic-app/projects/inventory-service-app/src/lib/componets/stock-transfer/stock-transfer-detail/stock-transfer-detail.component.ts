import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { StockTransferModel } from '../../../models/stock-transfer-model';
import { StockTransferService } from '../../../services/stocktransfer-service';
import { StockTransferItemListComponent } from '../stock-transfer-item-list/stock-transfer-item-list.component';

@Component({
  selector: 'invt-stock-transfer-detail',
  templateUrl: './stock-transfer-detail.component.html',
  styleUrls: ['./stock-transfer-detail.component.css']
})
export class StockTransferDetailComponent implements OnInit {

  private itemListComponent: StockTransferItemListComponent;
  @ViewChild('itemDetail') set objectiveSearchcontent(content: StockTransferItemListComponent) {
    if(content && !this.itemListComponent) {
      this.itemListComponent = content;
    }
  }

  stockTransfer: string;
  itemTab: string;
  submitted: boolean = false;

  formGroup: FormGroup;
  item: StockTransferModel = new StockTransferModel();
  showSubmitButton: boolean = true;

  constructor(public translationService: ResourceTranslationService,
    private router: Router,
    private route: ActivatedRoute,
    public stockTransferService: StockTransferService,
    private formValidationService: FormValidationService) { }

  ngOnInit(): void {
    this.stockTransfer = this.translationService.translate("StockTransfer.StockTransfer");
    this.itemTab = this.translationService.translate("StockTransfer.ItemDetails");
    this.BindFormgroup();

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.showSubmitButton = false;
        this.stockTransferService.getStockData(id).then((response: any) => {
          this.item = response;
          this.item.stockTransferItemDetail = response.stocktransferitemdetail;
          this.itemListComponent.setItem(response.stocktransferitemdetail);
        });
      }
    });
  }

  BindFormgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(""),
      stockType: new FormControl(null),
      documentDate: new FormControl(''),
      documentStatus: new FormControl('', Validators.required),
      sourceStore: new FormControl('', Validators.required),
      transitStoreId: new FormControl('', Validators.required),
      destinationStore: new FormControl('', Validators.required),
      //transferType: new FormControl('', Validators.required),
      transferredBy: new FormControl(''),
      facilityId: new FormControl('', Validators.required),
      remarks: new FormControl('', Validators.required)
    });
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);

    //console.log(this.item);
    //console.log(this.formGroup);
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.stockTransferItemDetail.length == 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("GoodsReceipt.ItemRequired"));
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.id) {
      this.stockTransferService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.stockTransferService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }


  onBackClick() {
    this.router.navigate(["inventory/stocktransfer"]);
  }

  onTabClick(event) {
    return false;
  }

  @HostListener('document:keydown.control.s', ['$event'])
  handleSaveShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.save({ target: document.createElement('button') });
  }

  @HostListener('document:keydown.escape', ['$event'])
  @HostListener('document:keydown.alt.shift.x', ['$event'])
  handleCancelShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.onBackClick();
  }

}
