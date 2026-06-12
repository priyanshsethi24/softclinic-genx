import { DatePipe } from "@angular/common";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { CommonMethod, TableComponent } from "pck-general-components";
import { ClaimService } from "../../../services/claim.service";
import { ClaimLogsService } from "../../../services/claim-logs.service";
import { SafeDateFormatter } from "common-service-app";

@Component({
  selector: "ins-claim-logs",
  templateUrl: "./claim-logs.component.html",
  styleUrls: ["./claim-logs.component.css"],
})
export class ClaimLogsComponent implements OnInit {
  @ViewChild("ClaimHistoryListTable", { static: true })
  private ClaimHistoryListTableComponent: TableComponent;
  @Input() tableListName: string = "Claim-Logs-list";
  @Input() insuranceRegistrationId: string;

  constructor(
    public datepipe: DatePipe,
    public claimLogsService: ClaimLogsService,
    public common: CommonMethod
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.ClaimHistoryListTableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.insuranceRegistrationId;
          this.claimLogsService
            .getClaimLogs(filter, selectedId)
            .then((response: any) => {
              response.body.forEach((element) => {
                element.dateDisplay = SafeDateFormatter.format(
                  this.datepipe,
                  element.createdAt,
                  this.common.dateTimepipeFormat
                );
              });
              resolve(response);
            });
        })
    );
  }
}
