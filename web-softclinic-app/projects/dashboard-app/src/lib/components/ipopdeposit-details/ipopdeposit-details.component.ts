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
  selector: "widget-ipopdeposit-details",
  templateUrl: "./ipopdeposit-details.component.html",
  styleUrls: ["./ipopdeposit-details.component.css"],
})
export class IPOPDepositDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "IPOP-Deposit-Details-list";
  @Input() VisitType: string;
  @Input() fromDate: string;
  @Input() toDate: string;
  @Input() timezoneData: any;
  @Input() convertToTimeZone: (date: Date, offsetHours: number, offsetMinutes: number) => Date;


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
  }

  // async ExportCSV(event: any) {
  //   const filter = new Filter();
  //   filter.page = 1;
  //   filter.perPage = this.tableComponent.totalCount;
  //   const response = await this.ProcessDataMapping(filter);
  //   this.csvexportservice.exportFileData(this.infodetailColumns, response.body, '', 'Deposit Details');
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
        "InPatinet Deposit Details"
      );
    } else if (this.VisitType === "OUTPATIENT") {
      filter.page = 1;
      filter.perPage = this.tableComponent.totalCount;
      const response = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        "OutPatinet Deposit Details"
      );
    } else {
      console.error("Invalid filter type:", this.VisitType);
    }
  }

  prepareDataSource(): void {
    this.spinner.show("IPOPDepostSpinner");

    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("IPOPDepostSpinner");
            resolve(response);
          });
        })
    );
    // this.tableComponent.refresh();
  }

  ProcessDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const VisitType = this.VisitType;
      const frmdt = this.datepipe.transform(
        this.fromDate,
        "yyyy-MM-dd HH:mm:ss"
      );
      const todt = this.datepipe.transform(this.toDate, "yyyy-MM-dd HH:mm:ss");
      this.sharedService
        .fetchGetIPOPDepositdata(filter, VisitType, frmdt, todt)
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
      // depositDate: this.datepipe.transform(
      //   item.depositDate,
      //   this.commonmethod.dateTimepipeFormat
      // ),
      depositDate: this.getFormattedDate(item.depositDate),
      patientName: item.patientName,
      depositType: item.depositType,
      visitTypeId: item.visitTypeId,
      depositAmount: item.depositAmount,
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
      label: "Deposit.DepositDate",
      name: "depositDate",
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
      label: "Deposit.DepositType",
      name: "depositType",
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
      label: "Deposit.DepositAmount",
      name: "depositAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
