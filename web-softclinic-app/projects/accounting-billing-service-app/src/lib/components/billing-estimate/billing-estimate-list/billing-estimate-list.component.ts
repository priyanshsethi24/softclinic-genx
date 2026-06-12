import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'acc-billing-estimate-list',
  templateUrl: './billing-estimate-list.component.html',
  styleUrls: ['./billing-estimate-list.component.css']
})
export class BillingEstimateListComponent implements OnInit {

  constructor(private router: Router) { }

  ngOnInit(): void {
  }

  create() {
    this.router.navigate(["accounts/billingestimate/create"]);
  }

}
