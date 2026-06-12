import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { FormGroup, FormControl } from "@angular/forms";
import { PatientregistrationService } from "../../services/patientregistration-service";
import { PatienttypeService } from "../../services/patienttype-service";
import { Router } from "@angular/router";
import { DatePipe } from "@angular/common";
import { SharedService } from "../../services/shared.service";
import {
  CsvExportService,
  CommonMethod,
  ResourceTranslationService,
  FormValidationService,
  Filter,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { NgxPrinterService } from "ngx-printer";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import Swal from "sweetalert2";

@Component({
  selector: "psa-patientdetails-report",
  templateUrl: "./patientdetails-report.component.html",
  styleUrls: ["./patientdetails-report.component.scss"],
})
export class PatientdetailsReportComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  private localIsApiInProgress: boolean = false;
  tableListName: string;
  fromdate: any;
  todate: any;
  infodetailColumns: TableColumn[];
  item: any = {};
  facilityData: any[] = [];
  patientListformGroup: FormGroup;
  routeid: string;
  pdfSrc: any;
  fileNameOfPdf: string;
  patientData: any;
  patientRegistrationData: any;
  patientIdentificationData: any[] = [];
  isTableLoading: boolean = false;
  IsModal: boolean = false;
  showSearchButton: boolean = true;
  showClearButton: boolean = false;

  constructor(
    private patientRegistrationService: PatientregistrationService,
    private patienttypeService: PatienttypeService,
    private router: Router,
    private datepipe: DatePipe,
    private sharedService: SharedService,
    private csvexportservice: CsvExportService,
    public common: CommonMethod,
    private translationService: ResourceTranslationService,
    private printerService: NgxPrinterService,
    private formValidationService: FormValidationService,
  ) {
    this.patientListformGroup = new FormGroup({
      facilityId: new FormControl(''),
      fromdate: new FormControl(''),
      todate: new FormControl('')
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === 'S' || event.key === 's')) {
      event.preventDefault();
      this.searchPatient();
    }
    if (event.altKey && event.shiftKey && (event.key === 'E' || event.key === 'e')) {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }

  onFacilitySelection(event: any) {
    this.item.facilityIdForFilter = event;
    this.patientListformGroup.controls["facilityId"].setValue(event, {
      emitEvent: false,
    });
    this.showSearchButton = true;
    this.showClearButton = false;
  }
  
  onDateChange(event: any, type: string) {
    if (type === 'startDate') {
      this.fromdate = event._d.toDateString();
      if (this.fromdate == null || this.fromdate == undefined) {
        this.fromdate = '';
      }
    }
    if (type === 'endDate') {
      this.todate = event._d.toDateString();
      if (this.todate == null || this.todate == undefined) {
        this.todate = '';
      }
    }
    this.showSearchButton = true;
    this.showClearButton = false;
  }
  
  searchPatient() {
    if (this.isSearchDataValid()) {
      SwalLoaderUtility.showLoader(
        'Searching patients...',
        'Please wait while we search the records'
      );
      this.showSearchButton = false;
      this.showClearButton = true;
      this.tableComponent.refresh();
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate('Common.PleaseSelectRequiredFields')
      );
    }
  }
  
  isSearchDataValid(): boolean {
    return this.fromdate && this.todate && this.item.facilityIdForFilter &&
           this.fromdate.trim() !== '' && this.todate.trim() !== '';
  }
  
  clearFilter() {
    this.patientListformGroup.controls['fromdate'].setValue('');
    this.patientListformGroup.controls['todate'].setValue('');
    this.patientListformGroup.controls['facilityId'].setValue('');
    this.fromdate = '';
    this.todate = '';
    this.item.facilityIdForFilter = '';
    this.showSearchButton = true;
    this.showClearButton = false;
  }
  
  hasFiltersApplied(): boolean {
    return (this.fromdate && this.fromdate.trim() !== '') ||
           (this.todate && this.todate.trim() !== '') ||
           (this.item.facilityIdForFilter && this.item.facilityIdForFilter !== '');
  }
  
  onFilterSelect(event: any) {}
  
  OnModalContentClose() {}
  
  onCloseprintpreviewClick(event: any) {}
  
  calculateAge(gender: string): string {
    return '';
  }
  
  printBarcode() {}

  ngOnInit() {
    this.tableListName = "Patient-details-report";
    const currentDate = new Date().toDateString();
    this.fromdate = currentDate;
    this.todate = currentDate;
    
    let userId = this.common.getTokenValue("UserId");
    this.common.getFacilityUserRole(userId).then((response: any) => {
      this.facilityData = response;
    });

    this.sharedService.getSystemSetting(userId).then((response) => {
      if (response?.facilityId != null && response.facilityId !== "") {
        this.item.facilityIdForFilter = response.facilityId;
        this.patientListformGroup.controls["facilityId"].setValue(
          response.facilityId,
          { emitEvent: false },
        );
      }
    });
    
    this.infodetailColumns = [
      {
        label: "Common.YEAR",
        name: "year",
        orderBy: "year",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.Month",
        name: "month",
        orderBy: "month",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "PatientRegistration.RegistrationDate",
        name: "registrationDate",
        orderBy: "registrationDate",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.AdmissionNumber",
        name: "admissionCode",
        orderBy: "admissionCode",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "PatientRegistration.CrNumber",
        name: "code",
        orderBy: "code",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.PatientName",
        name: "name",
        orderBy: "name",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.Gender",
        name: "gender",
        orderBy: "gender",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "PatientRegistration.Dob",
        name: "dob",
        orderBy: "dob",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.AGE",
        name: "age",
        orderBy: "age",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "PatientRegistration.ContactNo",
        name: "mobileNo",
        orderBy: "mobileNo",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.Address",
        name: "address",
        orderBy: "address",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.EmailId",
        name: "emailId",
        orderBy: "emailId",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.CaseType",
        name: "caseType",
        orderBy: "caseType",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.DoctorName",
        name: "doctorNames",
        orderBy: "doctorNames",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
      {
        label: "Common.WARD",
        name: "wardOrDepartment",
        orderBy: "wardOrDepartment",
        isFilterAllowed: false,
        isDefaultColumn: false,
        visible: true,
      },
    ];
    
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.isTableLoading = true;
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              SwalLoaderUtility.hideLoader();
              this.isTableLoading = false;
              resolve(response);
            })
            .catch((error) => {
              this.isTableLoading = false;
              reject(error);
            });
        })
    );
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this["csvexportservice"].exportFileData(
        this.infodetailColumns,
        response.body,
        "",
        "Patient_Details_Report",
      );
    });
  }

  protected ProcessDataMapping(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      if (this.localIsApiInProgress) {
        reject("API already in progress");
        return;
      }
      this.localIsApiInProgress = true;

      const fromDate = this.fromdate ? this.formatDateToYYYYMMDD(this.fromdate) : "";
      const toDate = this.todate ? this.formatDateToYYYYMMDD(this.todate) : "";
      const facilityId = this.item.facilityIdForFilter || "00000000-0000-0000-0000-000000000000";

      this.patientRegistrationService
        .getAdminAppointmentDetails(filter, fromDate, toDate, facilityId)
        .then((response: any) => {
          this.localIsApiInProgress = false;
          response.body.forEach((element: any) => {
            if (element.dob) {
              element.age = this.calculateAgeFromDob(element.dob);
              element.dob = this.datepipe.transform(new Date(element.dob), 'dd-MM-yyyy');
            }
            element.wardOrDepartment = element.caseType === "IPD" ? element.wardNames : element.departmentNames;
            if (element.registrationDate) {
              const date = new Date(element.registrationDate);
              element.year = date.getFullYear();
              element.month = date.toLocaleString("default", { month: "long" });
              element.registrationDate = this.datepipe.transform(date, 'dd-MM-yyyy');
            }
            const addressParts = [element.houseNo, element.street, element.cityName, element.stateName, element.countryName].filter((part) => part && part.trim() !== "");
            element.address = addressParts.join(", ");
          });
          SwalLoaderUtility.hideLoader();
          resolve(response);
        })
        .catch((reason) => {
          this.localIsApiInProgress = false;
          SwalLoaderUtility.hideLoader();
          reject(reason);
        });
    });
  }

  private formatDateToYYYYMMDD(dateValue: string): string {
    const date = new Date(dateValue);
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return offsetDate.toISOString().split("T")[0];
  }

  private calculateAgeFromDob(dob: string): string {
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age.toString();
  }
}
