import { DatePipe } from "@angular/common";
import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  CommonMethod,
  Filter,
  SharedService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { BillingService } from "../../../services/billing-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "acc-invoicesettlement-modal",
  templateUrl: "./invoicesettlement-modal.component.html",
  styleUrls: ["./invoicesettlement-modal.component.css"],
})
export class InvoicesettlementModalComponent implements OnInit {
  @ViewChild("invoiceModalTable", { static: true })
  private invoiceModalTable: TableComponent;
  @ViewChild("settlementModalTable", { static: true })
  private settlementModalTable: TemplateRef<any>;

  modalReference: NgbModalRef;
  settlmentid: string;
  @Input() tableListName: string = "Invoice-Settlement-Modal-list";
  @Input() visitType: string;
  @Input() patientId: string;
  @Input() visitNumber: string;
  @Input() visitNumber1: string;

  constructor(
    private sharedservice: SharedService,
    private datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public common: CommonMethod,
    private billingService: BillingService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    this.bindPatOs2();
  }

  // public actionColumns: TableActionColumn[] = [
  //     {
  //       icon: "payment",
  //       //title: "Invoice",
  //       title: "Payment.billId",
  //       click: (row: any) => {
  //         // this.redirectToInvoice(row);
  //       }
  //     }
  // ]

  public actionColumns: TableActionColumn[] = [
    {
      icon: "payment",
      title: "Payment.SettlementDetails",
      click: (row: any) => {
        this.settlmentid = row.settlmentId;
        console.log("Settlement Id =", this.settlmentid);
        this.OpensettlmentDetails(this.settlmentid);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  OpensettlmentDetails(settlmentid?: string) {
    this.modalReference = this.common.OpenNgbModal(
      this.settlementModalTable,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }

  private bindPatOs2() {
    this.spinner.show("invoicesettlementpatientledger");
    this.invoiceModalTable.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              this.spinner.hide("invoicesettlementpatientledger");
              resolve(response);
            })
            .catch((error) => {
              this.spinner.hide("invoicesettlementpatientledger");
              reject(error);
            });
        })
    );
  }
  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      this.billingService
        .getsettlementdata(this.patientId, this.visitNumber, this.visitType)
        .then((response) => {
          console.log("Response from getPatientLedger:", response);
          response.body.forEach((e) => {
            e.invoiceDate = this.datepipe.transform(
              new Date(Date.parse(e.invoiceDate)),
              this.commonmethod.datepipeFormat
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
}
