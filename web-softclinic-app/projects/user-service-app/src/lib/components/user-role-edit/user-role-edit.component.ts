import { Component, Input, OnDestroy, OnInit, OnChanges } from "@angular/core";
import {
  UserRoleModel,
  ModuleRoleRightDTOs,
} from "../../model/user-role-model";
import { UserRoleService } from "../../service/user-role-service";
import { Router, ActivatedRoute } from "@angular/router";
import { Validators, FormGroup, FormControl } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { el } from "date-fns/locale";
import { Subscription } from "rxjs";
import { UserSubModuleRoleRights } from "../../model/userss-model";

@Component({
  selector: "user-user-role-edit",
  templateUrl: "./user-role-edit.component.html",
  styleUrls: ["./user-role-edit.component.css"],
})
export class UserRoleEditComponent implements OnInit, OnChanges, OnDestroy {
  // item: UserRoleModel = new UserRoleModel();
  // @Input() rowData: any;
  @Input() itemData: UserSubModuleRoleRights[];
  userItem: UserSubModuleRoleRights;
  itemsToShow: any;
  groupedItemData: { [key: string]: UserSubModuleRoleRights[] } = {};
  tempData: any = [];
  fGroup = new FormGroup({
    Name: new FormControl("", Validators.required),
  });
  submitted = false;
  arrParent: number[] = [1, 2, 4, 8, 16, 32];
  private roleIds: any;
  private roleSubscription: Subscription;
  constructor(
    private userroleService: UserRoleService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) {
    this.roleSubscription = this.userroleService.roleIdsSubject.subscribe(
      (value) => {
        if (value) {
          console.log("roleIds received:", value);
          this.roleIds = value;
          this.loadRoleData();
        }
      }
    );
  }

  loadRoleData() {
    if (!this.roleIds) {
      console.warn("roleIds not available");
      return;
    }

    if (!this.itemData) {
      this.itemData = [];
    }

    this.route.params.subscribe((param) => {
      var id = param["id"];
      if (this.roleIds.assignRole && this.roleIds.assignRole.length > 0) {
        let roleIds = this.roleIds.assignRole.map((x) => x.item_id);
        this.userroleService.getRoleByIds(roleIds).then((res: any) => {
          this.itemsToShow = [];

          if (!res || res.length === 0) {
            return;
          }

          res.forEach((module) => {
            if (!module.subModule || module.subModule.length === 0) {
              return;
            }

            module.subModule.forEach((subModule) => {
              const existingItem = this.itemData.find(
                (x) =>
                  x.facilityId == this.roleIds.facilityId &&
                  x.moduleId === module.moduleId &&
                  x.subModuleCode === subModule.subModuleCode
              );

              if (existingItem) {
                existingItem.name = module.name;
                existingItem.submodulename = subModule.subModuleName;
                this.itemsToShow.push(existingItem);
              } else {
                this.userItem = new UserSubModuleRoleRights();
                this.userItem.name = module.name;
                this.userItem.moduleId = module.moduleId;
                this.userItem.subModuleCode = subModule.subModuleCode;
                this.userItem.submodulename = subModule.subModuleName;
                this.userItem.read = true;
                this.userItem.add = true;
                this.userItem.update = true;
                this.userItem.delete = true;
                this.userItem.print = true;
                this.userItem.selectAll = true;
                this.userItem.facilityId = this.roleIds.facilityId;
                this.itemsToShow.push(this.userItem);
                this.itemData.push(this.userItem);
              }
            });
          });

          this.itemsToShow.sort((a, b) =>
            a.subModuleCode.localeCompare(b.subModuleCode)
          );
          this.itemsToShow.forEach((item) => {
            if (
              item.read &&
              item.add &&
              item.update &&
              item.delete &&
              item.print
            ) {
              item.selectAll = true;
            }
          });
        });
      }
    });
  }

  ngOnInit() {
    console.log("ngOnInit - itemData:", this.itemData);
    if (!this.itemData) {
      this.itemData = [];
    }
    if (!this.itemsToShow) {
      this.itemsToShow = [];
    }
  }

