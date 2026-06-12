import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonMethod,
  CsvExportService,
  Filter,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { DatePipe } from "@angular/common";
import { NgxSpinnerService } from "ngx-spinner";
import { FormControl, FormGroup } from "@angular/forms";
import { HttpResponse } from "@angular/common/http";

@Component({
  selector: "widget-laboratory",
  templateUrl: "./laboratory.component.html",
  styleUrls: ["./laboratory.component.css"],
})
export class LaboratoryComponent implements OnInit {
  @Input() tableListName: string = "Laboratory-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() fromDate: string;
  @Input() toDate: string;
  @Input() serviceGroupName: string = "Laboratory,Radiology";
  @Input() laboratoryCount: number;
  @Input() timezoneData: any;
  @Input() convertToTimeZone: (date: Date, offsetHours: number, offsetMinutes: number) => Date;

  //serviceGroupName: string;

  formGroup = new FormGroup({
    laboratory: new FormControl(),
  });

  laboratoryOptions = [
    { id: "Laboratory,Radiology", displayName: "All" },
    { id: "Laboratory", displayName: "Laboratory" },
    { id: "Radiology", displayName: "Radiology" },
  ];

  selectedValue: string = "Laboratory,Radiology";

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

  selectChangeHandler(event: any): void {
    this.selectedValue = event;
    this.serviceGroupName = this.toTitleCase(this.selectedValue);
    this.prepareDataSource();
    this.tableComponent.refresh();
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    const response = await this.ProcessDataMapping(filter);
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      response.body,
      "",
      "Investigation Details"
    );
  }

  prepareDataSource(): void {
    this.spinner.show("laboratorydetailsSpinner");

    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("laboratorydetailsSpinner");
            resolve(response);
          });
        })
    );
    // this.tableComponent.refresh();
  }

  toTitleCase(str: string): string {
    return str.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
  }

  ProcessDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const frmdt = this.datepipe.transform(
        this.fromDate,
        "yyyy-MM-dd HH:mm:ss"
      );
      const todt = this.datepipe.transform(this.toDate, "yyyy-MM-dd HH:mm:ss");
      const serviceGroupName = this.toTitleCase(this.serviceGroupName);

      this.sharedService
        .fetchServiceGroupData(filter, frmdt, todt, serviceGroupName)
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
      // serviceDate: this.datepipe.transform(
      //   item.serviceDate,
      //   this.commonmethod.dateTimepipeFormat
      // ),
      serviceDate: this.getFormattedDate(item.serviceDate),
      serviceName: item.serviceName,
      serviceGroupName: item.serviceGroupName,
      visitTypeId: item.visitTypeId,
      discount: item.discount,
      quantity: item.quantity,
      price: item.price,
      amount: item.amount,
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

  public infodetailColumns: TableColumn[] = [
    {
      label: "Laboratory.InvoiceDate",
      name: "invoiceDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.patientname",
      name: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Laboratory.ServiceDate",
      name: "serviceDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Service.ServiceName",
      name: "serviceName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Laboratory.ServiceGroupName",
      name: "serviceGroupName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.VisitType",
      name: "visitTypeId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Receiptlist.Discount",
      name: "discount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PharmacyReturn.Quantity",
      name: "quantity",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Laboratory.Price",
      name: "price",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "CommissionDetail.Amount",
      name: "amount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Pharmacy.TotalAmount",
      name: "totalAmount",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
