import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { EmployeeDesignationModel } from "../../models/employee-designation-model";
import {
  TableActionColumn,
  TableColumn,
  CommonDropdownModel,
  TableComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { EmployeeDesignationService } from "../../services/employee-designation-service";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";

@Component({
  selector: "hr-employee-designation",
  templateUrl: "./employee-designation.component.html",
  styleUrls: ["./employee-designation.component.scss"],
})
export class EmployeeDesignationComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Employee-Designation-list";
  datasource = new MatTableDataSource<EmployeeDesignationModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedShortName: string = "";
  edit: string = "";

  constructor(
    private employeeDesignationService: EmployeeDesignationService,
    private router: Router,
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
          this.employeeDesignationService
            .getEmployeeDesignations(filter, selectedId, this.selectedShortName)
            .then((response: any) => {
              resolve(response);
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
    if (event.columnName === "designationShortName") {
      if (selectedColumn)
        this.selectedShortName = selectedColumn["designationShortName"];
      else this.selectedShortName = "";
    }
    this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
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
    this.router.navigate(["hr/employee-designation/create"]);
  }

  redirectToEdit(row: EmployeeDesignationModel) {
    this.router.navigate(["hr/employee-designation/edit", row.id]);
  }

  deleteItem(id: string) {
    this.employeeDesignationService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
