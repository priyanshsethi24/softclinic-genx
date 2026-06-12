import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { DatePipe } from "@angular/common";
import { NgxSpinnerService } from "ngx-spinner";
import {
  CommonMethod,
  CsvExportService,
  Filter,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import moment from "moment";
import { HttpResponse } from "@angular/common/http";

@Component({
  selector: "widget-book-appointmentdetail",
  templateUrl: "./book-appointmentdetail.component.html",
  styleUrls: ["./book-appointmentdetail.component.css"],
})
export class BookAppointmentdetailComponent implements OnInit {
  @Input() tableListName: string = "Book-Appointment-Details-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() fromDate: string;
  @Input() toDate: string;
  @Input() servicegroupname: string;
  @Input() facilityId: string;
  @Input() selectedDoctorValue: number;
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

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    const response = await this.ProcessDataMapping(filter);
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      response.body,
      "",
      "Book Appointment Details"
    );
  }

  prepareDataSource(): void {
    this.spinner.show("appointmentdetailsSpinner");

    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            this.spinner.hide("appointmentdetailsSpinner");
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
      const servicegroupname = this.servicegroupname;
      this.sharedService
        .fetchBookAppointments(filter, frmdt, todt, servicegroupname, fid)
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
      doctorName: item.doctorName,
      serviceName: item.serviceName,
      facilityName: item.facilityName,
      appointmentStatus: item.appointmentStatus,
      // appointmentDate: this.datepipe.transform(
      //   item.appointmentDate,
      //   "dd/MM/yyyy"
      // ),
      appointmentDate: this.getFormattedDate(item.appointmentDate),
      startTime: this.computeEndTime(item.startTime, 30),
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
        "dd/MM/yyyy"
      );
    }
    return this.datepipe.transform(
      date,
      "dd/MM/yyyy"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "AppointmentMetaData.AppointmentDate",
      name: "appointmentDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.startTime",
      name: "startTime",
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
      label: "Service.ServiceName",
      name: "serviceName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Facility.FacilityName",
      name: "facilityName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Appointmentdetail.AppointmentStatus",
      name: "appointmentStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  computeEndTime(startTime: string, diffTime: number): string {
    const time = moment(startTime, "HH:mm:ss");
    let minit = time.minute() + diffTime;
    let hour = time.hour();

    if (minit >= 60) {
      minit -= 60;
      hour += 1;

      if (hour >= 24) {
        hour -= 24;
      }
    }

    const adjustedTime = moment(`${hour}:${minit}`, "H:m");
    return adjustedTime.format("hh:mm A");
  }
}
