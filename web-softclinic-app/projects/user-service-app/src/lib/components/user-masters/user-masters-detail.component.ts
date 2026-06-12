import { Component, OnInit, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import {
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { UserMastersModel } from "../../model/user-masters-model";
import { UserMastersService } from "../../service/user-masters-service";
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { RegexModel } from 'pck-general-components';
import { SharedService } from '../../service/shared.service';
import { CenterUserDetailsComponent } from '../center-user-details/center-user-details.component';

@Component({
  selector: "user-user-masters-detail",
  templateUrl: "./user-masters-detail.component.html",
  styleUrls: ["./user-masters-detail.component.scss"],
})
export class UserMastersDetailComponent implements OnInit {
  @ViewChild(CenterUserDetailsComponent, { static: false }) centerUserDetail: CenterUserDetailsComponent;

  item: UserMastersModel = new UserMastersModel();
  RoleData: any = [];
  formGroup: FormGroup;
  submitted = false;
  ShowFilter = true;
  showAll = false;
  limitSelection = false;
  roles: Array<any> = [];
  selectedItems: Array<any> = [];
  dropdownSettings: IDropdownSettings = {};
  requiredField: boolean = true;
  ptrn: RegexModel = new RegexModel();
  IsVisiblePassword: boolean = true;
  step = 0;
  public tenantId: any;
  public isSoftCath: any;
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  Bindformgroup() {
    this.formGroup = new FormGroup({
      Name: new FormControl("", Validators.required),
      DisplayName: new FormControl("", Validators.required),
      Phone: new FormControl("", [Validators.required,
      Validators.pattern(this.ptrn.mobile), Validators.minLength(9), Validators.maxLength(10)]),
      Email: new FormControl("", [Validators.required, Validators.email]),
      Password: new FormControl("", Validators.required),
      Role: new FormControl("", Validators.required),
      Status: new FormControl(null)
    });
  }

  constructor(private userMastersService: UserMastersService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public commonMethod: CommonMethod,
    public sharedservice: SharedService) { }

  get f() {
    return this.formGroup.controls;
  }

  setClass() {
    if(this.item.userRoles != undefined && this.item.userRoles.length > 0) {
      this.requiredField = true;
      return 'validField';
    }
    else if(this.submitted == true) {
      this.requiredField = false;
      return 'invalidField'
    }
  }

  ngOnInit() {
    this.tenantId = this.commonMethod.getTokenValue("TenantId");
    this.sharedservice.getsubscriptionModule(this.tenantId)
      .then((response: any) => {
        this.isSoftCath = response.find(x => x.module.toLowerCase() === "softcath")
      })
    this.Bindformgroup();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.IsVisiblePassword = false;
        this.formGroup.controls["Password"].setValidators(null);
        this.userMastersService.getUser(id).then((response) => {
          var rolesId = response.roleIds;
          response.roleIds = [];
          this.item = response;
          this.GetRoleList(rolesId);
          if(response?.userCenterDetail?.center) {
            this.item.userCenterDetail.centerUsers = JSON.parse(response.userCenterDetail.center);

          }
        });
      }
      else {
        this.item = new UserMastersModel();
        this.item.status = "ACTIVE";
        this.GetRoleList();
      }

    });

    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "item_id",
      textField: "item_text",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 10,
      allowSearchFilter: this.ShowFilter,
    };
  }
  GetRoleList(selecteRoles?: any) {
    this.userMastersService.getrolelist().then((responses) => {

      var selectedItem = [];
      var data = responses as any;
      if(selecteRoles) {
        data.forEach((response, Index) => {
          if (selecteRoles.includes(response.item_id)) {
            selectedItem.push(response);
            responses.slice(Index);
          }
        });
        this.item.userRoles = selectedItem;
      }
      this.RoleData = responses;
      this.RoleData.sort((a, b) => 0 - (a.item_text > b.item_text ? -1 : 1));
    });

  };

  onStatusChange(status) {
    this.item.status = status;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    if(this.formGroup.invalid) {
      this.setClass();
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.item.userCenterDetail = this.centerUserDetail?.item;
    var roleids = this.item.roleIds;
    this.item.roleIds = this.item.userRoles.map((a) => { return a.item_id; });
    if(this.item.userCenterDetail) {
      var centers = this.item.userCenterDetail.centerUsers;
      this.item.userCenterDetail.center = JSON.stringify(centers);
    }
    if(this.item.id) {
      this.userMastersService.update(this.item).then(() => {
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.item.roleIds = roleids;
          this.item.userCenterDetail.center = centers;
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.userMastersService.create(this.item).then(
        (userResponse) => {
          if(userResponse.id == '00000000-0000-0000-0000-000000000000' && !this.item.isSuccess) {
            this.formValidationService.showFailerToast(this.translationService.translate("Common.SubscriptiondMsg"));
            (button as HTMLElement).removeAttribute('disabled');
      return;
          }
          else {
            this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
            this.backToList();
          }
        },
        (rejected: RejectedResponse) => {
          this.item.roleIds = roleids;
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["user/users"]);
  }

  getPasswordSettingJSON(msg: any) {
    var obj = JSON.parse(msg);
    var translatemessage = this.translationService.translate(obj.message);
    const stringFormat = (str: string, ...args: string[]) =>
      str.replace(/{(\d+)}/g, (match, index) => args[index] || '');
    let MaxLength = obj.messagedata["MaxLength"];
    let NoOfSpecialchar = obj.messagedata["NoOfSpecialchar"];
    let NoOfLowercase = obj.messagedata["NoOfLowercase"];
    let NoOfUparcase = obj.messagedata["NoOfUparcase"];
    let NoOfNumeric = obj.messagedata["NoOfNumeric"];
    return stringFormat(translatemessage, MaxLength, NoOfUparcase, NoOfLowercase, NoOfNumeric, NoOfSpecialchar);
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
