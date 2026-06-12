import { ChangeDetectorRef, Component, HostListener, Inject, Input, OnInit, ViewChild } from '@angular/core';
import { SharedService } from '../../services/shared.service';
import { CommonDropdownModel, CommonMethod, CsvExportService, Filter, TableColumn, TableComponent } from 'pck-general-components';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { HttpResponse } from '@angular/common/http';
import { FormControl, FormGroup } from '@angular/forms';
import { AppointmentDetailService } from 'cpoe-service-app';

@Component({
  selector: 'widget-appointment-detail',
  templateUrl: './appointment-detail.component.html',
  styleUrls: ['./appointment-detail.component.css']
})
export class AppointmentDetailComponent implements OnInit {


  @ViewChild('listTable', { static: true }) public tablecomponent: TableComponent;
  @ViewChild('listTablePatient', { static: true }) public patientTable: TableComponent;
  @ViewChild('listTableDoctor', { static: true }) public doctorTable: TableComponent;
  @ViewChild('listTableappointment', { static: true }) public appointmentTable: TableComponent;

  @Input() fromDate: string;
  @Input() toDate: string;
  @Input() facilityId: string;
  @Input() appointmentCount: number;
  @Input() timezoneData: any;
  @Input() convertToTimeZone: (date: Date, offsetHours: number, offsetMinutes: number) => Date;

  // @Input() selectedBookedValue1: number;

  // filterType: string = '';
  filterType: string = 'appointment';
  durationOptions: any;
  selectedValue: any = '0';
  AppointmentStatus: CommonDropdownModel[] = [];
  appoinmentData: any = 'ALL';
  selectedServiceData: any = '';
  serviceData: any = [];

  filterTypeData = [
    { id: '0', display: 'Both' },
    { id: '1', display: 'Morning' },
    { id: '2', display: 'Evening' },
  ];

  formGroup = new FormGroup({
    filterTypeTime: new FormControl(),
    filterStatus: new FormControl(),
    AppointmentStatus: new FormControl(null),
    serviceType: new FormControl(null)
  });

  hideAdditionalColumns: boolean = false;

  constructor(
    public sharedService: SharedService,
    private datepipe: DatePipe,
    private spinner: NgxSpinnerService,
    private cdr: ChangeDetectorRef,
    private csvexportservice: CsvExportService,
    private appointmentDetailService: AppointmentDetailService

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
    this.appointmentDataSource();
    this.servicewiseDataSource();
    this.getAppoinmentList();
  }


  getAppoinmentList() {
    this.appointmentDetailService
      .fetch_Enum("AppointmentStatus")
      .then((response) => {
        this.AppointmentStatus = response;
      });
  }

  servicewiseDataSource() {
    this.sharedService.getFacilityBaseService(this.facilityId, "Consultations", "service").then((response: any) => {
      this.serviceData = response;
    });
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    // Check the selected filter type
    if (this.filterType === 'appointment') {
      filter.perPage = this.appointmentCount;
      const appointmentResponse = await this.appointmentDataMapping(filter);
      this.csvexportservice.exportFileData(this.appointmentColumns, appointmentResponse.body);
    } else if (this.filterType === 'patient') {
      filter.perPage = this.patientTable.totalCount;
      const patientResponse = await this.patientDataMapping(filter);
      this.csvexportservice.exportFileData(this.patientColumns, patientResponse.body, '', 'PatientDatail');
    } else if (this.filterType === 'doctor') {
      filter.perPage = this.doctorTable.totalCount;
      const doctorResponse = await this.doctorDataMapping(filter);
      this.csvexportservice.exportFileData(this.DoctorColumns, doctorResponse.body, '', 'DoctorDatail');
    } else {
      console.error('Invalid filter type:', this.filterType);
    }
  }

  appointmentDataSource(): void {

    if (!this.appointmentTable) {
      console.error('Table component not initialized');
      return;
    }

    this.appointmentTable.bind((filter: Filter) =>
      new Promise((resolve, reject) => {
        this.spinner.show('appointmentdetailsSpinner');

        this.appointmentDataMapping(filter).then((response: any) => {
          this.spinner.hide('appointmentdetailsSpinner');
          resolve(response);
        });
        this.spinner.hide('appointmentdetailsSpinner');
      })
    );
  }

  appointmentDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      let startTime, endTime;
      if (this.selectedValue === '1') {
        startTime = '00:00:00';
        endTime = '15:59:59';
      } else if (this.selectedValue === '2') {
        startTime = '16:00:00';
        endTime = '23:59:59';
      } else {
        startTime = '';
        endTime = '';
      }
      const frmdt = this.datepipe.transform(this.fromDate, 'yyyy-MM-dd HH:mm:ss');
      const todt = this.datepipe.transform(this.toDate, 'yyyy-MM-dd HH:mm:ss');

