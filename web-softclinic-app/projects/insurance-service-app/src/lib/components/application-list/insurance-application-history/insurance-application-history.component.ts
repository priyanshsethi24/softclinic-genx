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
import { InsuranceApplicationService } from "../../../services/insurance-application.service";
import { SafeDateFormatter } from "common-service-app";
import { InsuranceApplicationModel } from "../../../models/insurance-application-model";
import { DatePipe, DecimalPipe } from "@angular/common";

@Component({
  selector: "ins-insurance-application-history",
  templateUrl: "./insurance-application-history.component.html",
  styleUrls: ["./insurance-application-history.component.css"],
})
export class InsuranceApplicationHistoryComponent implements OnInit {
  @Input() insuranceRegistrationId: string;
  @Output() onEditInsuranceApplication = new EventEmitter<any>();
  @Input() tableListName: string = "Insurance-Application-History-list";
  @ViewChild("historyListTable", { static: true })
  public historyTableComponent: TableComponent;
  insuranceApplicationHistory: InsuranceApplicationModel[] =
    new Array<InsuranceApplicationModel>();

  constructor(
    public common: CommonMethod,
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
            .getInsuranceApplicationHistory(this.insuranceRegistrationId)
            .then((response: any) => {
              response.forEach((element) => {
                element.dateTime = SafeDateFormatter.format(
                  this.datepipe,
                  element.dateTime,
                  this.common.datepipeFormat
                );
              });
              resolve(response);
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
      estimatedAmount: 0,
      appliedAmount: 0,
    };

    totldata.forEach((data) => {
      footerRow.estimatedAmount += parseFloat(data.estimatedAmount);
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
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.editApplication(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  editApplication(row: any) {
    this.onEditInsuranceApplication.emit(row.id);
  }
}
