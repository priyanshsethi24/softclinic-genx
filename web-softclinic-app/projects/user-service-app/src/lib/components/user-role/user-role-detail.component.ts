import { Component, OnInit } from '@angular/core';
import { UserRoleModel, ModuleRoleRightDTOs } from '../../model/user-role-model';
import { UserRoleService } from '../../service/user-role-service';
import { Router, ActivatedRoute } from '@angular/router';
import { Validators, FormGroup, FormControl } from '@angular/forms';
import { RejectedResponse } from "pck-api";
import { CommonDropdownModel, FormValidationService, ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cmn-user-role-detail',
  templateUrl: './user-role-detail.component.html',
  styleUrls: ['./user-role-detail.component.scss']
})
export class UserRoleDetailComponent implements OnInit {
  item: UserRoleModel = new UserRoleModel();
  fGroup = new FormGroup({
    Name: new FormControl("", Validators.required)
  });
  submitted = false;
  arrParent: number[] = [1, 2, 4, 8, 16, 32];
  constructor(private userroleService: UserRoleService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) {
  }

  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.userroleService.getUserrole(id).then((response) => {
          response.moduleRoleRightDTOs = response.moduleRoleRightDTOs.sort((a, b) => 0 - (a.name > b.name ? -1 : 1));
          this.userroleService.getmodulelist().then((moduleResponse) => {
            this.item.moduleRoleRightDTOs = new Array<ModuleRoleRightDTOs>();
            var removeArray = moduleResponse.filter(({ moduleId: id1 }) => !response.moduleRoleRightDTOs.some(({ moduleId: id2 }) => id2 === id1));
            response.moduleRoleRightDTOs.forEach(element => {
              if (element.permission > 0) {
                element.permissions.forEach(childelement => {
                  if (childelement == 1) {
                    element.read = true;
                  } else if(childelement == 2) {
                    element.add = true;
                  } else if(childelement == 4) {
                    element.update = true;
                  } else if(childelement == 8) {
                    element.delete = true;
                  } else if(childelement == 16) {
                    element.print = true;
                  } else if(childelement == 32) {
                    element.signAndSave = true;
                  }
                });
              } else {
                element.none = true;
              }
            });
            if (removeArray)
              removeArray.forEach(ele => {
                response.moduleRoleRightDTOs.push(ele);
              })
            response.moduleRoleRightDTOs = response.moduleRoleRightDTOs.sort((a, b) => 0 - (a.name > b.name ? -1 : 1));
            this.item = response;
          });
        });
      } else {
        this.userroleService.getmodulelist().then((response) => {
          this.item.moduleRoleRightDTOs = new Array<ModuleRoleRightDTOs>();
          response.forEach(element => {
            element.name = element.displayName;
            this.item.moduleRoleRightDTOs.push({ name: element.name, roleId: element.roleId, moduleId: element.moduleId, permission: 0, none: false, add: true, read: true, update: true, delete: true, print: true, signAndSave: true, permissions: [] });
            this.item.moduleRoleRightDTOs = this.item.moduleRoleRightDTOs.sort((a, b) => 0 - (a.name > b.name ? -1 : 1));
          });
        });
      }
    });
  }

  get UserRoleFormGroup() {
    return this.fGroup.controls;
  }

  onChangeItem(itemindex: ModuleRoleRightDTOs, type: string) {
    if(type == 'none') {
      itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
    } else {
      itemindex.none = false;
    }

    if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
      itemindex.read = true;
    }

    itemindex[type] = !itemindex[type];

    if(itemindex.name == 'Laboratory Result') {
      var sampleCollection = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Sample collection')
      sampleCollection[type] = itemindex[type];

      var certifiy = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Certification')
      certifiy[type] = itemindex[type];

      if(type == 'none') {
        itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
        sampleCollection.read = sampleCollection.add = sampleCollection.update = sampleCollection.delete = sampleCollection.print = sampleCollection.signAndSave = false;
        certifiy.read = certifiy.add = certifiy.update = certifiy.delete = certifiy.print = certifiy.signAndSave = false;
      } else {
        itemindex.none = false;
        sampleCollection.none = false;
        certifiy.none = false;
      }

      if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
        itemindex.read = true;
        sampleCollection.read = true;
        certifiy.read = true;
      }
    }
    else if(itemindex.name == 'Laboratory Sample collection') {
      var labResult = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Result')
      labResult[type] = itemindex[type];

      var certify = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Certification')
      certify[type] = itemindex[type];

      if(type == 'none') {
        itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
        labResult.read = labResult.add = labResult.update = labResult.delete = labResult.print = labResult.signAndSave = false;
        certify.read = certify.add = certify.update = certify.delete = certify.print = certify.signAndSave = false;
      } else {
        itemindex.none = false;
        labResult.none = false;
        certify.none = false;
      }

      if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
        itemindex.read = true;
        labResult.read = true;
        certify.read = true;
      }
    }
    else if(itemindex.name == 'Laboratory Certification') {
      var sampleCollection = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Sample collection')
      sampleCollection[type] = itemindex[type];

      var labResult = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Result')
      labResult[type] = itemindex[type];

      if(type == 'none') {
        itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
        sampleCollection.read = sampleCollection.add = sampleCollection.update = sampleCollection.delete = sampleCollection.print = sampleCollection.signAndSave = false;
        labResult.read = labResult.add = labResult.update = labResult.delete = labResult.print = labResult.signAndSave = false;
      } else {
        itemindex.none = false;
        sampleCollection.none = false;
        labResult.none = false;
      }

      if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
        itemindex.read = true;
        sampleCollection.read = true;
        labResult.read = true;
      }
    }

    if(itemindex.name == 'Billing & Settlements') {
      var appointmentSchedule = this.item.moduleRoleRightDTOs.find(x => x.name == 'Appointment Scheduling')
      appointmentSchedule[type] = itemindex[type];

      var cpoe = this.item.moduleRoleRightDTOs.find(x => x.name == 'CPOE')
      cpoe[type] = itemindex[type];

      if(type == 'none') {
        itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
        appointmentSchedule.read = appointmentSchedule.add = appointmentSchedule.update = appointmentSchedule.delete = appointmentSchedule.print = appointmentSchedule.signAndSave = false;
        cpoe.read = cpoe.add = cpoe.update = cpoe.delete = cpoe.print = cpoe.signAndSave = false;
      } else {
        itemindex.none = false;
        appointmentSchedule.none = false;
        cpoe.none = false;
      }

      if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
        itemindex.read = true;
        appointmentSchedule.read = true;
        cpoe.read = true;
      }
    }
    else if(itemindex.name == 'CPOE') {
      var billingSettle = this.item.moduleRoleRightDTOs.find(x => x.name == 'Billing & Settlements')
      billingSettle[type] = itemindex[type];

      var appointmentSchedule = this.item.moduleRoleRightDTOs.find(x => x.name == 'Appointment Scheduling')
      appointmentSchedule[type] = itemindex[type];

      if(type == 'none') {
        itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
        billingSettle.read = billingSettle.add = billingSettle.update = billingSettle.delete = billingSettle.print = billingSettle.signAndSave = false;
        appointmentSchedule.read = appointmentSchedule.add = appointmentSchedule.update = appointmentSchedule.delete = appointmentSchedule.print = appointmentSchedule.signAndSave = false;
      } else {
        itemindex.none = false;
        billingSettle.none = false;
        appointmentSchedule.none = false;
      }

      if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
        itemindex.read = true;
        billingSettle.read = true;
        appointmentSchedule.read = true;
      }
    }
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.fGroup.markAllAsTouched();
    this.submitted = true;
    if (this.fGroup.invalid) { (button as HTMLElement).removeAttribute('disabled');
      return; }
    this.item.moduleRoleRightDTOs.forEach((element, index) => {
      let total = 0;
      if (element.read) { total = total + 1; }
      if (element.add) { total = total + 2; }
      if (element.update) { total = total + 4; }
      if (element.delete) { total = total + 8; }
      if (element.print) { total = total + 16; }
      if (element.signAndSave) { total = total + 32; }
      element.permission = total;
    });
    if(this.item.id) {
      this.userroleService.update(this.item).then((response) => {
        this.backToList();
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        });
    } else {
      this.userroleService.create(this.item).then((response) => {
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
    this.router.navigate(["user/user-roles"]);
  }

  selAllColumn(item) { }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
