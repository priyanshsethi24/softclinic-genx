import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonMethod,
  MatSelectComponent,
  TableComponent,
  Filter,
  CommonDropdownModel,
  CsvExportService,
  TableColumn,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";

import { patOsFilter, patientOsList } from "../../models/patientOS-model";
import { BillingService } from "../../services/billing-service";
import { elementAt, filter } from "rxjs/operators";
import { DatePipe, DecimalPipe } from "@angular/common";
import { SharedService } from "../../services/shared.service";
import { CmnBillingFieldComponent } from "../cmn-billing-field/cmn-billing-field.component";
import { faUnderline } from "@fortawesome/free-solid-svg-icons";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { HttpResponse } from "@angular/common/http";
import moment from "moment";

@Component({
  selector: "acc-patient-os",
  templateUrl: "./patient-os.component.html",
  styleUrls: ["./patient-os.component.scss"],
})
export class PatientOsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("cmnbill", { static: true }) cmnbill: CmnBillingFieldComponent;
  @ViewChild("StoreName", { static: false })
  public StoreNameComponent: MatSelectComponent;
  @ViewChild("facilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  dataSource: patientOsList[];
  @Input() tableListName: string = "Patient-OS-list";
  item: patOsFilter = new patOsFilter();

  organizationId: string = "";
  fromDate: string = "";
  toDate: string = "";
  patientId: string = "";
  visitType: string = "";
  doctorId: string = "";
  VisitTypeData: any = [];
  storeData: any = [];
  facilityId: any = [];
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedinoviceCodeId: string = "";
  selectedvisitNoId: string = "";

  formGroup = new FormGroup({
    FacilityName: new FormControl(""),
    StoreName: new FormControl(""),
    FromDate: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required),
    VisitType: new FormControl(""),
    PatientName: new FormControl(null),
    DoctorName: new FormControl(""),
    ConsultentName: new FormControl(""),
    // admissionDate: new FormControl(""),
    VisitEntry: new FormControl(""),
  });

  constructor(
    public commonmethod: CommonMethod,
    private router: Router,
    private billingService: BillingService,
    private datepipe: DatePipe,
    private sharedservice: SharedService,
    private csvexportservice: CsvExportService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit(): void {
    const staticDate = new Date("2016-01-01");
    this.item.fromDate = new Date().toDateString();
    this.item.toDate = new Date().toDateString();

    this.bindPatOs();
    this.sharedservice
      .fetch_Enum_From_PatientService("ApplicableVisitTypeData")
      .then((response: any) => {
        this.VisitTypeData = response;
      });
    this.sharedservice.getStoreList("", "").then((response: any) => {
      this.storeData = response.value;
    });

    this.getFacility();

    this.formGroup.controls["FromDate"].setValue("01/01/2026");
    this.formGroup.controls["ToDate"].setValue(moment().format("DD/MM/YYYY"));
  }

  visitTypeChangeHandler(event: any) {
    this.item.visitType = event;
  }

  selectStoreChangeHandler(event) {
    this.item.storeId = event;
  }

  selectChangeHandler(event) {
    this.item.facilityId = event;
  }

  search(event) {
    if (
      this.item.visitType == undefined ||
      this.item.visitType == null ||
      this.item.visitType == ""
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PatientOrder.VisitTypeValidation"),
      );
      return;
    }

    SwalLoaderUtility.showLoader();

    this.fromDate = new Date(event.fromDate).toDateString();
    this.toDate = new Date(event.toDate).toDateString();
    this.visitType = event.visitType;
    this.storeData = event.storeData;
    this.facilityId = event.facilityId;

    this.tableComponent
      .refresh()
      .then(() => {
        SwalLoaderUtility.hideLoader();
      })
      .catch((error) => {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Failed to fetch data. Please try again later.",
        });
        console.error("Error fetching data:", error);
      });
  }

  // onDateChange(datevalue, fieldName) {
  //   if (fieldName === 'FromDate')
  //     this.item.fromDate = datevalue;
  //   else if(fieldName === 'ToDate') {
  //     this.item.toDate = datevalue;
  //   }
  // }

  onDateChange(datevalue, fieldName) {
    const formattedDate = new Date(datevalue).toISOString().split("T")[0]; // Format as 'YYYY-MM-DD'
    if (fieldName === "FromDate") this.item.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.item.toDate = datevalue;
    }
  }

  getFacility(): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice.getfacilitylist("", "").then((response: any) => {
        if (this.FacilityNameComponent) {
          this.FacilityNameComponent.setDataSource(response.value);
        }
        if (response.value?.length > 0) {
          this.item.facilityId = response.value[0].id;
          this.formGroup.patchValue(
            { FacilityName: this.item.facilityId },
            { emitEvent: false },
          );
        }

        resolve(response.value);
      });
    });
  }
  getStore(): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice.getStoreList("", "").then((response: any) => {
        if (this.StoreNameComponent) {
          this.StoreNameComponent.setDataSource(response.value);
        }
        if (!this.formGroup.controls["StoreName"].value && this.item.storeId) {
          this.formGroup.patchValue(
            { StoreName: this.item.storeId },
            { emitEvent: false },
          );
        }
        resolve(response.value);
      });
      this.sharedservice.geConsultingDoctorList();
    });
  }

  private ProcessDataMapping(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      // const selectedId = this.selectedCodeId ? this.selectedCodeId : "";

      // if(this.fromDate === '' && this.toDate === '') {
      //   this.fromDate = new Date('2016-01-01').toDateString();
      //   this.toDate = new Date().toDateString();
      //   this.item.fromDate = this.fromDate;
      //   this.item.toDate = this.toDate;
      // }

      const frmdt = this.datepipe.transform(this.fromDate, "yyyy-MM-dd");
      const todt = this.datepipe.transform(this.toDate, "yyyy-MM-dd");

      this.billingService
        .getPatientOS(filter, frmdt, todt, this.visitType)
        .then((response) => {
          response.body.forEach((e) => {
            e.billDate = this.datepipe.transform(
              new Date(Date.parse(e.billDate)),
              this.commonmethod.datepipeFormat,
            );
          });

          resolve(response);
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }

  private bindPatOs() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          SwalLoaderUtility.showLoader();
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              SwalLoaderUtility.hideLoader();

              resolve(response);
            })
            .catch((error) => {
              SwalLoaderUtility.hideLoader();
              reject(error);
            });
        }),
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "PatientOutStanding.PatientCrNo",
      name: "crNo",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.OpBillNo",
      name: "billNo",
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
      label: "Visit.VisitType",
      name: "visitType",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.BillDate",
      name: "billDate",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.AdmId",
      name: "admissionId",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AdmissionList.MobileNo",
      name: "mobileNo",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.DoctorName",
      name: "doctorName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.AdmSts",
      name: "admissionStatus",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.AdmDt",
      name: "admissionDate",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.DschDt",
      name: "disChargeDate",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.BedNo",
      name: "bedNo",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.PatientClass",
      name: "patientClass",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.Organization",
      name: "organizationName",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.TrnAmt",
      name: "transactionAmount",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.BillAmt",
      name: "billedAmount",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.UnBillAmt",
      name: "unBilledAmount",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.SeteleAmt",
      name: "settledAmount",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.ConcAmt",
      name: "discountAmount",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Billing.UnSeteledAmt",
      name: "unSettledAmount",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  // ExportCSV(event: any) {
  //   var filter = new Filter();
  //   filter.page = 1;
  //   filter.perPage = this.tableComponent.totalCount;

  //   const fetchData = async () => {
  //     try {
  //       const response = await this.ProcessDataMapping(filter);
  //       this.csvexportservice.exportFileData(this.infodetailColumns, response.body);
  //     } catch(error) {
  //       console.error('Error fetching data:', error);
  //     }
  //   };

  //   fetchData();
  // }

  async ExportCSV(event: any) {
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    const response = await this.ProcessDataMapping(filter);
    this.csvexportservice.exportFileData(
      this.infodetailColumns,
      response.body,
      "",
      "Patient OutStanding Report",
    );
  }

  // exportToCSV(event: any) {
  //   const filter = new Filter();
  //   filter.page = 1;
  //   filter.perPage = this.tableComponent.totalCount;

  //   this.ProcessDataMapping(filter)
  //     .then((response: any) => {
  //     this.csvexportservice.exportFileData(this.infodetailColumns, response.body);
  //   });
  // }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "patientName") {
      if (selectedColumn) this.patientId = selectedColumn.id;
      else this.patientId = "";
    }
    if (event.columnName === "organizationName") {
      if (selectedColumn) this.organizationId = selectedColumn.id;
      else this.organizationId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.doctorId = selectedColumn.id;
      else this.doctorId = "";
    }

    this.tableComponent.refresh();
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.search(this.item);
    } else if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }
}
