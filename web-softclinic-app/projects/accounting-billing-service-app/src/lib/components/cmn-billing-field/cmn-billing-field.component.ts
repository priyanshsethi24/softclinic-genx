import {
  Component,
  OnInit,
  EventEmitter,
  ViewChild,
  Output,
  Input,
  OnChanges,
  SimpleChanges,
  HostListener,
} from "@angular/core";
import {
  BillingModel,
  VisitType,
  StatusType,
} from "../../models/billing-model";
import { BillingListModel } from "../../models/billing-model";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { BillingService } from "../../services/billing-service";
import { PatientInfo } from "patient-service-app";
import {
  CommonDropdownModel,
  TableComponent,
  CommonMethod,
  MatSelectComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { AppointmentdetailModel } from "../../models/appointmentdetail-model";
import { Router, ActivatedRoute } from "@angular/router";
import { DatePipe } from "@angular/common";
import momentImported from "moment";
import jwt_decode from "jwt-decode";
import { L10nTranslationService } from "angular-l10n";

const moment = momentImported;

@Component({
  selector: "acc-cmn-billing-field",
  templateUrl: "./cmn-billing-field.component.html",
  styleUrls: ["./cmn-billing-field.component.scss"],
})
export class CmnBillingFieldComponent implements OnInit, OnChanges {
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("PreparedBy", { static: false }) public PreparedByComponent;
  MatSelectComponent;
  @ViewChild("ConsultentName", { static: false })
  public ConsultentNameComponent: MatSelectComponent;
  @ViewChild("StoreName", { static: false })
  public StoreNameComponent: MatSelectComponent;
  @ViewChild("invoiceType", { static: false })
  public InvoiceTypeComponent: MatSelectComponent;
  @ViewChild("statusType", { static: false })
  public StatusTypeComponent: MatSelectComponent;
  @ViewChild("visitType", { static: false })
  public VisitTypeComponent: MatSelectComponent;

  @Output() onGetdata = new EventEmitter<any>();
  @Output() onExportdata = new EventEmitter<any>();
  @Output() CallBackPatientInfo = new EventEmitter<any>();
  @Output() selectedfacilityid = new EventEmitter<any>();
  @Output() selectedstoreid = new EventEmitter<any>();
  @Output() Getvisittypedata = new EventEmitter<any>();
  @Output() selectedinvtype = new EventEmitter<any>();
  @Input() isVisitype: string = "1";
  @Input() isStatus: string = "1";
  @Input() isPharmacy: string = "";
  @Input() isPharmacy1: string = "";
  @Input() isConsultant: string = "1";
  @Input() isVisitTypeDataFilter: any = "";
  @Input() hideOrderNumber: boolean = false;
  item: BillingModel = new BillingModel();
  doctornamelist: BillingListModel = new BillingListModel();
  text: string = "BillingList";
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  selectedInvoice: string = "";
  shortName: string = "";
  public frmdt: any;
  public todt: any;
  public fid: string;
  public sid: string;
  public pid: string;
  public visittyp: string;
  public ststyp: string;
  public invType: string;
  public preparedbydata: string;
  public consultentdrdata: string;
  public consultentdata: string;
  ConsultentName: CommonDropdownModel[] = [];
  formGroup = new FormGroup({
    PatientName: new FormControl(null),
    FacilityName: new FormControl("", Validators.required),
    StoreName: new FormControl(""),
    PreparedBy: new FormControl(null),
    ConsultentName: new FormControl(null),
    FromDate: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required),
    VisitType: new FormControl(null),
    StatusType: new FormControl(null),
    invoiceType: new FormControl(null),
    orderNumber: new FormControl(null),  // Add this line
  });
  submitted = false;
  StatusTypeData: any = [];
  storeData: any = [];
  statusTypeData = StatusType;
  VisitTypeData: CommonDropdownModel[] = [];
  statusTypeenumData = [];
  visitTypeenumData = [];
  AppintmentData: AppointmentdetailModel[] = [];
  visitTypeData = VisitType;
  ganderdata: CommonDropdownModel[] = [];
  departmentdata: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  prefixTypeData: any = [];
  billingDashboardDto: any;
  item2: PatientInfo = new PatientInfo();
  OrderNoConfiugration: boolean = false;
  generalorderno: boolean = false;
  invoiceTypeData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  doctorData: CommonDropdownModel[] = [];

  constructor(private billingService: BillingService,
    private router: Router,
    private sharedService: SharedService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public translationService: L10nTranslationService
  ) {
    {
      this.statusTypeenumData = Object.keys(this.statusTypeData).filter(
        (f) => !isNaN(Number(f))
      );
      this.visitTypeenumData = Object.keys(this.visitTypeData).filter(
        (f) => !isNaN(Number(f))
      );
    }
  }
  onOrderNumberChange(event: any) {
    this.item.orderNumber = event?.value || event;
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isPharmacy'] && this.VisitTypeComponent) {
      this.filterVisitType();
    }
  }

  async ngOnInit(): Promise<void> {
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.item.userId = this.commonmethod.getTokenValue("UserId");

    this.selectedinvtype.emit("Pending");

    if (this.isConsultant != '1') {
      this.item.consultentdoctorname = '';
    }

    if (this.item.userId) {
      try {
        const response = await this.sharedService.getSystemSetting(this.item.userId);
        if (response) {
          this.item.fromDate = new Date();
          this.item.toDate = new Date();
          this.item.facilityId = response.facilityId;
          this.selectedfacilityid.emit(this.item.facilityId);
          this.item.storeId = response.storeId;
          this.selectedstoreid.emit(this.item.storeId);
          if (this.item.facilityId) {
            this.formGroup.controls["FacilityName"].setValue(this.item.facilityId, {
              emitEvent: false,
            });
          }
          if (this.item.storeId) {
            this.formGroup.controls["StoreName"].setValue(this.item.storeId, {
              emitEvent: false,
            });
          }

          if (this.item.facilityId) {
            const generalResult = await this.sharedService.getApplicationConfigurationList("facilityId eq " + this.item.facilityId, "showOrederNo");
            this.generalorderno = generalResult[0]?.ShowOrederNo;
            this.OrderNoConfiugration = this.generalorderno;
          }
        }
      } catch (error) {
        console.error('Error loading system settings:', error);
      }
    }

    this.getFacility();
    this.getStore();
    this.loadDoctorData();

    this.item.fromDate = new Date();
    this.item.toDate = new Date();

    this.sharedService
      .fetch_Enum_From_PatientService("ApplicableVisitType")
      .then((response: any) => {
        this.filterVisitType(response);
      });

    this.billingService.fetch_Enum("StatusType").then((response: any) => {
      this.StatusTypeData = response;
      if (this.StatusTypeComponent) {
        this.StatusTypeComponent.setDataSource(response);
        this.StatusTypeComponent.selected = response.find(
          (t) => t.id == "PendingforInvoice"
        ).displayName;
        this.item.statusType = this.StatusTypeComponent.selected;
        this.formGroup.controls["StatusType"].setValue(this.item.statusType, {
          emitEvent: false,
        });
      }
    });

    this.sharedService
      .fetch_Enum_From_Pharmacy_Invoice_Type("InvoiceType")
      .then((response: any) => {
        this.invoiceTypeData = response;
        this.item.invoiceType = "Pending";
        this.formGroup.controls["invoiceType"].setValue(this.item.invoiceType, {
          emitEvent: false,
        });
      });
  }


  loadDoctorData(): void {
    this.sharedService.geConsultingDoctorList().then((response: any) => {
      this.doctorData = response || [];
      var alldata = { id: "", name: "All", displayName: "All" };
      this.doctorData.unshift(alldata);
    }).catch(() => {
      this.doctorData = [{ id: "", name: "All", displayName: "All" }];
    });
  }

  // public getInvoice() {
  //   this.sharedService.fetch_Enum_From_Pharmacy_Invoice_Type("InvoiceType").then((response: any) => {
  //     this.invoiceTypeData = response;
  //     this.InvoiceTypeComponent.setDataSource(response);
  //     this.InvoiceTypeComponent.selected = response.find(i => i.id == "Pending").id;
  //     console.log(response)
  //   });
  // }

  selectChangeHandler(event) {
    this.item.facilityId = event;
    this.formGroup.controls["FacilityName"].setValue(event, { emitEvent: false });
  }
  selectStoreChangeHandler(event) {
    this.item.storeId = event;
    this.formGroup.controls["StoreName"].setValue(event, { emitEvent: false });
  }
  selectChangepreparedby(event) {
    this.item.preparedby = event;
  }
  selectChangeconsultentname(event) {
    this.item.consultentdoctorname = event?.id;
  }

  searchAppointment(event) {
    if (this.formGroup.invalid) {
      return;
    }
    this.submitted = true;
    this.IsValidDate(this.item.fromDate, "FromDate");
    this.IsValidDate(this.item.toDate, "ToDate");
    this.frmdt = event.fromDate;
    this.todt = event.toDate;
    this.fid = event.facilityId;
    this.sid = event.storeId;
    this.preparedbydata = event.consultentdoctorname;
    this.consultentdrdata = event.consultentdoctorname;
    this.pid = this.item2.patientId ? this.item2.patientId : "";
    //  this.pid = this.item.patientName ? event.patientId : "";
    this.visittyp = event.visitType;
    this.ststyp = this.isStatus == "1" ? event.statusType : "";
    this.invType = event.invoiceType;
    this.onGetdata.emit(this.item);
  }

  clearAppointment(event) {
    const facilityId = this.item.facilityId;
    const storeId = this.item.storeId
    this.item = new BillingModel();
    this.item.facilityId = facilityId;
    this.item.storeId = storeId;
    this.formGroup.controls["FacilityName"].setValue(facilityId ?? null, {
      emitEvent: false,
    });
    this.formGroup.controls["StoreName"].setValue(storeId ?? null, {
      emitEvent: false,
    });
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.item.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.item.toDate = datevalue;
    }
  }
  visitTypeChangeHandler(event: any) {
    this.item.visitType = event;
  }
  statusTypeChangeHandler(event: any) {
    this.item.statusType = event;
  }

  invoiceTypeChange(event: any) {
    this.item.invoiceType = event;
  }

  CallBackPatient(event) {
    this.item2 = event;
    this.CallBackPatientInfo.emit(event);
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "shortName") {
      if (selectedColumn) this.shortName = selectedColumn.name;
      else this.shortName = "";
    }
    if (event.columnName === "statusString") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
  }

  redirectToSettlement(row: AppointmentdetailModel) {
    if (row.isPartialSettlement === true || row.isSettlement === true) {
      this.router.navigate([
        "accounts/settlement/edit",
        row.settlementId,
        row.CrNo,
        row.appointmentId,
      ]);
    } else {
      this.router.navigate([
        "accounts/settlement/create",
        row.appointmentId,
        row.patientId,
        row.CrNo,
        row.visitNumber,
      ]);
    }
  }

  redirectToInvoice(row: AppointmentdetailModel) {
    this.router.navigate([
      "accounts/invoice/create",
      row.appointmentId,
      row.patientId,
      row.CrNo,
      row.visitNumber,
      row.visitType,
    ]);
  }

  redirectToCancellations(row: AppointmentdetailModel) {
    if (row.isInvoice === true) {
      this.router.navigate([
        "accounts/cancellation",
        row.appointmentId,
        row.patientId,
        row.CrNo,
        row.visitNumber,
        row.visitType,
        row.facilityId,
      ]);
    }
  }

  focusOutFunction(event, fcName) {
    if (event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }

  IsValidDate(inputDate, fcName) {
    try {
      if (inputDate) {
        var dateobj = moment(inputDate);
        if (dateobj.isValid() === false) {
          this.formGroup.controls[fcName].setErrors({ incorrect: true });
        } else {
          this.formGroup.controls[fcName].setErrors(null);
        }
      } else {
        this.formGroup.controls[fcName].setErrors({ required: true });
      }
    } catch {
      this.formGroup.controls[fcName].setErrors({ incorrect: true });
    }
  }

  getFacility(): Promise<void> {
    return new Promise((resolve) => {
      var facilityData = localStorage.getItem("allFacilities");
      if (facilityData != null || facilityData != undefined) {
        var data = JSON.parse(facilityData);
        this.facilityData = data.value;
        // this.FacilityNameComponent.setDataSource(data.value);
        resolve(data.value);
      } else {
        this.sharedService.getfacilitylist("", "").then((response: any) => {
          this.facilityData = response.value;

          if (response != null || response != undefined) {
            localStorage.setItem("allFacilities", JSON.stringify(response));
          }
          // this.FacilityNameComponent.setDataSource(response.value);
          //this.item.facilityId = response.value[0].id;
          resolve(response.value);
        });
      }
    });
  }

  getStore(): Promise<void> {
    return new Promise((resolve) => {
      var storeData = localStorage.getItem(
        this.translationService.translate("LocalStorageConstant.StoreMaster")
      );
      if (storeData != null || storeData != undefined) {
        var data = JSON.parse(storeData);
        if (this.StoreNameComponent) {
          this.StoreNameComponent.setDataSource(data.value);
        }
        this.storeData = data.value;
        resolve(data.value);
      } else {
        this.sharedService.getStoreList("", "").then((response: any) => {
          if (this.StoreNameComponent) {
            this.StoreNameComponent.setDataSource(response.value);
          }
          this.storeData = response.value;
          resolve(response.value);
        });
      }
    });
  }

  ExportCSV(event) {
    this.onExportdata.emit(this.item);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Ctrl+S: Save/Search
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.searchAppointment(this.item);
      return;
    }

    // Alt+Shift+X: Cancel/Clear
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.clearAppointment(this.item);
      return;
    }

    // Escape: Close/Clear
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.clearAppointment(this.item);
      return;
    }
  }

  filterVisitType(response?: any) {
    if (!response && !this.VisitTypeData.length) return;
    const data = response || this.VisitTypeData;

    if (this.isPharmacy && this.isPharmacy !== "1") {
      this.VisitTypeData = data.filter(x => x.id === this.isPharmacy);
    } else {
      this.VisitTypeData = data;
    }

    if (this.VisitTypeComponent) {
      this.VisitTypeComponent.setDataSource(this.VisitTypeData);
      if (this.isPharmacy && this.isPharmacy !== "1") {
        this.VisitTypeComponent.selected = this.isPharmacy;
        this.item.visitType = this.isPharmacy;
        this.formGroup.controls["VisitType"].setValue(this.item.visitType, {
          emitEvent: false,
        });
      } else {
        const allOption = data.find((t) => t.id == "ALL");
        if (allOption) {
          this.VisitTypeComponent.selected = allOption.id;
          this.item.visitType = allOption.id;
          this.formGroup.controls["VisitType"].setValue(this.item.visitType, {
            emitEvent: false,
          });
        }
      }
    } else {
      if (this.isPharmacy && this.isPharmacy !== "1") {
        this.item.visitType = this.isPharmacy;
        this.formGroup.controls["VisitType"].setValue(this.item.visitType, {
          emitEvent: false,
        });
      } else {
        const allOption = data.find((t) => t.id == "ALL");
        if (allOption) {
          this.item.visitType = allOption.id;
          this.formGroup.controls["VisitType"].setValue(this.item.visitType, {
            emitEvent: false,
          });
        }
      }
    }

    if (this.VisitTypeData.length > 0 && this.isVisitTypeDataFilter === 1) {
      const exclude = ['LABORATORY', 'EMERGENCY', 'PHARMACY'];

      this.VisitTypeData = this.VisitTypeData.filter(x => !exclude.includes(x.id));
    }

    this.Getvisittypedata.emit(this.VisitTypeData);
  }

  // getPreparedby(): Promise<void> {
  //   return new Promise((resolve) => {
  //     this.sharedService.geConsultingDoctorList().then((response: any) => {
  //       this.PreparedByComponent.setDataSource(response);
  //       this.ConsultentNameComponent.setDataSource(response);
  //       this.ConsultentName = response;
  //       //this.item.preparedby = response[0].id;
  //       resolve(response);
  //     });
  //   });
  // }
}
