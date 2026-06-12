import { Component, OnInit } from "@angular/core";

@Component({
  selector: "ipd-receipt-list",
  templateUrl: "./ipd-receipt-list.component.html",
  styleUrls: ["./ipd-receipt-list.component.scss"],
})
export class IpdReceiptListComponent implements OnInit {
  isPharmacy: string = "INPATIENT";

  constructor() {}

  ngOnInit() {}
}
