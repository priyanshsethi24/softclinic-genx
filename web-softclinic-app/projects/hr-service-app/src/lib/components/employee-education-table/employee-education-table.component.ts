import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  ViewChild,
} from "@angular/core";
import { EmployeeEducationDetail } from "../../models/employee-education-detail";
import {
  TableComponent,
  TableActionColumn,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { EmployeeService } from "../../services/employee-service";
import { DatePipe } from "@angular/common";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "hr-employee-education-table",
  templateUrl: "./employee-education-table.component.html",
  styleUrls: ["./employee-education-table.component.scss"],
})
export class EmployeeEducationTableComponent implements OnInit {
  @Input() item: EmployeeEducationDetail[];
  @Output() onEducationEdit = new EventEmitter<any>();
  QualificationTypeData: CommonDropdownModel[] = [];
  DegreeData: CommonDropdownModel[] = [];
  @Input() tableListName: string = "Employee-Education-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  edit: string = "";
  //datasource = new MatTableDataSource<EmployeeEducationDetail>([]);

  constructor(
    private employeeService: EmployeeService,
    public datepipe: DatePipe,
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
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // }
  ];

  redirectToEdit(row: EmployeeEducationDetail) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.onEducationEdit.emit(row);
  }

  deleteItem(row: EmployeeEducationDetail) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          SwalLoaderUtility.showLoader();

          this.BindMasterData()
            .then(() => {
              this.item.forEach((element: EmployeeEducationDetail) => {
                const quaTypeData = this.QualificationTypeData.find(
                  (x) => x.id === element.qualificationType
                );
                if (quaTypeData) {
                  element.qualificationTypeName = quaTypeData.displayName;
                }
                if (element.endDate) {
                  element.displayendDate = this.datepipe.transform(
                    new Date(Date.parse(element.endDate)),
                    this.common.datepipeFormat
                  );
                } else {
                  element.displayendDate = "";
                }
                if (element.startDate) {
                  element.displaystartDate = this.datepipe.transform(
                    new Date(Date.parse(element.startDate)),
                    this.common.datepipeFormat
                  );
                } else {
                  element.displaystartDate = "";
                }
              });
              SwalLoaderUtility.hideLoader();
              resolve(this.item);
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.QualificationTypeData ||
        current.QualificationTypeData.length == 0 ||
        !current.DegreeData ||
        current.DegreeData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.employeeService.fetch_Enum("QualificationType"),
          this.employeeService.getEducationDetailList("degree", ""),
        ]).then(function (response) {
          current.QualificationTypeData = response[0];
          current.DegreeData = response[1];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}
