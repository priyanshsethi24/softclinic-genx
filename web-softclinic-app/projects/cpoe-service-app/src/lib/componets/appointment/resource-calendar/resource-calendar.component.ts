import { DatePipe } from "@angular/common";
import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  TableComponent,
  TableActionColumn,
  CommonMethod,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { ResourceCalendar } from "../../../models/resource-calendar";
import { ResourceCalendarService } from "../../../services/resource-calendar-service";
import { SharedService } from "../../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";

@Component({
  selector: "psa-resource-calendar",
  templateUrl: "./resource-calendar.component.html",
  styleUrls: ["./resource-calendar.component.scss"],
})
export class ResourceCalendarComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Resource-Calendar";
  CalendarForData: CommonDropdownModel[] = [];
  FacilityData: CommonDropdownModel[] = [];
  ClinicOTLabData: CommonDropdownModel[] = [];
  DepartmentData: CommonDropdownModel[] = [];
  ConsultantData: any;
  prefixdata: CommonDropdownModel[] = [];

  datasource = new MatTableDataSource<ResourceCalendar>([]);
  public filterUrl: string;
  selectedId: string = "";
  selectedCalendarId: string = "";
  selectedFacilityId: string = "";
  selectedDepartmentId: string = "";
  selectedDoctorId: string = "";
  edit: string = "";
  private isApiInProgress: boolean = false;

  constructor(
    private router: Router,
    public datepipe: DatePipe,
    private sharedservice: SharedService,
    public common: CommonMethod,
    private resourceCalendarService: ResourceCalendarService,
    public translationService: ResourceTranslationService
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

          const selectedId = this.selectedId;
          this.resourceCalendarService
            .getResourceCalenderList(
              filter,
              selectedId,
              this.selectedCalendarId,
              this.selectedFacilityId,
              this.selectedDepartmentId,
              this.selectedDoctorId
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ResourceCalendar) => {
                    element.fromDate = this.datepipe.transform(
                      new Date(Date.parse(element.fromDate)),
                      this.common.datepipeFormat
                    );
                    element.toDate = this.datepipe.transform(
                      new Date(Date.parse(element.toDate)),
                      this.common.datepipeFormat
                    );
                    const calendarForData = this.CalendarForData.find(
                      (x) => x.id === element.calendarForId
                    );
                    if (calendarForData) {
                      element.calendarForId = calendarForData.displayName;
                    }

                    const facilityData = this.FacilityData.find(
                      (x) => x.id === element.facilityId
                    );
                    if (facilityData) {
                      element.facilityName = facilityData.displayName;
                    }

                    const clinicOTLabData = this.ClinicOTLabData.find(
                      (x) => x.id === element.clinicId
                    );
                    if (clinicOTLabData) {
                      element.clinicName = clinicOTLabData.displayName;
                    }

                    const departmentData = this.DepartmentData.find(
                      (x) => x.id === element.departmentId
                    );
                    if (departmentData) {
                      element.department = departmentData.displayName;
                    }
                    const consultantData = this.ConsultantData.find(
                      (x) => x.id === element.consultantId
                    );
                    if (consultantData) {
                      element.consultant = consultantData.displayName;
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

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.CalendarForData ||
        current.CalendarForData.length == 0 ||
        !current.FacilityData ||
        current.FacilityData.length == 0 ||
        !current.ClinicOTLabData ||
        current.ClinicOTLabData.length == 0 ||
        !current.DepartmentData ||
        current.DepartmentData.length == 0 ||
        !current.prefixdata ||
        current.prefixdata.length == 0 ||
        !current.ConsultantData ||
        current.ConsultantData.length == 0
      ) {
        Promise.all<any>([
          this.resourceCalendarService.fetch_Enum("ResourceEntityType"),
          this.sharedservice.getFacilityList("", ""),
          this.sharedservice.getClinicList("", "", false),
          this.sharedservice.getDepartmentList("", ""),
          this.sharedservice.getprefix("", ""),
          this.sharedservice.geConsultingDoctorList(),
        ]).then(function (response: any) {
          current.CalendarForData = response[0];
          current.FacilityData = response[1].value;
          current.ClinicOTLabData = response[2].value;
          current.DepartmentData = response[3].value;
          current.prefixdata = response[4].value;
          current.ConsultantData = response[5];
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
      if (selectedColumn) this.selectedId = selectedColumn.id;
      else this.selectedId = "";
    }
    if (event.columnName === "calendarForId") {
      if (selectedColumn) this.selectedCalendarId = selectedColumn.id;
      else this.selectedCalendarId = "";
    }
    if (event.columnName === "facilityName") {
      if (selectedColumn) this.selectedFacilityId = selectedColumn.id;
      else this.selectedFacilityId = "";
    }
    if (event.columnName === "department") {
      if (selectedColumn) this.selectedDepartmentId = selectedColumn.id;
      else this.selectedDepartmentId = "";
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

  create() {
    this.router.navigate(["appointment/resource-calendar/create"]);
  }

  redirectToEdit(row: ResourceCalendar) {
    this.router.navigate(["appointment/resource-calendar/edit", row.id]);
  }

  deleteItem(id: string) {
    this.resourceCalendarService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
