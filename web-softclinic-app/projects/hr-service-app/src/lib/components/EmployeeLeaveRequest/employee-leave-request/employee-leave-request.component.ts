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
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SafeDateFormatter } from "common-service-app";
import { EmployeeLeaveRequest } from "../../../models/employee-leave-request";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { EmployeeLeaveRequestService } from "../../../services/employee-leave-request-service";
import { DatePipe } from "@angular/common";
import { EmployeeService } from "../../../services/employee-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { LeavetypeMasterService } from "../../../services/leavetype-master.service";
import { LeaveReasonMasterService } from "../../../services/leave-reason-master.service";

@Component({
  selector: "hr-employee-leave-request",
  templateUrl: "./employee-leave-request.component.html",
  styleUrls: ["./employee-leave-request.component.css"],
})
export class EmployeeLeaveRequestComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Employee-Leave-Request-list";
  selectedCodeId: string = "";
  selectedEmployeeId: string = "";
  selectedLeaveTypeId: string = "";
  selectedLeaveReasonId: string = "";
  item: EmployeeLeaveRequest;
  modalReference: NgbModalRef;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  EmployeeData: any;
  LeaveTypeData: any;
  LeaveReasonData: any;
  filter: Filter = new Filter();

  constructor(
    private EmployeeLeaveRequestService: EmployeeLeaveRequestService,
    public commonmethod: CommonMethod,
    private datepipe: DatePipe,
    private employeeService: EmployeeService,
    private leavetypeService: LeavetypeMasterService,
    private leavereasonService: LeaveReasonMasterService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new EmployeeLeaveRequest();
    }
    this.getEmployees();
    this.getLeaveTypes();
    this.getLeaveReasons();
    this.prepareDataSource();
  }

  private prepareDataSource() {
    SwalLoaderUtility.showLoader();
    this.tableComponent.bind(
      (filter) =>
        new Promise(async (resolve, reject) => {
          this.EmployeeLeaveRequestService.getEmployeeLeaveRequest(
            filter,
            this.selectedCodeId,
            this.selectedEmployeeId,
            this.selectedLeaveTypeId,
            this.selectedLeaveReasonId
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
                  employeeName: this.EmployeeData.find(
                    (x) => x.id === item.employeeId
                  ).name,
                  leaveType: this.LeaveTypeData.find(
                    (x) => x.id === item.leaveTypeId
                  ).leavetype,
                  leaveReason: this.LeaveReasonData.find(
                    (x) => x.id === item.leaveReasonId
                  ).leaveReason,
                }))
              );

              const transformedData = {
                ...response,
                body: transformedBody,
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

  async getEmployees() {
    this.filter.perPage = 1500;
    this.employeeService
      .getEmployeeMaster(this.filter, "", "", "")
      .then((response) => {
        this.EmployeeData = response.body;
      });
  }

  async getLeaveTypes() {
    this.filter.perPage = 1500;
    this.leavetypeService
      .getLeavetypemaster(this.filter, "")
      .then((response) => {
        this.LeaveTypeData = response.body;
      });
  }

  async getLeaveReasons() {
    this.filter.perPage = 1500;
    this.leavereasonService
      .getLeaveReasonMaster(this.filter, "", "")
      .then((response) => {
        this.LeaveReasonData = response.body;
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
      if (selectedColumn) this.selectedEmployeeId = selectedColumn.id;
      else this.selectedEmployeeId = "";
    }
    if (event.columnName === "leaveType") {
      if (selectedColumn) this.selectedLeaveTypeId = selectedColumn.id;
      else this.selectedLeaveTypeId = "";
    }
    if (event.columnName === "leaveReason") {
      if (selectedColumn) this.selectedLeaveReasonId = selectedColumn.id;
      else this.selectedLeaveReasonId = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.item = new EmployeeLeaveRequest();
    this.Modalpopup();
  }

  redirectToEdit(row: EmployeeLeaveRequest) {
    this.item = new EmployeeLeaveRequest();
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
