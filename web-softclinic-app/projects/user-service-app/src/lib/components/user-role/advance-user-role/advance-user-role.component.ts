import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import {
  SCTableComponent, DataSource, TableColumn, TableActionColumn, TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
  FormValidationService
} from "pck-general-components";
import { MatTableDataSource } from '@angular/material/table';
import { ActivatedRoute, Router } from '@angular/router';
import { AdvModuleRoleRightDTOs, ModuleRoleRightDTOs, UserRoleModel } from '../../../model/user-role-model';
import { UserRoleService } from '../../../service/user-role-service';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ChangeUserPassword, UserMastersModel } from '../../../model/user-masters-model';
import { SharedService } from '../../../service/shared.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'user-advance-user-role',
  templateUrl: './advance-user-role.component.html',
  styleUrls: ['./advance-user-role.component.css']
})
export class AdvanceUserRoleComponent implements OnInit {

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
        this.userroleService.getRoleById(id).then((response) => {
          response.advmoduleRoleRightDTOs = response.advmoduleRoleRightDTOs.sort((a, b) => 0 - (a.name > b.name ? -1 : 1));
          this.userroleService.getadvmodulelist().then((moduleResponse) => {
            this.item.advmoduleRoleRightDTOs = new Array<AdvModuleRoleRightDTOs>();
            var removeArray = moduleResponse.filter(({ moduleId: id1 }) => !response.advmoduleRoleRightDTOs.some(({ moduleId: id2 }) => id2 === id1));
            // response.moduleRoleRightDTOs.forEach(element => {
            //   if (element.permission > 0) {
            //     element.permissions.forEach(childelement => {
            //       if (childelement == 1) {
            //         element.read = true;
            //       } else if(childelement == 2) {
            //         element.add = true;
            //       } else if(childelement == 4) {
            //         element.update = true;
            //       } else if(childelement == 8) {
            //         element.delete = true;
            //       } else if(childelement == 16) {
            //         element.print = true;
            //       } else if(childelement == 32) {
            //         element.signAndSave = true;
            //       }
            //     });
            //   } else {
            //     element.none = true;
            //   }
            // });
            if (removeArray)
              removeArray.forEach(ele => {
                response.advmoduleRoleRightDTOs.push(ele);
              })
            response.advmoduleRoleRightDTOs = response.advmoduleRoleRightDTOs.sort((a, b) => 0 - (a.name > b.name ? -1 : 1));
            this.item = response;
          });
        });
      } else {
        this.userroleService.getadvmodulelist().then((response) => {
          this.item.advmoduleRoleRightDTOs = new Array<AdvModuleRoleRightDTOs>();
          response.forEach(element => {
            element.name = element.displayName;
            this.item.advmoduleRoleRightDTOs.push({ name: element.name, roleId: element.roleId, moduleId: element.moduleId, permissionGranted: false });
            this.item.advmoduleRoleRightDTOs = this.item.advmoduleRoleRightDTOs.sort((a, b) => 0 - (a.name > b.name ? -1 : 1));
          });
        });
      }
    });
  }

  get UserRoleFormGroup() {
    return this.fGroup.controls;
  }

  onChangeItem(event, itemindex: AdvModuleRoleRightDTOs, type: string) {
    if(itemindex == null && type == 'selectAll') {
      for(let item of this.item.advmoduleRoleRightDTOs) {
        item.permissionGranted = (event.target as HTMLInputElement).checked;
      }
    }
    else {
      itemindex.permissionGranted = !itemindex.permissionGranted;
      // for(let item of this.item.advmoduleRoleRightDTOs) {
      //   item.permissionGranted = false;
      // }
    }

    // if(type == 'none') {
    //   itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
    // } else {
    //   itemindex.none = false;
    // }

    // if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
    //   itemindex.read = true;
    // }

    // itemindex[type] = !itemindex[type];

    // if(itemindex.name == 'Laboratory Result') {
    //   var sampleCollection = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Sample collection')
    //   sampleCollection[type] = itemindex[type];

    //   var certifiy = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Certification')
    //   certifiy[type] = itemindex[type];

    //   if(type == 'none') {
    //     itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
    //     sampleCollection.read = sampleCollection.add = sampleCollection.update = sampleCollection.delete = sampleCollection.print = sampleCollection.signAndSave = false;
    //     certifiy.read = certifiy.add = certifiy.update = certifiy.delete = certifiy.print = certifiy.signAndSave = false;
    //   } else {
    //     itemindex.none = false;
    //     sampleCollection.none = false;
    //     certifiy.none = false;
    //   }

    //   if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
    //     itemindex.read = true;
    //     sampleCollection.read = true;
    //     certifiy.read = true;
    //   }
    // }
    // else if(itemindex.name == 'Laboratory Sample collection') {
    //   var labResult = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Result')
    //   labResult[type] = itemindex[type];

    //   var certify = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Certification')
    //   certify[type] = itemindex[type];

    //   if(type == 'none') {
    //     itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
    //     labResult.read = labResult.add = labResult.update = labResult.delete = labResult.print = labResult.signAndSave = false;
    //     certify.read = certify.add = certify.update = certify.delete = certify.print = certify.signAndSave = false;
    //   } else {
    //     itemindex.none = false;
    //     labResult.none = false;
    //     certify.none = false;
    //   }

    //   if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
    //     itemindex.read = true;
    //     labResult.read = true;
    //     certify.read = true;
    //   }
    // }
    // else if(itemindex.name == 'Laboratory Certification') {
    //   var sampleCollection = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Sample collection')
    //   sampleCollection[type] = itemindex[type];

    //   var labResult = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Result')
    //   labResult[type] = itemindex[type];

    //   if(type == 'none') {
    //     itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
    //     sampleCollection.read = sampleCollection.add = sampleCollection.update = sampleCollection.delete = sampleCollection.print = sampleCollection.signAndSave = false;
    //     labResult.read = labResult.add = labResult.update = labResult.delete = labResult.print = labResult.signAndSave = false;
    //   } else {
    //     itemindex.none = false;
    //     sampleCollection.none = false;
    //     labResult.none = false;
    //   }

    //   if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
    //     itemindex.read = true;
    //     sampleCollection.read = true;
    //     labResult.read = true;
    //   }
    // }

    // if(itemindex.name == 'Billing & Settlements') {
    //   var appointmentSchedule = this.item.moduleRoleRightDTOs.find(x => x.name == 'Appointment Scheduling')
    //   appointmentSchedule[type] = itemindex[type];

    //   var cpoe = this.item.moduleRoleRightDTOs.find(x => x.name == 'CPOE')
    //   cpoe[type] = itemindex[type];

    //   if(type == 'none') {
    //     itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
    //     appointmentSchedule.read = appointmentSchedule.add = appointmentSchedule.update = appointmentSchedule.delete = appointmentSchedule.print = appointmentSchedule.signAndSave = false;
    //     cpoe.read = cpoe.add = cpoe.update = cpoe.delete = cpoe.print = cpoe.signAndSave = false;
    //   } else {
    //     itemindex.none = false;
    //     appointmentSchedule.none = false;
    //     cpoe.none = false;
    //   }

    //   if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
    //     itemindex.read = true;
    //     appointmentSchedule.read = true;
    //     cpoe.read = true;
    //   }
    // }
    // else if(itemindex.name == 'CPOE') {
    //   var billingSettle = this.item.moduleRoleRightDTOs.find(x => x.name == 'Billing & Settlements')
    //   billingSettle[type] = itemindex[type];

    //   var appointmentSchedule = this.item.moduleRoleRightDTOs.find(x => x.name == 'Appointment Scheduling')
    //   appointmentSchedule[type] = itemindex[type];

    //   if(type == 'none') {
    //     itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
    //     billingSettle.read = billingSettle.add = billingSettle.update = billingSettle.delete = billingSettle.print = billingSettle.signAndSave = false;
    //     appointmentSchedule.read = appointmentSchedule.add = appointmentSchedule.update = appointmentSchedule.delete = appointmentSchedule.print = appointmentSchedule.signAndSave = false;
    //   } else {
    //     itemindex.none = false;
    //     billingSettle.none = false;
    //     appointmentSchedule.none = false;
    //   }

    //   if(type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
    //     itemindex.read = true;
    //     billingSettle.read = true;
    //     appointmentSchedule.read = true;
    //   }
    // }
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.fGroup.markAllAsTouched();
    this.submitted = true;
    if (this.fGroup.invalid) { (button as HTMLElement).removeAttribute('disabled');
      return; }
    console.log(this.item)
    // this.item.moduleRoleRightDTOs.forEach((element, index) => {
    //   let total = 0;
    //   if (element.read) { total = total + 1; }
    //   if (element.add) { total = total + 2; }
    //   if (element.update) { total = total + 4; }
    //   if (element.delete) { total = total + 8; }
    //   if (element.print) { total = total + 16; }
    //   if (element.signAndSave) { total = total + 32; }
    //   element.permission = total;
    // });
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

  @HostListener('document:keydown.control.s', ['$event'])
  handleSaveShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.save();
  }

  @HostListener('document:keydown.escape', ['$event'])
  @HostListener('document:keydown.alt.shift.x', ['$event'])
  handleCancelShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.onBackClick();
  }
}
