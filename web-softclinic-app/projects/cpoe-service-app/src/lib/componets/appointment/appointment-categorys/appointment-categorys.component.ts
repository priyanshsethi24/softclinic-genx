import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";
import {
  TableActionColumn,
  TableColumn,
  CommonDropdownModel,
  TableComponent,
  CommonMethod,
  ResourceTranslationService,
  Filter,
  CsvExportService,
} from "pck-general-components";
import { AppointmentCategoryMasterModel } from "../../../models/appointment-category-master-model";
import { AppointmentCategoryMasterService } from "../../../services/appointment-category-master-service";
import { SharedService } from "../../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";

@Component({
  selector: "psa-appointment-categorys",
  templateUrl: "./appointment-categorys.component.html",
  styleUrls: ["./appointment-categorys.component.scss"],
})
export class AppointmentCategorysComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Appointment-Categorys-list";
  datasource = new MatTableDataSource<AppointmentCategoryMasterModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  ganderdata: CommonDropdownModel[] = [];
  private isApiInProgress: boolean = false;

  constructor(
    public translationService: ResourceTranslationService,
    private appointmentCategoryMasterService: AppointmentCategoryMasterService,
    public common: CommonMethod,
    private csvexportservice: CsvExportService,
    private router: Router,
    public sharedService: SharedService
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
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.appointmentCategoryMasterService
            .getAppointmentCategoryMasterList(filter, selectedId)
            .then((response: any) => {
              this.BindPatientMasterData().then(() => {
                response.body.forEach(
                  (element: AppointmentCategoryMasterModel) => {
                    const gander = this.ganderdata.find(
                      (x) => x.id === element.applicableGender
                    );
                    if (gander) {
                      element.applicableGender = gander.displayName;
                    } else {
                      element.applicableGender = "";
                    }
                  }
                );
                SwalLoaderUtility.hideLoader();
                this.isApiInProgress = false;
                resolve(response);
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

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId;
      this.appointmentCategoryMasterService
        .getAppointmentCategoryMasterList(filter, selectedId)
        .then((response: any) => {
          resolve(response);
        })
        .catch((reason) => {
          reject(reason);
        });
    });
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
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "AppointmentCategoryMaster.AppointmentCategoryMasterCode",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "AppointmentCategoryMaster.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentCategoryMaster.applicableGender",
      name: "applicableGender",
      orderBy: "applicableGender",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentCategoryMaster.IsDefault",
      name: "isDefault",
      orderBy: "isDefault",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: false,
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
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  create() {
    this.router.navigate(["appointment/appointment-category/create"]);
  }

  redirectToEdit(row: AppointmentCategoryMasterModel) {
    this.router.navigate(["appointment/appointment-category/edit", row.id]);
  }

  deleteItem(id: string) {
    this.appointmentCategoryMasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  private BindPatientMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_CPOEService("AppointmentGender"),
      ]).then(function (response: any) {
        current.ganderdata = response[0];
        resolve();
      });
    });
  }
}
