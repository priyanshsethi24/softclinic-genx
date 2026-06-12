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
import { SafeDateFormatter } from "common-service-app";

import { DatePipe } from "@angular/common";

@Component({
  selector: "ipd-transfer-list-report",
  templateUrl: "./transfer-list-report.component.html",
  styleUrls: ["./transfer-list-report.component.css"],
})
export class TransferListReportComponent implements OnInit {
  @Input() tableListName: string = "Transfer-List-Report-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("Doctor") public doctorDataComponent: MatSelectComponent;

  wardData: CommonDropdownModel[] = [];

  AdmissionStatus = [
    { id: "ADMITTED", display: "ADMITTED" },
    { id: "DISCHARGED", display: "DISCHARGED" },
  ];

  fromDate: any = new Date();
  toDate: any = new Date();
  dischargeType: string;
  wardId: string = "ALL";
  admissionid: string;
  timezoneData: any;
  configuarationData: any;
  userId: any;
  facilityId: any;

  formGroup = new FormGroup({
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    StoreName: new FormControl(""),
    AdmissionStatus: new FormControl(""),
    WardName: new FormControl(""),
  });

  constructor(
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public sharedservice: SharedService,
    public commonmethod: CommonMethod,
    private csvexportservice: CsvExportService,
    private datepipe: DatePipe
  ) {}

  async ngOnInit() {
    this.fromDate = new Date();
    this.toDate = new Date();

    this.sharedservice.GetWardName().then((response: any) => {
      this.wardData = [{ id: "ALL", displayName: "All" }, ...response];
    });

    this.userId = this.commonmethod.getTokenValue("UserId");
    if (this.userId) {
      const response = await this.sharedservice.getSystemUserId(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
      }
    }

    this.timezone();

    this.BindMasterData();
    this.bindDoctorWiseAdmissionReport();
  }

  timezone() {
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
    } else if (fieldName === "ToDate") {
      this.toDate = formateddate;
    }
  }

  // selecAdmittingDoctor(id) {
  //   this.doctorid = id;
  // }

  selectAdmissionType(event) {
    this.admissionid = event;
  }

  onWardSelection(event) {
    this.wardId = event;
  }

  search() {
    if (this.admissionid == undefined || this.admissionid == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.AdmissionStatus")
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
        .PatientTransferList(
          filter,
          fromdate,
          todate,
          this.admissionid,
          wardParam
        )
        .then((response) => {
          response.body.forEach((e) => {
            const offset = this.timezoneData.value.split(":");
            const utcDateTime = new Date(e.transferDate);
            const offsetHours = offset[0];
            const offsetMinutes = offset[1];
            const selectedTimeZoneDateTime = this.convertToTimeZone(
              utcDateTime,
              parseInt(offsetHours),
              parseInt(offsetMinutes)
            );
            e.transferDate = SafeDateFormatter.format(
              this.datepipe,
              selectedTimeZoneDateTime ? selectedTimeZoneDateTime.toString() : null,
              "yyyy-MM-dd HH:mm:ss"
            );

            e.admissionStatus =
              e.admissionStatus.charAt(0).toUpperCase() +
              e.admissionStatus.slice(1).toLowerCase();
            e.gender =
              e.gender.charAt(0).toUpperCase() +
              e.gender.slice(1).toLowerCase();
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
    this.formGroup.controls["AdmissionStatus"].setValue(null);
    this.formGroup.controls["FromDate"].setValue(null);
    this.formGroup.controls["ToDate"].setValue(null);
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
      "Transfer List Report."
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "PatientTransferList.TransferDate",
      name: "transferDate",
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
      label: "Common.PatientName",
      name: "patientName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Serviceslist.Gender",
      name: "gender",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionList.AdmissionNumber",
      name: "admissionNo",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.AdmissionStatus",
      name: "admissionStatus",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientTransferList.TransferNo",
      name: "transferNo",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientTransferList.FromBedClass",
      name: "fromBedClassName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientTransferList.ToBedClass",
      name: "toBedClassName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientTransferList.FromBed",
      name: "fromBedName",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientTransferList.ToBed",
      name: "toBedName",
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
