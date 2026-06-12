import { Component, OnInit, Input } from "@angular/core";

@Component({
  selector: "ipd-billing-list",
  templateUrl: "./ipd-billing-list.component.html",
  styleUrls: ["./ipd-billing-list.component.scss"],
})
export class IpdBillingListComponent implements OnInit {
  isVisitype: string = "1";
  isStatus: string = "0";
  isConsultant: string = "1";
  isPharmacy: string = "INPATIENT";
  @Input() showExportAction: boolean = true;

  constructor() {}

  ngOnInit() {}
}