  ngOnChanges() {
    if (this.roleIds && this.itemData) {
      this.loadRoleData();
    }
  }

  oldNgOnInit() {
    this.route.params.subscribe((param) => {
      var id = param["id"];
      if (!id) {
        if (
          this.roleIds &&
          this.roleIds.assignRole &&
          this.roleIds.assignRole.length > 0
        ) {
          if (!this.itemData) {
            this.itemData = new Array<UserSubModuleRoleRights>();
            let roleIds = this.roleIds.assignRole.map((x) => x.item_id);
            this.userroleService.getRoleByIds(roleIds).then((res: any) => {
              console.log(res);
              let data = res;
              data.forEach((ele) => {
                ele.subModule.forEach((x) => {
                  this.userItem = new UserSubModuleRoleRights();
                  this.userItem.name = ele.name;
                  this.userItem.subModuleCode = x.subModuleCode;
                  this.userItem.submodulename = x.subModuleName;
                  this.userItem.moduleId = ele.moduleId;
                  this.userItem.read = true;
                  this.userItem.add = true;
                  this.userItem.update = true;
                  this.userItem.delete = true;
                  this.userItem.print = true;
                  this.userItem.selectAll = true;
                  this.userItem.facilityId = this.roleIds.facilityId;
                  this.itemData.push(this.userItem);

                  if (!this.groupedItemData[this.userItem.facilityId]) {
                    this.groupedItemData[this.userItem.facilityId] = [];
                  }

                  this.groupedItemData[this.userItem.facilityId].push(
                    this.userItem
                  );
                });
              });
              console.log(this.itemData);
              console.log(this.groupedItemData);
            });

            this.itemsToShow = this.itemData;
          } else {
            let roleIds = this.roleIds.assignRole.map((x) => x.item_id);
            this.userroleService
              .getRoleByIds(roleIds)
              .then((res: any) => {
                const ids = this.itemData.map((item) => {
                  if (item.facilityId == this.roleIds.facilityId) {
                    return item.moduleId;
                  }
                });
                const distinctIds = Array.from(new Set(ids));
                console.log(distinctIds);

                if (distinctIds && distinctIds.length > 0) {
                  let found = res.filter(
                    (x) => !distinctIds.includes(x.moduleId)
                  );
                  if (found && found.length > 0) {
                    console.log(res);
                    let data = found;
                    data.forEach((ele) => {
                      ele.subModule.forEach((x) => {
                        // if (x.facilityId === this.currentFacilityId) {
                        this.userItem = new UserSubModuleRoleRights();
                        this.userItem.name = ele.name;
                        this.userItem.moduleId = ele.moduleId;
                        this.userItem.subModuleCode = x.subModuleCode;
                        this.userItem.submodulename = x.subModuleName;
                        this.userItem.read = true;
                        this.userItem.add = true;
                        this.userItem.update = true;
                        this.userItem.delete = true;
                        this.userItem.print = true;
                        this.userItem.selectAll = true;
                        this.userItem.facilityId = this.roleIds.facilityId;
                        this.itemData.push(this.userItem);

                        if (!this.groupedItemData[this.userItem.facilityId]) {
                          this.groupedItemData[this.userItem.facilityId] = [];
                        }
                        this.groupedItemData[this.userItem.facilityId].push(
                          this.userItem
                        );
                      });
                    });
                  } else {
                    let found = res.map((x) => x.moduleId);
                    let data2 = [];
                    console.log(this.itemData);
                    if (found && found.length > 0) {
                      found.forEach((x) => {
                        let find = this.itemData.filter((y) => y.moduleId == x);
                        if (find && find.length > 0) {
                          find.forEach((z) => {
                            data2.push(z);
                          });
                        }
                      });
                    }
                    if (data2.some((x) => x != undefined)) {
                      const matchedData = data2.filter((data2Item) =>
                        this.itemData.some(
                          (itemDataItem) =>
                            itemDataItem.moduleId === data2Item.moduleId &&
                            itemDataItem.facilityId === data2Item.facilityId
                        )
                      );

                      this.itemData = this.itemData.filter((itemDataItem) =>
                        matchedData.some(
                          (matchedItem) =>
                            matchedItem.moduleId === itemDataItem.moduleId &&
                            matchedItem.facilityId === itemDataItem.facilityId
                        )
                      );

                      if (matchedData.length > 0) {
                        this.itemsToShow = matchedData;

                        matchedData.forEach((matchedItem) => {
                          if (
                            !this.itemData.some(
                              (item) =>
                                item.moduleId === matchedItem.moduleId &&
                                item.facilityId === matchedItem.facilityId
                            )
                          ) {
                            this.itemData.push(matchedItem);
                          }
                        });
                      } else {
                        this.itemData = [];
                        this.itemsToShow = [];
                      }

                      console.log("Updated itemData:", this.itemData);
                      console.log("Items to Show:", this.itemsToShow);
                    }
                  }
                } else {
                  res.forEach((ele) => {
                    res.subModule.forEach((x) => {
                      // if (x.facilityId === this.currentFacilityId) {
                      this.userItem = new UserSubModuleRoleRights();
                      this.userItem.name = ele.name;
                      this.userItem.moduleId = ele.moduleId;
                      this.userItem.subModuleCode = x.subModuleCode;
                      this.userItem.submodulename = x.subModuleName;
                      this.userItem.read = true;
                      this.userItem.add = true;
                      this.userItem.update = true;
                      this.userItem.delete = true;
                      this.userItem.print = true;
                      this.userItem.selectAll = true;
                      this.userItem.facilityId = this.roleIds.facilityId;
                      this.itemData.push(this.userItem);

                      if (!this.groupedItemData[this.userItem.facilityId]) {
                        this.groupedItemData[this.userItem.facilityId] = [];
                      }
                      this.groupedItemData[this.userItem.facilityId].push(
                        this.userItem
                      );
                    });
                  });
                }

                console.log(this.itemData);
                console.log(this.groupedItemData);
              })
              .then(() => {
                this.itemsToShow = this.itemData.filter(
                  (x) => x.facilityId == this.roleIds.facilityId
                );
              });
          }
        }
      }
    });

    // this.route.params.subscribe((params) => {
    //   let userId = params["userId"];
    //   let isEdit = params["isEdit"];
    //   console.log(userId)
    //   console.log(isEdit)
    //   if (isEdit) {
    //   }
    //   else {
    //     if (this.roleIds && this.roleIds.length > 0) {
    //       this.userroleService.getRoleByIds(this.roleIds).then((res) => {
    //         console.log(res)
    //       })
    //     }
    //   }
    // })
    // if (this.roleIds && this.roleIds.length > 0) {
    //   this.userroleService.getRoleByIds(this.roleIds).then((res) => {
    //     console.log(res)
    //   })
    // }
    // this.route.params.subscribe((params) => {
    //   var id = params["id"];
    //   if (id) {
    //     this.userroleService.getUserrole(id).then((response) => {
    //       response.moduleRoleRightDTOs = response.moduleRoleRightDTOs.sort((a, b) => 0 - (a.name > b.name ? -1 : 1));
    //       this.userroleService.getmodulelist().then((moduleResponse) => {
    //         this.item.moduleRoleRightDTOs = new Array<ModuleRoleRightDTOs>();
    //         var removeArray = moduleResponse.filter(({ moduleId: id1 }) => !response.moduleRoleRightDTOs.some(({ moduleId: id2 }) => id2 === id1));
    //         response.moduleRoleRightDTOs.forEach(element => {
    //           if (element.permission > 0) {
    //             element.permissions.forEach(childelement => {
    //               if (childelement == 1) {
    //                 element.read = true;
    //               } else if (childelement == 2) {
    //                 element.add = true;
    //               } else if (childelement == 4) {
    //                 element.update = true;
    //               } else if (childelement == 8) {
    //                 element.delete = true;
    //               } else if (childelement == 16) {
    //                 element.print = true;
    //               } else if (childelement == 32) {
    //                 element.signAndSave = true;
    //               }
    //             });
    //           } else {
    //             element.none = true;
    //           }

    //           if (element.add && element.read && element.delete && element.print) {
    //             element.selectAll = true;
    //           } else {
    //             element.none = true;
    //           }
    //         });
    //         if (removeArray)
    //           removeArray.forEach(ele => {
    //             response.moduleRoleRightDTOs.push(ele);
    //           })
    //         response.moduleRoleRightDTOs = response.moduleRoleRightDTOs.sort((a, b) => 0 - (a.name > b.name ? -1 : 1));
    //         this.item = response;
    //         var readAll = response.moduleRoleRightDTOs.some(x => x.read != true)
    //         if (!readAll) {
    //           this.item.read = true;
    //         }
    //         var addAll = response.moduleRoleRightDTOs.some(x => x.add != true)
    //         if (!addAll) {
    //           this.item.add = true;
    //         }
    //         var updateAll = response.moduleRoleRightDTOs.some(x => x.update != true)
    //         if (!updateAll) {
    //           this.item.update = true;
    //         }
    //         var deleteAll = response.moduleRoleRightDTOs.some(x => x.delete != true)
    //         if (!deleteAll) {
    //           this.item.delete = true;
    //         }
    //         var printAll = response.moduleRoleRightDTOs.some(x => x.print != true)
    //         if (!printAll) {
    //           this.item.print = true;
    //         }
    //       });
    //     });
    //   } else {
    //     this.userroleService.getmodulelist().then((response) => {
    //       this.item.moduleRoleRightDTOs = new Array<ModuleRoleRightDTOs>();
    //       response.forEach(element => {
    //         element.name = element.displayName;
    //         this.item.moduleRoleRightDTOs.push({ name: element.name, roleId: element.roleId, moduleId: element.moduleId, permission: 0, none: true, add: false, read: false, update: false, delete: false, print: false, signAndSave: false, selectAll: false, permissions: [] });
    //         this.item.moduleRoleRightDTOs = this.item.moduleRoleRightDTOs.sort((a, b) => 0 - (a.name > b.name ? -1 : 1));
    //       });
    //     });
    //   }
    // });
  }

