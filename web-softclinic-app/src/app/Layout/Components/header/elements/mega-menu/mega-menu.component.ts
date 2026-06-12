import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ResourceTranslationService, FormValidationService, CommonMethod } from 'pck-general-components';

@Component({
  selector: 'app-mega-menu',
  templateUrl: './mega-menu.component.html',
})
export class MegamenuComponent implements OnInit {
  public value: boolean = false;
  public checkPatientRegistrationPermission: boolean = false;
  public checkAppointmentPermission: boolean = false;
  public checkOrderEntryPermission: boolean = false;
  public checkBillingPermission: boolean = false;

  constructor(
    public translationService: ResourceTranslationService,
    private router: Router,
    private formValidationService: FormValidationService,
    public commonmethod: CommonMethod,
  ) { }

  ngOnInit() {
    this.PatientRegistrationPermission();
    this.AppointmentPermission();
    this.OrderEntryPermission();
    this.BillingPermission();
  }

  hideMegamenu() {
    this.value = !this.value;
  }


  PatientRegistrationPermission() {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "AA" || x.Name == "Patient ServiceMaster"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkPatientRegistrationPermission = true;
        } else {
          this.checkPatientRegistrationPermission = false;
        }
      }
    }
  }

  AppointmentPermission() {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "AG" || x.Name == "Appointment Scheduling"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkAppointmentPermission = true;
        } else {
          this.checkAppointmentPermission = false;
        }
      }
    }
  }

  OrderEntryPermission() {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "AP" || x.Name == "CPOE"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkOrderEntryPermission = true;
        } else {
          this.checkOrderEntryPermission = false;
        }
      }
    }
  }

  BillingPermission() {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "CB" || x.Name == "Billing & Sattlements" || x.Name == "Billing Dashboard"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkBillingPermission = true;
        } else {
          this.checkBillingPermission = false;
        }
      }
    }
  }

  navigateToPatientRegistration() {
    if (this.checkPatientRegistrationPermission == true) {
      this.router.navigate(["/patient/patientregistration/create"]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
  }

  navigateToAppointment() {
    if (this.checkAppointmentPermission == true) {
      this.router.navigate(["/cpoe/appointment-outpatient/create"]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
  }

  navigateToOrderEntry() {
    if (this.checkOrderEntryPermission == true) {
      this.router.navigate(["/cpoe/dwb-list"]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
  }

  navigateToBilling() {
    if (this.checkBillingPermission == true) {
      this.router.navigate(["/accounts/billing-main"]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
  }

  navigateToShortcutKeys() {
    this.router.navigate(["/common/keyboard-shortcuts"]);
  }
}
