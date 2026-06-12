import { Component, OnInit } from "@angular/core";

@Component({
  selector: "lab-billing-list",
  templateUrl: "./lab-billing-list.component.html",
  styleUrls: ["./lab-billing-list.component.scss"],
})
export class LabBillingListComponent implements OnInit {
  isVisitype: string = "1";
  isConsultant: string = "1";
  isPharmacy: string = "DIRECTINVOICE";

  constructor() {}

  ngOnInit() {}
}