  get UserRoleFormGroup() {
    return this.fGroup.controls;
  }

  // onChangeItem(itemindex: ModuleRoleRightDTOs, type: string) {

  //   if (type == 'none') {
  //     itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = itemindex.selectAll = false;
  //   } else {
  //     itemindex.none = false;
  //   }

  //   if (type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
  //     itemindex.read = true;
  //   }

  //   if (type == 'selectAll') {
  //     if (itemindex.selectAll == false) {
  //       itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = true;
  //       itemindex.none = false;
  //     } else {
  //       itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = false;
  //       itemindex.none = true;
  //     }
  //   }

  //   itemindex[type] = !itemindex[type];

  //   if (type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'read') {
  //     if (!itemindex[type]) {
  //       itemindex.selectAll = false;
  //       this.item[type] = false;
  //     }
  //     else {
  //       if (itemindex.selectAll == false) {
  //         itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.selectAll = true;
  //         itemindex.none = false;
  //         var found = this.item.moduleRoleRightDTOs.some(x => x[type] != true);
  //         if (!found) {
  //           this.item[type] = true
  //         }
  //       } else {
  //         itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = false;
  //         itemindex.none = true;
  //       }
  //     }
  //   }

  //   if (itemindex.name == 'Laboratory Result') {

  //     var sampleCollection = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Sample collection')
  //     sampleCollection[type] = itemindex[type];

