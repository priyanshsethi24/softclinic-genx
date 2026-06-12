import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'pharmacy-receipt-list',
  templateUrl: './pharmacy-receipt-list.component.html',
  styleUrls: ['./pharmacy-receipt-list.component.scss']
})
export class PharmacyReceiptListComponent implements OnInit {
  isPharmacy: string = "PHARMACY";

  constructor() { }

  ngOnInit() { }
}
