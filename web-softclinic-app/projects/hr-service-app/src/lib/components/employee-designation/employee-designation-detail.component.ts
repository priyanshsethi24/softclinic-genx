import { Component, OnInit, HostListener } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { FormValidationService, ResourceTranslationService } from "pck-general-components";
import { EmployeeDesignationModel } from '../../models/employee-designation-model';
import { EmployeeDesignationService } from '../../services/employee-designation-service';

@Component({
  selector: 'hr-employee-designation-detail',
  templateUrl: './employee-designation-detail.component.html',
  styleUrls: ['./employee-designation-detail.component.scss']
})
export class EmployeeDesignationDetailComponent implements OnInit {
  item: EmployeeDesignationModel;
  module: string = "EMPLOYEE_DESIGNATION";
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    // Name: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    DesignationShortName: new FormControl(null),
    IsHead: new FormControl()
  });
  submitted = false;

  constructor(private employeeDesignationService: EmployeeDesignationService,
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
        this.employeeDesignationService.getEmployeeDesignation(id).then(
          (response) => {
            this.item = response;
          }
        );
      } else {
        this.item = new EmployeeDesignationModel();
        this.item.status = "ACTIVE";
        this.item.isHead = false;
      }
    });
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onChange(event) {
    this.item.isHead = event;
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
        this.employeeDesignationService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
          this.backToList();
          (button as HTMLElement).removeAttribute('disabled');
        }, (rejected: RejectedResponse) => {
          (button as HTMLElement).removeAttribute('disabled');
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
      } else {
        this.employeeDesignationService.create(this.item).then(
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
    } catch(error) {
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
    this.router.navigate(["hr/employee-designation"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
