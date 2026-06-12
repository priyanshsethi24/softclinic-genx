import { Component, OnInit, HostListener } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { FormValidationService, ResourceTranslationService } from "pck-general-components";
import { EmployeeCategoryModel } from '../../models/employee-category-model';
import { EmployeeCategoryService } from '../../services/employee-category-service';

@Component({
  selector: 'hr-employee-category-detail',
  templateUrl: './employee-category-detail.component.html',
  styleUrls: ['./employee-category-detail.component.scss']
})
export class EmployeeCategoryDetailComponent implements OnInit {
  item: EmployeeCategoryModel;
  module: string = "EMPLOYEE_CATEGORY";

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null)
  });
  submitted = false;

  constructor(private employeeCategoryService: EmployeeCategoryService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.employeeCategoryService.getEmployeeCategory(id).then(
          (response) => {
            this.item = response;
          }
        );
      } else {
        this.item = new EmployeeCategoryModel();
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
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.item.id) {
      this.employeeCategoryService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.employeeCategoryService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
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
    this.save();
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
    this.router.navigate(["hr/employee-category"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
