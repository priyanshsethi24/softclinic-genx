import { map } from "rxjs/operators";
import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { CmnBillingFieldComponent } from "accounting-billing-service-app";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  MatSelectComponent,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import {
  BillingModel,
  AppointmentdetailModel,
  BillingListModel,
  BillingMainList,
  StatusType,
  VisitType,
} from "../../models/pharmacy-pos-model";
import { PatientInfo } from "patient-service-app";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { PharmacyreturnService } from "../../services/pharmacyreturn.service";
import { SharedService } from "../../services/shared.service";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";

@Component({
  selector: "pharmacy-pharmacy-return-list",
  templateUrl: "./pharmacy-return-list.component.html",
  styleUrls: ["./pharmacy-return-list.component.css"],
})
export class PharmacyReturnListComponent implements OnInit {
  @Input() tableListName: string = "Pharmacy-Return-list";
  @ViewChild("cmnbill", { static: true }) cmnbill: CmnBillingFieldComponent;
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;

  item: BillingModel = new BillingModel();
  item2: PatientInfo = new PatientInfo();
  StatusTypeData: any = [];
  VisitTypeData: any = [];
  prefixTypeData: any = [];
  departmentdata: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  doctordata: CommonDropdownModel[] = [];
  prepairddata: CommonDropdownModel[] = [];
  warddata: CommonDropdownModel[] = [];
  RequisitionentryData: any = [];
  AdmissionData: any = [];
  WardData: any = [];
  ganderdata: CommonDropdownModel[] = [];
  statusTypeenumData = [];
  visitTypeenumData = [];
  selectedFacility: any;
  selectedStore: any;
  selectedinvType: any;
  submitted = false;
  doctorId: string = "";
  public crNo: string;
  public frmdt: any;
  public todt: any;
  public fid: string;
  public pid: string;
  public sid: string;
  public visittyp: string;
  public ststyp: string;
  public invType: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  firstNameId: string = "";
  shortName: string = "";
  facilityId: any;
  clinicId: string;
  visitEntryData: any;
  serviceId: string;
  depId: string;
  is64string: any;
  referralsData: any;

  timezoneData: any;
  configuarationData: any;
  userId: any;
  fileNameOfPdf: any;
  pdfSrc: any;

