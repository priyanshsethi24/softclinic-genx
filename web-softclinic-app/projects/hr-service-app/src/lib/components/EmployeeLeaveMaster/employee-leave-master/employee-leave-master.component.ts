import { EmployeeLeaveMasterDetailsComponent } from "./../employee-leave-master-details/employee-leave-master-details.component";
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { EmployeeLeaveMaster } from "../../../models/employee-leave-master";
import {
  CommonDropdownModel,
  Filter,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { EmployeeLeaveMasterService } from "../../../services/employee-leave-master-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { RejectedResponse } from "pck-api";
import { EmployeeLeaveMasterDetails } from "../../../models/employee-leave-master-details";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { SharedService } from "../../../services/shared.service";
import { EmployeeService } from "../../../services/employee-service";

@Component({
  selector: "hr-employee-leave-master",
  templateUrl: "./employee-leave-master.component.html",
  styleUrls: ["./employee-leave-master.component.css"],
})
export class EmployeeLeaveMasterComponent implements OnInit {
  @ViewChild(EmployeeLeaveMasterDetailsComponent, { static: false })
  employeeLeaveMasterDetails: EmployeeLeaveMasterDetailsComponent;

  @Input() item: EmployeeLeaveMaster;
  @Output() closeModal = new EventEmitter<any>();
  submitted = false;
  module: string = "EMPLOYEE_LEAVE_MASTER";

  Filter: Filter = new Filter();

  EmployeeRecords: any;
  searching = false;
  searchFailed = false;
  EmployeeData: CommonDropdownModel[];
  click$ = new Subject<string>();
  focus$ = new Subject<string>();
  employeeList: any[] = [];
  selectedEmployee: any = null;
  employeeName: any;
  isDisableEmployeeName: boolean = false;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Status: new FormControl(null),
    employeeName: new FormControl(null),
    employeeId: new FormControl("", Validators.required),
    employeeLeaveMasterDetails: new FormControl([]),
  });

  constructor(
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private employeeLeaveMasterService: EmployeeLeaveMasterService,
    public sharedservice: SharedService,
    private employeeService: EmployeeService,
  ) {}

  ngOnInit(): void {
    this.formGroup.controls["Code"].setValue(this.item.code);
    var id = this.item.id;
    if (id) {
      SwalLoaderUtility.showLoader();
      this.employeeLeaveMasterService
        .getEmployeeLeaveMasterById(id)
        .then(
          async (response) => {
            this.item = response;
            // this.employeeName = await this.getEmployeeName(response.employeeId);
            if (response.employeeId != null) {
              if (
                response.employeeId != "00000000-0000-0000-0000-000000000000"
              ) {
                this.sharedservice
                  .getEmployeeData(
                    "id eq " + response.employeeId,
                    "displayName,emailAddress,mobileNumber,userId,name,id",
                  )
                  .then((element) => {
                    this.employeeName = element.value[0].displayName;
                    this.isDisableEmployeeName = true;
                  });
              }
            }
            SwalLoaderUtility.hideLoader();
          },
          (rejected: RejectedResponse) => {
            SwalLoaderUtility.hideLoader();
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        )
        .catch((error) => {
          SwalLoaderUtility.hideLoader();
          this.formValidationService.showFailerToast("Invalid Data");
        });
    } else {
      this.item = new EmployeeLeaveMaster();
      this.item.employeeLeaveMasterDetails =
        new Array<EmployeeLeaveMasterDetails>();
      this.item.status = "ACTIVE";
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
      switchMap((term) =>
        term === ""
          ? []
          : new Promise((resolve, reject) => {
              this.BindMasterData(term).then(() => {
                resolve(this.EmployeeData);
                return this.EmployeeData;
              });
            }),
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      }),
    );

  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getEmployeeData(
          "startswith(tolower(name), '" +
            term +
            "')" +
            " and contains(tolower((name)),tolower('" +
            term +
            "')) or contains(tolower((code)),tolower('" +
            term +
            "'))",
          "id,Code,name,displayName",
          false,
        ),
      ]).then(function (response) {
        current.EmployeeData = response[0].value;
        resolve();
      });
    });
  }

  // async getEmployeeName(id: any): Promise<string> {
  //   const response = await this.employeeService.getEmployee(id);
  //   return response.name;
  // }

  onStatusChange(status) {
    this.item.status = status;
  }

  onBackClick() {
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    const saveButton =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    button.setAttribute("disabled", true);

    if (this.item.employeeId == undefined || this.item.employeeId == null) {
      this.formGroup.controls["employeeId"].markAsTouched();
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "EmployeeLeaveMaster.EmployeeNameRequired",
        ),
      );
      (button as HTMLElement).removeAttribute("disabled");
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    const salaryCalculationData = this.employeeLeaveMasterDetails.getData();
    if (salaryCalculationData.length <= 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "EmployeeLeaveMaster.EmployeeLeaveDetailsRequired",
        ),
      );
      (button as HTMLElement).removeAttribute("disabled");
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    this.submitted = true;
    this.formGroup.controls["Code"].setValue(this.item.code);

    this.item.leaveStartDate = new Date("2026-04-01");
    this.item.leaveEndDate = new Date("2026-03-31");

    if (this.item.id) {
      this.employeeLeaveMasterService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"),
          );
          this.isDisableEmployeeName = false;
          (button as HTMLElement).removeAttribute("disabled");
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          // this.formValidationService.BindServerErrors(this.formGroup, rejected);

          if (rejected.errors[0].field === "employeeName") {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "EmployeeLeaveMaster.EmployeeNameExist",
              ),
            );
          } else {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          }
        },
      );
    } else {
      this.employeeLeaveMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg"),
          );
          this.isDisableEmployeeName = false;
          (button as HTMLElement).removeAttribute("disabled");
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          // this.formValidationService.BindServerErrors(this.formGroup, rejected);
          if (rejected.errors[0].field === "employeeName") {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "EmployeeLeaveMaster.EmployeeNameExist",
              ),
            );
          } else {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          }
        },
      );
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  clearEmployeeName() {
    // if(this.item.employeeName["name"] == undefined) {
    //   if(this.tempNo != this.item.employeeName) {
    //     if (this.item.employeeName && (this.tempNo != this.item.employeeName)) {
    //       this.formGroup.controls["employeeName"].setErrors({ 'incorrect': true });
    //       return;
    //     }
    //   }
    // } else {
    //   if(this.tempNo != this.item.employeeName["name"]) {
    //     if (this.item.employeeName && (this.tempNo != this.item.employeeName["name"])) {
    //       this.formGroup.controls["employeeName"].setErrors({ 'incorrect': true });
    //       return;
    //     }
    //   }
    // }

    if (
      !this.employeeName ||
      this.employeeName == undefined ||
      this.employeeName == ""
    ) {
      this.item.employeeId = "00000000-0000-0000-0000-000000000000";
    }
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  public onEmployeeChange(event) {
    this.item.employeeId = event.item.id;
    this.employeeName = event.item.name;
  }

  @HostListener('document:keydown.control.s', ['$event'])
  handleSaveShortcut(event: KeyboardEvent) {
    event.preventDefault();
    const fakeEvent = { target: document.createElement('button') };
    this.save(fakeEvent);
  }

  @HostListener('document:keydown.escape', ['$event'])
  @HostListener('document:keydown.alt.shift.x', ['$event'])
  handleCloseShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.onBackClick();
  }
}
