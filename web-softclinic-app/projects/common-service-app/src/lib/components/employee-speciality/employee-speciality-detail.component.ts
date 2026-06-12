import { Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { EmployeeSpecialityModel } from "../../models/employee-speciality-model";
import { EmployeeSpecialityService } from "../../services/employee-speciality-service";
import { RejectedResponse } from "pck-api";
import {
  FormValidationService,
  ResourceTranslationService,
  CommonDropdownModel,
  MatSelectComponent,
} from "pck-general-components";
import { ServicesService } from '../../services/services-service';
import { ServiceGroupMasterService } from '../../services/service-group-master-service';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';


@Component({
  selector: 'cmn-employee-speciality-detail',
  templateUrl: './employee-speciality-detail.component.html',
  styleUrls: ['./employee-speciality-detail.component.scss']
})
export class EmployeeSpecialityDetailComponent implements OnInit {
  @ViewChild("ServiceGroupListData", { static: true })
  private ServiceGroupListComponent: MatSelectComponent;
  @ViewChild("ResultEntryTypedataList", { static: false })
  private resultEntryTypeComponent: MatSelectComponent;
  @Input() item: EmployeeSpecialityModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    ResultEntryType: new FormControl(null),
    ServiceGroup: new FormControl(null),
  });
  submitted = false;
  module: string = "EMPLOYEE_SPECIALITY";
  isResultTypeEnable: boolean = false;
  ServiceGroupList: any = [];
  ResultEntryTypeList: CommonDropdownModel[] = [];
  isResultEntryTypeDisabled: boolean = true;
  @Output() closeModal = new EventEmitter<any>();
  constructor(private employeeSpecialityService: EmployeeSpecialityService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private servicesService: ServicesService,
    public spinner: NgxSpinnerService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.formGroup.controls['Code'].setValue(this.item.code);
    this.spinner.show('employeeSpecialitySpinner');
    const id = this.item.id;
    Promise.all([
      this.servicesService.fetchOdata("type eq 'servicegroup'", ""),
      this.employeeSpecialityService.fetch_Enum("ResultEntryType"),
      id ? this.employeeSpecialityService.getEmployeeSpeciality(id) : Promise.resolve(null)
    ]).then((results: any[]) => {
      this.spinner.hide('employeeSpecialitySpinner');
      const sgRes = results[0];
      this.ResultEntryTypeList = results[1];
      this.ServiceGroupList = sgRes.value;
      this.ServiceGroupListComponent.setDataSource(sgRes.value);
      const empRes = results[2];
      if (empRes) {
        this.item = empRes;
        if (this.item.serviceGroup) {
          const serviceGroup = this.ServiceGroupList.find(
            (x) => x.id === this.item.serviceGroup
          );
          if (serviceGroup && serviceGroup.name == "Laboratory") {
            this.isResultTypeEnable = true;
          } else {
            this.isResultTypeEnable = false;
          }
        }
      } else {
        this.item = new EmployeeSpecialityModel();
        this.item.status = "ACTIVE";
      }
      setTimeout(() => this.syncEmployeeSpecialitySelectsFromModel(), 0);
    });
  }

  private syncEmployeeSpecialitySelectsFromModel(): void {
    const emptyGuid = '00000000-0000-0000-0000-000000000000';
    let sg = this.item.serviceGroup;
    let rt = this.item.resultEntryType;
    if (sg === emptyGuid || sg === '' || sg === undefined) {
      sg = null;
    }
    if (rt === emptyGuid || rt === '' || rt === undefined) {
      rt = null;
    }
    this.formGroup.get('ServiceGroup')?.patchValue(sg ?? null, { emitEvent: false });
    this.formGroup.get('ResultEntryType')?.patchValue(rt ?? null, { emitEvent: false });
    if (this.ServiceGroupListComponent) {
      this.ServiceGroupListComponent.selected = sg ?? null;
    }
    if (this.resultEntryTypeComponent) {
      this.resultEntryTypeComponent.selected = rt ?? null;
    }
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onResultEntryTypeListSelection(event) {
    this.item.resultEntryType = event;
    this.formGroup.get('ResultEntryType')?.patchValue(event ?? null, { emitEvent: false });
    if (this.resultEntryTypeComponent) {
      this.resultEntryTypeComponent.selected = event ?? null;
    }
  }
  onEmployeeSpecialitySelection(event) {
    this.item.serviceGroup = event;
    this.formGroup.get('ServiceGroup')?.patchValue(event ?? null, { emitEvent: false });
    if (this.ServiceGroupListComponent) {
      this.ServiceGroupListComponent.selected = event ?? null;
    }
    const serviceGroup = this.ServiceGroupList.find(
      (x) => x.id === event
    );
    if(serviceGroup.name == "Laboratory") {
      this.isResultTypeEnable = true;
    }
    else {
      this.isResultTypeEnable = false;
      this.item.resultEntryType = "";
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.formGroup.controls["Code"].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if(this.item.id) {
        this.employeeSpecialityService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
          (button as HTMLElement).removeAttribute('disabled');
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.employeeSpecialityService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }


  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      this.save(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && (event.key === 'x' || event.key === 'X')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    // this.router.navigate(["generalmaster/employee-speciality"]);
    this.closeModal.emit();
  }
}
