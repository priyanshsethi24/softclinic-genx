import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule, Routes } from "@angular/router";
import { EntryComponent } from "./components/entry-component";
import { EmployeesComponent } from "./components/employees/employees.component";
import { EmployeeTypeComponent } from "./components/employee-type/employee-type.component";
import { EmployeeTypeDetailComponent } from "./components/employee-type/employee-type-detail.component";
import { EmployeeCategoryComponent } from "./components/employee-category/employee-category.component";
import { EmployeeCategoryDetailComponent } from "./components/employee-category/employee-category-detail.component";
import { EmployeesDetailComponent } from "./components/employees/employees-detail.component";
import { EmployeeDesignationComponent } from "./components/employee-designation/employee-designation.component";
import { EmployeeDesignationDetailComponent } from "./components/employee-designation/employee-designation-detail.component";
import { Authguard } from "pck-general-components";
import { PayScaletypeMasterComponent } from './components/PayScaletypeMaster/pay-scaletype-master/pay-scaletype-master.component';
import { PayScaleMasterComponent } from './components/pay-scale-master/pay-scale-master/pay-scale-master.component';
import { LeavetypeMasterComponent } from './components/LeavetypeMaster/leavetype-master/leavetype-master.component';
import { LeaveReasonMasterComponent } from './components/LeaveReasonMaster/leave-reason-master/leave-reason-master.component';
import { EmployeeLeaveMasterListComponent } from './components/EmployeeLeaveMaster/employee-leave-master-list/employee-leave-master-list.component';
import { EmployeeLeaveRequestComponent } from './components/EmployeeLeaveRequest/employee-leave-request/employee-leave-request.component';
import { EmployeeLeaveApprovalComponent } from './components/EmployeeLeaveApproval/employee-leave-approval/employee-leave-approval.component';
import { ShiftMasterComponent } from './components/ShiftMaster/shift-master/shift-master.component';
import { HolidayMasterComponent } from './components/HolidayMaster/holiday-master/holiday-master.component';
import { NewEmployeesComponent } from './components/new-employees/new-employees.component';
import { NewEmployeesDetailComponent } from './components/new-employees/new-employees-detail.component';
import { AttendanceComponent } from './components/Attendance-Form/attendance/attendance.component';
import { SalaryOverviewComponent } from './components/SalaryOverview/salary-overview/salary-overview.component';
import { SalaryPreviewComponent } from './components/salary-preview/salary-preview.component';

const routes: Routes = [
  {
    path: "",
    component: EntryComponent,
    children: [
      {
        path: "employee",
        component: EmployeesComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Employee",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Employee", "DK"],
        },
      },
      {
        path: "employee/edit/:id",
        component: EmployeesDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Employee",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Employee", "DK"],
        },
      },
      {
        path: "employee/create",
        component: EmployeesDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Employee",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Employee", "DK"],
        },
      },
      {
        path: "employee-type",
        component: EmployeeTypeComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EmployeeType",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "employee-type/edit/:id",
        component: EmployeeTypeDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EmployeeType",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "employee-type/create",
        component: EmployeeTypeDetailComponent,
        data: {
          title: "SubMenu.EmployeeType",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup"],
        },
      },
      {
        path: "employee-category",
        component: EmployeeCategoryComponent,
        data: {
          title: "SubMenu.EmployeeCategory",
          icon: "vsm-icon pe-7s-notebook",
        },
      },
      {
        path: "employee-category/edit/:id",
        component: EmployeeCategoryDetailComponent,
        data: {
          title: "SubMenu.EmployeeCategory",
          icon: "vsm-icon pe-7s-notebook",
        },
      },
      {
        path: "employee-category/create",
        component: EmployeeCategoryDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EmployeeCategory",
          icon: "vsm-icon pe-7s-notebook",
        },
      },
      {
        path: "employee-designation",
        component: EmployeeDesignationComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EmployeeDesignation",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "ZZ"],
        },
      },
      {
        path: "employee-designation/edit/:id",
        component: EmployeeDesignationDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EmployeeDesignation",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "ZZ"],
        },
      },
      {
        path: "employee-designation/create",
        component: EmployeeDesignationDetailComponent,
        data: {
          title: "SubMenu.EmployeeDesignation",
          icon: "vsm-icon pe-7s-notebook",
        },
      },
      {
        path: "pay-scaletype-master",
        component: PayScaletypeMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PayScaletypeMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Pay Scaletype Master", "FH"],
        },
      },
      {
        path: "pay-scale-master",
        component: PayScaleMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.PayScaleMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Pay Scale Master", "FI"],
        },
      },
      {
        path: "leavetype-master",
        component: LeavetypeMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.LeavetypeMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Leavetype Master", "FK"],
        },
      },
      {
        path: "leave-reason-master",
        component: LeaveReasonMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.LeaveReasonMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Leave Reason Master", "FM"],
        },
      },
      {
        path: "employee-leave-master",
        component: EmployeeLeaveMasterListComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EmployeeLeaveMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Employee Leave Master", "FP"],
        },
      },
      {
        path: "employee-leave-request",
        component: EmployeeLeaveRequestComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EmployeeLeaveRequest",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Employee Leave Request", "FS"],
        },
      },
      {
        path: "employee-leave-approval",
        component: EmployeeLeaveApprovalComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.EmployeeLeaveApproval",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Employee Leave Approval", "FY"],
        },
      },
      {
        path: "shift-master",
        component: ShiftMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.ShiftMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Shift Master", "GH"],
        },
      },
      {
        path: "holiday-master",
        component: HolidayMasterComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.HolidayMaster",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Holiday Master", "GI"],
        },
      },
      {
        path: "salarypreview/:employeeId",
        component: SalaryPreviewComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.salaryPreview",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Salary Preview", "GS"],
        },
      },
      {
        path: "newemployee",
        component: NewEmployeesComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Employee",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Employee", "GF"],
        },
      },
      {
        path: "newemployee/edit/:id",
        component: NewEmployeesDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Employee",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Employee", "DK"],
        },
      },
      {
        path: "newemployee/create",
        component: NewEmployeesDetailComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Employee",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Employee", "DK"],
        },
      },

      {
        path: "attendance",
        component: AttendanceComponent,
        canActivate: [Authguard],
        data: {
          title: "SubMenu.Attendance",
          icon: "vsm-icon pe-7s-notebook",
          aclModule: ["System Setup", "Attendance", "GR"],
        },
      },
    ],
  },
];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HrServiceAppRoutingModule { }
