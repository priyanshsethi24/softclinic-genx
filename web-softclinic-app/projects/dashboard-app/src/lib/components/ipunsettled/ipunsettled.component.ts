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
  selector: "widget-ipunsettled",
  templateUrl: "./ipunsettled.component.html",
  styleUrls: ["./ipunsettled.component.css"],
})
export class IpunsettledComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "IPUnsettled-list";
  @Input() VisitType: string;
  @Input() fromDate: string;
  @Input() toDate: string;

  constructor(
    public sharedService: SharedService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod,
    private spinner: NgxSpinnerService,
    private csvexportservice: CsvExportService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  // async ExportCSV(event: any) {
  //   const filter = new Filter();
  //   filter.page = 1;
  //   filter.perPage = this.tableComponent.totalCount;
  //   const response = await this.ProcessDataMapping(filter);
  //   this.csvexportservice.exportFileData(this.infodetailColumns, response.body, '', 'InPatient UnSettlled Details');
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
        "InPatient UnSettlled Details"
      );
    } else if (this.VisitType === "OUTPATIENT") {
      filter.page = 1;
      filter.perPage = this.tableComponent.totalCount;
      const response = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        "OutPatient UnSettlled Details"
      );
    } else {
      console.error("Invalid filter type:", this.VisitType);
    }
  }

  prepareDataSource(): void {
    this.spinner.show("IPUnsettledSpinner");

    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("IPUnsettledSpinner");
            resolve(response);
          });
        })
    );
    // this.tableComponent.refresh();
  }

  ProcessDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const frmdt = this.datepipe.transform(
        this.fromDate,
        "yyyy-MM-dd HH:mm:ss"
      );
      const todt = this.datepipe.transform(this.toDate, "yyyy-MM-dd HH:mm:ss");
      const VisitType = this.VisitType;
      this.sharedService
        .fetchGetUnsettleddata(frmdt, todt, filter, VisitType)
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
      invoiceDate: this.datepipe.transform(
        item.invoiceDate,
        this.commonmethod.dateTimepipeFormat
      ),
      patientName: item.patientName,
      visitTypeId: item.visitTypeId,
      paymentType: item.paymentType,
      phoneNumber: item.phoneNumber,
      totalAmount: item.totalAmount,
      receivedAmount: item.receivedAmount,
    };
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "BillAdjustmentDeposit.UnsettledDate",
      name: "invoiceDate",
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
      label: "IpdBilling.PaymentType",
      name: "paymentType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.ContactNo",
      name: "phoneNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.BillAmount",
      name: "totalAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.SettledAmount",
      name: "receivedAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
