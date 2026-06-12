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
  selector: "widget-pharmacy-ipopamount-details",
  templateUrl: "./pharmacy-ipopamount-details.component.html",
  styleUrls: ["./pharmacy-ipopamount-details.component.css"],
})
export class PharmacyIPOPAmountDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Pharmacy-IPOPAmount-Details-list";
  @Input() VisitType: string;
  @Input() FacilityId: string;

  constructor(
    public sharedService: SharedService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod,
    private spinner: NgxSpinnerService,
    private csvexportservice: CsvExportService
  ) {}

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
        "InPatient Pharamcy Amount Details"
      );
    } else if (this.VisitType === "OUTPATIENT") {
      filter.page = 1;
      filter.perPage = this.tableComponent.totalCount;
      const response = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        "OutPatient Pharamcy Amount Details"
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
        .fetchGetIPOPPharmacyAmountDetail(filter, VisitType, this.FacilityId)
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
      patientName: item.patientName,
      age: item.age,
      gender: item.gender,
      doctorName: item.doctorName,
      visitTypeId: item.visitTypeId,
      contactNo: item.contactNo,
      quantity: item.quantity,
      rate: item.rate,
      totalAmount: item.totalAmount,
    };
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Common.PatientName",
      name: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Patient.Age",
      name: "age",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Gender",
      name: "gender",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DoctorName",
      name: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Visittype",
      name: "visitTypeId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BusinessAccount.Phone",
      name: "contactNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Insurance.Quantity",
      name: "quantity",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PriceList.Rate",
      name: "rate",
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
