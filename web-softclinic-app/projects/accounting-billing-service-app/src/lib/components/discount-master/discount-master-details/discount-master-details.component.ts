import { Component, HostListener, OnInit } from '@angular/core';
import { DiscountMasterModel } from '../../../models/discount-master-model';
import { FormValidationService, RegexModel, ResourceTranslationService } from 'pck-general-components';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { DiscountMasterService } from '../../../services/discount-master-service';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'acc-discount-master-details',
  templateUrl: './discount-master-details.component.html',
  styleUrls: ['./discount-master-details.component.css']
})
export class DiscountMasterDetailsComponent implements OnInit {
  item: DiscountMasterModel = new DiscountMasterModel();
  ptrn: RegexModel = new RegexModel();
  submitted = false;
  module: string = "DISCOUNTMASTER";
  dropdownSettings: IDropdownSettings = {};
  showAll = true;
  visitTypeData: any = [];

  fGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    AccountCode: new FormControl(null),
    VisitType: new FormControl(null),
    Status: new FormControl(null),
  });

  constructor(private discountMasterService: DiscountMasterService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService) { }

  get discountMasterFormGroup() {
    return this.fGroup.controls;
  }

  ngOnInit() {
    this.sharedService.fetch_Enum_From_PatientService("ApplicableVisitType").then((response: any) => {
      this.visitTypeData = response;

      this.route.params.subscribe((params) => {
        var id = params["id"];
        if(id) {
          this.discountMasterService.getDiscountMaster(id).then((response) => {
            this.item = response;
            this.item.visitTypeIds = JSON.parse(this.item.visitType);
          });
        }
        else {
          this.item = new DiscountMasterModel();
          this.item.status = "ACTIVE";
        }
      });
    });

    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 2,
      allowSearchFilter: true,
    };
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  save(event?) {
    // Disable save button to prevent double-clicks
    const button = (event?.target?.closest('button[type="submit"]') || document.querySelector('.card-footer button[type="submit"]')) as HTMLButtonElement;
    if (button) button.setAttribute('disabled', 'true');
    this.fGroup.markAllAsTouched();
    this.submitted = true;
    if(this.fGroup.invalid) {
      if (button) button.removeAttribute('disabled');
      return;
    }

    this.item.visitType = JSON.stringify(this.item.visitTypeIds);
    if(this.item.id) {
      this.discountMasterService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        }
      );
    } else {
      this.discountMasterService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        }
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["accounts/discount-master"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onVisitTypeSelect(item: any, select: boolean) {
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.save();
      return;
    }

    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }

    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}
