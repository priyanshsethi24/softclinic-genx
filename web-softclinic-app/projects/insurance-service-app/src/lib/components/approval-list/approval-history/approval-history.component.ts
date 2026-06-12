import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  CommonMethod,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SafeDateFormatter } from "common-service-app";
import { InsuranceApprovalModel } from "../../../models/insurance-approval-model";
import { InsuranceApprovalService } from "../../../services/insurance-approval.service";
import { DatePipe, DecimalPipe } from "@angular/common";
import { InsuranceApplicationService } from "../../../services/insurance-application.service";

@Component({
  selector: "ins-approval-history",
  templateUrl: "./approval-history.component.html",
  styleUrls: ["./approval-history.component.css"],
})
export class ApprovalHistoryComponent implements OnInit {
  @Input() insuranceRegistrationId: string;
  @Output() onEditInsuranceApproval = new EventEmitter<any>();
  @Input() tableListName: string = "Insurance-Approval-History-list";
  @ViewChild("historyListTable", { static: true })
  public historyTableComponent: TableComponent;
  insuranceApplicationHistory: InsuranceApprovalModel[] =
    new Array<InsuranceApprovalModel>();

  constructor(
    public common: CommonMethod,
    private insuranceApprovalService: InsuranceApprovalService,
    private insuranceApplicationService: InsuranceApplicationService,
    public datepipe: DatePipe,
    private _decimalPipe: DecimalPipe
  ) {}

  ngOnInit(): void {
    this.bindcompo();
  }

  bindcompo() {
    this.historyTableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.insuranceApplicationService
            .fetchOdata(
              "insuranceRegistrationId eq " + this.insuranceRegistrationId,
              "*"
            )
            .then((applicationData) => {
              this.insuranceApprovalService
                .getInsuranceApprovalHistory(this.insuranceRegistrationId)
                .then((response: any) => {
                  response.forEach((element) => {
                    element.dateTime = SafeDateFormatter.format(
                      this.datepipe,
                      element.dateTime,
                      this.common.datepipeFormat
                    );
                    element.applicationCode = applicationData.value.find(
                      (x) => x.id == element.insuranceApplicationId
                    )?.code;
                  });
                  resolve(response);
                });
            });
        })
    );

    this.historyTableComponent.bindFooterRow(
      () =>
        new Promise((resolve) => {
          const footerRow = this.calculateFooterRow(
            this.historyTableComponent.dataSource.data
          );
          resolve(footerRow);
        })
    );
  }

  private calculateFooterRow(totldata: any[]) {
    const footerRow: any = {
      approvedAmount: 0,
      appliedAmount: 0,
    };

    totldata.forEach((data) => {
      if (data.approvalStatus !== "CANCELLED")
        footerRow.approvedAmount += parseFloat(data.approvedAmount);
      // footerRow.appliedAmount += parseFloat(data.appliedAmount);
    });

    const distinctData = totldata.filter(
      (item, index, self) =>
        index ===
        self.findIndex(
          (t) => t.insuranceApplicationId === item.insuranceApplicationId
        )
    );

    distinctData.forEach((data) => {
      // footerRow.approvedAmount += parseFloat(data.approvedAmount);
      footerRow.appliedAmount += parseFloat(data.appliedAmount);
    });

    for (const key in footerRow) {
      footerRow[key] = this._decimalPipe.transform(
        Number(footerRow[key]),
        "1.2-2"
      );
    }
    return footerRow;
  }

  actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: "Common.Cancel",
      click: (row: any) => {
        this.editApplication(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.approvalStatus == "APPROVE") return true;
        else return false;
      },
    },
  ];

  editApplication(row: any) {
    this.onEditInsuranceApproval.emit(row.id);
  }
}
