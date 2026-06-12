import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { ReportSearchModel } from "../../models/insurance-register-report-model";
import { InsuranceRegistrationService } from "../../services/insurance-registration.service";
import { SafeDateFormatter } from "common-service-app";
import moment from "moment";
import { SharedService } from "../../services/shared.service";
import { DatePipe } from "@angular/common";

@Component({
  selector: "ins-insurance-register",
  templateUrl: "./insurance-register.component.html",
  styleUrls: ["./insurance-register.component.scss"],
})
export class InsuranceRegisterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Insurance-Register-list";
  itemSearch: ReportSearchModel = new ReportSearchModel();

  formGroup = new FormGroup({
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
  });
  public frmdt: string = "";
  public todt: string = "";
  orgData: any;
  patientData: any;
  admissionData: any;

  constructor(
    public common: CommonMethod,
    private insuranceRegistrationService: InsuranceRegistrationService,
    private sharedService: SharedService,
    public datepipe: DatePipe,
    private csvexportservice: CsvExportService
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.searchRegistration(event);
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.clearAll();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }

  ngOnInit(): void {
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();
    this.itemSearch.reportType = "RegisterdButNotApplied";

    this.prepareDataSource();
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body
      );
    });
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        })
    );
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      this.itemSearch.fromDate = moment(this.itemSearch.fromDate);
      this.itemSearch.toDate = moment(this.itemSearch.toDate);

      this.frmdt = new Date(this.itemSearch.fromDate).toDateString();
      this.todt = new Date(this.itemSearch.toDate).toDateString();

      this.insuranceRegistrationService
        .getInsuranceReport(
          filter,
          this.frmdt,
          this.todt,
          this.itemSearch.reportType
        )
        .then((response: any) => {
          var patientids = response.body.map((k) => k.patientId);
          var admissionIds = response.body.map((k) => k.admissionId);
          if (response.body.length > 0) {
            this.BindMasterData(patientids, admissionIds)
              .then(() => {
                response.body.forEach((element: any) => {
                  element.admissionDate = SafeDateFormatter.format(
                    this.datepipe,
                    element.admissionDate,
                    this.common.datepipeFormat
                  );
                  element.organizationName = this.orgData.find(
                    (x) => x.id === element.organizationId
                  )?.displayName;
                  element.patientName = this.patientData.find(
                    (x) => x.id === element.patientId
                  )?.displayName;
                  element.admissionCode = this.admissionData.find(
                    (x) => x.id === element.admissionId
                  )?.code;
                });
                resolve(response);
              })
              .catch((reason) => {
                reject(reason);
              });
          } else {
            resolve(response);
          }
        });
    });
  }

  private BindMasterData(patientIds: any, admissionIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getorganizations("", ""),
        this.sharedService.getPatientListDist(patientIds),
        this.sharedService.getDirectAdmissionData(
          "id in(" + admissionIds + ")",
          "id,name,displayName,code"
        ),
      ]).then(function (response: any) {
        current.orgData = response[0].value;
        current.patientData = response[1];
        current.admissionData = response[2].value;
        resolve();
      });
    });
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.itemSearch.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.itemSearch.toDate = datevalue;
    }
  }

  radioChange(val) {
    this.itemSearch.reportType = val;
  }

  searchRegistration(event) {
    console.log("search model ", this.itemSearch);

    this.tableComponent.refresh();
  }

  clearAll() {
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();

    this.tableComponent.refresh();
  }

  onFilterSelect(event: any) {
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "InsuranceRegister.CRNO",
      name: "crNo",
      orderBy: "crNo",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "InsuranceRegister.AdmissionNo",
      name: "admissionCode",
      orderBy: "admissionCode",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "patientName",
      orderBy: "patientName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "InsuranceRegister.OrganizationName",
      name: "organizationName",
      orderBy: "organizationName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "InsuranceRegister.AdmissionDate",
      name: "admissionDate",
      orderBy: "admissionDate",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "InsuranceRegister.Amount",
      name: "amount",
      orderBy: "amount",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
  ];
}
