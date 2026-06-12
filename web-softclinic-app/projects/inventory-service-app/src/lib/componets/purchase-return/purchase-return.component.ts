import { Component, OnInit } from '@angular/core';
import { ResourceTranslationService } from 'pck-general-components';
import { PurchaseReturnService } from '../../services/purchase-return-service';

@Component({
  selector: 'invt-purchase-return',
  templateUrl: './purchase-return.component.html',
  styleUrls: ['./purchase-return.component.css']
})
export class PurchaseReturnComponent implements OnInit {
  isPurchase: boolean;
  GRN: string;
  PRL: string;
  POGRN: string;
  selectedIndex: number = 0;
  tabDisabled: boolean = false;

  constructor(private purchaseReturnService: PurchaseReturnService,
    public translationService: ResourceTranslationService
  ) {
    this.purchaseReturnService.nextInfo.subscribe((value) => {
      this.nextTabChange(value);
    })
  }

  ngOnInit(): void {
    this.GRN = this.translationService.translate("PurchaseReturn.GRN");
    this.PRL = this.translationService.translate("PurchaseReturn.PRL");
    this.POGRN = this.translationService.translate("PurchaseReturn.POGRN");

  }

  nextTabChange(value) {
    this.selectedIndex = 1;
    this.tabDisabled = true;
  }

}