  formGroup = new FormGroup({
    PatientName: new FormControl(null),
    FacilityName: new FormControl("", Validators.required),
    FromDate: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required),
    VisitType: new FormControl(null),
    StatusType: new FormControl(null),
  });

  constructor(
    public common: CommonMethod,
    private PharmacyPosService: PharmacyreturnService,
    private sharedService: SharedService,
    public datepipe: DatePipe,
    private csvexportservice: CsvExportService
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey) {
      switch (event.code) {
        case 'KeyS':
          event.preventDefault();
          this.tableComponent.refresh();
          break;
        case 'KeyX':
          event.preventDefault();
          this.frmdt = new Date().toDateString();
          this.todt = new Date().toDateString();
          this.tableComponent.refresh();
          break;
        case 'KeyE':
          event.preventDefault();
          this.ExportCSV(event);
          break;
        case 'KeyF':
          event.preventDefault();
          const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
          if (searchInput) { searchInput.focus(); searchInput.select(); }
          break;
      }
    }
  }

  async ngOnInit() {
    this.frmdt = new Date().toDateString();
    this.todt = new Date().toDateString();

    this.sharedService.getDepartmentList("", "").then((response: any) => {
      this.departmentdata = response.value;
    });

    this.sharedService.getlocationList("", "").then((response: any) => {
      this.clinicData = response.value;
    });

    this.sharedService.geConsultingDoctorList().then((response: any) => {
      this.doctordata = response;
    });

    this.sharedService
      .getReferralss("", "name,displayName,id,referredBy")
      .then((res) => {
        this.referralsData = res.value;
      });

    this.sharedService
      .getLocationListExpan(
        "locationtypeId  eq 'WARD'",
        "id,name,displayName",
        false,
        "locationHierarchy"
      )
      .then((response: any) => {
        this.warddata = response.value;
      });

    this.userId = this.common.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedService.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
      }
    }

    this.timezone();

    this.prepareDataSource();
    this.tableComponent.refresh();
  }

  timezone() {
    this.sharedService
      .getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
        "timezoneId"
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
    offsetMinutes: number
  ): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    const response = await this.ProcessDataMapping(filter);
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      response,
      "",
      "Pharmacy Return List"
    );
  }

  prepareDataSource(): void {
    this.tableComponent.bind(
      (filter: Filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            //this.spinner.hide('OPDDetailstransaction');
            resolve(response);
          });
        })
    );
  }

  async ProcessDataMapping(filter): Promise<any> {
    return new Promise(async (resolve, reject) => {
      Swal.fire({
        title: "Loading...",
        allowOutsideClick: false,
        showCancelButton: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId
        ? this.selectedNameId
        : this.firstNameId
        ? this.firstNameId
        : "";
      this.fid = this.item.facilityId
        ? this.item.facilityId
        : this.cmnbill.item.facilityId;
      this.sid = this.cmnbill.item.storeId;

      this.PharmacyPosService.getDispEntryList(
        filter,
        selectedId,
        this.pid,
        this.fid,
        this.clinicId,
        this.doctorId,
        this.serviceId,
        this.depId,
        this.visittyp,
        this.frmdt,
        this.todt,
        this.sid,
        this.invType
      )
        .then(async (response: any) => {
          let dataArray = null;
          if (Array.isArray(response)) {
            dataArray = response;
          } else if (response.body && Array.isArray(response.body)) {
            dataArray = response.body;
          } else if (response.data && Array.isArray(response.data)) {
            dataArray = response.data;
          } else if (response.value && Array.isArray(response.value)) {
            dataArray = response.value;
          }

          if (dataArray && Array.isArray(dataArray) && dataArray.length > 0) {
            const createdByIds = dataArray
              .map((item) => item.createdBy)
              .filter((id) => id);
            this.prepairddata = await this.prepairdby(createdByIds);

            const requisitionIds = dataArray
              .map((item) => item.requisitionId)
              .filter((id) => id);
            await this.BindDataByIds(requisitionIds);

            for (const item of dataArray) {
              const requisitionEntry = this.RequisitionentryData.find(
                (x) => x.id == item.requisitionId
              );
              if (requisitionEntry) {
                if (requisitionEntry.visitTypeId == "INPATIENT") {
                  const admissionDetail = this.AdmissionData.find(
                    (x) => x.id === requisitionEntry.patientAdmissionNo
                  );
                  const ward = this.WardData.find(
                    (x) => x.id === admissionDetail?.wardId
                  );
                  item.departmentName = ward?.name || "";
                } else if (requisitionEntry.visitTypeId == "OUTPATIENT") {
                  const department = this.departmentdata.find(
                    (x) => x.id === item.departmentId
                  );
                  item.departmentName = department
                    ? department.displayName
                    : "";
                }
              }

              // const department = this.departmentdata.find(x => x.id === item.departmentId);
              // item.departmentName = department ? department.displayName : "";

              // const doctorname = this.doctordata.find(x => x.id === item.doctorId);
              // item.doctorname = doctorname ? doctorname.displayName : "";

              const doctor = this.doctordata.find((x) => x.id == item.doctorId);
              const referral = this.referralsData.find(
                (x) => x.id == item.doctorId
              );

              // element.consultantdr = doctor.displayName;
              if (doctor) {
                item.doctorname = doctor.displayName;
              } else if (referral) {
                item.doctorname = referral.displayName;
              } else {
                item.doctorname = "";
              }
              const prepairddata = this.prepairddata.find(
                (x) => x.id === item.createdBy
              );
              item.prepairddata = prepairddata ? prepairddata.name : "";

              const offset = this.timezoneData.value.split(":");
              const utcDateTime = new Date(item.createdAt);
              const offsetHours = offset[0];
              const offsetMinutes = offset[1];
              const selectedTimeZoneDateTime = this.convertToTimeZone(
                utcDateTime,
                parseInt(offsetHours),
                parseInt(offsetMinutes)
              );
              const formattedDateTime = this.datepipe.transform(
                selectedTimeZoneDateTime,
                "yyyy-MM-dd HH:mm:ss"
              );

              item.createdAt = formattedDateTime;
            }

            dataArray.sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime()
            );

            Swal.close();
            resolve(response);
          } else {
            Swal.close();
            resolve(response);
          }
        })
        .catch((error) => {
          reject(error);
          Swal.close();
        });
    });
  }

  async BindDataByIds(requisitionIds: any) {
    this.RequisitionentryData =
      (await this.getRequisitionentryDetailsByIds(requisitionIds)) || [];

    const admissionIds = this.RequisitionentryData.map(
      (item) => item?.patientAdmissionNo
    ).filter((id) => id);
    this.AdmissionData =
      (await this.sharedService.getAdmissionByAppointmentIds(admissionIds)) ||
      [];

    const wardIds = this.AdmissionData.map((item) => item?.wardId).filter(
      (id) => id
    );
    if (wardIds.length > 0) {
      await this.sharedService
        .getLocationListExpan(
          `locationtypeId eq 'WARD' and status eq 'ACTIVE'`,
          "id,name,displayName",
          false,
          "locationHierarchy"
        )
        .then((ward) => {
          const allWards = ward?.value || [];
          this.WardData = allWards.filter((w) => wardIds.includes(w.id));
        });
    }
  }

  async prepairdby(event): Promise<any[]> {
    const response: any = await this.sharedService.getUserDetailsByIds(event);
    return response;
  }

  async getRequisitionentryDetailsByIds(event): Promise<any[]> {
    const response: any =
      await this.sharedService.getRequisitionentryDetailsByIds(event);
    return response;
  }

  searchAppointment(event: any) {
    if (!event) return;

    this.submitted = true;
    // Validate required properties
    if (event.fromDate) this.frmdt = event.fromDate;
    if (event.toDate) this.todt = event.toDate;

    this.submitted = true;
    this.frmdt = event.fromDate;
    this.todt = event.toDate;
    this.item.fromDate = event.fromDate;
    this.item.toDate = event.toDate;
    this.fid = event.facilityId;
    this.sid = event.storeId;
    this.pid = this.item2.patientId ? this.item2.patientId : "";
    this.visittyp = event.visitType;
    this.ststyp = event.statusType;
    this.doctorId = event.consultentdoctorname;
    this.selectedFacility = this.fid;
    this.selectedStore = this.sid;
    this.invType = event.invoiceType;
    this.tableComponent.refresh();
  }

  CallBackPatientInfo(event: any) {
    this.item2 = event;
  }
  selectedfacilityid(response: any) {
    this.selectedFacility = response;
  }

  selectedinvtype(response: any) {
    this.invType = response;
    console.log(this.invType);
  }

  selectedstoreid(response: any) {
    this.selectedStore = response;
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "print",
      title: "Common.Print",
      click: (row: any) => {
        this.PharmacyPosService.GeneratePharmacyreturngeneratePDFContentPDFContent(
          row.id,
          "A4",
          "SAVE"
        ).then((htmlresponse) => {
          this.fileNameOfPdf = "Pharmacyretrun-" + htmlresponse.uuid;
          this.pdfSrc = "data:text/html;base64," + htmlresponse.base64String;
        });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "BillingMain.CRNO",
      name: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.ReturnDate",
      name: "createdAt",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.Ward",
      name: "departmentName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.ConsultantName",
      name: "doctorname",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.DispenseType",
      name: "dispenseReturnType",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "mainBilling.Properblity",
      name: "prepairddata",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
