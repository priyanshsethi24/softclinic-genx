import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { Router, ActivatedRoute } from '@angular/router';
import { isThisMonth } from 'date-fns';
import { UserRoleCustomModel } from '../../model/user-role-custom-model';
import { UserRoleCustomService } from '../../service/user-role-custom-service';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'user-user-role-detail-custom',
  templateUrl: './user-role-detail-custom.component.html',
  styleUrls: ['./user-role-detail-custom.component.css']
})
export class UserRoleDetailCustomComponent implements OnInit {
  item: UserRoleCustomModel;
  fGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl(""),
    Status: new FormControl(null)
  });
  submitted = false;
  PatientRegistration: string;
  AppointmentScheduling: string;
  PatientAccountingBilling: string;
  BayManagement: string;
  DoctorsWorkbench: string;
  ComputerisedphysicianOrderEntry: string;
  GeneralMasters: string;
  InventoryManagementSystem: string;
  PharmacyManagementSystem: string;
  ApplicationConfigurations: string;
  ApplicationSecurityAccessManagement: string;
  tabindex: number = 0;
  constructor(private router: Router,
    private UserRoleCustomService: UserRoleCustomService,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  module: string = "USER"
  ngOnInit(): void {
    this.PatientRegistration = this.translationService.translate("UserRoleCustom.PatientRegistration");
    this.AppointmentScheduling = this.translationService.translate("UserRoleCustom.AppointmentScheduling");
    this.PatientAccountingBilling = this.translationService.translate("UserRoleCustom.PatientAccountingBilling");
    this.BayManagement = this.translationService.translate("UserRoleCustom.BayManagement");
    this.DoctorsWorkbench = this.translationService.translate("UserRoleCustom.DoctorsWorkbench");
    this.ComputerisedphysicianOrderEntry = this.translationService.translate("UserRoleCustom.ComputerisedphysicianOrderEntry");
    this.GeneralMasters = this.translationService.translate("UserRoleCustom.GeneralMasters");
    this.InventoryManagementSystem = this.translationService.translate("UserRoleCustom.InventoryManagementSystem");
    this.PharmacyManagementSystem = this.translationService.translate("UserRoleCustom.PharmacyManagementSystem");
    this.ApplicationConfigurations = this.translationService.translate("UserRoleCustom.ApplicationConfigurations");
    this.ApplicationSecurityAccessManagement = this.translationService.translate("UserRoleCustom.ApplicationSecurityAccessManagement");

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.UserRoleCustomService.getUserrole(id).then((response: any) => {
          this.item = response;
        })
      }
      else {
        this.item = new UserRoleCustomModel();
        this.item.status = "ACTIVE";
      }
    })
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.fGroup.markAllAsTouched();
    this.submitted = true;
    if (this.fGroup.invalid) { (button as HTMLElement).removeAttribute('disabled');
      return; }
    if(this.item.id) {
      this.UserRoleCustomService.update(this.item).then((response) => {
        this.backToList();
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        });
    } else {
      this.UserRoleCustomService.create(this.item).then((response) => {
        this.backToList();
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        });
    }
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["user/user-roles-custom"]);
  }

  privewconfigration() {
  }
  onCodeChange(code) {
    this.item.code = code;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onGroupChange(item) {
    this.item.active = !item.active;
  }

  onTabClick(event) {
    this.tabindex = Number(event.index);
  }

  onStatusChange(status) {
    this.item.status = status;
  }
}
