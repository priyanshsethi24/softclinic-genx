import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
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
  selector: "widget-ipbillcountdetails",
  templateUrl: "./ipbillcountdetails.component.html",
  styleUrls: ["./ipbillcountdetails.component.css"],
})
export class IpbillcountdetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "IP-Bill-Count-Details-list";
  @Input() VisitType: string;
  @Input() fromDate: string;
  @Input() toDate: string;
  @Input() timezoneData: any;
  @Input() convertToTimeZone: (date: Date, offsetHours: number, offsetMinutes: number) => Date;

  public infodetailColumns: TableColumn[] = [];

  constructor(
    public sharedService: SharedService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod,
    private spinner: NgxSpinnerService,
    private csvexportservice: CsvExportService
  ) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'E') {
      event.preventDefault();
      this.ExportCSV(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      const modal = document.querySelector('.modal.show');
      if (modal) {
        const closeButton = modal.querySelector('button.close') as HTMLElement;
        if (closeButton) {
          closeButton.click();
        }
      }
    }
  }

  ngOnInit(): void {
    this.prepareDataSource();
    //this.configureColumns();
  }

  // async ExportCSV(event: any) {
  //   const filter = new Filter();
  //   filter.page = 1;
  //   filter.perPage = this.tableComponent.totalCount;
  //   const response = await this.ProcessDataMapping(filter);
  //   this.csvexportservice.exportFileData(this.infodetailColumns, response.body, '', 'IP Bill Count Datails');
  // }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;

    // Check the selected filter type
    if (this.VisitType === "INPATIENT") {
      filter.perPage = this.tableComponent.totalCount;
      const appointmentResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.BillCountColumns,
        appointmentResponse.body,
        "",
        "IP Bill Count Datails"
      );
    } else if (this.VisitType === "TotalBillAmount") {
      filter.perPage = this.tableComponent.totalCount;
      const patientResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.BillAmountColumns,
        patientResponse.body,
        "",
        "IP Bill Amount Datails"
      );
    } else {
      console.error("Invalid filter type:", this.VisitType);
    }
  }

  prepareDataSource(): void {
    this.spinner.show("IPBillCountSpinner");

    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("IPBillCountSpinner");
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
        .fetchGetIPBillCount(frmdt, todt, filter, VisitType)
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
      // invoiceDate: this.datepipe.transform(
      //   item.invoiceDate,
      //   this.commonmethod.dateTimepipeFormat
      // ),
      invoiceDate: this.getFormattedDate(item.invoiceDate),
      patientName: item.patientName,
      visitTypeId: item.visitTypeId,
      totalAmount: item.totalAmount,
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

  public BillCountColumns: TableColumn[] = [
    {
      label: "BillAdjustmentDeposit.ReceiptsDate",
      name: "invoiceDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientDatail.PatientName",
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
  ];

  public BillAmountColumns: TableColumn[] = [
    {
      label: "BillAdjustmentDeposit.ReceiptsDate",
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
      label: "IpdBilling.TotalAmount",
      name: "totalAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
