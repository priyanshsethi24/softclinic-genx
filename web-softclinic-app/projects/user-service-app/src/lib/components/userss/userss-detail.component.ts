import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  HostListener,
  Input,
  OnInit,
  ViewChild,
} from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { Location } from "@angular/common";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  GeneralNgSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { UserssModel, UserSubModuleRoleRights } from "../../model/userss-model";
import { UserssService } from "../../service/userss-service";
import { FacilitiesComponent } from "../facilities/facilities.component";
import { SharedService } from "../../service/shared.service";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  merge,
  switchMap,
  tap,
} from "rxjs/operators";
import { DepartmentComponent } from "../department/department.component";
import { LocationComponent } from "../location/location.component";
import { CenterUserDetailsComponent } from "../center-user-details/center-user-details.component";
import { CenterUserModel } from "../../model/center-user-model";
import { UserRoleEditComponent } from "../user-role-edit/user-role-edit.component";
import { UserRoleService } from "../../service/user-role-service";

@Component({
  selector: "userss-userss-detail",
  templateUrl: "./userss-detail.component.html",
  styleUrls: ["./userss-detail.component.css"],
})
export class UserssDetailComponent implements OnInit {
  @ViewChild(FacilitiesComponent, { static: false })
  facilitiess: FacilitiesComponent;
  @ViewChild(DepartmentComponent, { static: false })
  departmentss: DepartmentComponent;
  @ViewChild(LocationComponent, { static: false }) locations: LocationComponent;
  @ViewChild(CenterUserDetailsComponent, { static: false })
  centerUserDetail: CenterUserDetailsComponent;
  @ViewChild(UserRoleEditComponent, { static: false })
  userRoleEditComponent: UserRoleEditComponent;

  @ViewChild("RegistrationTypeDDL", { static: false })
  public RegistrationTypeComponent: GeneralNgSelectComponent;

  @Input() tempNo: string;
  @Input() patientRegistrationformGroup: FormGroup;
  item: UserssModel = new UserssModel();
  click$ = new Subject<string>();
  focus$ = new Subject<string>();
  motherDob: string;
  searching = false;
  searchFailed = false;
  formGroup: FormGroup;
  submitted = false;
  tabindex: number = 0;
  FacilityHospital: string;
  Department: string;
  Location: string;
  IsVisiblePassword: boolean = true;
  IsDisableUserName: boolean = false;
  public facilityId: any;
  statusData: CommonDropdownModel[] = [];
  isEdit: boolean = false;
  public showPassword: boolean;
  public showConfirmPassword: boolean;
  EmployeeData: CommonDropdownModel[];
  Center: string;
  Roles: string;
  isTabEnabled: boolean = false;
  isComponentLoaded: boolean = false;
  rowData: any;
  bussinessdata: any;
  aclType: any;
  currentFacilityId: any;
  RegistrationTypeData: CommonDropdownModel[] = [];

  public tenantId: any;
  public isSoftCath: any;
  shouldSwitchTab: boolean = false;

  Bindformgroup() {
    this.formGroup = new FormGroup(
      {
        Code: new FormControl(),
        DisplayName: new FormControl("", Validators.required),
        UserLogin: new FormControl("", Validators.required),
        Password: new FormControl("", [
          Validators.required,
          Validators.maxLength(30),
        ]),
        ConfirmPassword: new FormControl("", [
          Validators.required,
          Validators.maxLength(30),
        ]),
        UserAccountStatus: new FormControl("", Validators.required),
        Phone: new FormControl("", Validators.required),
        Email: new FormControl("", Validators.required),
        // DefaultMedicationTab: new FormControl("", Validators.required),
        Status: new FormControl("", Validators.required),
        StaffCode: new FormControl("", Validators.required),
        IdleSessionTimeout: new FormControl("", [Validators.required]),
        RegistrationtypeId: new FormControl("", Validators.required),
        OpdEditDisableTime: new FormControl("", [
          Validators.min(0),
          Validators.max(480),
        ]),
        IpdEditDisableTime: new FormControl("", [
          Validators.min(0),
          Validators.max(4320),
        ]),
      },
      {
        validators: this.Matchpassword.bind(this),
      }
    );
  }