  //     var certifiy = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Certification')
  //     certifiy[type] = itemindex[type];

  //     if (type == 'none') {
  //       itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
  //       sampleCollection.read = sampleCollection.add = sampleCollection.update = sampleCollection.delete = sampleCollection.print = sampleCollection.signAndSave = false;
  //       certifiy.read = certifiy.add = certifiy.update = certifiy.delete = certifiy.print = certifiy.signAndSave = false;
  //     } else {
  //       itemindex.none = false;
  //       sampleCollection.none = false;
  //       certifiy.none = false;
  //     }

  //     if (type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
  //       itemindex.read = true;
  //       sampleCollection.read = true;
  //       certifiy.read = true;
  //     }
  //   }
  //   else if (itemindex.name == 'Laboratory Sample collection') {

  //     var labResult = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Result')
  //     labResult[type] = itemindex[type];

  //     var certify = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Certification')
  //     certify[type] = itemindex[type];

  //     if (type == 'none') {
  //       itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
  //       labResult.read = labResult.add = labResult.update = labResult.delete = labResult.print = labResult.signAndSave = false;
  //       certify.read = certify.add = certify.update = certify.delete = certify.print = certify.signAndSave = false;
  //     } else {
  //       itemindex.none = false;
  //       labResult.none = false;
  //       certify.none = false;
  //     }

