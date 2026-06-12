import { DatePipe } from '@angular/common';
import { Component, Input, Inject, NgModule, OnInit, TemplateRef, ViewChild, ChangeDetectorRef, HostListener } from '@angular/core';
import moment from 'moment';
import { CommonMethod, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { DashboardService } from '../../services/dashboard.service';
import { SharedService } from '../../services/shared.service';
import { FormControl, FormGroup } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { MatDialog } from '@angular/material/dialog';
//import { AppointmentDetailComponent } from '../appointment-detail/appointment-detail.component';
import { PatientDetailComponent } from '../patient-detail/patient-detail.component';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PatientRegistrationModalComponent } from './all-chart-modal/patient-registration-modal/patient-registration-modal.component';
import { PharmacyAnalyticsModalComponent } from './all-chart-modal/pharmacy-analytics-modal/pharmacy-analytics-modal.component';
import { InvestigationAnaliyticsModalComponent } from './all-chart-modal/investigation-analiytics-modal/investigation-analiytics-modal.component';
import { AddmissionChargeModalComponent } from './all-chart-modal/addmission-charge-modal/addmission-charge-modal.component';
import { DoctorModalComponent } from './all-chart-modal/doctor-modal/doctor-modal.component';
import { AppoinmentStatusModalComponent } from './all-chart-modal/appoinment-status-modal/appoinment-status-modal.component';
import { BookedAppoinmntModalComponent } from './all-chart-modal/booked-appoinmnt-modal/booked-appoinmnt-modal.component';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { ReferralModalComponent } from './all-chart-modal/referral-modal/referral-modal.component';
// import ApexCharts from "apexcharts";


@Component({
  selector: 'widget-dashboard3',
  templateUrl: './dashboard3.component.html',
  styleUrls: ['./dashboard3.component.css']
})
export class Dashboard3Component implements OnInit {
  @ViewChild("appointmentmodelcnt", { static: true }) appointmentmodelcnt: TemplateRef<any>;
  @ViewChild("patientmodalctn", { static: true }) patientmodalctn: TemplateRef<any>;
  @ViewChild("pharmacymodalctn", { static: true }) pharmacymodalctn: TemplateRef<any>;
  @ViewChild("laboratorymodalctn", { static: true }) laboratorymodalctn: TemplateRef<any>;
  @ViewChild("admissionDischargedatactn", { static: true }) admissionDischargedatactn: TemplateRef<any>;
  @ViewChild("bookedappointmentmodalctn", { static: true }) bookedappointmentmodalctn: TemplateRef<any>;
  @ViewChild("top5doctorsdeteailsmodalctn", { static: true }) top5doctorsdeteailsmodalctn: TemplateRef<any>;
  @ViewChild("refaraldeteailsmodalctn", { static: true }) refaraldeteailsmodalctn: TemplateRef<any>;
  @ViewChild("totalbeddetailscnt", { static: true }) totalbeddetailscnt: TemplateRef<any>;
  @ViewChild("totalIPOPDepositcnt", { static: true }) totalIPOPDepositcnt: TemplateRef<any>;
  @ViewChild("totalIPOPRefundcnt", { static: true }) totalIPOPRefundcnt: TemplateRef<any>;
  @ViewChild("totalIPOPReceiptscnt", { static: true }) totalIPOPReceiptscnt: TemplateRef<any>;
  @ViewChild("totalIPBillCountscnt", { static: true }) totalIPBillCountscnt: TemplateRef<any>;
  @ViewChild("totalIPUnsetlledcnt", { static: true }) totalIPUnsetlledcnt: TemplateRef<any>;
  @ViewChild("totalIPPharmacycnt", { static: true }) totalIPPharmacycnt: TemplateRef<any>;
  @ViewChild("totalIPPharmacyAmountcnt", { static: true }) totalIPPharmacyAmountcnt: TemplateRef<any>;
  @ViewChild("totalIPPurchaseAmountcnt", { static: true }) totalIPPurchaseAmountcnt: TemplateRef<any>;
  @ViewChild("totalIPGRNAmountcnt", { static: true }) totalIPGRNAmountcnt: TemplateRef<any>;
  // @ViewChild(AppointmentDetailComponent) appointmentDetailComponent!: AppointmentDetailComponent;
  @ViewChild('FacilityName', { static: true }) public FacilityNameComponent: MatSelectComponent;

  // @ViewChild('chart', { static: false }) chart: ChartComponent;
  noDataMessage = 'Data Not Found';

  bookedAppointmentsData: any[] = [];
  appointmentbyDoctor: any[] = [];
  RefferelsData: any[] = [];
  appointmentbyStatus: any[] = [];
  patientchartStatus: any[] = [];
  pharmacychartdata: any[] = [];
  LaboratoryChartdata: any[] = [];
  admissionDischargedata: any[] = [];
  // pharmacyChartData: any[] = [];
  // LaboratoryChartdata: any[] = [];
  filterTypeData: any;
  filtertype: any = 'THISMONTH';
  RadioRefferelType: any = 'ReferredbyHospital';
  servicegroupname: any
  servicegroupTitle: any;
  isYesterday: any;
  VisitType: any;
  //serviceGroupNames: any = 'Pharmacy';
  facilityData: any[] = [];
  series: number[] = [];
  labels: string[] = [];
  chartLegend: string[] = [];
  chartOptions: any;
  item: any = {};
  fromDate: string;
  toDate: string;
  facilityid: string;
  serviceGroupName: string;
  doctorId: string;
  refferedId: string;
  selectedFilter: string;
  appointmentCount: number;
  selectedDoctorValue: number;
  selecteddischargeValue: number;
  selectedBookedValue1: number;
  totalBedCount: number;
  totalAdmittedCount: number;
  totalDischargeCount: number;
  totalIPDipositesCount: number;
  totalOPDipositesCount: number;
  totalIPRefundsCount: number;
  totalOPRefundsCount: number;
  totalBillAmountCount: number;
  totalIPRecepitsCount: number;
  totalOPRecepitsCount: number;
  totalBillSattled: number;
  totalBillUnSattled: number;
  totalBillCount: number;
  PharmacyIPCount: number;
  PharmacyIPAmount: number;
  PharmacyOPcount: number;
  PharmacyOPAmount: number;
  patienttCount: number;
  laboratoryCount: number;
  PurchaseOrderCount: number;
  PurchaseOrderAmount: number;
  GRNCount: number;
  GRNAmount: number;
  pharmacyCount: number;
  modalReference: NgbModalRef;
  isAppointmentCountLoading: boolean = true;
  isPatientCountLoading: boolean = true;
  appointmentName: string = '';
  patinetName: string = '';
  pharmacyName: string = '';
  laboratoryName: string = '';
  BookedAppointmentsName: string = '';
  PatientRegistrationName: string = '';
  PharmacyNamechart: string = '';
  laboratoryNamechart: string = '';
  AdmissionandDischargeName: string = '';
  Top5DoctorsName: string = '';
  RefferalsName: string = '';
  AppointmentStatusName: string = '';
  loadBedAndAdmitted: string = '';
  loadIPCollectionName: string = '';
  loadIPBillDetailsName: string = '';
  loadOPandLabCollectionName: string = '';
  loadPharmacyIPandOPName: string = '';
  loadInventoryName: string = '';

