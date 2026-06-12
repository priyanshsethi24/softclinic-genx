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
  selector: "ipd-ward-wise-bed-information-list",
  templateUrl: "./ward-wise-bed-information-list.component.html",
  styleUrls: ["./ward-wise-bed-information-list.component.css"],
})
export class WardWiseBedInformationListComponent implements OnInit {
  @Input() tableListName: string = "Ward-Wise-Bed-Information-List-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("Doctor") public doctorDataComponent: MatSelectComponent;
  wardData: CommonDropdownModel[] = [];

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
  wardId: string = "ALL";
  visittype: string = "WardWiseList";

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
  ) {}

  ngOnInit(): void {
    this.fromDate = new Date();
    this.toDate = new Date();
    // Default values must be patched into reactive controls.
    this.formGroup.patchValue(
      {
        FromDate: this.fromDate,
        ToDate: this.toDate,
        wardId: this.wardId,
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
  }

  onWardSelection(event) {
    this.wardId = event;
    this.formGroup.controls["wardId"].setValue(event, { emitEvent: false });
  }

  search() {
    if (this.wardId == undefined || this.wardId == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("AdmissionList.Ward")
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
      const wardParam = this.wardId === "ALL" ? "" : this.wardId;
      this.sharedservice
        .WardWiseBedInformationList(filter, wardParam)
        .then((response) => {
          response.body.forEach((e) => {
            e.admissionDate = this.datepipe.transform(
              new Date(Date.parse(e.admissionDate)),
              this.commonmethod.datepipeFormat
            );
            e.admissionStatus =
              e.admissionStatus.charAt(0).toUpperCase() +
              e.admissionStatus.slice(1).toLowerCase();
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
      "WardWiseBedInformationList"
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "WardWiseBedInformationList.AdmissionNumber",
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
      ////orderBy: "code",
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
      label: "AdmissionList.AdmissionDate",
      name: "admissionDate",
      ////   orderBy: "code",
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
      label: "WardWiseBedInformationList.BedGender",
      name: "gender",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "WardWiseBedInformationList.BedType",
      name: "bedTypeName",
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
