import { DatePipe } from "@angular/common";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonMethod,
  Filter,
  SharedService,
  TableComponent,
} from "pck-general-components";
import { BillingService } from "../../../services/billing-service";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "acc-deposit-modal",
  templateUrl: "./deposit-modal.component.html",
  styleUrls: ["./deposit-modal.component.css"],
})
export class DepositModalComponent implements OnInit {
  @ViewChild("advanceDepositTable", { static: true })
  private advanceDepositTable: TableComponent;

  @Input() tableListName: string = "Deposit-Modal-list";
  // @Input() item: patientledgerList;
  @Input() visitType: string;
  @Input() patientId: string;
  @Input() visitNumber: string;

  constructor(
    private sharedservice: SharedService,
    private datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public common: CommonMethod,
    private billingService: BillingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.bindPatOsDeposit();
    console.log("visittype", this.visitType);
    console.log("visitNumber", this.visitNumber);
    console.log("patientId", this.patientId);
  }

  private ProcessDepositDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      this.billingService
        .getDeposit(this.patientId, this.visitNumber, this.visitType)
        .then((response) => {
          response.body.forEach((element) => {
            element.receiptDate = this.datepipe.transform(
              element.receiptDate,
              this.commonmethod.dateTimepipeFormat
            );
          });
          resolve(response);
        })
        .catch((reason) => {
          console.error("Error during API call:", reason);
          reject(reason);
        });
    });
  }

  bindPatOsDeposit() {
    this.spinner.show("depositpatientledger");
    this.advanceDepositTable.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDepositDataMapping(filter)
            .then((response: any) => {
              console.log("Refund Data : ", response);
              // this.item = response;
              this.spinner.hide("depositpatientledger");
              resolve(response);
            })
            .catch((error) => {
              this.spinner.hide("depositpatientledger");
              console.error("Error during API call:", error);
              reject(error);
            });
        })
    );
  }
}
