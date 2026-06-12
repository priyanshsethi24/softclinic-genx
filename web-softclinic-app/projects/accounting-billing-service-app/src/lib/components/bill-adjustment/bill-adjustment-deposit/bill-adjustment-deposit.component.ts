import {
  Component,
  EventEmitter,
  Output,
  OnInit,
  Input,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableComponent,
} from "pck-general-components";
import { PatientDepositDetailsModel } from "../../../models/bill-adjustment-model";
import { DepositService } from "../../../services/deposit-service";
import moment from "moment";
import { DatePipe } from "@angular/common";

@Component({
  selector: "acc-bill-adjustment-deposit",
  templateUrl: "./bill-adjustment-deposit.component.html",
  styleUrls: ["./bill-adjustment-deposit.component.css"],
})
export class BillAdjustmentDepositComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;

  @Input() patientDepostItem: PatientDepositDetailsModel;
  @Input() appointmentId: string;
  @Output() closeModal = new EventEmitter<any>();
  @Input()
  tableListName: string = "Bill-Adjustment-Deposit-list";
  item: PatientDepositDetailsModel = new PatientDepositDetailsModel();
  formGroup = new FormGroup({
    TotalDepositAmount: new FormControl("", null),
    TotalAdjustedDepositAmount: new FormControl("", null),
    AdjustingDepositAmount: new FormControl("", null),
  });

  constructor(
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    private depositService: DepositService,
    private datepipe: DatePipe,
    private formValidationService: FormValidationService
  ) {}

  async ngOnInit(): Promise<void> {
    this.item = this.patientDepostItem;
    await this.prepareDataSource();
  }

  async prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise(async (resolve, reject) => {
          await this.depositService
            .getDepositPaymentDetails(this.appointmentId)
            .then((depositResponse) => {
              let remainingAmount = 0;
              this.item.totalDepositAmount = 0;
              depositResponse.forEach((element) => {
                var datatest = moment.utc(element.depositDate).local().format();
                element.depositDate = this.datepipe.transform(
                  datatest,
                  this.commonmethod.dateTimepipeFormat
                );
                element["paymentType"] =
                  element.depositPaymentDetails[0].paymentType;
                this.item.totalDepositAmount =
                  this.item.totalDepositAmount + element.depositAmount;
                remainingAmount = remainingAmount + element.remainingAmount;
              });
              depositResponse = depositResponse.sort((n1, n2) => {
                if (n1["code"] > n2["code"]) {
                  return 1;
                }
                if (n1["code"] < n2["code"]) {
                  return -1;
                }
                return 0;
              });
              this.item.totalAdjustedDepositAmount =
                this.item.totalDepositAmount - remainingAmount;
              resolve(depositResponse);
            });
        })
    );
  }

  onBackClick() {
    this.item = new PatientDepositDetailsModel();
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    if (
      this.item.adjustDeposit &&
      this.item.adjustingDepositAmount > this.item.totalDepositAmount
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "BillAdjustmentDeposit.adjustingAmountValidation"
        )
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    this.patientDepostItem = this.item;
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field === "adjustingDepositAmount") {
      this.item.adjustingDepositAmount = Number(field.value);
    }
  }

  onchargeAdjustDepositChange(item) {
    this.item.adjustDeposit = !item.adjustDeposit;
  }
}
