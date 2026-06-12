import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { SharedService } from "../../services/SharedService";

import { DatePipe } from "@angular/common";

@Component({
  selector: "ipd-expired-patient-list",
  templateUrl: "./expired-patient-list.component.html",
  styleUrls: ["./expired-patient-list.component.css"],
})
export class ExpiredPatientListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("Doctor") public doctorDataComponent: MatSelectComponent;
  wardData: CommonDropdownModel[] = [];
  @Input() tableListName: string = "Expired-Patient-List";
  DischargeType = [{ id: "EXPIREDDEAD", display: "Expired /Dead " }];

  fromDate: any = new Date();
  toDate: any = new Date();
  storeId: string;
  doctorid: string;
  dischargeType: string;
  userId: any;
  configuarationData: any;
  timezoneData: any;
  facilityId: any;
  wardId: string = "ALL";
  visittype: string = "";

  formGroup = new FormGroup({
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    StoreName: new FormControl(""),
    WardName: new FormControl(""),
    DischargeType: new FormControl(""),
  });

  constructor(
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public sharedservice: SharedService,
    public commonmethod: CommonMethod,
    private csvexportservice: CsvExportService,
    private datepipe: DatePipe
  ) { }

  async ngOnInit() {
    this.fromDate = new Date();
    this.toDate = new Date();
    // Default values must be patched into reactive controls.
    this.dischargeType = this.DischargeType?.[0]?.id;
    this.formGroup.patchValue(
      {
        // FromDate: this.fromDate,
        // ToDate: this.toDate,
        WardName: this.wardId,
        DischargeType: this.dischargeType ?? null,
      },
      { emitEvent: false },
    );

    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.doctorDataComponent.setDataSource(response);
    });

    this.sharedservice.GetWardName().then((response: any) => {
      this.wardData = [{ id: "ALL", displayName: "All" }, ...response];
    });

    this.BindMasterData();

    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedservice.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
      }
    }

    this.sharedservice
      .getApplicationConfigurationList(
        "facilityId eq " + this.facilityId,
        "timezoneId"
      )
      .then((res) => {
        this.configuarationData = res;

        const timeZone = res.find((x) => x.TimezoneId);
        this.sharedservice
          .getTimeZoneData(timeZone.TimezoneId)
          .then((timezone) => {
            this.timezoneData = timezone;
          });
      });

    this.bindDoctorWiseAdmissionReport();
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

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getLocationListExpan(
          "locationtypeId  eq 'WARD' and status eq 'ACTIVE'",
          "id,name,displayName",
          false,
          "locationHierarchy"
        ),
      ]).then(function (response: any) {
        current.wardData = [
          { id: "ALL", displayName: "All" },
          ...response[0].value,
        ];
        // Ensure default ward selection is applied *after* datasource is ready.
        if (!current.wardId) current.wardId = "ALL";
        current.formGroup.controls["WardName"].setValue(current.wardId, {
          emitEvent: false,
        });
        resolve();
      });
    });
  }

  onDateChange(datevalue, fieldName) {
    let localDate = new Date(datevalue);
    let formateddate = `${localDate.getFullYear()}-${(localDate.getMonth() + 1)
      .toString()
      .padStart(2, "0")}-${localDate.getDate().toString().padStart(2, "0")}`;

    if (fieldName === "FromDate") {
      this.fromDate = formateddate;
      this.formGroup.controls["FromDate"].setValue(this.fromDate, {
        emitEvent: false,
      });
    } else if (fieldName === "ToDate") {
      this.toDate = formateddate;
      this.formGroup.controls["ToDate"].setValue(this.toDate, {
        emitEvent: false,
      });
    }
  }

  // selecAdmittingDoctor(id) {
  //   this.doctorid = id;
  // }

  selectDischargeType(event) {
    this.dischargeType = event;
    this.formGroup.controls["DischargeType"].setValue(event, {
      emitEvent: false,
    });
  }

  onWardSelection(event) {
    this.wardId = event;
    this.formGroup.controls["WardName"].setValue(event, { emitEvent: false });
  }

  search() {
    if (this.dischargeType == undefined || this.dischargeType == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PatientDischarge.DischargeType")
      );
      return;
    }

    if (this.wardId == undefined || this.wardId == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("SubMenu.WardType")
      );
      return;
    }

    SwalLoaderUtility.showLoader();
    this.tableComponent
      .refresh()
      .then((response) => {
        SwalLoaderUtility.hideLoader();
        if (response && response.length > 0) {
        } else {
          Swal.fire({
            icon: "error",
            title: "No Data Found!",
            text: "No data available for the selected filters.",
          });
        }
      })
      .catch((error) => {
        SwalLoaderUtility.hideLoader();
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Failed to fetch data. Please try again later.",
        });
        console.error("Error fetching data:", error);
      });
  }

  private bindDoctorWiseAdmissionReport() {
    this.tableComponent.bind((filter) => this.ProcessDataMapping(filter));
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const fromdate = this.datepipe.transform(this.fromDate, "yyyy-MM-dd");
      const todate = this.datepipe.transform(this.toDate, "yyyy-MM-dd");
      const wardParam = this.wardId === "ALL" ? "" : this.wardId;
      this.sharedservice
        .ExpiredPatientListReport(
          filter,
          fromdate,
          todate,
          this.dischargeType,
          wardParam
        )
        .then((response) => {
          response.body.forEach((e) => {
            const expiryDateObj = new Date(Date.parse(e.expiryDate));
            e.expiryDate = this.datepipe.transform(
              expiryDateObj,
              this.commonmethod.datepipeFormat
            ); // e.g., 'yyyy-MM-dd'

            e.deathCertificate =
              e.deathCertificate === true
                ? "Issued"
                : e.deathCertificate === false
                  ? "Not Issued"
                  : e.deathCertificate;
            e.dischargeType =
              e.dischargeType = e.dischargeType == 'EXPIREDDEAD' ? 'Expired /Dead ' :
                e.dischargeType.charAt(0).toUpperCase() +
                e.dischargeType.slice(1).toLowerCase();

            if (this.facilityId) {
              const offset = this.timezoneData.value.split(":");
              const utcDateTime = new Date(expiryDateObj);
              const offsetHours = offset[0];
              const offsetMinutes = offset[1];
              const selectedTimeZoneDateTime = this.convertToTimeZone(
                utcDateTime,
                parseInt(offsetHours),
                parseInt(offsetMinutes)
              );
              const formattedDateTime = this.datepipe.transform(
                selectedTimeZoneDateTime,
                this.commonmethod.dateTimepipeFormat
              );
              const timeOnly =
                formattedDateTime.split(" ")[1] +
                " " +
                formattedDateTime.split(" ")[2];
              e.declarationtime = timeOnly;
            } else {
              e.declarationtime = this.datepipe.transform(
                expiryDateObj,
                "HH:mm:ss"
              );
            }
          });
          resolve(response);
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }

  clearData() {
    this.dischargeType = "";
    this.fromDate = "";
    this.toDate = "";
    this.doctorid = "";
    this.formGroup.controls["AdmissionStatus"].setValue(null);
    this.formGroup.controls["FromDate"].setValue(null);
    this.formGroup.controls["ToDate"].setValue(null);
    this.formGroup.controls["DoctorName"].setValue(null);
  }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    let response;
    filter.perPage = this.tableComponent.totalCount;
    response = await this.ProcessDataMapping(filter);
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      response.body,
      "",
      "Expired Patient List"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "ExpiredPatientList.AdmissionNumber",
      name: "admissionNumber",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Pharmacy.DoctorName",
      name: "doctorName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientRegistration.Name",
      name: "crno",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionList.PatientName",
      name: "patientName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ExpiredPatientList.ExpiryDate",
      name: "expiryDate",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientDischarge.DischargeType",
      name: "dischargeType",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientDischarge.DeclarationTime",
      name: "declarationtime",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientDischarge.DeathCertificate",
      name: "deathCertificate",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientDischarge.SentToMortuary",
      name: "isMortuary",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === 'E' || event.key === 'e')) {
      event.preventDefault();
      this.ExportCSV(event);
    }
    if (event.altKey && event.shiftKey && (event.key === 'S' || event.key === 's')) {
      event.preventDefault();
      this.search();
    }
    if (event.altKey && event.shiftKey && (event.key === 'C' || event.key === 'c')) {
      event.preventDefault();
      this.clearData();
    }
  }
}
