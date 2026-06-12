import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { EmployeeSpecialityService } from "../../services/employee-speciality-service";
import { EmployeeSpecialityModel } from "../../models/employee-speciality-model";
import { ServicesService } from "../../services/services-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cmn-employee-speciality",
  templateUrl: "./employee-speciality.component.html",
  styleUrls: ["./employee-speciality.component.scss"],
})
export class EmployeeSpecialityComponent implements OnInit {
  @Input() tableListName: string = "EmployeeSpeciality-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<EmployeeSpecialityModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  item: EmployeeSpecialityModel;
  serviceGroup: CommonDropdownModel[] = [];
  ResultType: CommonDropdownModel[] = [];
  modalReference: NgbModalRef;
  isApiInProgress: boolean = false;

  constructor(
    private employeeSpecialityService: EmployeeSpecialityService,
    private servicesService: ServicesService,
    private router: Router,
    public translationService: ResourceTranslationService,
    private commonmethod: CommonMethod
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new EmployeeSpecialityModel();
    }
    this.prepareDataSource();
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
          this.employeeSpecialityService
            .getEmployeeSpecialitys(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: EmployeeSpecialityModel) => {
                    //binding serviceGroup
                    const serviceGroup = this.serviceGroup.find(
                      (x) => x.id === element.serviceGroup
                    );

                    if (serviceGroup) {
                      element.serviceGroups = serviceGroup.displayName;
                    }

                    const ResultTypedata = this.ResultType.find(
                      (y) => y.id === element.resultEntryType
                    );
                    if (ResultTypedata) {
                      element.resultEntryType = ResultTypedata.displayName;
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
    this.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.serviceGroup ||
        current.serviceGroup.length == 0 ||
        !current.ResultType ||
        current.ResultType.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          /// servicesService
          this.servicesService.fetchOdata("type eq 'servicegroup'", ""),
          this.employeeSpecialityService.fetch_Enum("ResultEntryType"),
        ]).then(function (response: any) {
          current.serviceGroup = response[0].value;
          current.ResultType = response[1];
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
      label: "Common.Name",
      name: "name",
      orderBy: "name",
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
  // ngOnInit() { }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "A") {
      event.preventDefault();
      this.create();
    }
  }

  create() {
    // this.router.navigate(["generalmaster/employee-speciality/create"]);
    this.item = new EmployeeSpecialityModel();
    this.Modalpopup();
  }

  redirectToEdit(row: EmployeeSpecialityModel) {
    // this.router.navigate(["generalmaster/employee-speciality/edit", row.id]);
    this.item = new EmployeeSpecialityModel();
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.employeeSpecialityService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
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
    this.modalReference.close();
    this.tableComponent.refresh();
  }
}
