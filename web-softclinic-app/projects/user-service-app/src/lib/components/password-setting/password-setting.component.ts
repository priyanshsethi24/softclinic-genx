import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { DurationType, PasswordSettingModel } from '../../model/password-setting-model';
import { UserMastersService } from '../../service/user-masters-service';

@Component({
  selector: 'user-password-setting',
  templateUrl: './password-setting.component.html',
  styleUrls: ['./password-setting.component.scss']
})
export class PasswordSettingComponent implements OnInit {
  item: PasswordSettingModel = new PasswordSettingModel();

  isNumericdisabled: boolean = false;
  isChardisabled: boolean = false;
  isLowerdisabled: boolean = false;
  isUpperdisabled: boolean = false;
  isSpecialChardisabled: boolean = false;
  isPassexpireddisabled: boolean = false;
  isUnsuccessAttemptdisabled: boolean = false;
  isMinUnsuccessAttemptdisabled: boolean = false;
  isDiffrentpassworddisabled: boolean = false;
  isUnsuccessattemptdisabled: boolean = false;
  isUnSuccessdurationdisabled: boolean = false;
  isUnSuccessdurationLockdisabled: boolean = false;
  submitted = false;
  durationTypeData = DurationType;
  durationTypeenumData = [];
  formGroup = new FormGroup({
    inputNumChar: new FormControl('', [Validators.min(8), Validators.max(20)]),
    inputNumUpper: new FormControl('', [Validators.min(1), Validators.max(20)]),
    inputNumLower: new FormControl('', [Validators.min(1), Validators.max(20)]),
    inputNumSpecail: new FormControl('', [Validators.min(1), Validators.max(20)]),
    inputNum: new FormControl('', [Validators.min(1), Validators.max(20)]),
    inputDay: new FormControl('', [Validators.min(0), Validators.pattern("^[0-9 ]+$")]),
    Inputprevious: new FormControl('', [Validators.min(0), Validators.pattern("^[0-9 ]+$")]),
    inputUnSuccessAttempt: new FormControl('', [Validators.min(0), Validators.max(5), Validators.pattern("^[0-9 ]+$")]),
    Lockuserafterunsuccessfullattempt: new FormControl('', [Validators.min(0), Validators.pattern("^[0-9 ]+$")]),
    Unlockuserafter: new FormControl('', [Validators.min(0), Validators.pattern("^[0-9 ]+$")]),
  });
  isDisabled: boolean = true;
  constructor(private userMastersService: UserMastersService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) {
    this.durationTypeenumData = Object.keys(this.durationTypeData).filter(f => !isNaN(Number(f)));
  }

  get fg() {
    return this.formGroup.controls;
  }
  isLockUserChanged(item, field) {
    if(field == "noOfDayUnsuccessattemptChecked") {
      this.item.noOfDayUnsuccessattemptChecked = !this.item.noOfDayUnsuccessattemptChecked;
      this.isUnsuccessAttemptdisabled = !this.item.noOfDayUnsuccessattemptChecked;
      if(this.isUnsuccessAttemptdisabled) {
        this.item.noOfUnsuccessattempt = 0;
        this.item.noOfDurUnsuccesslockattempt = 0;
        this.item.durationLock = "0";
        this.item.noOfDurUnsuccessattempt = 0;
        this.item.duration = "0";
      }
    }
  }
  ngOnInit() {
    if(this.item === undefined) {
      this.item = new PasswordSettingModel();
    }
    this.userMastersService.GetPasswordSetting().then((response) => {
      if(response != null) {
        this.item = response
        this.item.noOfCharacterChecked = true
        this.item.noOfNumericChecked = true
        this.item.noOfLowercaseChecked = true
        this.item.noOfUparcaseChecked = true
        this.item.noOfSpecialcharChecked = true
        this.item.noOfDayPassexpiredChecked = true
        this.item.noOfDayUnsuccessattemptChecked = true
        this.item.noOfMinUnsuccessattemptChecked = true
        this.item.noOfDiffrentpasswordChecked = true
        this.item.noOfUnsuccessattemptChecked = true
        this.item.UnSuccessduration = true;
        this.item.UnSuccessLockduration = true;
      }
    });
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.userMastersService.updatePasswordSetting(this.item).then(
      () => {
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
      },
      (rejected: RejectedResponse) => {


      }
    );
  }

