import { HrRestService } from "./../../services/base/hr-rest-service";

import {
  Component,
  OnInit,
  Input,
  EventEmitter,
  Output,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  TableComponent,
  TableActionColumn,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { EmployeeService } from "../../services/employee-service";
import { EmployeeDependentDetail } from "../../models/employee-dependent-detail";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "hr-employee-dependent-table",
  templateUrl: "./employee-dependent-table.component.html",
  styleUrls: ["./employee-dependent-table.component.scss"],
})
export class EmployeeDependentTableComponent implements OnInit {
  @Input() item: EmployeeDependentDetail[];
  @Input() tableListName: string = "Employee-Dependent-Table-list";
  @Output() onDependentEdit = new EventEmitter<any>();
  relationshipData: CommonDropdownModel[] = [];
  prefixData: CommonDropdownModel[] = [];
  genderData: CommonDropdownModel[] = [];

  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  edit: string = "";
  delete: string = "";
  //datasource = new MatTableDataSource<EmployeeDependentDetail>([]);

  constructor(
    private employeeService: EmployeeService,
    private sharedService: SharedService,
    public common: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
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
    {
      icon: "delete",
      // title: "Delete",
      title: (this.delete = this.translationService.translate("Common.Delete")),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToEdit(row: EmployeeDependentDetail) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.onDependentEdit.emit(row);
  }

  deleteItem(row: EmployeeDependentDetail) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              this.item.forEach((element: EmployeeDependentDetail) => {
                const relationshipData = this.relationshipData.find(
                  (x) => x.id === element.relation
                );

                if (relationshipData) {
                  element.relationText = relationshipData.displayName;
                }

                const prefixData = this.prefixData.find(
                  (x) => x.id === element.prefix
                );

                if (prefixData) {
                  element.prefixText = prefixData.displayName;
                }

                const genderData = this.genderData.find(
                  (x) => x.id === element.gender
                );

                if (genderData) {
                  element.genderText = genderData.id;
                }
              });
              resolve(this.item);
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
        !current.relationshipData ||
        current.relationshipData.length == 0 ||
        !current.prefixData ||
        current.prefixData.length == 0 ||
        !current.genderData ||
        current.genderData.length == 0
      ) {
        Promise.all<any>([
          this.sharedService.fetctOdataRelationshipPrefixData("", ""),
          this.sharedService.fetctOdataPatientPrefix("", ""),
          this.sharedService.fetch_Enum_From_PatientService("Gender"),
        ]).then(function (response: any) {
          current.relationshipData = response[0].value;
          current.prefixData = response[1].value;
          current.genderData = response[2];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}