      const fid = this.facilityId;
      this.sharedService
        .fetchAppointments(filter, frmdt, todt, startTime, endTime, this.appoinmentData, fid, this.filterType, this.selectedServiceData)
        .then((response: HttpResponse<any>) => {
          // this.data = response?.body;
          const transformedData = {
            ...response,
            body: response.body.map(this.transformServiceGroupData.bind(this)),
          };
          resolve(transformedData);
        })
        .catch((error) => {
          console.error('Error fetching service group data:', error);
          reject(error);
        });
    });
  }


  transformServiceGroupData(item: any): any {
    return {
      patientName: item.patientName,
      doctorName: item.doctorName,
      serviceName: item.serviceName,
      appointmentStatus: item.appointmentStatus,
      // appointmentDate: this.datepipe.transform(
      //   item.appointmentDate,
      //   'yyyy-MM-dd' // Date-only format
      // ),
      appointmentDate: this.getFormattedDate(item.appointmentDate),
      startTime: item.startTime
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

  onFilterValueChange(event) {
    console.log("event", event);
    this.selectedValue = event;
    this.appointmentTable.refresh();
  }

  appointmentStatusChangeHandler(field: any) {
    this.appoinmentData = field;
    this.appointmentTable.refresh();
    this.patientTable.refresh();
    this.doctorTable.refresh();
  }

  serviceWiseStatusChangeHandler(field: any) {
    this.selectedServiceData = field;
    this.appointmentTable.refresh();
    this.patientTable.refresh();
    this.doctorTable.refresh();
  }


  patientDataSource(): void {

    if (!this.patientTable) {
      console.error('Table component not initialized');
      return;
    }

    this.patientTable.bind((filter: Filter) =>
      new Promise((resolve, reject) => {
        this.spinner.show('appointmentdetailsSpinner');
        this.patientDataMapping(filter).then((response: any) => {
          this.spinner.hide('appointmentdetailsSpinner');
          resolve(response);
        });
      })
    );
  }

  patientDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const frmdt = this.datepipe.transform(this.fromDate, 'yyyy-MM-dd HH:mm:ss');
      const todt = this.datepipe.transform(this.toDate, 'yyyy-MM-dd HH:mm:ss');
      const fid = this.facilityId;
      this.sharedService
        .fetchAppointments(filter, frmdt, todt, '', '', this.appoinmentData, fid, this.filterType, this.selectedServiceData)
        .then((response: HttpResponse<any>) => {

          const transformedData = {
            ...response,
            body: response.body.map(this.transformPatientGroupData.bind(this)),
          };
          resolve(transformedData);
          this.spinner.hide('appointmentdetailsSpinner');
        })
        .catch((error) => {
          console.error('Error fetching service group data:', error);
          reject(error);
        });
    });
  }

  transformPatientGroupData(item: any): any {
    return {
      patientName: item.patientName,
      age: item.age,
      gender: item.gender,
      contactNo: item.contactNo,
      appointmentStatus: item.appointmentStatus,
      serviceName: item.serviceName
    };
  }

  doctorDataSource(): void {

    if (!this.patientTable) {
      console.error('Table component not initialized');
      return;
    }

    this.doctorTable.bind((filter: Filter) =>
      new Promise((resolve, reject) => {
        this.spinner.show('appointmentdetailsSpinner');
        this.doctorDataMapping(filter).then((response: any) => {
          this.spinner.hide('appointmentdetailsSpinner');
          resolve(response);
        });
      })
    );
  }

  doctorDataMapping(filter): Promise<any> {
    return new Promise((resolve, reject) => {
      const frmdt = this.datepipe.transform(this.fromDate, 'yyyy-MM-dd HH:mm:ss');
      const todt = this.datepipe.transform(this.toDate, 'yyyy-MM-dd HH:mm:ss');
      const fid = this.facilityId;
      this.sharedService
        .fetchAppointments(filter, frmdt, todt, '', '', this.appoinmentData, fid, this.filterType, this.selectedServiceData)
        .then((response: HttpResponse<any>) => {

          const transformedData = {
            ...response,
            body: response.body.map(this.transformDoctorGroupData.bind(this)),
          };
          resolve(transformedData);
          this.spinner.hide('appointmentdetailsSpinner');
        })
        .catch((error) => {
          console.error('Error fetching service group data:', error);
          reject(error);
        });
    });
  }

  transformDoctorGroupData(item: any): any {
    return {
      patientName: item.patientName,
      doctorName: item.doctorName,
      appointmentStatus: item.appointmentStatus,
      serviceName: item.serviceName
    };
  }




  async onFilterChange(event: any): Promise<void> {
    console.log('Selected filter:', event.value);
    if (event.value) {
      this.filterType = event.value;

      this.cdr.detectChanges();

      switch (this.filterType) {
        case 'appointment':
          if (this.appointmentTable) {
            this.appointmentTable.refresh();
          }
          break;

        case 'patient':
          if (this.patientTable) {
            this.patientDataSource();
            this.patientTable.refresh();
          }
          break;

        case 'doctor':
          if (this.doctorTable) {
            this.doctorDataSource();
            this.doctorTable.refresh();
          }
          break;

        default:
          console.error('Invalid filter type:', this.filterType);
          break;
      }
    }
  }


  public appointmentColumns: TableColumn[] = [
    {
      label: "Appointmentdetail.AppointmentDate",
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
      label: "Appointmentdetail.AppointmentStatus",
      name: "appointmentStatus",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    }

  ];




  public patientColumns: TableColumn[] = [
    {
      label: "AdmissionList.PatientName",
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
      label: "Patient.Gender",
      name: "gender",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Patient.ContactNo",
      name: "contactNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    }
  ];


  public DoctorColumns: TableColumn[] = [
    {
      label: "AppointmentMetaData.DoctorName",
      name: "doctorName",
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
    }
  ];


}
