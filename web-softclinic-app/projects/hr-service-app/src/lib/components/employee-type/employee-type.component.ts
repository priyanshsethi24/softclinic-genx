import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  ResourceTranslationService,
} from "pck-general-components";
import { Router } from "@angular/router";
import { EmployeeTypeModel } from "../../models/employee-type-model";
import { EmployeeTypeService } from "../../services/employee-type-service";
import { SharedService } from "../../services/shared.service";
import { EmployeeService } from "../../services/employee-service";

@Component({
  selector: "hr-employee-type",
  templateUrl: "./employee-type.component.html",
  styleUrls: ["./employee-type.component.scss"],
})
export class EmployeeTypeComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Employee-Type-list";

  datasource = new MatTableDataSource<EmployeeTypeModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  employeeCategoryId: string = "";
  employeecategory: CommonDropdownModel[] = [];
  edit: string = "";
  constructor(
    private employeeTypeService: EmployeeTypeService,
    private router: Router,
    private sharedService: SharedService,
    private employeeService: EmployeeService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.employeeTypeService
            .getEmployeeTypes(filter, selectedId, this.employeeCategoryId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: EmployeeTypeModel) => {
                    //binding employeecategory
                    const employeecategory = this.employeecategory.find(
                      (x) => x.id === element.employeeCategoryId
                    );

                    if (employeecategory) {
                      element.employeeCategoryId = employeecategory.displayName;
                    }
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
            })
            .catch((reason) => {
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
    if (event.columnName === "employeeCategoryId") {
      if (selectedColumn) this.employeeCategoryId = selectedColumn.id;
      else this.employeeCategoryId = "";
    }

    this.tableComponent.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.employeecategory || current.employeecategory.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.employeeService.fetch_Enum("EmployeeCategorys"),
        ]).then(function (response: any) {
          current.employeecategory = response[0];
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
      title: "Common.Edit",
      // title: "Edit",
      //  title: this.edit = this.translationService.translate("Common.Edit"),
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
  // ngOnInit() { }

  create() {
    this.router.navigate(["hr/employee-type/create"]);
  }

  redirectToEdit(row: EmployeeTypeModel) {
    this.router.navigate(["hr/employee-type/edit", row.id]);
  }

  deleteItem(id: string) {
    this.employeeTypeService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
