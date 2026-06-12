import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  TableActionColumn,
  TableComponent,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { ClinicModel } from "../../../models/clinic-model";
import { ClinicService } from "../../../services/clinic-service";
import { SharedService } from "../../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";

@Component({
  selector: "psa-clinic",
  templateUrl: "./clinic.component.html",
  styleUrls: ["./clinic.component.scss"],
})
export class ClinicComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Clinic";
  datasource = new MatTableDataSource<ClinicModel>([]);

  edit: string = "";
  delete: string = "";
  print: string = "";
  public filterUrl: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedFacilityId: string = "";
  selectedClinicId: string = "";
  selectedDepartmentId: string = "";

  FacilityData: CommonDropdownModel[] = [];
  ClinicData: CommonDropdownModel[] = [];
  DepartmentData: CommonDropdownModel[] = [];
  private isApiInProgress: boolean = false;

  constructor(
    private router: Router,
    private sharedservice: SharedService,
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
    private clinicService: ClinicService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'A') {
      event.preventDefault();
      this.create();
    }
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedFacilityId
            ? this.selectedFacilityId
            : this.selectedDepartmentId
            ? this.selectedDepartmentId
            : this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedClinicId;
          this.clinicService
            .getClinicPageList(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ClinicModel) => {
                    const facilityData = this.FacilityData.find(
                      (x) => x.id === element.facilityId
                    );
                    if (facilityData) {
                      element.facilityName = facilityData.displayName;
                    }

                    const clinicData = this.ClinicData.find(
                      (x) => x.id === element.clinicId
                    );
                    if (clinicData) {
                      element.clinicName = clinicData.displayName;
                    }

                    const departmentData = this.DepartmentData.find(
                      (x) => x.id === element.departmentId
                    );
                    if (departmentData) {
                      element.departmentName = departmentData.displayName;
                    }
                  });
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  resolve(response);
                })
                .catch((reason) => {
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  reject(reason);
                });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.FacilityData ||
        current.FacilityData.length == 0 ||
        !current.ClinicData ||
        current.ClinicData.length == 0 ||
        !current.DepartmentData ||
        current.DepartmentData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getFacilityList("", ""),
          this.sharedservice.getClinicList(
            "locationtypeId  eq 'CLINIC'",
            "",
            false
          ),
          this.sharedservice.getDepartmentList("", ""),
        ]).then(function (response: any) {
          current.FacilityData = response[0].value;
          current.ClinicData = response[1].value;
          current.DepartmentData = response[2].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "facilityName") {
      if (selectedColumn) this.selectedFacilityId = selectedColumn.id;
      else this.selectedFacilityId = "";
    }
    if (event.columnName === "department") {
      if (selectedColumn) this.selectedDepartmentId = selectedColumn.id;
      else this.selectedDepartmentId = "";
    }
    if (event.columnName === "clinicName") {
      if (selectedColumn) this.selectedClinicId = selectedColumn.id;
      else this.selectedClinicId = "";
    }

    this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  create() {
    this.router.navigate(["appointment/clinic/create"]);
  }

  redirectToEdit(row: ClinicModel) {
    this.router.navigate(["appointment/clinic/edit", row.id]);
  }

  deleteItem(id: string) {
    this.clinicService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
