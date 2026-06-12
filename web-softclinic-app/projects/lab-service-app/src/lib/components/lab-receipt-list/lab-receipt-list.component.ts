import { Component, OnInit } from "@angular/core";

@Component({
  selector: "lab-receipt-list",
  templateUrl: "./lab-receipt-list.component.html",
  styleUrls: ["./lab-receipt-list.component.scss"],
})
export class LabReceiptListComponent implements OnInit {
  isPharmacy: string = "DIRECTINVOICE";

  constructor() {}

  ngOnInit() {}
}
