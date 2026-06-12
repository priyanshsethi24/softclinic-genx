import { Component, Input, OnInit, ViewChild, HostListener } from "@angular/core";
import { DepartmentService } from "../../services/department-service";
import { Router } from "@angular/router";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { DepartmentModel } from "../../models/department-model";
import { FacilityService } from "../../services/facility-service";
import { SharedService } from "../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "cmn-departments",
  templateUrl: "./departments.component.html",
  styleUrls: ["./departments.component.scss"],
})
export class DepartmentsComponent implements OnInit {
  @Input() tableListName: string = "Departments-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<DepartmentModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  //selectedFacilityId: string = '';
  typelist: CommonDropdownModel[] = [];
  locationList: CommonDropdownModel[] = [];
  designationList: CommonDropdownModel[] = [];
  isApiInProgress: boolean = false;

  constructor(
    private departmentService: DepartmentService,
    public common: CommonMethod,
    private facilityService: FacilityService,
    private router: Router, // private translationService: TranslationService, // private translation: ResourceTranslationService
    public translationService: ResourceTranslationService,
    private sharedService: SharedService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  @HostListener("document:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === "A") {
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
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.departmentService
            .getDepartments(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: DepartmentModel) => {
                    const typelist = this.typelist.find(
                      (x) => x.id === element.type
                    );
                    if (typelist) {
                      element.typeName = typelist.displayName;
                    }

                    const facilityName = this.locationList.find(
                      (x) => x.id === element.facilityId
                    );

                    if (facilityName) {
                      element.facilityname = facilityName.displayName;
                    }
                    const designation = this.designationList.find(
                      (x) => x.id === element.head
                    );

                    if (designation) {
                      element.head = designation.displayName;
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
    // if(event.columnName === 'facilityname') {
    //   if (selectedColumn)
    //     this.selectedFacilityId = selectedColumn.id;
    //   else
    //     this.selectedFacilityId = '';
    // }
    this.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.typelist ||
        current.typelist.length == 0 ||
        !current.locationList ||
        current.locationList.length == 0 ||
        !current.designationList ||
        current.designationList.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.departmentService.fetch_Enum("DepartmentType"),
          this.facilityService.fetchOdata("", ""),
          this.sharedService.getHeadList(),
        ]).then(function (response: any) {
          current.typelist = response[0];
          current.locationList = response[1].value;
          current.designationList = response[2];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Common.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Department.DepartmentName",
      name: "displayName",
      orderBy: "displayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Department.Facility",
      name: "facility",
      orderBy: "facility",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Department.Type",
      name: "typeName",
      orderBy: "typeName",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Department.Head",
      name: "head",
      orderBy: "head",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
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
    //   // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  create() {
    this.router.navigate(["generalmaster/departments/create"]);
  }

  redirectToEdit(row: DepartmentModel) {
    this.router.navigate(["generalmaster/departments/edit", row.id]);
  }

  deleteItem(id: string) {
    this.departmentService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
