import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { HttpResponse } from "@microsoft/signalr";
import { CommonMethod, Filter, TableComponent } from "pck-general-components";
import { BillingService } from "../../../services/billing-service";
import { DatePipe } from "@angular/common";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "acc-settlementdetails",
  templateUrl: "./settlementdetails.component.html",
  styleUrls: ["./settlementdetails.component.css"],
})
export class SettlementdetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Settlement-Details-list";

  @Input() settlmentid: string;

  constructor(
    private billingService: BillingService,
    private datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    console.log("Settlement Id =", this.settlmentid);
    this.prepareDataSource();
  }

  // prepareDataSource() {
  //   this.tableComponent.bind((filter) =>
  //     new Promise((resolve, reject) => {

  //       this.ProcessDataMapping(filter).then((response: any) => {
  //         resolve(response);
  //       })
  //         .catch((error) => {
  //           reject(error);
  //         });
  //     }));
  // }

  // ProcessDataMapping(filter): Promise<any> {
  //   return new Promise((resolve, reject) => {
  //     this.billingService
  //       .getchildsettlementdata(this.settlmentid)
  //       .then((response) => {

  //         response.body.forEach(e => {
  //           e.paidDate = this.datepipe.transform(new Date(Date.parse(e.paidDate)), this.commonmethod.datepipeFormat);
  //         });

  //         resolve(response)
  //       })
  //       .catch((reason => {
  //         console.error('Error during API call:', reason);
  //         reject(reason);
  //       })
  //       )
  //   })
  // }

  private prepareDataSource() {
    this.spinner.show("settlementpatientledger");
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("settlementpatientledger");
              resolve(response);
            })
            .catch((error) => {
              console.error("Error during processing:", error);

              reject(error);
            });
        })
    );
  }
  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      this.billingService
        .getchildsettlementdata(this.settlmentid)
        .then((response) => {
          console.log("Response from getPatientLedger:", response);
          response.body.forEach((e) => {
            e.paidDate = this.datepipe.transform(
              new Date(Date.parse(e.paidDate)),
              this.commonmethod.datepipeFormat
            );
          });
          resolve(response.body);
        })
        .catch((reason) => {
          console.error("Error during API call:", reason);
          reject(reason);
        });
    });
  }
}