  constructor(
    private userssService: UserssService,
    private userRoleService: UserRoleService,
    private router: Router,
    public sharedservice: SharedService,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public commonMethod: CommonMethod,
    private cdr: ChangeDetectorRef,
    private location: Location
  ) { }

  module: string = "USER";
  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.tenantId = this.commonMethod.getTokenValue("TenantId");
    this.sharedservice
      .getsubscriptionModule(this.tenantId)
      .then((response: any) => {
        this.isSoftCath = response.find(
          (x) => x.module.toLowerCase() === "softcath"
        );
      });

    this.FacilityHospital = this.translationService.translate(
      "User.FacilityHospital"
    );
    this.Department = this.translationService.translate("User.Department");
    this.Location = this.translationService.translate("User.Location");
    this.Center = this.translationService.translate("User.Center");
    this.Roles = this.translationService.translate("User.Role");

    this.Bindformgroup();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.isEdit = true;
        this.IsVisiblePassword = false;
        this.IsDisableUserName = true;
        this.formGroup.controls["Password"].setValidators(null);
        /*  this.formGroup.controls["StaffCode"].disable(); */
        this.userssService.getUser(id).then((response) => {
          this.item = response;
          if (!this.item.status) {
            this.item.status = "ACTIVE";
          } else {
            this.item.status = this.item.status.toUpperCase();
          }
          this.formGroup.patchValue({
            UserAccountStatus: this.item.userAccountStatus,
            RegistrationtypeId: this.item.registrationtypeId,
          }, { emitEvent: false });

          Promise.all([
            this.sharedservice.getrolelists(),
            this.sharedservice.getFacilityList("", ""),
          ]).then(([roles, facilities]: any) => {
            const facilityMap = new Map();

            this.item.userRoleRelations.forEach((relation) => {
              const facilityId = relation.facilityId;
              if (!facilityMap.has(facilityId)) {
                const facility = facilities.value.find(
                  (f) => f.id === facilityId
                );
                const newRelation = { ...relation };
                newRelation.name = facility ? facility.displayName : null;
                newRelation.assignRole = [];
                facilityMap.set(facilityId, newRelation);
              }

              if (relation.roleId) {
                const role = roles.find((r) => r.item_id === relation.roleId);
                console.log("RoleId:", relation.roleId, "Found role:", role);
                if (role) {
                  const facilityRelation = facilityMap.get(facilityId);
                  facilityRelation.assignRole.push(role);
                }
              }
            });

            this.item.userRoleRelations = Array.from(facilityMap.values());
            setTimeout(() => {
              if (this.facilitiess) {
                this.facilitiess.item = this.item.userRoleRelations;
                this.facilitiess.isEdit = true;
                this.facilitiess.tableComponent.dataSource.data =
                  this.item.userRoleRelations;
              }
            }, 0);
          });
          if (response.employeeId != null) {
            if (response.employeeId != "00000000-0000-0000-0000-000000000000") {
              this.sharedservice
                .getEmployeeData(
                  "id eq " + response.employeeId,
                  "displayName,emailAddress,mobileNumber,userId,name,id"
                )
                .then((element) => {
                  this.item.staffCode = element.value[0].displayName;
                });
            }
          }

          this.item.userCenterDetail.centerUsers = JSON.parse(
            response.userCenterDetail.center
          );
        });
      } else {
        this.item = new UserssModel();
        this.item.userCenterDetail = new CenterUserModel();
        this.item.status = "ACTIVE";
        this.item.code = "Auto generated";
        this.item.userAccountStatus = "ACTIVE";
        console.log(this.item);
      }
    });

    this.userssService.fetch_Enum("UserAccountStatus").then((response: any) => {
      this.statusData = response;
    });

    // this.userssService.fetch_Enum("DefaultMedicationTab").then((response: any) => {
    //   this.statusData = response;
    // });

    this.sharedservice
      .getRegistrationType("", "id,name,displayname")
      .then((response: any) => {
        this.RegistrationTypeData = response.value;
        this.RegistrationTypeComponent.setDataSource(response.value);

        if (!this.item.id) {
          let objnew = this.RegistrationTypeData.filter(
            (f) => f.name.toLowerCase() == "quick registration"
          );
          if (objnew.length > 0)
            this.item.registrationtypeId = (objnew as CommonDropdownModel[])[
              objnew.length - 1
            ].id;

          this.RegistrationTypeComponent.selected =
            this.item.registrationtypeId;
          this.onRegistrationTypeSelectedChange(
            this.RegistrationTypeComponent.selected
          );
        }
      });

    this.sharedservice
      .getsubscriptionDetail(this.tenantId)
      .then((response: any) => {
        this.bussinessdata = response;
        this.item.aclType = this.bussinessdata?.aclType ?? null;
        console.log("ACL type ", this.aclType);
        console.log("bussinessdata ", this.bussinessdata);
      });
  }

  public async onRegistrationTypeSelectedChange(event) {
    this.item.registrationtypeId = event;
  }

  onUserStatusSelectedChange(event) {
    this.item.userAccountStatus = event;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  radioChange(val) {
    if (val == "YES") {
      this.item.isSign = true;
    } else if (val == "NO") {
      this.item.isSign = false;
    }
    if (val === "grid") {
      this.item.pageSize = 20;
    } else if (val === "size") {
      this.item.pageSize = 50;
    }
  }

  public checkValidation() {
    if (this.item.isSignHoursApplicableForIpd === false) {
      if (
        this.item.ipdEditDisableTime === null ||
        this.item.ipdEditDisableTime === undefined
      ) {
        this.item.ipdEditDisableTime = 0;
      }
      this.formGroup.controls["IpdEditDisableTime"].setValidators(null);
    }
    if (this.item.isSignHoursApplicableForOpd === false) {
      if (
        this.item.opdEditDisableTime === null ||
        this.item.opdEditDisableTime === undefined
      ) {
        this.item.opdEditDisableTime = 0;
      }
      this.formGroup.controls["OpdEditDisableTime"].setValidators(null);
    }
    this.formGroup.updateValueAndValidity();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    if (this.userRoleEditComponent && this.userRoleEditComponent.itemsToShow) {
      const missingItems = this.userRoleEditComponent.itemsToShow.filter(
        (userItem) =>
          !this.userRoleEditComponent.itemData.some(
            (item) =>
              item.moduleId === userItem.moduleId &&
              item.subModuleCode === userItem.subModuleCode
          )
      );
      this.userRoleEditComponent.itemData.push(...missingItems);
    }

    this.checkValidation();
    if (
      this.item.idleSessionTimeout < 10 ||
      this.item.idleSessionTimeout > 180
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.idleTimeValidationMsg")
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    if (this.item.employeeId == null || this.item.employeeId == undefined)
      this.item.employeeId = "00000000-0000-0000-0000-000000000000";

    this.formGroup.controls["Email"].setValue(this.item.email);
    this.formGroup.controls["Phone"].setValue(this.item.phone);
    this.formGroup.controls["DisplayName"].setValue(this.item.displayName);
    this.formGroup.controls["UserLogin"].setValue(this.item.userLogin);
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    console.log(this.item.userSubModuleRoleRights);
    var facilityRoleError = false;

    this.item.userRoleRelations = this.facilitiess.item;

    // this.item.userSubModuleRoleRights = this.userRoleEditComponent.itemData;
    // console.log("submodule data", this.userRoleEditComponent.itemData);

    // this.item.userSubModuleRoleRights.forEach((role) => {
    //   role.roleId = "00000000-0000-0000-0000-000000000000";
    //   if(!this.isEdit) {
    //     if(role.name) {
    //       role.facilityRoleId = role.assignRole.map((a) => { return a.item_id; });
    //     }
    //     else if(!role.facilityRoleId) {
    //       facilityRoleError = true;
    //     }
    //   } else {
    //     if(role.assignRole.length > 0) {
    //       role.facilityRoleId = role.assignRole.map((a) => { return a.item_id; });
    //     } else {
    //       facilityRoleError = true;
    //     }
    //   }
    // });

    const emptyRoleGuid = "00000000-0000-0000-0000-000000000000";
    const distinctRoleIds = new Set<string>();

    this.item.userRoleRelations.forEach((role) => {
      if (!this.isEdit) {
        if (role.assignRole?.length) {
          role.facilityRoleId = role.assignRole.map((a) => a.item_id);
        } else if (!role.facilityRoleId) {
          facilityRoleError = true;
        }
      } else {
        if (role.assignRole?.length > 0) {
          role.facilityRoleId = role.assignRole.map((a) => a.item_id);
        } else {
          facilityRoleError = true;
        }
      }

      const ids = role.facilityRoleId;
      if (ids && ids.length > 0) {
        role.roleId = ids[0];
        if (role.selectAll) {
          ids.forEach((id) => distinctRoleIds.add(id));
        }
      } else {
        role.roleId = emptyRoleGuid;
      }
    });

    this.item.roleIds =
      distinctRoleIds.size > 0 ? Array.from(distinctRoleIds) : null;
    // var facilityRoleId
    // facilityRoleId = this.item.userRoleRelations.find(f => f.selectAll == true)
    console.log("Payload:", this.item);

    if (
      this.item.userRoleRelations.filter(
        (f) => f.facilityRoleId !== null && f.selectAll == true
      ).length == 0
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.SelectFacilityWiseRole")
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    } else {
      // Validate that selected facilities have at least one department selected
      const selectedFacilities = this.item.userRoleRelations.filter(f => f.selectAll === true);
      const selectedDepartments = this.departmentss.item || [];

      // Check if at least one selected facility has a selected department
      const hasAnyDepartment: any = selectedFacilities.some(facility =>
        selectedDepartments.some(dept => dept.facilityId === facility.facilityId && dept.selectAll === true)
      );

      if (!hasAnyDepartment) {
        this.formValidationService.showFailerToast(
          `Please select at least one department for facility${hasAnyDepartment?.facilityName}`
        );
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }

      this.item.depart = this.departmentss.item;
      this.item.locations = this.locations.item;

      if (this.item.userCenterDetail) {
        var centers = this.item.userCenterDetail.centerUsers;
        this.item.userCenterDetail.center = JSON.stringify(centers);
      }
      // Validate locations - exactly one Store and one Clinic must be selected
      const selectedLocations = this.locations.item || [];
      const selectedStores = selectedLocations.filter(loc => loc.locationTypeId === 'Store' && loc.selectAll === true);
      const selectedClinics = selectedLocations.filter(loc => loc.locationTypeId === 'Clinic' && loc.selectAll === true);

      if (selectedStores.length == 0 || selectedClinics.length == 0) {
        this.formValidationService.showFailerToast(
          `Please select at least one Store and one Clinic`
        );
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }

      const primaryRoleByFacility = new Map<string, string>();
      this.item.userRoleRelations.forEach((r) => {
        if (r.selectAll && r.facilityRoleId?.length) {
          primaryRoleByFacility.set(String(r.facilityId), r.facilityRoleId[0]);
        }
      });

      const persistUser = () => {
        if (this.item.userSubModuleRoleRights?.length) {
          this.item.userSubModuleRoleRights.forEach((right) => {
            const rid = primaryRoleByFacility.get(String(right.facilityId));
            if (rid) {
              right.roleId = rid;
            }
          });
        }
        if (this.item.id) {
          this.userssService.update(this.item).then(
            () => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.UpdateMsg")
              );
              this.backToList();
            },
            (rejected: RejectedResponse) => {
              if (
                rejected.errors.length == 1 &&
                rejected.errors[0].field == "businessAccResultD"
              ) {
                this.formValidationService.showFailerToast(
                  this.translationService.translate("Common.UserMaximExist")
                );
                (button as HTMLElement).removeAttribute("disabled");
                return;
              } else {
                this.formValidationService.BindServerErrors(
                  this.formGroup,
                  rejected
                );
              }
              (button as HTMLElement).removeAttribute("disabled");
            }
          );
        } else {
          this.userssService.create(this.item).then(
            () => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg")
              );
              this.backToList();
            },
            (rejected: RejectedResponse) => {
              if (
                rejected.errors.length == 1 &&
                rejected.errors[0].field == "businessAccResultD"
              ) {
                this.formValidationService.showFailerToast(
                  this.translationService.translate("Common.UserMaximExist")
                );
                (button as HTMLElement).removeAttribute("disabled");
                return;
              } else {
                this.formValidationService.BindServerErrors(
                  this.formGroup,
                  rejected
                );
              }
              (button as HTMLElement).removeAttribute("disabled");
            }
          );
        }
      };

      this.filterUserSubModuleRightsByFacilityRoles()
        .then(() => persistUser())
        .catch((err) => {
          console.error(err);
          this.formValidationService.showFailerToast(
            "Could not load role permissions. Please try again."
          );
          (button as HTMLElement).removeAttribute("disabled");
        });
    }
  }

  /**
   * Keep only submodule rights that exist on the selected facility role(s).
   * Avoids sending the full matrix from GET user (230+ rows) when the user only has e.g. Billing.
   */
  private filterUserSubModuleRightsByFacilityRoles(): Promise<void> {
    const emptyGuid = "00000000-0000-0000-0000-000000000000";
    const rights = this.item.userSubModuleRoleRights;
    if (!rights?.length) {
      return Promise.resolve();
    }
    const selectedRels = this.item.userRoleRelations.filter(
      (r) => r.selectAll === true && r.facilityRoleId?.length > 0
    );
    if (!selectedRels.length) {
      this.item.userSubModuleRoleRights = [];
      return Promise.resolve();
    }
    return Promise.all(
      selectedRels.map((rel) =>
        this.userRoleService
          .getRoleByIds(rel.facilityRoleId)
          .then((modules: any[]) => {
            const set = new Set<string>();
            (modules || []).forEach((mod: any) => {
              (mod.subModule || []).forEach((sm: any) => {
                set.add(`${mod.moduleId}|${sm.subModuleCode}`);
              });
            });
            return { facilityId: String(rel.facilityId), allowed: set };
          })
      )
    ).then((results) => {
      const facilityAllowed = new Map<string, Set<string>>();
      results.forEach((r) => {
        let acc = facilityAllowed.get(r.facilityId);
        if (!acc) {
          acc = new Set<string>();
          facilityAllowed.set(r.facilityId, acc);
        }
        r.allowed.forEach((k) => acc.add(k));
      });
      this.item.userSubModuleRoleRights = rights.filter((right) => {
        const fid = String(right.facilityId || "");
        if (!fid || fid === emptyGuid) {
          return false;
        }
        const allowed = facilityAllowed.get(fid);
        if (!allowed?.size) {
          return false;
        }
        return allowed.has(`${right.moduleId}|${right.subModuleCode}`);
      });
    });
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.location.back();
  }

  getPasswordSettingJSON(msg: any) {
    var obj = JSON.parse(msg);
    var translatemessage = this.translationService.translate(obj.message);
    const stringFormat = (str: string, ...args: string[]) =>
      str.replace(/{(\d+)}/g, (match, index) => args[index] || "");
    let MaxLength = obj.messagedata["MaxLength"];
    let NoOfSpecialchar = obj.messagedata["NoOfSpecialchar"];
    let NoOfLowercase = obj.messagedata["NoOfLowercase"];
    let NoOfUparcase = obj.messagedata["NoOfUparcase"];
    let NoOfNumeric = obj.messagedata["NoOfNumeric"];
    return stringFormat(
      translatemessage,
      MaxLength,
      NoOfUparcase,
      NoOfLowercase,
      NoOfNumeric,
      NoOfSpecialchar
    );
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTabClick(event) {
    if (event.index != 3) {
      if (this.userRoleEditComponent && this.userRoleEditComponent.itemData) {
        console.log(this.userRoleEditComponent.itemData);
        this.item.userSubModuleRoleRights = this.userRoleEditComponent.itemData;
      }
      this.isTabEnabled = false;
      this.isComponentLoaded = false;
    }
    if (event.index == 0) {
      this.tabindex = 0;
    }
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  Matchpassword(formGroup: FormGroup) {
    const { value: password } = formGroup.get("Password");
    const { value: confirmPassword } = formGroup.get("ConfirmPassword");
    const matchingControl = formGroup.controls["ConfirmPassword"];

    if (password === confirmPassword) {
      matchingControl.setErrors(null);
    } else {
      matchingControl.setErrors({ CustomError: true });
    }
  }

  searchstaffcode = (text$: Observable<string>) =>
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
          })
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      const lowerTerm = term.toLowerCase();
      Promise.all<any>([
        this.sharedservice.getEmployeeData(
          "startswith(tolower(name), '" +
          lowerTerm +
          "')" +
          " and contains(tolower((name)),tolower('" +
          lowerTerm +
          "')) or contains(tolower((code)),tolower('" +
          lowerTerm +
          "'))",
          "id,Code,name,displayName",
          false
        ),
      ]).then(function (response) {
        current.EmployeeData = response[0].value;
        resolve();
      });
    });
  }

  clearstaffcode() {
    if (this.item.staffCode["name"] == undefined) {
      if (this.tempNo != this.item.staffCode) {
        if (this.item.staffCode && this.tempNo != this.item.staffCode) {
          this.patientRegistrationformGroup.controls["StaffCode"].setErrors({
            incorrect: true,
          });
          return;
        }
      }
    } else {
      if (this.tempNo != this.item.staffCode["name"]) {
        if (this.item.staffCode && this.tempNo != this.item.staffCode["name"]) {
          this.patientRegistrationformGroup.controls["StaffCode"].setErrors({
            incorrect: true,
          });
          return;
        }
      }
    }

    if (
      !this.item.staffCode ||
      this.item.staffCode == undefined ||
      this.item.staffCode == ""
    ) {
      this.item.employeeId = "00000000-0000-0000-0000-000000000000";
      this.item.email = "";
      this.item.userLogin = "";
      this.item.phone = "";
      this.item.displayName = "";
      this.IsDisableUserName = false;
    }
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  public onStaffCodechange(event) {
    this.IsDisableUserName = true;
    this.item.employeeId = event.item.id;
    this.item.staffCode = event.item.name;
    this.onStaffCrNumberCallDetail(this.item.employeeId);
  }

  public onStaffCrNumberCallDetail(id) {
    this.sharedservice
      .getEmployeeData(
        "id eq " + id,
        "displayName,emailAddress,mobileNumber,userId,name,id"
      )
      .then((response) => {
        this.item.email = response.value[0].emailAddress;
        this.item.userLogin = response.value[0].emailAddress;
        this.item.phone = response.value[0].mobileNumber;
        this.item.displayName = response.value[0].name;
      });
  }

  onEdit(row) {
    this.isTabEnabled = true;
    this.tabindex = 3;
    // this.tabindex = 3;
    // this.cdr.detectChanges();

    // setTimeout(() => {
    //   this.tabindex = 4; // Assuming the new tab is at index 4
    //   this.cdr.detectChanges(); // Ensure the view is updated
    // }, 100);
    // this.shouldSwitchTab = true;

    this.isComponentLoaded = true;

    // this.rowData = row;
  }

  // ngAfterViewChecked() {
  //   if(this.shouldSwitchTab) {
  //     this.tabindex = 3; // Assuming the new tab is at index 4
  //     this.cdr.detectChanges(); // Ensure the view is updated
  //     this.shouldSwitchTab = false; // Reset the flag
  //   }
  // }

  onIsValueChange(event, val) {
    if (event && (event.target as HTMLInputElement).checked === true) {
      if (val === "OPD") {
        this.item.isSignHoursApplicableForOpd = true;
      } else if (val === "IPD") {
        this.item.isSignHoursApplicableForIpd = true;
      }
    } else {
      if (val === "OPD") {
        this.item.isSignHoursApplicableForOpd = false;
      } else if (val === "IPD") {
        this.item.isSignHoursApplicableForIpd = false;
      }
    }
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
