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
  selector: "ipd-admissionlist-report",
  templateUrl: "./admissionlist-report.component.html",
  styleUrls: ["./admissionlist-report.component.css"],
})
export class AdmissionlistReportComponent implements OnInit {
  @Input() tableListName: string = "Admission-List-report";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("Doctor") public doctorDataComponent: MatSelectComponent;
  wardData: CommonDropdownModel[] = [];

  AdmissionStatus = [
    { id: "PHYSICALDISCHARGE,ADMITTED,DISCHARGED", display: "ALL" },
    { id: "ADMITTED,DISCHARGED", display: "ADMITTED" },
    { id: "PHYSICALDISCHARGE", display: "PHYSICALDISCHARGE" },
  ];

  fromDate: any = new Date();
  toDate: any = new Date();
  storeId: string;
  doctorid: string;
  admissionstatus: string;
  wardId: string;
  visittype: string = "";

  formGroup = new FormGroup({
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    StoreName: new FormControl(""),
    wardId: new FormControl(""),
    AdmissionStatus: new FormControl(""),
  });

  constructor(
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public sharedservice: SharedService,
    public commonmethod: CommonMethod,
    private csvexportservice: CsvExportService,
    private datepipe: DatePipe
  ) { }

  ngOnInit(): void {
    const now = new Date();
    this.fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
    this.toDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    this.admissionstatus = "PHYSICALDISCHARGE,ADMITTED,DISCHARGED";
    // Patch defaults into reactive controls (gc-mat-select uses fControl value).
    this.formGroup.patchValue(
      {
        // FromDate: this.fromDate,
        // ToDate: this.toDate,
        AdmissionStatus: this.admissionstatus,
      },
      { emitEvent: false },
    );

    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.doctorDataComponent.setDataSource(response);
    });

    this.BindMasterData();
    this.bindDoctorWiseAdmissionReport();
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
        current.wardData = response[0].value;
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

  selectAdmissionstatus(event) {
    this.admissionstatus = event;
    this.formGroup.controls["AdmissionStatus"].setValue(event, {
      emitEvent: false,
    });
  }

  onWardSelection(event) {
    this.wardId = event;
    this.formGroup.controls["wardId"].setValue(event, { emitEvent: false });
  }

  search() {
    // if(this.wardId == undefined || this.wardId == null) {
    //   this.formValidationService.showFailerToast(
    //     this.translationService.translate(
    //       "AdmissionList.Ward"
    //     )
    //   );
    //   return;
    // }

    if (this.admissionstatus == undefined || this.admissionstatus == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("StoreMaster.Name")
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

      this.sharedservice
        .DoctorWiseAdmissionListReport(
          filter,
          fromdate,
          todate,
          this.doctorid,
          this.wardId,
          this.admissionstatus,
          this.visittype
        )
        .then((response) => {
          response.body.forEach((e) => {
            e.age = e.age ? e.age + " Yrs" : "";
            e.admissionDate =
              e.admissionDate && !isNaN(Date.parse(e.admissionDate))
                ? this.datepipe.transform(
                  new Date(Date.parse(e.admissionDate)),
                  this.commonmethod.datepipeFormat
                )
                : "";
            e.admissionTime = e.admissionTime
              ? this.convertToAmPm(e.admissionTime)
              : "";
            e.dischargeDate =
              e.dischargeDate && !isNaN(Date.parse(e.dischargeDate))
                ? this.datepipe.transform(
                  new Date(Date.parse(e.dischargeDate)),
                  this.commonmethod.datepipeFormat
                )
                : "";
            e.dischargeTime = e.dischargeTime
              ? this.convertToAmPm(e.dischargeTime)
              : "";
            e.ref_By_Name = e.ref_By_Name ? e.ref_By_Name : "";
          });
          resolve(response);
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }

  private convertToAmPm(timeString: string): string {
    if (!timeString) return "";
    const today = new Date().toISOString().split("T")[0];
    const dateTime = new Date(`${today}T${timeString}`);
    return isNaN(dateTime.getTime())
      ? timeString
      : this.datepipe.transform(dateTime, "h:mm:ss a");
  }

  clearData() {
    this.admissionstatus = "";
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
      "Admission List"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "AdmissionList.AdmissionNumber",
      name: "admissionNumber",
      // orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    // {
    //   label: "WardWiseAdmissionList.DoctorCode",
    //   name: "doctorCode",
    //   // orderBy: "crNo",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "Pharmacy.DoctorName",
      name: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.SecondaryDoctorName",
      name: "secondary_doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "WardWiseAdmissionList.CRNO",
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
      label: "Employee.EmpAge",
      name: "age",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "SelectField.MOBILENO",
      name: "patient_MobileNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionList.AdmissionDate",
      name: "admissionDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionList.AdmissionTime",
      name: "admissionTime",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionList.DischargeDate",
      name: "dischargeDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientDischarge.DischargeTime",
      name: "dischargeTime",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PatientDischarge.Address",
      name: "addresss",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.ReffaralBy",
      name: "ref_By_Name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionandDischarge.WardName",
      name: "wardName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.BedNo",
      name: "bedName",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Item.Class",
      name: "bedClassName",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.AdmSts",
      name: "admissionStatus",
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
