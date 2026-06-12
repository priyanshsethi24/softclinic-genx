import { Component, OnInit } from "@angular/core";

@Component({
  selector: "radiology-billing-list",
  templateUrl: "./radiology-billing-list.component.html",
  styleUrls: ["./radiology-billing-list.component.scss"],
})
export class RadiologyBillingListComponent implements OnInit {
  isVisitype: string = "1";
  isConsultant: string = "1";
  isPharmacy: string = "RADIOLOGY";

  constructor() {}

  ngOnInit() {}
}
