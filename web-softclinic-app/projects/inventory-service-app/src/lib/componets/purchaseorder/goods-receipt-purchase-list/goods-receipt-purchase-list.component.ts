import { Component, OnInit } from '@angular/core';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'invt-goods-receipt-purchase-list',
  templateUrl: './goods-receipt-purchase-list.component.html',
  styleUrls: ['./goods-receipt-purchase-list.component.css']
})
export class GoodsReceiptPurchaseListComponent implements OnInit {

  isPurchase: boolean;
  grntab: string;
  purchasetab: string;
  pogrntab: string

  constructor(public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.grntab = this.translationService.translate("GoodsReceipt.Grntab");
    this.purchasetab = this.translationService.translate("GoodsReceipt.Purchasetab");
    this.pogrntab = this.translationService.translate("GoodsReceipt.PoGrntab");

  }

}
