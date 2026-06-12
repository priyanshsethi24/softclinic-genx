import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import {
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
  selector: "ipd-doctor-wise-admission-list",
  templateUrl: "./doctor-wise-admission-list.component.html",
  styleUrls: ["./doctor-wise-admission-list.component.css"],
})
export class DoctorWiseAdmissionListComponent implements OnInit {
  @Input() tableListName: string = "Doctor-Wise-Admission-List";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("Doctor") public doctorDataComponent: MatSelectComponent;

  AdmissionStatus = [
    { id: "ADMITTED,DISCHARGED", display: "ADMITTED" },
    // { id: 'PHYSICALDISCHARGE', display: 'DISCHARGED' },
    // { id: 'PHYSICALDISCHARGE,ADMITTED,DISCHARGED', display: 'Both' },
  ];

  fromDate: any = new Date();
  toDate: any = new Date();
  storeId: string;
  doctorid: string;
  admissionstatus: string;
  wardId: string;
  visittype: string = "DoctorWiseList";
  primaryConsultantData: any = [];

  formGroup = new FormGroup({
    FromDate: new FormControl(""),
    ToDate: new FormControl(""),
    StoreName: new FormControl(""),
    DoctorName: new FormControl(""),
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
    this.fromDate = new Date();
    this.toDate = new Date();
    // Default selection must be patched into reactive controls (gc-mat-select uses fControl value).
    this.admissionstatus = this.AdmissionStatus?.[0]?.id;
    this.formGroup.patchValue(
      {
        // FromDate: this.fromDate,
        // ToDate: this.toDate,
        AdmissionStatus: this.admissionstatus ?? null,
      },
      { emitEvent: false },
    );

    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      this.primaryConsultantData = response.sort((a, b) =>
        a.displayName.localeCompare(b.displayName)
      );
      var alldata = { id: "", name: "All", displayName: "All" };
      this.primaryConsultantData.unshift(alldata);
    });

    this.bindDoctorWiseAdmissionReport();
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

  selecAdmittingDoctor(id) {
    this.doctorid = id?.id;
  }

  selectAdmissionstatus(event) {
    this.admissionstatus = event;
    this.formGroup.controls["AdmissionStatus"].setValue(event, {
      emitEvent: false,
    });
  }

  search() {
    if (this.doctorid == undefined || this.doctorid == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.DoctorName")
      );
      return;
    }

    if (this.admissionstatus == undefined || this.admissionstatus == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.AdmissionStatus")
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
            e.admissionDate = SafeDateFormatter.format(
              this.datepipe,
              e.admissionDate,
              this.commonmethod.datepipeFormat
            );
            e.dischargeDate = SafeDateFormatter.format(
              this.datepipe,
              e.dischargeDate,
              this.commonmethod.datepipeFormat
            );
          });
          resolve(response);
        })
        .catch((reason) => {
          reject(reason);
        });
    });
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
      "DoctorWiseAdmissionListDetails"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "DoctorWiseAdmissionList.DoctorCode",
      name: "doctorCode",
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
      label: "AdmissionList.PatientName",
      name: "patientName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionList.AdmissionDate",
      name: "admissionDate",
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
    // {
    //   label: "AdmissionList.DischargeDate",
    //   name: "dischargeDate",
    //   ////orderBy: "code",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // }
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
