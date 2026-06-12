import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  CommonMethod,
  CsvExportService,
  Filter,
  MatSelectComponent,
  CommonDropdownModel,
  TableComponent,
  TableColumn,
  InlineEditableTableComponent,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  patLedFilter,
  patientledgerList,
} from "../../models/patientledger-model";
import { PatientInfo, PatregiModel } from "patient-service-app";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { SharedService } from "../../services/shared.service";
import { BillingService } from "../../services/billing-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { Router } from "@angular/router";
import { DatePipe } from "@angular/common";
import { MatTableDataSource } from "@angular/material/table";
import { MatRadioChange } from "@angular/material/radio";
import { NgxSpinnerComponent, NgxSpinnerService } from "ngx-spinner";

@Component({
  selector: "acc-patientledger",
  templateUrl: "./patientledger.component.html",
  styleUrls: ["./patientledger.component.scss"],
})
export class PatientledgerComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("refundModal", { static: true }) refundModal: TemplateRef<any>;
  @ViewChild("refundModalTable", { static: true })
  private refundModalTable: TableComponent;
  @ViewChild("advanceDepositModal", { static: true })
  advanceDepositModal: TemplateRef<any>;
  @ViewChild("invoiceModal", { static: true }) invoiceModal: TemplateRef<any>;
  @ViewChild("invoiceModalTable", { static: true })
  private invoiceModalTable: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  @Input() tableListName: string = "Patient-Ledger-list";

  // dataSource: patientledgerList[];
  datasource = new MatTableDataSource<patientledgerList>([]);
  actionColumnsList: any[] = [];
  // datasource = new MatTableDataSource<patientledgerList>([]);
  title: string;
  item: patientledgerList = new patientledgerList();
  item2: PatientInfo = new PatientInfo();
  item3: patLedFilter = new patLedFilter();
  text: string = " ";
  patregiModel: PatregiModel = new PatregiModel();
  modalReference: NgbModalRef;
  VisitTypeData: any = [];
  VisitTypeNumber: any = [];
  selectedvisitNoId: string = "";
  isDisabled: boolean = false;
  showBillingStatus: boolean = false;
  visitType: string = "OUTPATIENT";
  NOvalue: string = "";
  BilledType: string = "Billed";
  visitNumberLabel = "Visit Number";
  patientId: any;
  isNoDisabled = false;
  visitNumber: any;

  formGroup = new FormGroup({
    VisitType: new FormControl("OUTPATIENT"),
    VisitEntry: new FormControl(),
  });

  constructor(
    public commonmethod: CommonMethod,
    public common: CommonMethod,
    private sharedservice: SharedService,
    private router: Router,
    private billingService: BillingService,
    private datepipe: DatePipe,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.sharedservice
      .fetch_Enum_From_PatientService("VisitTypeData")
      .then((response: any) => {
        this.VisitTypeData = response;
      });

    this.visittypenumber();
    // this.getTableData();
    this.bindPatOs();
  }

  private bindPatOs() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          SwalLoaderUtility.showLoader();
          this.spinner.show("patientledger");
          this.ProcessDataMapping(filter)
            .then((response: any) => {
              SwalLoaderUtility.hideLoader();
              this.spinner.hide("patientledger");
              resolve(response);
            })
            .catch((error) => {
              SwalLoaderUtility.hideLoader();
              this.spinner.hide("patientledger");
              reject(error);
            });
        })
    );
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      this.billingService
        .getPatientLedger2(
          filter,
          this.patientId,
          this.visitType,
          this.visitNumber,
          this.BilledType
        )
        .then((response) => {
          console.log("Response from getPatientLedger:", response);
          response.body.forEach((e) => {
            e.invoiceDate = this.datepipe.transform(
              new Date(Date.parse(e.invoiceDate)),
              this.commonmethod.datepipeFormat
            );
          });
          resolve(response);
        })
        .catch((reason) => {
          console.error("Error during API call:", reason);
          reject(reason);
        });
    });
  }

  refundModalOpen() {
    // this.visitType = this.formGroup.controls['VisitType'].value;
    this.item = new patientledgerList();
    this.RefundModalpopup();
  }

  advanceDepositModalOpen() {
    // Assuming this method fetches the necessary data
    // this.billingService.getPatientLedger1()
    //   .then((response: any) => {
    //     this.item = response.body; // Assuming response.body contains the data
    //     // Open the modal after fetching the data
    //     this.modalReference = this.common.OpenNgbModal(this.advanceDepositModal, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    //     this.modalReference.result.then(() => { }, (resolve) => { });
    //   })
    //   .catch((error) => {
    //     console.error('Error fetching data:', error);
    //     // Handle error appropriately, e.g., show error message to the user
    //   });

    this.modalReference = this.common.OpenNgbModal(
      this.advanceDepositModal,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  visittypenumber() {
    this.sharedservice
      .visittypenumber(this.visitType, this.patientId)
      .then((response: any) => {
        this.VisitTypeNumber = response.body;
        console.log("visitnumber", this.VisitTypeNumber);
      });
  }

  admissiontypenumber() {
    this.sharedservice
      .admissiontypenumber(this.patientId)
      .then((Response: any) => {
        this.VisitTypeNumber = Response.body;
        console.log("visitnumber", this.VisitTypeNumber);
      });
  }

  invoiceModalOpen() {
    this.item = new patientledgerList();
    this.InvoiceModalpopup();
  }

  RefundModalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.refundModal,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  AdvanceDepositModalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.advanceDepositModal,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }
  InvoiceModalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.invoiceModal,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  OnRefundModalClose() {
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
  }
  OnAdvanceDepositModalClose() {
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
  }
  OnInvoiceModalClose() {
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
  }

  CallBackGetSelectPatientId(event) {
    this.patientId = event;
    this.VisitTypeNumber = [];
    this.formGroup.controls["VisitEntry"].setValue("");
    this.visitNumber = "";

    if (this.visitType == "OUTPATIENT") {
      this.visittypenumber();
    } else {
      this.admissiontypenumber();
    }
  }

  CallBackPatientInfo(event) {
    // this.item = event;
    this.item2 = event;

    console.log("CallBackPatientInfo", event);
  }

  clearSelection() {
    this.item.patientId = "";
  }

  SearchButton(event: any) {
    if (this.patientId == undefined || this.patientId == null) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PatientOrder.PatientValidation")
      );
    }

    if (this.NOvalue != "No") {
      if (this.visitType === "INPATIENT") {
        if (
          this.visitNumber == undefined ||
          this.visitNumber == null ||
          this.visitNumber == ""
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate(
              "PatientOrder.AdmissionValidation"
            )
          );
          return;
        }
      } else {
        if (
          this.visitNumber == undefined ||
          this.visitNumber == null ||
          this.visitNumber == ""
        ) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("PatientOrder.visitValidation")
          );
          return;
        }
      }
    }

    this.tableComponent.refresh();
  }

  visitTypeChangeHandler(event: any) {
    this.visitType = event;

    this.VisitTypeNumber = [];
    this.formGroup.controls["VisitEntry"].setValue("");

    if (this.visitType === "INPATIENT") {
      this.visitNumberLabel = "Admission No";
      this.isNoDisabled = true;
      this.showBillingStatus = true;
      this.visitNumber = "";
      this.admissiontypenumber();
    } else {
      this.visitNumberLabel = "Visit Number";
      this.isNoDisabled = false;
      this.showBillingStatus = false;
      this.visitNumber = "";
      this.visittypenumber();
    }
  }

  onRadioChangeButtton(event) {
    if (
      this.visitNumber == undefined ||
      this.visitNumber == null ||
      this.visitNumber == ""
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PatientOrder.AdmissionValidation")
      );
      return;
    }

    if (event.value === "Billed") {
      this.BilledType = "";
      this.BilledType = "Billed";
      this.tableComponent.refresh();
    } else {
      this.BilledType = "";
      this.BilledType = "UnBilled";
      this.tableComponent.refresh();
    }
  }

  onRadioChange(event) {
    this.isDisabled = event.value === "No";
    if (event.value === "No") {
      this.formGroup.controls["VisitEntry"].disable();
      this.formGroup.controls["VisitType"].setValue("OUTPATIENT");
      this.visitType = "OUTPATIENT";
      this.visitNumberLabel = "Visit Number";

      this.VisitTypeNumber = [];
      this.formGroup.controls["VisitEntry"].setValue("");
      this.NOvalue = event.value;
      this.visitNumber = "";

      this.admissiontypenumber();
    } else {
      this.formGroup.controls["VisitEntry"].enable();
      this.NOvalue = event.value;
      this.visittypenumber();
    }
  }

  visitNumberChangeHandler(event: any) {
    if (this.visitType === "OUTPATIENT") {
      if (event && event.visitNumberFormatted) {
        const visitNumberParts = event.visitNumberFormatted.split("(");
        this.visitNumber =
          visitNumberParts.length > 0 ? visitNumberParts[0].trim() : "";
      } else {
        this.visitNumber = "";
      }
    } else {
      if (event && event.visitNumberFormatted) {
        const visitNumberParts = event.id;
        this.visitNumber = visitNumberParts;
      } else {
        this.visitNumber = "";
      }
    }
  }

  clearData() {
    this.patientId = "";
    this.visitNumber = "";
    this.formGroup.controls["VisitEntry"].setValue(null);
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.SearchButton(event);
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.clearData();
    }
  }
}
