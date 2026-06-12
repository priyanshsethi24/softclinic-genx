import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
  CommonMethod,
} from "pck-general-components";
import { Router } from "@angular/router";
import { EmployeeService } from "../../services/employee-service";

import { EmployeeModel } from "../../models/employee-model";
import { MatTableDataSource } from "@angular/material/table";
import { SharedService } from "../../services/shared.service";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { EmployeeDesignationService } from "../../services/employee-designation-service";
import { NewEmployeesDetailComponent } from "../new-employees/new-employees-detail.component";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { NewEmployeeModel } from "../../models/new-employee-model";

@Component({
  selector: "hr-employees",
  templateUrl: "./employees.component.html",
  styleUrls: ["./employees.component.scss"],
})
export class EmployeesComponent implements OnInit {
  @Input() tableListName: string = "Employees-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("NewEmployeemodalContent", { static: true })
  NewEmployeemodalContent: TemplateRef<any>;
  @ViewChild("NewEmployeesDetailComponent", { static: false })
  childEmployeeComponentDetail: NewEmployeesDetailComponent;
  item: EmployeeModel;
  modalReference: NgbModalRef;
  datasource = new MatTableDataSource<EmployeeModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  employeeGenderId: string = "";
  employeeGender: CommonDropdownModel[] = [];
  employeePrefix: CommonDropdownModel[] = [];
  employeeDepartment: CommonDropdownModel[] = [];
  employeePrefixId: string = "";

  employeeNationality: CommonDropdownModel[] = [];
  edit: string = "";
  employeeDesignation: CommonDropdownModel[] = [];
  isApiInProgress: boolean = false;
  isBasicTabVisible: boolean = false;
  isBankTabVisible: boolean = true;

  constructor(
    private employeeService: EmployeeService,
    public common: CommonMethod,
    private sharedService: SharedService,
    private employeeDesignationService: EmployeeDesignationService,
    private router: Router,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new EmployeeModel();
    }
    this.prepareDataSource();
  }
  // private prepareDataSource() {
  //   this.tableComponent.bind((filter) =>
  //     new Promise((resolve, reject) => {
  //       const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
  //       this.employeeService
  //         .getEmployeeMaster(filter, selectedId)
  //         .then((response: any) => {
  //           resolve(response);
  //         })
  //         .catch((reason) => {
  //           reject(reason);
  //         });
  //     })
  //   );
  // }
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
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.employeeService
            .getEmployeeMaster(
              filter,
              selectedId,
              this.employeeGenderId,
              this.employeePrefixId
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: EmployeeModel) => {
                    const employeegender = this.employeeGender.find(
                      (x) => x.id === element.gender
                    );

                    if (employeegender) {
                      element.employeeGender = employeegender.displayName;
                    }

                    const employeenationality = this.employeeNationality.find(
                      (x) => x.id === element.nationality
                    );

                    if (employeenationality) {
                      element.employeeNationality =
                        employeenationality.displayName;
                    }
                    const empprefix = this.employeePrefix.find(
                      (x) => x.id === element.prefix
                    );

                    if (empprefix) {
                      element.prefixnName = empprefix.displayName;
                      element.displayName =
                        empprefix.displayName + " " + element.displayName;
                    }
                    const employeedesignation = this.employeeDesignation.find(
                      (x) =>
                        x.id === element.employeeProfessionalDetail?.designation
                    );
                    if (employeedesignation) {
                      element.employeeDesignation =
                        employeedesignation.displayName;
                    }

                    element.employeeDepartmentCaptureArea.forEach(
                      (deptelement) => {
                        if (deptelement.departmentId) {
                          const employeedepartment =
                            this.employeeDepartment.find(
                              (x) => x.id === deptelement.departmentId
                            );
                          if (
                            employeedepartment &&
                            employeedepartment.displayName
                          ) {
                            if (element.employeeDepartment) {
                              element.employeeDepartment =
                                element.employeeDepartment +
                                "," +
                                employeedepartment.displayName;
                            } else {
                              element.employeeDepartment =
                                employeedepartment.displayName;
                            }
                          }
                        }
                      }
                    );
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
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
    );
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
    if (event.columnName === "employeeGender") {
      if (selectedColumn) this.employeeGenderId = selectedColumn.id;
      else this.employeeGenderId = "";
    }
    if (event.columnName === "prefix") {
      if (selectedColumn) this.employeePrefixId = selectedColumn.id;
      else this.employeeGenderId = "";
    }
    this.tableComponent.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.employeeGender ||
        current.employeeGender.length == 0 ||
        !current.employeeNationality ||
        current.employeeNationality.length == 0 ||
        !current.employeePrefix ||
        current.employeePrefix.length == 0
      ) {
        Promise.all<any>([
          this.sharedService.fetch_Enum_From_PatientService("Gender"),
          this.sharedService.fetctOdataNationalityList("", ""),
          this.sharedService.fetctOdataPatientPrefix("", ""),
          this.employeeDesignationService.fetchOdata("", ""),
          this.sharedService.fetchOdataDepartment("", ""),
        ]).then(function (response: any) {
          current.employeeGender = response[0];
          current.employeeNationality = response[1].value;
          current.employeePrefix = response[2].value;
          current.employeeDesignation = response[3].value;
          current.employeeDepartment = response[4].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Employee.QuickEdit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToQuickEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      // title: "Edit",
      title: "Employee.BasicEdit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];
  // ngOnInit() { }

  create() {
    this.item = new EmployeeModel(); ////this.router.navigate(["generalmaster/locations/create"]);
    this.Modalpopup();
  }

  createSalary() {
    this.isBasicTabVisible = true;
    this.isBankTabVisible = true;
    this.item = new EmployeeModel(); ////this.router.navigate(["generalmaster/locations/create"]);
    this.NewEmployeeModalpopup();
  }

  /*create() {
    this.router.navigate(["hr/employee/create"]);
  }*/

  redirectToEdit(row: EmployeeModel) {
    //this.router.navigate(["hr/employee/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  redirectToQuickEdit(row: NewEmployeeModel) {
    this.isBasicTabVisible = false;
    this.isBankTabVisible = false;
    this.item.id = row.id;
    this.NewEmployeeModalpopup();
  }
  deleteItem(id: string) {
    this.employeeService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }

  OnModalContentClose() {
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
  }

  NewEmployeeModalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.NewEmployeemodalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }
}