  timezoneData: any;
  configuarationData: any;

  // Widget order arrays
  widgets = ['patient', 'pharmacy', 'laboratory'];
  row2Widgets = ['doctors', 'status', 'reffereddoctors'];
  row3Widgets = ['booked', 'admission', 'collection',];
  row4Widgets = ['bill', 'oplab', 'pharmacy'];
  row5Widgets = ['inventory', 'bed'];

  componentKey: number = 0;
  barPadding = 5;
  groupPadding = 5;


  legendTitle = 'Legend';
  legendPosition = 'below';
  showLegend = true;
  showXAxis = true;
  showYAxis = true;
  xAxisLabel = 'name';
  yAxisLabel = 'value';
  autoScale = true;
  showLabels = true;

  chartWidth = 380;
  chartHeight = 200;


  public departmentlistComponent: MatSelectComponent;

  view: any[] = [380, 200];

  pieChartColorScheme = {
    domain:
      ['#EA728A', '#8AD1AA', '#FFC966', '#BEA9E9', '#FFA191', '#79D1CC', '#FFFF66', '#CEFF82', '#8CECE3']
  };

  barChartColorScheme = {
    domain: ['#1E90FF', '#EA728A', '#FEB019', '#FF4560', '#775DD0']
  };


  @HostListener('window:resize', ['$event'])
  onResize() {
    const width = window.innerWidth;
    if (width <= 600) {
      this.chartWidth = 280;
      this.chartHeight = 200;
    } else if (width <= 992) {
      this.chartWidth = 350;
      this.chartHeight = 200;
    } else {
      this.chartWidth = 380;
      this.chartHeight = 200;
    }
  }


  formGroup = new FormGroup({
    filterType: new FormControl(),
    Hospital: new FormControl(),

  });

  private syncFacilityControlValue() {
    this.formGroup.controls['Hospital'].setValue(this.item?.facilityId ?? '', { emitEvent: false });
  }

  constructor(
    private datepipe: DatePipe,
    public dashboardService: DashboardService,
    public sharedService: SharedService,
    private spinner: NgxSpinnerService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    public common: CommonMethod,
    public modalService: NgbModal,
    private cdr: ChangeDetectorRef


  ) { }

  async ngOnInit() {
    // this.dashboardService.fetch_Enum("FilterType").then((res) => {
    //   this.filterTypeData = res;
    // });

    this.filterTypeData = await this.dashboardService.fetch_Enum("FilterType");

    // Ensure the filter dropdown shows a default selection on first load.
    // `fetch_Enum()` returns items with `id` and `displayName`.
    const defaultFilterId =
      (Array.isArray(this.filterTypeData) && this.filterTypeData.find(x => x?.id === 'THISMONTH')?.id) ||
      (Array.isArray(this.filterTypeData) && this.filterTypeData[0]?.id) ||
      'THISMONTH';
    this.filtertype = defaultFilterId;
    this.formGroup.controls['filterType'].setValue(defaultFilterId, { emitEvent: false });

    this.onResize();

    await this.onFilterValueChange(this.filtertype);


    this.sharedService.getAllDataWidget()
      .then((response) => {

        this.loadAppointmentName(response);
        this.loadPatienttName(response);
        this.loadPharmacytName(response);
        this.loadLaboratoryName(response);
        this.loadBookedAppointmentsName(response);
        this.loadPatientRegistrationName(response);
        this.loadPharmacyNamechart(response);
        this.loadLaboratoryNamechart(response);
        this.loadAdmissionandDischargeName(response);
        this.loadTop5DoctorsNameName(response);
        this.loadAppointmentStatusName(response);
        this.loadBedAndAdmittedData(response);
        this.loadIPCollection(response);
        this.loadIPBillDetails(response);
        this.loadOPandLabCollection(response);
        this.loadPharmacyIPandOP(response);
        this.loadInventory(response);
        this.refferalsName(response);

      })
      .catch((error) => {
        console.error('Error fetching data widget:', error);
      });


    this.item.userId = this.commonmethod.getTokenValue("UserId");
    if (this.item.userId) {
      const response = await this.sharedService.getSystemSetting(this.item.userId);

      if (response) {
        this.item.facilityId = response.facilityId;
        this.syncFacilityControlValue();
        const facilities = await this.getFacility();
        this.FacilityNameComponent.setDataSource(facilities);
        if (this.item.facilityId) {
          this.selectChangeHandler(this.item.facilityId);
        }
      }
    }

    this.timezone();
  }

