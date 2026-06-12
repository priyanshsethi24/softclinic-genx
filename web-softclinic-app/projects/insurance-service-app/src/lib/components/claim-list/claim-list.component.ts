import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { InsuranceRegistrationService } from "../../services/insurance-registration.service";
import { SafeDateFormatter } from "common-service-app";
import { DatePipe } from "@angular/common";
import { SharedService } from "../../services/shared.service";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";
import { SearchModel } from "../../models/insurance-application-model";
import { FormControl, FormGroup } from "@angular/forms";
import moment from "moment";

@Component({
  selector: "ins-claim-list",
  templateUrl: "./claim-list.component.html",
  styleUrls: ["./claim-list.component.scss"],
})
export class ClaimListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Insurance-Claim-list";

  datasource = new MatTableDataSource<any>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  wardData: any;
  orgData: any;
  patientData: any;
  bedData: CommonDropdownModel[] = [];

  public frmdt: string = "";
  public todt: string = "";
  itemSearch: SearchModel = new SearchModel();
  formGroup = new FormGroup({
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
  });

  constructor(
    public common: CommonMethod,
    private insuranceRegistrationService: InsuranceRegistrationService,
    public datepipe: DatePipe,
    private sharedService: SharedService,
    private router: Router
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.searchRegistration(event);
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.clearAll();
    }
  }

  ngOnInit(): void {
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();

    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;

          this.itemSearch.fromDate = moment(this.itemSearch.fromDate);
          this.itemSearch.toDate = moment(this.itemSearch.toDate);
          this.frmdt = new Date(this.itemSearch.fromDate).toDateString();
          this.todt = new Date(this.itemSearch.toDate).toDateString();

          this.insuranceRegistrationService
            .getApplicatedInsuranceRegistration(
              filter,
              selectedId,
              false,
              true,
              this.frmdt,
              this.todt
            )
            .then((response: any) => {
              var patientids = response.body.map((k) => k.patientId);
              this.BindMasterData(patientids)
                .then(() => {
                  response.body.forEach((element: any) => {
                    element.admissionDate = SafeDateFormatter.format(
                      this.datepipe,
                      element.admissionDate,
                      this.common.datepipeFormat
                    );
                    element.wardName = this.wardData.find(
                      (x) => x.id === element.wardId
                    )?.displayName;
                    element.bedName = this.bedData.find(
                      (x) => x.id === element.bedId
                    )?.displayName;
                    element.organizationName = this.orgData.find(
                      (x) => x.id === element.organizationId
                    )?.displayName;
                    element.patientName = this.patientData.find(
                      (x) => x.id === element.patientId
                    )?.displayName;
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
            });
        })
    );
  }

  searchRegistration(event) {
    this.tableComponent.refresh();
  }

  clearAll() {
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();

    this.tableComponent.refresh();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.itemSearch.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.itemSearch.toDate = datevalue;
    }
  }

  private BindMasterData(patientIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getLocationListExpan(
          "locationtypeId  eq 'WARD'",
          "id,name,displayName",
          false,
          "locationHierarchy"
        ),
        this.sharedService.getBedMasterData("", ""),
        this.sharedService.getorganizations("", ""),
        this.sharedService.getPatientListDist(patientIds),
      ]).then(function (response: any) {
        current.wardData = response[0].value;
        current.bedData = response[1].value;
        current.orgData = response[2].value;
        current.patientData = response[3];
        resolve();
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code" || event.columnName === "crNo") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Claim.RegisterClaim",
      click: (row: any) => {
        this.redirectToClaimDetails(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToClaimDetails(row: any) {
    this.router.navigate([
      `/insurance/claim-details/${row.id}/${row.patientId}/${row.admissionId}/${row.organizationId}/${row.facilityId}`,
    ]);
  }
}
