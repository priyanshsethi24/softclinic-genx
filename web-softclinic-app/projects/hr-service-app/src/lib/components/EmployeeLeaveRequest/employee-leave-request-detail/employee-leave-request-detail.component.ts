import { Component, EventEmitter, Input, OnInit, Output, HostListener } from '@angular/core';
import { EmployeeLeaveRequest } from '../../../models/employee-leave-request';
import { CommonDropdownModel, Filter, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { Observable, Subject } from 'rxjs';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { EmployeeLeaveRequestService } from '../../../services/employee-leave-request-service';
import { SharedService } from '../../../services/shared.service';
import { EmployeeService } from '../../../services/employee-service';
import { LeavetypeMasterService } from '../../../services/leavetype-master.service';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { id } from '@swimlane/ngx-charts';
import { LeaveReasonMasterService } from '../../../services/leave-reason-master.service';
import { EmployeeLeaveMasterService } from '../../../services/employee-leave-master-service';

@Component({
  selector: 'hr-employee-leave-request-detail',
  templateUrl: './employee-leave-request-detail.component.html',
  styleUrls: ['./employee-leave-request-detail.component.css']
})
export class EmployeeLeaveRequestDetailComponent implements OnInit {

  @Input() item: EmployeeLeaveRequest;
  @Output() closeModal = new EventEmitter<any>();
  submitted = false;
  module: string = "EMPLOYEE_LEAVE_REQUEST";

  leaveStatusOptions = [
    { id: "Pending", displayName: "Pending" },
    { id: "Approved", displayName: "Approved" },
    { id: "Cancel", displayName: "Cancel" },
  ];

  Filter: Filter = new Filter();

  EmployeeRecords: any;
  searching = false;
  searchFailed = false;
  EmployeeData: CommonDropdownModel[];
  LeaveTypeData: CommonDropdownModel[];
  LeaveReasonData: CommonDropdownModel[];
  click$ = new Subject<string>();
  focus$ = new Subject<string>();
  employeeList: any[] = [];
  selectedEmployee: any = null;
  employeeName: any;
  isDisableEmployeeName: boolean = false;
  LeaveTypeList: any[] = [];
  count_of_specific_leavetype: any = 0;
  is_unpaid_paid_leave: string;
  showLeaveCountAndStatus: boolean = false;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Status: new FormControl(null),
    employeeName: new FormControl(null),
    employeeId: new FormControl('', Validators.required),
    leaveStartDate: new FormControl('', Validators.required),
    leaveEndDate: new FormControl('', Validators.required),
    leaveTypeId: new FormControl('', Validators.required),
    leaveReasonId: new FormControl('', Validators.required),
    totalDays: new FormControl('', Validators.required),
    leaveStatus: new FormControl('', Validators.required),
    remarks: new FormControl(null),
  });

  constructor(public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private EmployeeLeaveRequestService: EmployeeLeaveRequestService,
    public sharedservice: SharedService,
    private employeeService: EmployeeService,
    private leavetypeservice: LeavetypeMasterService,
    private leavereasonService: LeaveReasonMasterService,
    private employeeleaveMasterService: EmployeeLeaveMasterService) { }

  ngOnInit(): void {

    this.getLeaveTypeData();
    this.getLeaveReasonData();

    this.formGroup.controls['Code'].setValue(this.item.code);
    var id = this.item.id;
    if(id) {
      SwalLoaderUtility.showLoader();
      this.EmployeeLeaveRequestService
        .getEmployeeLeaveRequestById(id)
        .then(async (response) => {
          this.item = response;
          this.formGroup.patchValue({
            leaveTypeId: this.item.leaveTypeId,
            leaveReasonId: this.item.leaveReasonId,
          }, { emitEvent: false });
          // this.employeeName = await this.getEmployeeName(response.employeeId);
          if(response.employeeId != null) {
            if(response.employeeId != '00000000-0000-0000-0000-000000000000') {
              this.sharedservice.getEmployeeData("id eq " + response.employeeId, "displayName,emailAddress,mobileNumber,userId,name,id").then((element) => {
                this.employeeName = element.value[0].displayName;
                this.isDisableEmployeeName = true;
              });
            }
          }
          this.getLeaveCountAndUnpaidPaidStatus(this.item.leaveTypeId);
          SwalLoaderUtility.hideLoader();
        }, (rejected: RejectedResponse) => {
          SwalLoaderUtility.hideLoader();
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
        ).catch((error) => {
          SwalLoaderUtility.hideLoader();
          this.formValidationService.showFailerToast("Invalid Data");
        })
    }
    else {
      this.item = new EmployeeLeaveRequest()
      this.item.status = "ACTIVE";
      this.item.leaveStatus = "Pending";
      this.isDisableEmployeeName = false;
    }
  }


  searchemployeename = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap(term => term === '' ? [] :
        new Promise((resolve, reject) => {
          this.BindMasterData(term)
            .then(() => {
              resolve(this.EmployeeData);
              return this.EmployeeData;
            });
        })
      ), catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );


  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getEmployeeData("startswith(tolower(name), '" + term + "')" + " and contains(tolower((name)),tolower('" + term + "')) or contains(tolower((code)),tolower('" + term + "'))", "id,Code,name,displayName", false),
      ]).then(function (response) {
        current.EmployeeData = response[0].value;
        resolve();
      });
    });
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onBackClick() {
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onSelectionChange(value, field) {
    if(field === "leaveStatus") {
      this.item.leaveStatus = value;
      this.formGroup.controls['leaveStatus'].setValue(value);
    }
    if(field === "leaveType") {
      this.item.leaveTypeId = value;
      this.formGroup.controls['leaveTypeId'].setValue(value);
      this.getLeaveCountAndUnpaidPaidStatus(this.item.leaveTypeId);
    }
    if(field === "leaveReason") {
      this.item.leaveReasonId = value;
      this.formGroup.controls['leaveReasonId'].setValue(value);
    }
  }


  onDateChange(datevalue, fieldName) {
    if(fieldName === 'StartDate') {
      this.item.leaveStartDate = datevalue;
    }
    if(fieldName === 'EndDate') {
      this.item.leaveEndDate = datevalue;
    }

    // Calculate total days when both dates are selected
    if(this.item.leaveStartDate && this.item.leaveEndDate) {
      const start = new Date(this.item.leaveStartDate);
      const end = new Date(this.item.leaveEndDate);

      if(end >= start) {
        const timeDiff = end.getTime() - start.getTime();
        const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24)) + 1; // inclusive
        this.item.totalDays = daysDiff;
        this.formGroup.controls['totalDays'].setValue(daysDiff);
      } else {
        this.item.totalDays = 0;
        this.formGroup.controls['totalDays'].setValue(0);
        this.formValidationService.showFailerToast(
          this.translationService.translate("EmployeeLeaveRequest.InvalidDateRange")
        );
      }
    }
  }

  async getLeaveCountAndUnpaidPaidStatus(leaveTypeId: any): Promise<void> {
    this.Filter.perPage = 1500;
    const response = await this.employeeleaveMasterService.getEmployeeLeaveMaster(this.Filter, "", this.item.employeeId);

    this.count_of_specific_leavetype = 0;
    this.showLeaveCountAndStatus = false;

    if(response?.body[0].employeeLeaveMasterDetails?.length > 0) {
      response.body[0].employeeLeaveMasterDetails.forEach(data => {
        if (data.leaveType == leaveTypeId) {
          this.count_of_specific_leavetype = data.noOfLeave;
          this.showLeaveCountAndStatus = true;
        }
      });
    }
    const result = this.LeaveTypeList.find(x => x.id == leaveTypeId)?.unpaidLeave;
    this.is_unpaid_paid_leave = result ? "Unpaid Leave" : "Paid Leave";

    if(this.count_of_specific_leavetype === 0 || this.count_of_specific_leavetype == undefined) {
      this.showLeaveCountAndStatus = false;
      this.count_of_specific_leavetype = 0;
    }
  }


  @HostListener('document:keydown.control.s', ['$event'])
  onCtrlS(event: KeyboardEvent) {
    event.preventDefault();
    this.save(event);
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    }
    if (event.altKey && event.shiftKey && (event.key === 'X' || event.key === 'x')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);

    if(this.item.employeeId == undefined || this.item.employeeId == null || this.item.employeeId == "00000000-0000-0000-0000-000000000000") {
      this.formGroup.controls['employeeId'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("EmployeeLeaveRequest.EmployeeNameRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.leaveStartDate) {
      this.formGroup.controls['leaveStartDate'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("EmployeeLeaveRequest.LeaveStartDateRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.leaveEndDate) {
      this.formGroup.controls['leaveEndDate'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("EmployeeLeaveRequest.LeaveEndDateRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.leaveTypeId) {
      this.formGroup.controls['leaveTypeId'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("EmployeeLeaveRequest.LeaveTypeRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.leaveReasonId) {
      this.formGroup.controls['leaveReasonId'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("EmployeeLeaveRequest.LeaveReasonRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(!this.item.leaveStatus) {
      this.formGroup.controls['leaveStatus'].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate("EmployeeLeaveRequest.LeaveStatusRequired")
      );
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }


    this.submitted = true;
    this.formGroup.controls["Code"].setValue(this.item.code);

    console.log("Data : ", this.item);

    if(this.item.id) {
      this.EmployeeLeaveRequestService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.isDisableEmployeeName = false;
        (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });

    } else {
      this.EmployeeLeaveRequestService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.isDisableEmployeeName = false;
          (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  clearEmployeeName() {
    if(!this.employeeName || this.employeeName == undefined || this.employeeName == "") {
      this.item.employeeId = "00000000-0000-0000-0000-000000000000";
    }
  }

  formatter(value: any) {
    if (value.name)
      return value.name;
    return value;
  }

  public onEmployeeChange(event) {
    this.item.employeeId = event.item.id;
    this.employeeName = event.item.name;
  }

  public async getLeaveTypeData() {
    this.Filter.perPage = 1500;
    this.leavetypeservice.getLeavetypemaster(this.Filter, "").then((response: any) => {
      const result = response?.body ?? [];
      this.LeaveTypeList = result;
      this.LeaveTypeData = result.map(x => ({
        id: x.id,
        name: x.leavetype,
        displayName: x.leavetype
      }));
    });
  }

  public async getLeaveReasonData() {
    this.Filter.perPage = 1500;
    this.leavereasonService.getLeaveReasonMaster(this.Filter, "").then((response: any) => {
      const result = response?.body ?? [];
      this.LeaveReasonData = result.map(x => ({
        id: x.id,
        name: x.leaveReason,
        displayName: x.leaveReason
      }));
    });
  }


}