  //     if (type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
  //       itemindex.read = true;
  //       labResult.read = true;
  //       certify.read = true;
  //     }
  //   }
  //   else if (itemindex.name == 'Laboratory Certification') {

  //     var sampleCollection = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Sample collection')
  //     sampleCollection[type] = itemindex[type];

  //     var labResult = this.item.moduleRoleRightDTOs.find(x => x.name == 'Laboratory Result')
  //     labResult[type] = itemindex[type];

  //     if (type == 'none') {
  //       itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
  //       sampleCollection.read = sampleCollection.add = sampleCollection.update = sampleCollection.delete = sampleCollection.print = sampleCollection.signAndSave = false;
  //       labResult.read = labResult.add = labResult.update = labResult.delete = labResult.print = labResult.signAndSave = false;
  //     } else {
  //       itemindex.none = false;
  //       sampleCollection.none = false;
  //       labResult.none = false;
  //     }

  //     if (type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
  //       itemindex.read = true;
  //       sampleCollection.read = true;
  //       labResult.read = true;
  //     }
  //   }

  //   if (itemindex.name == 'Billing & Settlements') {

  //     var appointmentSchedule = this.item.moduleRoleRightDTOs.find(x => x.name == 'Appointment Scheduling')
  //     appointmentSchedule[type] = itemindex[type];

  //     var cpoe = this.item.moduleRoleRightDTOs.find(x => x.name == 'CPOE')
  //     cpoe[type] = itemindex[type];

  //     if (type == 'none') {
  //       itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
  //       appointmentSchedule.read = appointmentSchedule.add = appointmentSchedule.update = appointmentSchedule.delete = appointmentSchedule.print = appointmentSchedule.signAndSave = false;
  //       cpoe.read = cpoe.add = cpoe.update = cpoe.delete = cpoe.print = cpoe.signAndSave = false;
  //     } else {
  //       itemindex.none = false;
  //       appointmentSchedule.none = false;
  //       cpoe.none = false;
  //     }

  //     if (type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
  //       itemindex.read = true;
  //       appointmentSchedule.read = true;
  //       cpoe.read = true;
  //     }
  //   }
  //   else if (itemindex.name == 'CPOE') {

  //     var billingSettle = this.item.moduleRoleRightDTOs.find(x => x.name == 'Billing & Settlements')
  //     billingSettle[type] = itemindex[type];

  //     var appointmentSchedule = this.item.moduleRoleRightDTOs.find(x => x.name == 'Appointment Scheduling')
  //     appointmentSchedule[type] = itemindex[type];

  //     if (type == 'none') {
  //       itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.signAndSave = false;
  //       billingSettle.read = billingSettle.add = billingSettle.update = billingSettle.delete = billingSettle.print = billingSettle.signAndSave = false;
  //       appointmentSchedule.read = appointmentSchedule.add = appointmentSchedule.update = appointmentSchedule.delete = appointmentSchedule.print = appointmentSchedule.signAndSave = false;
  //     } else {
  //       itemindex.none = false;
  //       billingSettle.none = false;
  //       appointmentSchedule.none = false;
  //     }