  timezone() {
    this.sharedService
      .getApplicationConfigurationList(
        "facilityId eq " + this.item.facilityId,
        "timezoneId",
      )
      .then((res) => {
        this.configuarationData = res;

        const timeZone = res.find((x) => x.TimezoneId);
        this.sharedService
          .getTimeZoneData(timeZone.TimezoneId)
          .then((timezone) => {
            this.timezoneData = timezone;
          });
      });
  }
  convertToTimeZone(
    utcDateTime: Date,
    offsetHours: number,
    offsetMinutes: number,
  ): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }


  private loadAppointmentName(response: any[]): void {
    const targetId = '8dcac655-bddc-42e2-a635-0573e3becc4c';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.appointmentName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.appointmentName = 'Unknown';
    }
  }

  private loadPatienttName(response: any[]): void {
    const targetId = '1e786c57-fd2c-4d65-b6c1-695b1d3a869f';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.patinetName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.patinetName = 'Unknown';
    }
  }

  private loadPharmacytName(response: any[]): void {
    const targetId = '7ae28dc5-7294-4f5e-a30e-7474dfe8ef0f';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.pharmacyName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.pharmacyName = 'Unknown';
    }
  }

  private loadLaboratoryName(response: any[]): void {
    const targetId = '7a06c42a-c0ea-4129-b6ff-5bd166818216';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.laboratoryName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.laboratoryName = 'Unknown';
    }
  }

  private loadBookedAppointmentsName(response: any[]): void {
    const targetId = '7d132d37-46a0-4708-9b35-43ab70959f18';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.BookedAppointmentsName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.BookedAppointmentsName = 'Unknown';
    }
  }

  private loadPatientRegistrationName(response: any[]): void {
    const targetId = '8d0e2bd6-a32c-4217-9dd0-d2e98d628185';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.PatientRegistrationName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.PatientRegistrationName = 'Unknown';
    }
  }

  private loadPharmacyNamechart(response: any[]): void {
    const targetId = 'd14ef6b9-cfc9-421e-9727-8ba67ea62934';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.PharmacyNamechart = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.PharmacyNamechart = 'Unknown';
    }
  }

  private loadLaboratoryNamechart(response: any[]): void {
    const targetId = '5e4c19bb-83e5-4ce7-b2f5-fa68ddcf3af6';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.laboratoryNamechart = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.laboratoryNamechart = 'Unknown';
    }
  }

  private loadAdmissionandDischargeName(response: any[]): void {
    const targetId = '6ed336fc-882c-4480-9e7a-1e0428aacf48';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.AdmissionandDischargeName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.AdmissionandDischargeName = 'Unknown';
    }
  }

  private loadTop5DoctorsNameName(response: any[]): void {
    const targetId = '413efe75-9601-4b2b-aa86-bc3d37796f5d';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.Top5DoctorsName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.Top5DoctorsName = 'Unknown';
    }
  }

  private refferalsName(response: any[]): void {
    const targetId = '622b847e-324a-4433-96b4-de73f2522585';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.RefferalsName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.RefferalsName = 'Unknown';
    }
  }

  private loadAppointmentStatusName(response: any[]): void {
    const targetId = 'e291675a-db7e-445e-833d-7df49448f166';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.AppointmentStatusName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.AppointmentStatusName = 'Unknown';
    }
  }

  private loadBedAndAdmittedData(response: any[]): void {
    const targetId = '03851ccd-6694-4de9-bb35-b4ec0c54059f';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.loadBedAndAdmitted = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.loadBedAndAdmitted = 'Unknown';
    }
  }

  private loadIPCollection(response: any[]): void {
    const targetId = 'a08574ad-f84a-48b8-8f35-ec4689261fc3';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.loadIPCollectionName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.loadIPCollectionName = 'Unknown';
    }
  }

  private loadIPBillDetails(response: any[]): void {
    const targetId = '420945c5-a221-44ee-b260-b5c3955b28eb';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.loadIPBillDetailsName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.loadIPBillDetailsName = 'Unknown';
    }
  }

  private loadOPandLabCollection(response: any[]): void {
    const targetId = '45c8a1b9-5e7f-4014-ba50-5de676d842de';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.loadOPandLabCollectionName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.loadOPandLabCollectionName = 'Unknown';
    }
  }

  private loadPharmacyIPandOP(response: any[]): void {
    const targetId = '4f7a70c1-586a-4a28-8d31-be43ae4d1058';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.loadPharmacyIPandOPName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.loadPharmacyIPandOPName = 'Unknown';
    }
  }

  private loadInventory(response: any[]): void {
    const targetId = '241cb6f3-c8e0-4bca-a409-8e9dbeb5f5d2';
    const filteredItem = response.find((item) => item.id === targetId);

    if (filteredItem) {
      this.loadInventoryName = filteredItem.name;
    } else {
      console.warn('No item found with the given ID');
      this.loadInventoryName = 'Unknown';
    }
  }



  // -------------------------------------------------------


  selectChangeHandler(event) {
    this.item.facilityId = event;
    this.syncFacilityControlValue();
    this.prepareWidgets();
    this.updateChartData();

  }


  getFacility(): Promise<any[]> {
    return new Promise((resolve) => {
      /*  let userId = this.commonmethod.getTokenValue("UserId");
       this.commonmethod.getFacilityUserRole(userId)
         .then((response: any) => {
           this.FacilityNameComponent.setDataSource(response);
         }); */
      this.sharedService.getfacilitylist("", "").then((response: any) => {
        this.FacilityNameComponent.setDataSource(response.value);
        resolve(response.value);
      });
    });
  }



  // -------------------------------------------------------




  private prepareWidgets() {
    this.spinner.show('appointmentCountSpinner');

    this.sharedService.getAppointmentCount(this.fromDate, this.toDate, this.item.facilityId)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.appointmentCount = 0;
        } else {
          this.appointmentCount = response;
        }
      })
      .catch((error) => {
        this.appointmentCount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------

    this.spinner.show('appointmentCountSpinner');

    this.sharedService.getBedCount(this.item.facilityId)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.totalBedCount = 0;
        } else {
          this.totalBedCount = response;
        }
      })
      .catch((error) => {
        this.totalBedCount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------



    this.spinner.show('appointmentCountSpinner');

    this.sharedService.getAdmittedCount(this.item.facilityId)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.totalAdmittedCount = 0;
        } else {
          this.totalAdmittedCount = response;
        }
      })
      .catch((error) => {
        this.totalAdmittedCount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------

    this.spinner.show('appointmentCountSpinner');

    this.sharedService.getDischargeCount(this.item.facilityId, this.fromDate, this.toDate)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.totalDischargeCount = 0;
        } else {
          this.totalDischargeCount = response;
        }
      })
      .catch((error) => {
        this.totalDischargeCount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------

    const visitTypeId = 'INPATIENT';

    this.spinner.show('appointmentCountSpinner');
    //const visitTypeId = 'INPATIENT';
    this.sharedService.getBillCount(visitTypeId, this.fromDate, this.toDate)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.totalBillCount = 0;
        } else {
          this.totalBillCount = response;
        }
      })
      .catch((error) => {
        this.totalBillCount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });


    // -------------------------------------------------------


    this.spinner.show('appointmentCountSpinner');

    this.sharedService.getBillAmount(visitTypeId, this.fromDate, this.toDate)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.totalBillAmountCount = 0;
        } else {
          this.totalBillAmountCount = response;
        }
      })
      .catch((error) => {
        this.totalBillAmountCount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });


    // -------------------------------------------------------



    this.spinner.show('appointmentCountSpinner');

    this.sharedService.getSettledAmount(visitTypeId, this.fromDate, this.toDate)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.totalBillSattled = 0;
        } else {
          this.totalBillSattled = response;
        }
      })
      .catch((error) => {
        this.totalBillSattled = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });


    // -------------------------------------------------------

    this.spinner.show('appointmentCountSpinner');

    this.sharedService.getUnSettledAmount(visitTypeId, this.fromDate, this.toDate)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.totalBillUnSattled = 0;
        } else {
          this.totalBillUnSattled = response;
        }
      })
      .catch((error) => {
        this.totalBillUnSattled = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------

    this.sharedService.GetPurchaseOrderCount(this.fromDate, this.toDate, this.item.facilityId)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.PurchaseOrderCount = 0;
        } else {
          this.PurchaseOrderCount = response;
        }
      })
      .catch((error) => {
        this.PurchaseOrderCount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------

    this.sharedService.GetPurchaseOrderAmount(this.fromDate, this.toDate, this.item.facilityId)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.PurchaseOrderAmount = 0;
        } else {
          this.PurchaseOrderAmount = response;
        }
      })
      .catch((error) => {
        this.PurchaseOrderAmount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------



    this.sharedService.GetGRNCount(this.fromDate, this.toDate, this.item.facilityId)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.GRNCount = 0;
        } else {
          this.GRNCount = response;
        }
      })
      .catch((error) => {
        this.GRNCount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------


    this.sharedService.GetGRNAmount(this.fromDate, this.toDate, this.item.facilityId)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.GRNAmount = 0;
        } else {
          this.GRNAmount = response;
        }
      })
      .catch((error) => {
        this.GRNAmount = 0;
      })
      .finally(() => {
        this.isAppointmentCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------

    this.sharedService.getPatientCount(this.fromDate, this.toDate, this.item.facilityId)
      .then((response: any) => {
        if (!response || response === "Invoice data not found") {
          this.patienttCount = 0;
        } else {
          this.patienttCount = response;
        }
      })
      .catch((error) => {
        this.patienttCount = 0;
      })
      .finally(() => {
        this.isPatientCountLoading = false;
        this.spinner.hide('appointmentCountSpinner');
      });

    // -------------------------------------------------------


    const fetchTasks = [
      this.getIPRefundsCount('INPATIENT', 'totalIPRefundsCount'),
      this.getIPRefundsCount('OUTPATIENT,LABORATORY', 'totalOPRefundsCount'),
      this.getPharmacyIPCount('INPATIENT', 'PharmacyIPCount'),
      this.getPharmacyIPCount('OUTPATIENT', 'PharmacyOPcount'),
      this.getIPDepositedCount('INPATIENT', 'totalIPDipositesCount'),
      this.getIPDepositedCount('OUTPATIENT,LABORATORY', 'totalOPDipositesCount'),
      this.getReceiptsCount('INPATIENT', 'totalIPRecepitsCount'),
      this.getReceiptsCount('OUTPATIENT,LABORATORY,DIRECTINVOICE', 'totalOPRecepitsCount'),
      this.getPharmacyIPAmount('INPATIENT', 'PharmacyIPAmount'),
      this.getPharmacyIPAmount('OUTPATIENT', 'PharmacyOPAmount'),
      this.fetchCount('Pharmacy', 'pharmacyCount'),
      this.fetchCount('Laboratory,Radiology', 'laboratoryCount')
    ];

  }

  // -------------------------------------------------------

  private getPharmacyIPAmount(visitTypeId: string, propertyName: string): Promise<void> {
    return this.sharedService.getPharmacyIPAmount(visitTypeId, this.item.facilityId)
      .then((response: any) => {
        this[propertyName] = response || 0;
      })
      .catch((error) => {
        console.error(`Error fetching count for ${visitTypeId}:`, error);
        this[propertyName] = 0;
      });
  }

  // -------------------------------------------------------

  private getPharmacyIPCount(visitTypeId: string, propertyName: string): Promise<void> {
    return this.sharedService.getPharmacyIPCount(visitTypeId, this.item.facilityId)
      .then((response: any) => {
        this[propertyName] = response || 0;
      })
      .catch((error) => {
        console.error(`Error fetching count for ${visitTypeId}:`, error);
        this[propertyName] = 0;
      });
  }

  // -------------------------------------------------------


  private getIPRefundsCount(visitTypeId: string, propertyName: string): Promise<void> {
    return this.sharedService.getIPRefundsCount(visitTypeId)
      .then((response: any) => {
        this[propertyName] = response || 0;
      })
      .catch((error) => {
        console.error(`Error fetching count for ${visitTypeId}:`, error);
        this[propertyName] = 0;
      });
  }

  // -------------------------------------------------------

  private getIPDepositedCount(visitTypeId: string, propertyName: string): Promise<void> {
    return this.sharedService.getIPDepositedCount(visitTypeId, this.fromDate, this.toDate)
      .then((response: any) => {
        this[propertyName] = response || 0;
      })
      .catch((error) => {
        console.error(`Error fetching count for ${visitTypeId}:`, error);
        this[propertyName] = 0;
      });
  }
  // -------------------------------------------------------

  private getReceiptsCount(visitTypeId: string, propertyName: string): Promise<void> {
    return this.sharedService.getReceiptsCount(visitTypeId, this.fromDate, this.toDate)
      .then((response: any) => {
        this[propertyName] = response || 0;
      })
      .catch((error) => {
        console.error(`Error fetching count for ${visitTypeId}:`, error);
        this[propertyName] = 0;
      });
  }
  // -------------------------------------------------------

  private fetchCount(serviceGroupName: string, propertyName: string): Promise<void> {
    return this.sharedService.getInvoiceCount(serviceGroupName, this.fromDate, this.toDate)
      .then((response: any) => {
        this[propertyName] = response || 0;
      })
      .catch((error) => {
        console.error(`Error fetching count for ${serviceGroupName}:`, error);
        this[propertyName] = 0;
      });
  }


  // -------------------------------------------------------



  async updateChartData(): Promise<void> {
    this.spinner.show('appointmentStatuswiseSpinner');
    this.sharedService.getAppointmentStatuswiseData(this.fromDate, this.toDate, this.item.facilityId).then(response => {
      const results = response.appointmentbyStatus;

      this.appointmentbyStatus = results
        .filter(item => item.value > 0)
        .map((item, index) => ({
          name: `${item.name}`,
          value: item.value,
          color: this.pieChartColorScheme.domain[index % this.pieChartColorScheme.domain.length]
        }));

      this.spinner.hide('appointmentStatuswiseSpinner');
    });

    this.spinner.show('reffereddoctorsSpinner');
    this.sharedService.getRefferelsData(this.fromDate, this.toDate, this.item.facilityId, this.RadioRefferelType).then(response => {
      const results = response.referralsByData;

      this.RefferelsData = results
        .filter(item => item.value > 0)
        .map((item, index) => ({
          refferedId: item.refferedId,
          name: `${item.name}`,
          value: item.value,
          color: this.pieChartColorScheme.domain[index % this.pieChartColorScheme.domain.length]
        }));

      this.spinner.hide('reffereddoctorsSpinner');
    });

    this.spinner.show('doctorwiseAppointmentSpinner');
    this.sharedService
      .getDoctorwiseAppointmentData(this.fromDate, this.toDate, this.item.facilityId)
      .then((response) => {
        const results = response.appointmentDoctorWiseData;

        this.appointmentbyDoctor = results
          .filter(item => item.value > 0) // ✅ Filter out zero-value entries
          .map((item, index) => ({
            doctorId: item.doctorId,
            name: `${item.name}`,
            value: item.value,
            color: this.pieChartColorScheme.domain[index % this.pieChartColorScheme.domain.length],
            tooltipText: `Doctor: ${item.name}\nAppointments: ${item.value}`
          }));

        this.spinner.hide('doctorwiseAppointmentSpinner');
      })
      .catch((error) => {
        this.spinner.hide('doctorwiseAppointmentSpinner');
        console.error('Error fetching data:', error);
      });



    this.spinner.show('patientStatuswiseSpinner');
    this.sharedService.getPatientDetailChartData(this.fromDate, this.toDate, this.filtertype).then(response => {
      this.patientchartStatus = this.preprocessChartData(response.body.patientAppointmentsData);
      this.spinner.hide('patientStatuswiseSpinner');
      this.cdr.detectChanges();
    });


    this.spinner.show('bookedAppointmentsSpinner');
    const appointmentstatus = 'BOOKED,CANCELLED'; // Combine both service group names
    try {
      const response: any = await this.sharedService.getBookedAppointmentsData(
        this.fromDate,
        this.toDate,
        this.filtertype,
        this.item.facilityId,
        appointmentstatus
      );
      const data = response.bookedAppointmentsData;
      data.every(item =>
        item.series.every(seriesItem => seriesItem.value > 0)
      );

      this.bookedAppointmentsData = data.map((item: any) => ({
        name: item.name,
        series: item.series.map((seriesItem: any) => ({
          name: seriesItem.name,
          value: seriesItem.value
        }))
      }));
      this.spinner.hide('bookedAppointmentsSpinner');
    } catch (error) {
      console.error('Error fetching chart data:', error);
      this.bookedAppointmentsData = [];
      this.spinner.hide('bookedAppointmentsSpinner');
    }



    this.spinner.show('Pharmacy&LaboratorySpinner');
    const pharmacyGroupNames = 'Pharmacy'; // Combine both service group names
    try {
      const response: any = await this.sharedService.getpharmacyLaboratoryData(
        this.fromDate,
        this.toDate,
        this.filtertype,
        pharmacyGroupNames
      );
      const data = response.body.pharmacyLaboratoryData;
      this.pharmacychartdata = data.map((item: any) => ({
        name: item.name,
        series: item.series.map((seriesItem: any) => ({
          name: seriesItem.name,
          value: seriesItem.value
        }))
      }));
      this.spinner.hide('Pharmacy&LaboratorySpinner');
    } catch (error) {
      console.error('Error fetching chart data:', error);
      this.pharmacychartdata = [];
      this.spinner.hide('Pharmacy&LaboratorySpinner');
    }


    this.spinner.show('laboratorySpinner');
    const LaboratoryGroupNames = 'Laboratory,Radiology'; // Combine both service group names
    try {
      const response: any = await this.sharedService.getpharmacyLaboratoryData(
        this.fromDate,
        this.toDate,
        this.filtertype,
        LaboratoryGroupNames
      );
      const data = response.body.pharmacyLaboratoryData;
      this.LaboratoryChartdata = data.map((item: any) => ({
        name: item.name,
        series: item.series.map((seriesItem: any) => ({
          name: seriesItem.name,
          value: seriesItem.value
        }))
      }));
      this.spinner.hide('laboratorySpinner');
    } catch (error) {
      console.error('Error fetching chart data:', error);
      this.LaboratoryChartdata = [];
      this.spinner.hide('laboratorySpinner');
    }


    this.spinner.show('addmissionSpinner');
    try {
      const response: any = await this.sharedService.getadmitiondischargeData(
        this.fromDate,
        this.toDate,
        this.filtertype,
        this.item.facilityId
      );
      const data = response.body.appointmentbyStatus;
      this.admissionDischargedata = data.map((item: any) => ({
        name: item.name,
        series: item.series.map((seriesItem: any) => ({
          name: seriesItem.name,
          value: seriesItem.value
        }))
      }));
      this.spinner.hide('addmissionSpinner');
    } catch (error) {
      console.error('Error fetching chart data:', error);
      this.admissionDischargedata = [];
      this.spinner.hide('addmissionSpinner');
    }

  }


  // -------------------------------------------------------


  preprocessChartData(data: any[]): any[] {
    if (!data || !Array.isArray(data)) {
      console.error('Invalid chart data:', data);
      return [];
    }

    const totals = {};

    data.forEach((dataset) => {
      if (dataset && Array.isArray(dataset.series)) {
        dataset.series.forEach((dataPoint) => {
          if (!totals[dataPoint.name]) {
            totals[dataPoint.name] = 0;
          }
          totals[dataPoint.name] += dataPoint.value;
        });
      } else {
        console.warn('Skipping invalid dataset:', dataset);
      }
    });

    return data.map((dataset) => ({
      ...dataset,
      series: Array.isArray(dataset.series)
        ? dataset.series.map((dataPoint) => ({
          ...dataPoint,
          name: `totals`,
        }))
        : [],
    }));
  }


  // -------------------------------------------------------


  public async onFilterValueChange(event) {
    this.filtertype = event;
    this.isYesterday = this.filtertype;
    this.spinner.show('appointmentCountSpinner');

    let _fromDate = new Date();
    let _toDate = new Date();
    _fromDate.setHours(0, 0, 0, 0);
    _toDate.setHours(23, 59, 59, 999);
    if (event === 'YESTERDAY') {
      _fromDate.setDate(_fromDate.getDate() - 1);
      _toDate.setDate(_toDate.getDate() - 1);
    } else if (event === 'TOMORROW') {
      _fromDate.setDate(_fromDate.getDate() + 1);
      _toDate.setDate(_toDate.getDate() + 1);
    } else if (event === 'THISWEEK') {
      _fromDate = moment().startOf('week').toDate();
      _toDate = moment().endOf('week').toDate();
    } else if (event === 'THISMONTH') {
      _fromDate = moment().startOf('month').toDate();
      _toDate = moment().endOf('month').toDate();
    } else if (event === 'THISYEAR') {
      _fromDate = moment().startOf('year').toDate();
      _toDate = moment().endOf('year').toDate();
    } else if (event === 'LASTMONTH') {
      _fromDate = moment().subtract(1, 'month').startOf('month').toDate();
      _toDate = moment().subtract(1, 'month').endOf('month').toDate();
    }

    this.fromDate = this.datepipe.transform(_fromDate, 'yyyy-MM-dd');
    this.toDate = this.datepipe.transform(_toDate, 'yyyy-MM-dd');

    if (this.item.facilityId) {
      await this.prepareWidgets();
      await this.updateChartData();
    }

  }


  // -------------------------------------------------------


  onChartSelectTop5Doctors(event: any): void {
    const selectedDoctorName = event.name;
    const selectedItem = this.appointmentbyDoctor.find((item) => item.name.includes(selectedDoctorName));
    if (selectedItem && selectedItem.doctorId) {
      this.doctorId = selectedItem?.doctorId;
      this.selectedDoctorValue = selectedItem?.value;
      this.CommonchartfilterTypedata(event);
      this.opentop5doctorsDilog();
    }
  }

  opentop5doctorsDilog(): void {
    this.modalReference = this.common.OpenNgbModal(
      this.top5doctorsdeteailsmodalctn,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }


  // -------------------------------------------------------

  onChartSelectRefferal(event: any): void {
    const selectedreferalName = event.name;
    const selectedItem = this.RefferelsData.find((item) => item.name.includes(selectedreferalName));
    if (selectedItem && selectedItem.refferedId) {
      this.refferedId = selectedItem?.refferedId;
      // this.selectedDoctorValue = selectedItem?.value;
      this.CommonchartfilterTypedata(event);
      this.openReferalDilog();
    }
  }

  openReferalDilog(): void {
    this.modalReference = this.common.OpenNgbModal(
      this.refaraldeteailsmodalctn,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }


  // -------------------------------------------------------


  onChartSelectAppointmentStatus(event: any): void {
    const selectedAppointmentStatusName = event.name.split('(')[0].trim().toUpperCase();
    const selectedItem = this.appointmentbyStatus.find((item) => item.name.includes(selectedAppointmentStatusName));

    this.servicegroupname = selectedAppointmentStatusName;
    this.selectedDoctorValue = selectedItem?.value;
    this.CommonchartfilterTypedata(event);
    this.openBookAppointmentDialog();
  }


  onChartSelectBookAppointment1(event: any): void {
    this.CommonchartfilterTypedata(event);
    this.openBookAppointmentDialog();
  }

  openBookAppointmentDialog(): void {
    this.modalReference = this.common.OpenNgbModal(
      this.bookedappointmentmodalctn,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.componentInstance.fromDate = this.fromDate;
    this.modalReference.componentInstance.toDate = this.toDate;
  }


  // -------------------------------------------------------



  openAppointmentDialog(event) {
    console.log("event", event);

    this.CommonchartfilterTypedata(event,);
    this.modalReference = this.common.OpenNgbModal(
      this.appointmentmodelcnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }


  // -------------------------------------------------------

  onChartSelectPatientDetail(event: any): void {
    this.CommonchartfilterTypedata(event);
    this.openPatientDialog(event);
  }

  openPatientDialog(event) {
    this.CommonchartfilterTypedata(event);
    this.modalReference = this.common.OpenNgbModal(
      this.patientmodalctn,
      false,
      true,
      null,
      'lg'
    );
    this.modalReference.componentInstance.fromDate = this.fromDate;
    this.modalReference.componentInstance.toDate = this.toDate;
  }



  // -------------------------------------------------------

  onChartSelectPharmacyDetail(event: any): void {
    this.CommonchartfilterTypedata(event);
    this.openPharmacyDialog(event, this.servicegroupname);
  }

  openPharmacyDialog(event, servicegroupname?: string) {
    this.CommonchartfilterTypedata(event);
    this.servicegroupname = servicegroupname || 'Pharmacy';
    this.modalReference = this.common.OpenNgbModal(
      this.pharmacymodalctn,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.componentInstance.fromDate = this.fromDate;
    this.modalReference.componentInstance.toDate = this.toDate;
    this.modalReference.componentInstance.filterType = this.servicegroupname;

  }


  // -------------------------------------------------------

  onChartSelectInvestigationDetail(event: any): void {
    this.CommonchartfilterTypedata(event);
    this.openLaboratoryDialog(event, this.servicegroupname);
  }


  openLaboratoryDialog(event, servicegroupname?: string) {
    this.CommonchartfilterTypedata(event);
    this.servicegroupname = servicegroupname || 'Laboratory,Radiology';
    this.modalReference = this.common.OpenNgbModal(
      this.laboratorymodalctn,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.componentInstance.fromDate = this.fromDate;
    this.modalReference.componentInstance.toDate = this.toDate;
    this.modalReference.componentInstance.filterType = this.servicegroupname;
  }


  // -------------------------------------------------------


  onChartSelectadmissionDischargedata(event: any): void {
    this.CommonchartfilterTypedata(event);
    var selectitem = event.value;
    this.selecteddischargeValue = selectitem;
    this.onChartadmissionDischargedata(this.servicegroupname);
  }

  onDischarge(event: any, eventName): void {
    this.servicegroupname = event;
    this.servicegroupTitle = eventName;
    this.onChartadmissionDischargedata(this.servicegroupname, eventName);
  }

  onChartadmissionDischargedata(servicegroupname?: string, eventName?: string) {
    this.servicegroupname = servicegroupname || "TotalAdmitted";
    this.servicegroupTitle = eventName;
    this.modalReference = this.common.OpenNgbModal(
      this.admissionDischargedatactn,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.componentInstance.fromDate = this.fromDate;
    this.modalReference.componentInstance.toDate = this.toDate;
    this.modalReference.componentInstance.serviceGroupName = this.servicegroupname;
    this.modalReference.componentInstance.serviceGroupTitle = this.servicegroupTitle;
  }


  // -------------------------------------------------------



  OpenTatalBedDetails(event) {
    this.CommonchartfilterTypedata(event);
    this.modalReference = this.common.OpenNgbModal(
      this.totalbeddetailscnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  // -------------------------------------------------------

  OpenOPDepositDetails(event: any, eventName: any): void {
    this.servicegroupname = event;
    this.servicegroupTitle = eventName;
    this.OpenIPDepositDetails(this.servicegroupname, eventName);
  }

  OpenIPDepositDetails(servicegroupname?: string, eventName?: string) {
    this.VisitType = servicegroupname || "INPATIENT";
    this.servicegroupTitle = eventName;
    this.modalReference = this.common.OpenNgbModal(
      this.totalIPOPDepositcnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  // -------------------------------------------------------

  OpenOPRefundDetails(event: any, eventName): void {
    this.servicegroupname = event;
    this.servicegroupTitle = eventName;
    this.OpenIPRefundDetails(this.servicegroupname, eventName);
  }

  OpenIPRefundDetails(servicegroupname?: string, eventName?: string) {
    this.VisitType = servicegroupname || "INPATIENT";
    this.servicegroupTitle = eventName;
    this.modalReference = this.common.OpenNgbModal(
      this.totalIPOPRefundcnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  // -------------------------------------------------------

  OpenOPReceiptsDetails(event: any, eventName: any): void {
    this.servicegroupname = event;
    this.servicegroupTitle = eventName;
    this.OpenIPReceiptsDetails(this.servicegroupname, eventName);
  }

  OpenIPReceiptsDetails(servicegroupname?: string, eventName?: string) {
    this.VisitType = servicegroupname || "INPATIENT";
    this.servicegroupTitle = eventName;
    this.modalReference = this.common.OpenNgbModal(
      this.totalIPOPReceiptscnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  // -------------------------------------------------------

  OpenIPBillTotalDetails(event: any, eventName: any): void {
    this.VisitType = event;
    this.servicegroupTitle = eventName;
    this.OpenIPBillCountDetails(this.VisitType, eventName);
  }

  OpenIPBillCountDetails(VisitType?: string, eventName?: string) {
    this.VisitType = VisitType || "INPATIENT";
    this.servicegroupTitle = eventName;
    this.modalReference = this.common.OpenNgbModal(
      this.totalIPBillCountscnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  hasChartData(chartData: any[]): boolean {
    if (!chartData || !chartData.length) return false;
    return chartData.some(item =>
      item?.series?.some(s => s?.value > 0)
    );
  }

  // -------------------------------------------------------
  // OpenIPUnsettledDetails() {
  //   this.VisitType = "INPATIENT";
  //   this.modalReference = this.common.OpenNgbModal(
  //     this.totalIPUnsetlledcnt,
  //     false,
  //     true,
  //     null,
  //     "lg"
  //   );
  //   this.modalReference.result.then(
  //     () => { },
  //     (resolve) => { }
  //   );
  // }

  // -------------------------------------------------------

  OpenOPPharmacyCountDetails(labTestEvent, event: any, eventName: any): void {
    this.VisitType = event;
    this.servicegroupTitle = eventName;
    this.OpenIPPharmacyCountDetails(labTestEvent, this.VisitType, eventName);
  }

  OpenIPPharmacyCountDetails(labTestEvent, VisitType?: string, eventName?: string) {
    this.CommonchartfilterTypedata(labTestEvent);
    this.VisitType = VisitType || "INPATIENT";
    this.servicegroupTitle = eventName;
    this.modalReference = this.common.OpenNgbModal(
      this.totalIPPharmacycnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  // -------------------------------------------------------

  OpenOPPharmacyAmountDetails(labelEvent, event: any, eventName: any): void {
    this.VisitType = event;
    this.servicegroupTitle = eventName;
    this.OpenIPPharmacyAmountDetails(labelEvent, this.VisitType, eventName);
  }

  OpenIPPharmacyAmountDetails(event, VisitType?: string, eventName?: string) {
    this.CommonchartfilterTypedata(event);
    this.VisitType = VisitType || "INPATIENT";
    this.servicegroupTitle = eventName;
    this.modalReference = this.common.OpenNgbModal(
      this.totalIPPharmacyAmountcnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  // -------------------------------------------------------

  OpenPurchaseAmountDetails(event, VisitType?: string, eventName?: string) {
    this.CommonchartfilterTypedata(event);
    this.servicegroupTitle = eventName;
    this.modalReference = this.common.OpenNgbModal(
      this.totalIPPurchaseAmountcnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  // -------------------------------------------------------

  OpenGRNAmountDetails(event, eventName?: string) {
    this.CommonchartfilterTypedata(event);
    this.servicegroupTitle = eventName;
    this.modalReference = this.common.OpenNgbModal(
      this.totalIPGRNAmountcnt,
      false,
      true,
      null,
      "lg"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  // -------------------------------------------------------

  CommonchartfilterTypedata(event: any): string {
    console.log("event?.name", event?.name);

    let fromDate: Date;
    let toDate: Date;

    if (this.filtertype) {
      if (this.filtertype === "THISMONTH") {
        if (event?.series) {
          const selectedAppointmentStatusName = event?.name.split('(')[0].trim().toUpperCase();
          if (event?.series?.match(/\d+/)) {
            const clickedWeek = parseInt(event.series.match(/\d+/)?.[0], 10);

            if (!clickedWeek || clickedWeek < 1) {
              console.error('Invalid week detected');
              return;
            }

            const today = new Date();
            const currentYear = today.getFullYear();
            const currentMonth = today.getMonth();
            const firstDayOfMonth = new Date(currentYear, currentMonth, 1);

            // Calculate the start of the selected week
            const startOfWeek = new Date(firstDayOfMonth);
            startOfWeek.setDate(startOfWeek.getDate() + (clickedWeek - 1) * 7);

            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(startOfWeek.getDate() + 6);

            fromDate = startOfWeek;
            toDate = endOfWeek;

            // Format the dates into the required format
            this.fromDate = this.datepipe.transform(fromDate, 'yyyy-MM-dd HH:mm:ss');
            this.toDate = this.datepipe.transform(toDate, 'yyyy-MM-dd HH:mm:ss');
            this.servicegroupname = selectedAppointmentStatusName;
            return selectedAppointmentStatusName;
          }
        }
        else {
          let _fromDate = new Date();
          let _toDate = new Date();

          _fromDate = moment().startOf('month').toDate();
          _toDate = moment().endOf('month').toDate();

          this.fromDate = this.datepipe.transform(_fromDate, 'yyyy-MM-dd');
          this.toDate = this.datepipe.transform(_toDate, 'yyyy-MM-dd');
        }
      } else if (this.filtertype === "LASTMONTH") {
        if (event?.series) {
          const selectedAppointmentStatusName = event?.name.split('(')[0].trim().toUpperCase(); // Extract status (e.g., "BOOKED")

          if (event?.series?.match(/\d+/)) {
            const clickedWeek = parseInt(event.series.match(/\d+/)?.[0], 10);
            if (!clickedWeek || clickedWeek < 1) {
              console.error('Invalid week detected');
              return;
            }

            const lastMonthStart = moment().subtract(1, 'month').startOf('month').toDate();
            const lastMonthEnd = moment().subtract(1, 'month').endOf('month').toDate();

            let startOfWeek = new Date(lastMonthStart);
            let endOfWeek = new Date(lastMonthStart);

            startOfWeek.setDate(startOfWeek.getDate() + (clickedWeek - 1) * 7);
            endOfWeek.setDate(startOfWeek.getDate() + 6);

            if (endOfWeek > lastMonthEnd) {
              endOfWeek = lastMonthEnd;
            }

            fromDate = startOfWeek;
            toDate = endOfWeek;

            if (clickedWeek === 5) {
              if (lastMonthEnd.getDate() === 30) {
                endOfWeek = new Date(lastMonthEnd);
              } else if (lastMonthEnd.getDate() === 31) {
                endOfWeek = new Date(lastMonthEnd);
              }
            }

            this.fromDate = this.datepipe.transform(fromDate, 'yyyy-MM-dd HH:mm:ss');
            this.toDate = this.datepipe.transform(toDate, 'yyyy-MM-dd HH:mm:ss');
            this.servicegroupname = selectedAppointmentStatusName;
            return selectedAppointmentStatusName;
          }
        }
        else {
          let _fromDate = new Date();
          let _toDate = new Date();
          _fromDate = moment().subtract(1, 'month').startOf('month').toDate();
          _toDate = moment().subtract(1, 'month').endOf('month').toDate();
          this.fromDate = this.datepipe.transform(_fromDate, 'yyyy-MM-dd');
          this.toDate = this.datepipe.transform(_toDate, 'yyyy-MM-dd');

        }

      } else if (this.filtertype === "THISYEAR") {
        if (event?.series) {
          const selectedAppointmentStatusName = event?.name.split('(')[0].trim().toUpperCase();
          const selectedMonthName = event.series.trim().toLowerCase();
          const monthsMap = [
            'jan', 'feb', 'mar', 'apr', 'may', 'jun',
            'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
          ];

          const monthIndex = monthsMap.findIndex(month => selectedMonthName === month);

          if (monthIndex === -1) {
            console.error('Invalid month detected');
            return; // Exit if invalid month
          }

          const currentYear = new Date().getFullYear();
          fromDate = new Date(currentYear, monthIndex, 1);  // Start of the selected month
          toDate = new Date(currentYear, monthIndex + 1, 0); // End of the selected month
          this.fromDate = this.datepipe.transform(fromDate, 'yyyy-MM-dd 00:00:00');
          this.toDate = this.datepipe.transform(toDate, 'yyyy-MM-dd 23:59:59');
          this.servicegroupname = selectedAppointmentStatusName;
          return selectedAppointmentStatusName;
        } else {
          // If no series is provided, default to the whole year
          fromDate = moment().startOf('year').toDate();
          toDate = moment().endOf('year').toDate();
          this.fromDate = this.datepipe.transform(fromDate, 'yyyy-MM-dd HH:mm:ss');
          this.toDate = this.datepipe.transform(toDate, 'yyyy-MM-dd HH:mm:ss');
        }

      } else if (this.filtertype === "THISWEEK") {
        fromDate = moment().startOf('week').toDate();
        toDate = moment().endOf('week').toDate();
        this.fromDate = this.datepipe.transform(fromDate, 'yyyy-MM-dd HH:mm:ss');
        this.toDate = this.datepipe.transform(toDate, 'yyyy-MM-dd HH:mm:ss');

      } else if (this.filtertype === "YESTERDAY") {
        fromDate = moment().subtract(1, 'day').startOf('day').toDate();
        toDate = moment().subtract(1, 'day').endOf('day').toDate();

        this.fromDate = this.datepipe.transform(fromDate, 'yyyy-MM-dd HH:mm:ss');
        this.toDate = this.datepipe.transform(toDate, 'yyyy-MM-dd HH:mm:ss');

      } else if (this.filtertype === "TOMORROW") {
        fromDate = moment().add(1, 'day').startOf('day').toDate();
        toDate = moment().add(1, 'day').endOf('day').toDate();

        this.fromDate = this.datepipe.transform(fromDate, 'yyyy-MM-dd HH:mm:ss');
        this.toDate = this.datepipe.transform(toDate, 'yyyy-MM-dd HH:mm:ss');

      }
    }

  }


  patientChartModalOpen(data, title) {
    const modalRef = this.modalService.open(PatientRegistrationModalComponent, { size: 'lg' });
    const dataToPass = {
      patientStatusData: data,
      patientStatusTitle: title
    };
    modalRef.componentInstance.data = dataToPass;
  }

  pharmacyAnalyticsModalOpen(data, title) {
    const modalRef = this.modalService.open(PharmacyAnalyticsModalComponent, { size: 'lg' });
    const dataToPass = {
      pharmacyStatusData: data,
      pharmacyStatusTitle: title
    };
    modalRef.componentInstance.data = dataToPass;
  }

  investigationAnalyticsModalOpen(data, title) {
    const modalRef = this.modalService.open(InvestigationAnaliyticsModalComponent, { size: 'lg' });
    const dataToPass = {
      LaboratoryChartdata: data,
      investigationTitle: title
    };
    modalRef.componentInstance.data = dataToPass;
  }

  addmissionModalOpen(data, title) {
    const modalRef = this.modalService.open(AddmissionChargeModalComponent, { size: 'lg' });
    const dataToPass = {
      admissionDischargedata: data,
      AdmissionandDischargeName: title
    };
    modalRef.componentInstance.data = dataToPass;
  }

  doctorModalOpen(data, title) {
    const modalRef = this.modalService.open(DoctorModalComponent, { size: 'lg' });
    const dataToPass = {
      appointmentbyDoctor: data,
      Top5DoctorsName: title
    };
    modalRef.componentInstance.data = dataToPass;
  }

  referalModalOpen(data, title) {
    const modalRef = this.modalService.open(ReferralModalComponent, { size: 'lg' });
    const dataToPass = {
      RefferelsData: data,
      RefferalsName: title
    };
    modalRef.componentInstance.data = dataToPass;
  }

  appoinmentStatusModalOpen(data, title) {
    const modalRef = this.modalService.open(AppoinmentStatusModalComponent, { size: 'lg' });
    const dataToPass = {
      appointmentbyStatus: data,
      AppointmentStatusName: title
    };
    modalRef.componentInstance.data = dataToPass;

  }

  bookedAppoinmentModalOpen(data, title) {
    const modalRef = this.modalService.open(BookedAppoinmntModalComponent, { size: 'lg' });
    const dataToPass = {
      bookedAppointmentsData: data,
      BookedAppointmentsName: title
    };
    modalRef.componentInstance.data = dataToPass;

  }


  public onReferralTypeChange(type: string): void {
    this.spinner.show('reffereddoctorsSpinner');
    this.RadioRefferelType = type;
    this.sharedService.getRefferelsData(this.fromDate, this.toDate, this.item.facilityId, this.RadioRefferelType).then(response => {
      const results = response.referralsByData;

      this.RefferelsData = results
        .filter(item => item.value > 0)
        .map((item, index) => ({
          refferedId: item.refferedId,
          name: `${item.name}`,
          value: item.value,
          color: this.pieChartColorScheme.domain[index % this.pieChartColorScheme.domain.length]
        }));

      this.spinner.hide('reffereddoctorsSpinner');
    });
  }

  // Drag and Drop functionality
  onDrop(event: CdkDragDrop<string[]>): void {
    moveItemInArray(this.widgets, event.previousIndex, event.currentIndex);
    console.log('Row 1 widgets reordered:', this.widgets);
  }

  onDropRow2(event: CdkDragDrop<string[]>): void {
    moveItemInArray(this.row2Widgets, event.previousIndex, event.currentIndex);
    console.log('Row 2 widgets reordered:', this.row2Widgets);
  }

  onDropRow3(event: CdkDragDrop<string[]>): void {
    moveItemInArray(this.row3Widgets, event.previousIndex, event.currentIndex);
    console.log('Row 3 widgets reordered:', this.row3Widgets);
  }

  onDropRow4(event: CdkDragDrop<string[]>): void {
    moveItemInArray(this.row4Widgets, event.previousIndex, event.currentIndex);
    console.log('Row 4 widgets reordered:', this.row4Widgets);
  }

  onDropRow5(event: CdkDragDrop<string[]>): void {
    moveItemInArray(this.row5Widgets, event.previousIndex, event.currentIndex);
    console.log('Row 5 widgets reordered:', this.row5Widgets);
  }
} 
