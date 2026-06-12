import { Component, OnInit } from "@angular/core";

@Component({
  selector: "radiology-receipt-list",
  templateUrl: "./radiology-receipt-list.component.html",
  styleUrls: ["./radiology-receipt-list.component.scss"],
})
export class RadiologyReceiptListComponent implements OnInit {
  isPharmacy: string = "RADIOLOGY";

  constructor() {}

  ngOnInit() {}
}
