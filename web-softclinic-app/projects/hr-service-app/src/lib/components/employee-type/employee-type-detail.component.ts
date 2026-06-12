import { Component, OnInit, HostListener } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { FormValidationService, ResourceTranslationService, CommonDropdownModel } from "pck-general-components";
import { EmployeeTypeModel } from '../../models/employee-type-model';
import { EmployeeTypeService } from '../../services/employee-type-service';
import { EmployeeCategoryService } from '../../services/employee-category-service';
import { SharedService } from '../../services/shared.service';
import { EmployeeService } from '../../services/employee-service';


@Component({
  selector: 'hr-employee-type-detail',
  templateUrl: './employee-type-detail.component.html',
  styleUrls: ['./employee-type-detail.component.scss']
})
export class EmployeeTypeDetailComponent implements OnInit {
  item: EmployeeTypeModel;
  employeeCategory: CommonDropdownModel[] = [];
  module: string = "EMPLOYEE_TYPE";
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    employeeCategoryId: new FormControl("", Validators.required),
    Status: new FormControl(null)
  });
  submitted = false;

  constructor(private employeeTypeService: EmployeeTypeService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private employeeCategoryService: EmployeeCategoryService,
    private sharedService: SharedService,
    private employeeService: EmployeeService) { }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    // this.sharedService.fetch_Enum_From_CommonService("EmployeeCategory").then((response: any) => {
    //   this.employeeCategory = response;
    // });
    this.employeeService.fetch_Enum("EmployeeCategorys").then((response) => {
      this.employeeCategory = response;
    });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.employeeTypeService.getEmployeeType(id).then(
          (response) => {
            this.item = response;
          }
        );
      } else {
        this.item = new EmployeeTypeModel();
        this.item.status = "ACTIVE";
      }
    });
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }


  onemployeeCategorySelection(id) {
    this.item.employeeCategoryId = id;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.id) {
        this.employeeTypeService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
          this.backToList();
          (button as HTMLElement).removeAttribute('disabled');
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.employeeTypeService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
            this.backToList();
            (button as HTMLElement).removeAttribute('disabled');
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }

    }
    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }

  }

  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }

  onBackClick() {
    this.backToList();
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

  private backToList() {
    this.router.navigate(["hr/employee-type"]);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
