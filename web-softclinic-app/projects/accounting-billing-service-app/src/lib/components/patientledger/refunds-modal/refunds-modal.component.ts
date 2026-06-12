import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonMethod,
  Filter,
  SharedService,
  TableComponent,
} from "pck-general-components";
import { BillingService } from "../../../services/billing-service";
import { Router } from "@angular/router";
import { DatePipe } from "@angular/common";
import { patientledgerList } from "../../../models/patientledger-model";
import Swal from "sweetalert2";
import { FormControl, FormGroup } from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "acc-refunds-modal",
  templateUrl: "./refunds-modal.component.html",
  styleUrls: ["./refunds-modal.component.css"],
})
export class RefundsModalComponent implements OnInit {
  @ViewChild("refundModalTable", { static: true })
  private refundModalTable: TableComponent;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() item: patientledgerList;
  @Input() visitType: string;
  @Input() patientId: string;
  @Input() visitNumber: string;
  dataSource: patientledgerList[];
  hi: any;
  // item: patientledgerList = new patientledgerList();
  modalReference: NgbModalRef;
  refundData: any;
  @Input() tableListName: string = "Refunds-Modal-list";

  formGroup = new FormGroup({});

  constructor(
    public commonmethod: CommonMethod,
    public common: CommonMethod,
    private sharedservice: SharedService,
    private router: Router,
    private billingService: BillingService,
    private datepipe: DatePipe,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    console.log("VisitType received in RefundsModalComponent:", this.visitType);
    this.bindPatOs1();
  }

  private ProcessRefundDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      this.billingService
        .getRefund(this.patientId)
        .then((response) => {
          response.body.forEach((element) => {
            element.refundDate = this.datepipe.transform(
              element.refundDate,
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

  OnRefundModalClose() {
    this.modalReference.close("modalsection");
    // this.tableComponent.refresh();
  }

  bindPatOs1() {
    this.spinner.show("refundpatientledger");
    this.refundModalTable.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessRefundDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("refundpatientledger");
              resolve(response);
            })
            .catch((error) => {
              this.spinner.hide("refundpatientledger");
              reject(error);
            });
        })
    );
  }
}
