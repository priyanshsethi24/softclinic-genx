import { DatePipe } from "@angular/common";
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
} from "pck-general-components";
import { AppointmentSlotTypeService } from "../../../services/appointment-slot-type-service";
import { AppointmentSlotTypeModel } from "../../../models/appointment-slot-type-model";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";

@Component({
  selector: "psa-appointment-slot-type",
  templateUrl: "./appointment-slot-type.component.html",
  styleUrls: ["./appointment-slot-type.component.scss"],
})
export class AppointmentSlotTypeComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "AppointmentSlotType";
  datasource = new MatTableDataSource<AppointmentSlotTypeModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  private isApiInProgress: boolean = false;

  constructor(
    private appointmentSlotTypeService: AppointmentSlotTypeService,
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod,
    private router: Router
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
          this.appointmentSlotTypeService
            .getAppointmentSlotTypeList(filter, selectedId)
            .then((response: any) => {
              response.body.forEach((element: AppointmentSlotTypeModel) => {
                element.fromTimeDisplay = this.datepipe.transform(
                  new Date("01/01/0001 " + element.fromTime),
                  this.commonmethod.timeFormat
                );
                element.toTimeDisplay = this.datepipe.transform(
                  new Date("01/01/0001 " + element.toTime),
                  this.commonmethod.timeFormat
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
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "AppointmentSlotType.AppointmentSlotTypeCode",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentSlotType.Name",
      name: "name",
      orderBy: "name",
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
    this.router.navigate(["appointment/appointment-slot-type/create"]);
  }

  redirectToEdit(row: AppointmentSlotTypeModel) {
    this.router.navigate(["appointment/appointment-slot-type/edit", row.id]);
  }

  deleteItem(id: string) {
    this.appointmentSlotTypeService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
