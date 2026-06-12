import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import jwt_decode from "jwt-decode";
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { RejectedResponse } from "pck-api";
import { CommonDropdownModel, CommonMethod, FormValidationService, MatSelectComponent, ResourceTranslationService } from "pck-general-components";
import { UserssModel } from 'projects/user-service-app/src/lib/model/userss-model';
import { UserPreferencessModel } from "../../Modal/user-preferencess-model";
import { SharedService } from '../../Service/shared.service';

@Component({
  selector: 'app-userpreferencess',
  templateUrl: './userpreferencess.component.html',
  styleUrls: ['./userpreferencess.component.sass']
})
export class UserpreferencessComponent implements OnInit {
  @ViewChild("FacilityList", { static: true })
  private FacilityhospitalListComponent: MatSelectComponent;
  @ViewChild("Rolelist", { static: true })
  private roleListComponent: MatSelectComponent;
  @ViewChild('DepartmentList') public departmentlistComponent: MatSelectComponent;
  @ViewChild('StoreList') public storeListComponent: MatSelectComponent;
  @ViewChild('ClinicList') public clinclistComponent: MatSelectComponent;
  @Output() closeModal = new EventEmitter<any>();
  primaryConsultantData: CommonDropdownModel[] = [];

  cliniDisplayData: CommonDropdownModel[];
  facilityIdData = [];
  data: any;
  facilityData: any;
  facilityList: any;
  departmentData: any;
  departmentList: any;
  roleData = [];
  roleList: any;
  roles = [];
  clinicList: any = [];
  clinicData: any = [];
  roleDataList: any;
  departmentName: any;

  storeList: any = [];
  storeData: any = [];

  @Input() item: UserPreferencessModel;
  @Input() userItem: UserssModel;

