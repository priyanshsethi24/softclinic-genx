import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import {
  CommonMethod,
  CsvExportService,
  Filter,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { HttpResponse } from "@angular/common/http";
import { DatePipe } from "@angular/common";

@Component({
  selector: "widget-ipoprefund-details",
  templateUrl: "./ipoprefund-details.component.html",
  styleUrls: ["./ipoprefund-details.component.css"],
})
export class IpoprefundDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "IPOP-Refund-Details-list";
  @Input() VisitType: string;
  @Input() timezoneData: any;
  @Input() convertToTimeZone: (date: Date, offsetHours: number, offsetMinutes: number) => Date;

  constructor(
    public sharedService: SharedService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod,
    private spinner: NgxSpinnerService,
    private csvexportservice: CsvExportService
  ) { }

  ngOnInit(): void {
    this.prepareDataSource();
  }

  // async ExportCSV(event: any) {
  //   const filter = new Filter();
  //   filter.page = 1;
  //   filter.perPage = this.tableComponent.totalCount;
  //   const response = await this.ProcessDataMapping(filter);
  //   this.csvexportservice.exportFileData(this.infodetailColumns, response.body, '', 'InPatient Refund Details');
  // }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;

    // Check the selected filter type
    if (this.VisitType === "INPATIENT") {
      filter.page = 1;
      filter.perPage = this.tableComponent.totalCount;
      const response = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        "InPatient Refund Details"
      );
    } else if (this.VisitType === "OUTPATIENT") {
      filter.page = 1;
      filter.perPage = this.tableComponent.totalCount;
      const response = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        "OutPatient Refund Details"
      );
    } else {
      console.error("Invalid filter type:", this.VisitType);
    }
  }

  prepareDataSource(): void {
    this.spinner.show("IPOPRefundSpinner");

    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("IPOPRefundSpinner");
            resolve(response);
          });
        })
    );
    // this.tableComponent.refresh();
  }

  ProcessDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const VisitType = this.VisitType;
      this.sharedService
        .fetchGetIPOPRefunddata(filter, VisitType)
        .then((response: HttpResponse<any>) => {
          const transformedData = {
            ...response,
            body: response.body.map(this.transformServiceGroupData.bind(this)),
          };
          resolve(transformedData);
        })
        .catch((error) => {
          console.error("Error fetching service group data:", error);
          reject(error);
        });
    });
  }

  transformServiceGroupData(item: any): any {
    return {
      // refundDateTime: this.datepipe.transform(
      //   item.refundDateTime,
      //   this.commonmethod.dateTimepipeFormat
      // ),
      refundDateTime: this.getFormattedDate(item.refundDateTime),
      patientName: item.patientName,
      visitTypeId: item.visitTypeId,
      refundAmount: item.refundAmount,
    };
  }

  getFormattedDate(date: any): string {
    if (this.timezoneData && this.convertToTimeZone) {
      const offset = this.timezoneData.value.split(":");
      const utcDateTime = new Date(date);
      const offsetHours = parseInt(offset[0]);
      const offsetMinutes = parseInt(offset[1]);
      const selectedTimeZoneDateTime = this.convertToTimeZone(
        utcDateTime,
        offsetHours,
        offsetMinutes
      );
      return this.datepipe.transform(
        selectedTimeZoneDateTime,
        "dd/MM/yyyy hh:mm:ss a"
      );
    }
    return this.datepipe.transform(
      date,
      "dd/MM/yyyy hh:mm:ss a"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Cancellation.RefundDate",
      name: "refundDateTime",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientDischarge.PatientName",
      name: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Deposit.VisitTypeId",
      name: "visitTypeId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Cancellation.RefundAmount",
      name: "refundAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
