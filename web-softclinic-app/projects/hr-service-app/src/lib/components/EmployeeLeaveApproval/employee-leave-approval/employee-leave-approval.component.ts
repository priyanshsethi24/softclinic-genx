import {
  Component,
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
import { DatePipe } from "@angular/common";
import { EmployeeService } from "../../../services/employee-service";
import { LeavetypeMasterService } from "../../../services/leavetype-master.service";
import { LeaveReasonMasterService } from "../../../services/leave-reason-master.service";
import { EmployeeLeaveRequestService } from "../../../services/employee-leave-request-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";

@Component({
  selector: "hr-employee-leave-approval",
  templateUrl: "./employee-leave-approval.component.html",
  styleUrls: ["./employee-leave-approval.component.css"],
})
export class EmployeeLeaveApprovalComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Employee-Leave-Approval-list";
  selectedCodeId: string = "";
  selectedEmployeeId: string = "";
  selectedLeaveTypeId: string = "";
  selectedLeaveReasonId: string = "";
  item: EmployeeLeaveRequest;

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
      title: "Approved",
      click: (row: EmployeeLeaveRequest) => {
        // Create clean object without display properties
        const updateData = { ...row } as any;
        delete updateData.leaveType; // Remove display string
        delete updateData.leaveReason; // Remove display string
        delete updateData.employeeName; // Remove display string

        updateData.leaveStatus = "Approved";

        if (typeof updateData.leaveStartDate === "string") {
          const parts = updateData.leaveStartDate.split("/");
          updateData.leaveStartDate = new Date(
            +parts[2],
            +parts[1] - 1,
            +parts[0]
          );
        }
        if (typeof updateData.leaveEndDate === "string") {
          const parts = updateData.leaveEndDate.split("/");
          updateData.leaveEndDate = new Date(
            +parts[2],
            +parts[1] - 1,
            +parts[0]
          );
        }

        this.EmployeeLeaveRequestService.update(updateData).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.tableComponent.refresh();
        });
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "Pending",
      click: (row: any) => {
        const updateData = { ...row } as any;
        delete updateData.leaveType;
        delete updateData.leaveReason;
        delete updateData.employeeName;

        updateData.leaveStatus = "Pending";

        if (typeof updateData.leaveStartDate === "string") {
          const parts = updateData.leaveStartDate.split("/");
          updateData.leaveStartDate = new Date(
            +parts[2],
            +parts[1] - 1,
            +parts[0]
          );
        }
        if (typeof updateData.leaveEndDate === "string") {
          const parts = updateData.leaveEndDate.split("/");
          updateData.leaveEndDate = new Date(
            +parts[2],
            +parts[1] - 1,
            +parts[0]
          );
        }

        this.EmployeeLeaveRequestService.update(updateData).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.tableComponent.refresh();
        });
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "Cancel",
      click: (row: any) => {
        const updateData = { ...row } as any;
        delete updateData.leaveType;
        delete updateData.leaveReason;
        delete updateData.employeeName;

        updateData.leaveStatus = "Cancel";

        if (typeof updateData.leaveStartDate === "string") {
          const parts = updateData.leaveStartDate.split("/");
          updateData.leaveStartDate = new Date(
            +parts[2],
            +parts[1] - 1,
            +parts[0]
          );
        }
        if (typeof updateData.leaveEndDate === "string") {
          const parts = updateData.leaveEndDate.split("/");
          updateData.leaveEndDate = new Date(
            +parts[2],
            +parts[1] - 1,
            +parts[0]
          );
        }

        this.EmployeeLeaveRequestService.update(updateData).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.tableComponent.refresh();
        });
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
}