  //     if (type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'signAndSubmit') {
  //       itemindex.read = true;
  //       billingSettle.read = true;
  //       appointmentSchedule.read = true;
  //     }
  //   }
  // }

  // onChangeItemSelection(itemindex: UserSubModuleRoleRights, type: string) {

  //   if (type == 'selectAll') {
  //     if (itemindex.selectAll == false) {
  //       itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = true;
  //     } else {
  //       itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = false;
  //     }
  //   }

  //   itemindex[type] = !itemindex[type];

  //   if (type == 'add' || type == 'update' || type == 'delete' || type == 'print' || type == 'read') {
  //     if (!itemindex[type]) {
  //       itemindex.selectAll = false;
  //       this.itemData[type] = false;
  //     }
  //     else {
  //       if (itemindex.selectAll == false) {
  //         itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = itemindex.selectAll = true;
  //         var found = this.itemData.some(x => x[type] != true);
  //         if (!found) {
  //           this.itemData[type] = true
  //         }
  //       } else {
  //         itemindex.read = itemindex.add = itemindex.update = itemindex.delete = itemindex.print = false;
  //       }
  //     }
  //   }

  //   let findIndex = this.itemData.findIndex(x => x == itemindex);
  //   if (findIndex) {
  //     this.itemData[findIndex] = itemindex
  //   }
  // }

  onChangeItemSelection(itemindex: UserSubModuleRoleRights, type: string) {
    if (type === "selectAll") {
      const newValue = !itemindex.selectAll;
      itemindex.selectAll = newValue;
      itemindex.read = newValue;
      itemindex.add = newValue;
      itemindex.update = newValue;
      itemindex.delete = newValue;
      itemindex.print = newValue;
    } else {
      itemindex[type] = !itemindex[type];
      itemindex.selectAll =
        itemindex.read &&
        itemindex.add &&
        itemindex.update &&
        itemindex.delete &&
        itemindex.print;
    }

    const findIndex = this.itemData.findIndex((x) => x === itemindex);
    if (findIndex !== -1) {
      this.itemData[findIndex] = itemindex;
    }
  }
  // save() {
  //   this.fGroup.markAllAsTouched();
  //   this.submitted = true;
  //   if (this.fGroup.invalid) { return; }
  //   this.item.moduleRoleRightDTOs.forEach((element, index) => {
  //     let total = 0;
  //     if (element.read) { total = total + 1; }
  //     if (element.add) { total = total + 2; }
  //     if (element.update) { total = total + 4; }
  //     if (element.delete) { total = total + 8; }
  //     if (element.print) { total = total + 16; }
  //     if (element.signAndSave) { total = total + 32; }
  //     element.permission = total;
  //   });
  //   if (this.item.id) {
  //     this.userroleService.update(this.item).then((response) => {
  //       this.backToList();
  //       this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
  //     },
  //       (rejected: RejectedResponse) => {
  //         this.formValidationService.BindServerErrors(this.fGroup, rejected);
  //       });
  //   } else {
  //     this.userroleService.create(this.item).then((response) => {
  //       this.backToList();
  //       this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
  //     },
  //       (rejected: RejectedResponse) => {
  //         this.formValidationService.BindServerErrors(this.fGroup, rejected);
  //       });
  //   }
  // }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["user/user-roles"]);
  }

  selAllColumn(item) { }

  onTextValueChange(field) {
    this.itemData[field.text] = field.value;
  }

  onSelectionChange(event, type: string) {
    this.itemData.forEach((element) => {
      element[type] = event.target.checked;
    });
  }

  ngOnDestroy(): void {
    this.roleSubscription.unsubscribe();
  }

  SelectAllCheckbox(event, type) {
    if (type === "selectAll") {
      this.itemsToShow.forEach((item) => {
        item.read =
          item.add =
          item.update =
          item.delete =
          item.print =
          item.selectAll =
          event.target.checked;
      });
    } else {
      this.itemsToShow.forEach((item) => {
        item[type] = event.target.checked;
      });
    }
  }
}
