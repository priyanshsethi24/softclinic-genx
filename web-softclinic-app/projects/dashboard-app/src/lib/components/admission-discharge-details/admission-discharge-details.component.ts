import { DatePipe } from "@angular/common";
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

@Component({
  selector: "widget-admission-discharge-details",
  templateUrl: "./admission-discharge-details.component.html",
  styleUrls: ["./admission-discharge-details.component.css"],
})
export class AdmissionDischargeDetailsComponent implements OnInit {
  @Input() tableListName: string = "Admission-Discharge-Details-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() fromDate: string;
  @Input() toDate: string;
  @Input() serviceGroupName: string;
  @Input() facilityId: string;
  @Input() selecteddischargeValue: number;
  @Input() timezoneData: any;
  @Input() convertToTimeZone: (date: Date, offsetHours: number, offsetMinutes: number) => Date;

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
    if (this.serviceGroupName === "ADMISSION") {
      filter.perPage = this.tableComponent.totalCount;
      const appointmentResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.admissionColumns,
        appointmentResponse.body,
        "",
        "Admission Datails"
      );
    } else if (this.serviceGroupName === "DISCHARGE") {
      filter.perPage = this.tableComponent.totalCount;
      const patientResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.dischargeColumns,
        patientResponse.body,
        "",
        "Discharge Datails"
      );
    } else if (this.serviceGroupName === "TotalDischarge") {
      filter.perPage = this.tableComponent.totalCount;
      const patientResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.dischargeColumns,
        patientResponse.body,
        "",
        "Discharge Datails"
      );
    } else if (this.serviceGroupName === "TotalAdmitted") {
      filter.perPage = this.tableComponent.totalCount;
      const patientResponse = await this.ProcessDataMapping(filter);
      this.csvexportservice.exportFileData(
        this.admissionColumns,
        patientResponse.body,
        "",
        "Admission Datails"
      );
    } else {
      console.error("Invalid filter type:", this.serviceGroupName);
    }
  }

  prepareDataSource(): void {
    this.spinner.show("admissiondischargespinner");

    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("admissiondischargespinner");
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
      const fid = this.facilityId;
      const servicegroupname = this.serviceGroupName;
      this.sharedService
        .fetchAdmissionDischargedata(filter, frmdt, todt, servicegroupname, fid)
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
      admissionDate: this.getFormattedDate(item.admissionDate),
      dischargeDate: this.getFormattedDate(item.dischargeDate),
      patientName: item.patientName,
      doctorName: item.doctorName,
      wardName: item.wardName,
      roomName: item.roomName,
      bedClassName: item.bedClassName,
      bedName: item.bedName,
      admissionStatus: item.admissionStatus,
      admittingConsultantName: item.admittingConsultantName,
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
        "dd/MM/yyyy HH:mm:ss"
      );
    }
    return this.datepipe.transform(
      date,
      "dd/MM/yyyy HH:mm:ss"
    );
  }

  public admissionColumns: TableColumn[] = [
    {
      label: "AdmissionandDischarge.AdmissionDate",
      name: "admissionDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.DischargeDate",
      name: "dischargeDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.patientName",
      name: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentMetaData.DoctorName",
      name: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.WardName",
      name: "wardName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.BedClassName",
      name: "bedClassName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.RoomName",
      name: "roomName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.BedName",
      name: "bedName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.AdmissionStatus",
      name: "admissionStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.AdmittingConsultantName",
      name: "admittingConsultantName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  public dischargeColumns: TableColumn[] = [
    {
      label: "AdmissionandDischarge.AdmissionDate",
      name: "admissionDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.DischargeDate",
      name: "dischargeDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.patientName",
      name: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentMetaData.DoctorName",
      name: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.WardName",
      name: "wardName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.BedClassName",
      name: "bedClassName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.RoomName",
      name: "roomName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.BedName",
      name: "bedName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.AdmissionStatus",
      name: "admissionStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.AdmittingConsultantName",
      name: "admittingConsultantName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