  onPassChange(item, field) {
    if(field === "noOfCharacterChecked") {
      this.item.noOfCharacterChecked = !item.noOfCharacterChecked;
      this.isChardisabled = !item.noOfCharacterChecked;
      if(this.isChardisabled) {
        this.item.noOfCharacter = 0;
        this.formGroup.controls["inputNumChar"].setValidators(null);
      }
      else {
        this.formGroup.controls["inputNumChar"].setValidators([Validators.min(8), Validators.max(20)]);
      }
      this.formGroup.get("inputNumChar").updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
    }
    else if(field === "noOfNumericChecked") {
      this.item.noOfNumericChecked = !item.noOfNumericChecked;
      this.isNumericdisabled = !item.noOfNumericChecked;
      if(this.isNumericdisabled) {
        this.item.noOfNumeric = 0;
        this.formGroup.controls["inputNum"].setValidators(null);
      } else {
        this.formGroup.controls["inputNum"].setValidators([Validators.min(0), Validators.max(20)]);
      }
      this.formGroup.get("inputNum").updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
    }
    else if(field === "noOfLowercaseChecked") {
      this.item.noOfLowercaseChecked = !item.noOfLowercaseChecked;
      this.isLowerdisabled = !item.noOfLowercaseChecked;
      if(this.isLowerdisabled) {
        this.item.noOfLowercase = 0;
        this.formGroup.controls["inputNumLower"].setValidators(null);
      } else {
        this.formGroup.controls["inputNumLower"].setValidators([Validators.min(0), Validators.max(20)]);
      }
      this.formGroup.get("inputNumLower").updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
    }
    else if(field === "noOfUparcaseChecked") {
      this.item.noOfUparcaseChecked = !item.noOfUparcaseChecked;
      this.isUpperdisabled = !item.noOfUparcaseChecked;
      if(this.isUpperdisabled) {
        this.item.noOfUparcase = 0;
        this.formGroup.controls["inputNumUpper"].setValidators(null);
      } else {
        this.formGroup.controls["inputNumUpper"].setValidators([Validators.min(0), Validators.max(20)]);
      }
      this.formGroup.get("inputNumUpper").updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
    }
    else if(field === "noOfSpecialcharChecked") {
      this.item.noOfSpecialcharChecked = !item.noOfSpecialcharChecked;
      this.isSpecialChardisabled = !item.noOfSpecialcharChecked;
      if(this.isSpecialChardisabled) {
        this.item.noOfSpecialchar = 0;
        this.formGroup.controls["inputNumSpecail"].setValidators(null);
      }
      else {
        this.formGroup.controls["inputNumSpecail"].setValidators([Validators.min(0), Validators.max(20)]);
      }
      this.formGroup.get("inputNumSpecail").updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
    }
    else if(field === "noOfDayPassexpiredChecked") {
      this.item.noOfDayPassexpiredChecked = !item.noOfDayPassexpiredChecked;
      this.isPassexpireddisabled = !item.noOfDayPassexpiredChecked;
      if(this.isPassexpireddisabled) {
        this.item.noOfDayPassexpired = 0;
      }
    }
    else if(field === "noOfDayUnsuccessattemptChecked") {
      this.item.noOfDayUnsuccessattemptChecked = !item.noOfDayUnsuccessattemptChecked;
      this.isUnsuccessAttemptdisabled = !item.noOfDayUnsuccessattemptChecked;
    }
    else if(field === "noOfMinUnsuccessattemptChecked") {
      this.item.noOfMinUnsuccessattemptChecked = !item.noOfMinUnsuccessattemptChecked;
      this.isMinUnsuccessAttemptdisabled = !item.noOfMinUnsuccessattemptChecked;
    }
    else if(field === "noOfDiffrentpasswordChecked") {
      this.item.noOfDiffrentpasswordChecked = !item.noOfDiffrentpasswordChecked;
      this.isDiffrentpassworddisabled = !item.noOfDiffrentpasswordChecked;
      if(this.isDiffrentpassworddisabled) {
        this.item.noOfDiffrentpassword = 0;
      }
    }
    else if(field === "noOfUnsuccessattemptChecked") {
      this.item.noOfUnsuccessattemptChecked = !item.noOfUnsuccessattemptChecked;
      this.isUnsuccessattemptdisabled = !item.noOfUnsuccessattemptChecked;
    }
    else if(field === "UnSuccessduration") {
      this.item.UnSuccessduration = !item.UnSuccessduration;
      this.isUnSuccessdurationdisabled = !item.UnSuccessduration;
      if(this.isUnSuccessdurationdisabled) {
        this.item.noOfDurUnsuccessattempt = 0;
        this.item.duration = "0";
      }
    }
    else if(field === "UnSuccessLockduration") {
      this.item.UnSuccessLockduration = !item.UnSuccessLockduration;
      this.isUnSuccessdurationLockdisabled = !item.UnSuccessLockduration;
      if(this.isUnSuccessdurationLockdisabled) {
        this.item.noOfDurUnsuccesslockattempt = 0;
        this.item.durationLock = "0";
      }
    }
  }
}