  submitted = false;
  RoleData: any = [];
  selectedItems: Array<any> = [];
  dropdownSettings: IDropdownSettings = {};
  requiredField: boolean = true;
  facilityhospital: any;
  modalReference: NgbModalRef;
  formGroup = new FormGroup({
    FacilityId: new FormControl,
    DepartmentId: new FormControl,
    ClinicId: new FormControl,
    RoleId: new FormControl,
    StoreId: new FormControl,
    Defaultapplicationpage: new FormControl,
    DoctorId: new FormControl,
  });

  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public sharedservice: SharedService,
    public common: CommonMethod) { }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.item.userId = this.common.getTokenValue("UserId");
    if (this.item.userId) {
      this.sharedservice.getSystemSetting(this.item.userId).then((response) => {
        if (response) {
          this.item = response;
          this.formGroup.patchValue({
            FacilityId: this.item.facilityId,
            DepartmentId: this.item.departmentId,
            ClinicId: this.item.clinicId,
            RoleId: this.item.roleId,
            StoreId: this.item.storeId,
            DoctorId: this.item.doctorId,
          });
          if (this.item.facilityId) {
            this.item.roles = [];
            this.getDepartment(this.item.facilityId);
            this.getRoleList(this.item.facilityId);
          }
          if (this.item.departmentId) {
            this.getClinic(this.item.departmentId);
          }
        }
        else {
          this.item = new UserPreferencessModel();
          this.item.userId = this.common.getTokenValue("UserId");
        }
      });
    }
    // this.BindFacilityData();
    this.BindMasterData();
    this.sharedservice.getFacilityList("", "").then((response: any) => {
      if (response.value.length == 1) {
        this.item.facilityId = response.value[0].id;
      }
      response.value.forEach((element: any) => {
        element.facilityName = element.displayName;
      });
      this.facilityIdData = response.value;
    });

    this.sharedservice.getClinicList("locationTypeId eq 'CLINIC' ", "").then((response: any) => {
      this.cliniDisplayData = response.value;
    });
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        buttonElement.removeAttribute('disabled');
        return;
      }
      // Ensure doctorId is explicitly sent when not selected (undefined is omitted in JSON payloads).
      if (this.item.doctorId === undefined || this.item.doctorId === null) {
        this.item.doctorId = "";
      }
      if (this.item.id) {
        this.sharedservice.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
          buttonElement.removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      } else {
        this.sharedservice.create(this.item).then((response) => {

          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
          buttonElement.removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      }
    }

    catch (error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

  onFacilityhospitalSelectedChange(id) {
    this.item.facilityId = id;
    this.getDepartment(id);
    this.item.roles = [];
    this.roleListComponent.dataSource = [];
    this.getRoleList(id);
  }

  onDepartmentSelectedChange(id) {
    this.item.departmentId = id;
    this.getClinic(id);
  }

  onClinicroomoperationroomSelectedChange(id) {
    this.item.clinicId = id;
    this.selectChangeclinicId(this.item.clinicId)
  }

  onLoginuserroleSelectedChange(id) {
    this.item.roleId = id;
  }

  onStoreSelectionChange(id) {
    this.item.storeId = id;
  }

  onDoctorSelectionChange(id) {
    this.item.doctorId = (id === undefined || id === null) ? "" : id;
  }

  public BindFacilityData() {
    this.sharedservice.getUser(this.item.userId).then((response) => {
      this.data = response;
      this.departmentData = this.data.depart;
      this.facilityData = this.data.userRoleRelations;
      this.BindMasterData().then(() => {
        this.facilityData.forEach((element) => {
          const facilityType = this.facilityList.find(
            (x) => x.id === element.facilityId
          );
          if (facilityType) {
            element.facilityName = facilityType.displayName;
          }
        });
      })
      this.facilityData = this.facilityData.filter(x => x.selectAll === true);
      this.FacilityhospitalListComponent.setDataSource(this.facilityData);
      this.FacilityhospitalListComponent.selected = this.item.facilityId;
    })
  }

  getDepartment(facilityId) {
    this.sharedservice.getUser(this.item.userId).then((response) => {
      this.data = response;
      this.departmentData = this.data.depart;
      this.facilityData = this.data.userRoleRelations;
      this.BindMasterData().then(() => {
        this.facilityData.forEach((element) => {
          const facilityType = this.facilityList.find(
            (x) => x.id === element.facilityId
          );
          if (facilityType) {
            element.facilityName = facilityType.displayName;
          }
        });
        this.departmentData.forEach((ele) => {
          if (ele.locationTypeId.toLowerCase().toString() == 'department') {
            const nameConvert = this.departmentName.find(
              (x) => x.id === ele.departmentId
            );
            if (nameConvert) {
              ele.departmentName = nameConvert.displayName;
            }
          }
          else {
            const nameConvert = this.departmentList.find(
              (x) => x.id === ele.departmentId
            );
            if (nameConvert) {
              ele.departmentName = nameConvert.displayName;
            }
          }
        });
      })
      // this.facilityData = this.facilityData.filter(x => x.selectAll === true);
      // this.FacilityhospitalListComponent.setDataSource(this.facilityData);
      // this.FacilityhospitalListComponent.selected = this.item.facilityId;
      this.departmentData = this.departmentData.filter(x => x.selectAll === true && x.facilityId === facilityId);
      this.departmentlistComponent.setDataSource(this.departmentData);
    })
  }

  getClinic(departmentId) {

    // this.sharedservice.getClinicRC("departmentId eq " + departmentId, "id,name,displayName,departmentId,clinicId", false).then((response: any) => {
    this.common.getClinic(departmentId).then((response: any) => {
      response.value = response.value.filter((thing, i, arr) => arr.findIndex(t => t.clinicId === thing.clinicId && t.departmentId == thing.departmentId && t.name) === i);
      response.value.forEach(element => {
        if (element.clinicId != "00000000-0000-0000-0000-000000000000" && this.cliniDisplayData?.length > 0) {
          var data = this.cliniDisplayData.find(x => x.id == element.clinicId) ? this.cliniDisplayData.find(x => x.id == element.clinicId).displayName : "";
          if (data) {
            element.displayName = data;
            element.name = data;
          }
        }
      });
      this.clinclistComponent.setDataSource(response.value);
      if (response.value.length == 1) {
        this.item.clinicId = response.value[0].id;
        if (this.item.clinicId) {
          this.selectChangeclinicId(this.item.clinicId);
        }
      }
      else if (this.item.clinicId) {
        this.selectChangeclinicId(this.item.clinicId);
      }
      this.CommonPromiseAll(this.item.clinicId).then(
        (response) => {
          // if (this.primaryConsultantData)
          //   if(this.primaryConsultantData.length == 1) {
          //     this.item.doctorId = this.primaryConsultantData[0].id;
          //   }
        });
    });
  }

  selectChangeclinicId(id) {
    this.item.clinicId = id;
    if (id != undefined) {
      this.sharedservice.getClinicId("id eq(" + id + " )", "clinicId").then((response: any) => {
        var id = response.value.find(x => x.clinicId);
        this.CommonPromiseAll(id.clinicId).then(
          (response) => {
            // if (this.primaryConsultantData)
            //   if(this.primaryConsultantData.length == 1) {
            //     this.item.doctorId = this.primaryConsultantData[0].id;
            //   }
          });
      });
    }
  }

  CommonPromiseAll(clinicId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getDoctoreList(clinicId),
        this.sharedservice.geConsultingDoctorList()
      ]).then((response: any) => {
        if (response) {
          current.primaryConsultantData = response[0].filter(instanceB => response[1].some(instanceA => instanceB.id === instanceA.id));
        }
        resolve();
      });
    });
  }

  getRoleList(facilityId) {
    this.sharedservice.getUser(this.item.userId).then((response) => {
      this.data = response;
      this.facilityData = this.data.userRoleRelations;
      this.facilityData.forEach((element) => {
        const facilityType = this.facilityList.find(
          (x) => x.id === element.facilityId
        );
        if (facilityType) {
          element.facilityName = facilityType.displayName;
        }
      });
      this.facilityData = this.facilityData.filter(x => x.selectAll === true);

      this.roleData = this.getUnique(this.facilityData, 'facilityId');
      // this.FacilityhospitalListComponent.setDataSource(this.roleData);
      // this.FacilityhospitalListComponent.selected = this.item.facilityId;

      this.roleData.forEach(element => {
        element.roleId = this.facilityData.filter(x => x.facilityId == element.facilityId).map(e => e.roleId);
      });
      this.roleDataList = this.roleData;

      this.roleDataList = this.roleDataList.filter(x => x.selectAll === true && x.facilityId === facilityId);
      this.roleDataList.forEach((element) => {
        element.roleId.forEach((ele) => {
          const roleType = this.roleList.find(
            (x) => x.item_id === ele
          );
          if (roleType) {
            this.item.roles.push({ roleId: roleType.item_id.toString(), roleName: roleType.item_text.toString() });
            this.roleListComponent.setDataSource(this.item.roles);
          }
        });
      });
    })
  }

  getDoctorList(clinicId) {
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if ((!current.facilityList || current.facilityList.length == 0)
        || (!current.departmentList || current.departmentList.length == 0)
        || (!current.roleList || current.roleList.length == 0)
        || (!current.clinicList || current.clinicList.length == 0)
        || (!current.storeList || current.storeList.length == 0)
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getfacilitylist("", "id,name,displayName, locationId"),
          this.sharedservice.getLocationListExpan("locationTypeId eq 'DEPARTMENT' or locationTypeId eq 'WARD'", "id, name, displayName, locationTypeId", false, 'locationHierarchy'),
          this.sharedservice.getrolelist(),
          this.sharedservice.getLocationListExpan("locationTypeId eq 'CLINIC'", "id, name, displayName, locationTypeId", false, 'locationHierarchy'),
          this.sharedservice.getDepartmentList("", ""),
          this.sharedservice.getStoreList("", ""),
        ]).then(function (response: any) {
          current.facilityList = response[0].value;
          current.departmentList = response[1].value;
          current.roleList = response[2];
          current.clinicList = response[3].value;
          current.departmentName = response[4].value;
          current.storeList = response[5].value;
          current.storeListComponent.setDataSource(current.storeList);
          resolve();
        });
      }
      else {
        resolve();
      }
    });
  }

  getUnique(arr, comp) {
    const unique = arr.map(e => e[comp])
      .map((e, i, final) => final.indexOf(e) === i && i)
      .filter((e) => arr[e]).map(e => arr[e]);
    return unique;
  }
}