import { filter } from "rxjs/operators";
import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SafeDateFormatter } from "common-service-app";
import { EmployeeLeaveMaster } from "../../../models/employee-leave-master";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { EmployeeLeaveMasterService } from "../../../services/employee-leave-master-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { DatePipe } from "@angular/common";
import { EmployeeService } from "../../../services/employee-service";

@Component({
  selector: "hr-employee-leave-master-list",
  templateUrl: "./employee-leave-master-list.component.html",
  styleUrls: ["./employee-leave-master-list.component.css"],
})
export class EmployeeLeaveMasterListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Employee-Leave-Master-list";
  selectedCodeId: string = "";
  selectedNameId: string = "";
  item: EmployeeLeaveMaster;
  modalReference: NgbModalRef;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  EmployeeData: any;
  filter: Filter = new Filter();

  constructor(
    private employeeLeaveMasterService: EmployeeLeaveMasterService,
    public commonmethod: CommonMethod,
    private datepipe: DatePipe,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new EmployeeLeaveMaster();
    }
    this.getEmployees();
    this.prepareDataSource();
  }

  private prepareDataSource() {
    SwalLoaderUtility.showLoader();
    this.tableComponent.bind(
      (filter) =>
        new Promise(async (resolve, reject) => {
          this.employeeLeaveMasterService
            .getEmployeeLeaveMaster(
              filter,
              this.selectedCodeId,
              this.selectedNameId
            )
            .then(async (response: any) => {
              const transformedBody = await Promise.all(
                response.body.map(async (item) => ({
                  ...item, // Keep all other properties unchanged
                  leaveStartDate: SafeDateFormatter.format(
                    this.datepipe,
                    item.leaveStartDate,
                    "dd/MM/yyyy"
                  ),
                  leaveEndDate: SafeDateFormatter.format(
                    this.datepipe,
                    item.leaveEndDate,
                    "dd/MM/yyyy"
                  ),
                  totalLeave: await this.getTotalLeave(
                    item.employeeLeaveMasterDetails
                  ),
                  employeeName: this.EmployeeData.find(
                    (x) => x.id === item.employeeId
                  ).name,
                }))
              );

              const transformedData = {
                ...response,
                body: transformedBody, // Only update body with modified estimateamount & createdAt
              };

              SwalLoaderUtility.hideLoader();
              resolve(transformedData);
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }

  getTotalLeave(data: any) {
    let totalleave = 0;

    for (let index = 0; index < data.length; index++) {
      const noOfLeave = data[index].noOfLeave;
      totalleave = totalleave + noOfLeave;
    }
    return totalleave;
  }

  async getEmployees() {
    this.filter.perPage = 1500;
    this.employeeService
      .getEmployeeMaster(this.filter, "", "", "")
      .then((response) => {
        this.EmployeeData = response.body;
      });
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "employeeName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.item = new EmployeeLeaveMaster();
    this.Modalpopup();
  }

  redirectToEdit(row: EmployeeLeaveMaster) {
    this.item = new EmployeeLeaveMaster();
    this.item.id = row.id;
    this.Modalpopup();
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

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}
