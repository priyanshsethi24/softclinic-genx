import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { MacroDataModel } from '../../models/macro-data-model';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { MacroDataService } from '../../services/macro-data-service';
import { Router, ActivatedRoute } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { MacroDataApplicableDepartmentModel } from '../../models/macro-data-applicable-departmentmodel';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'lab-macro-data-detail',
  templateUrl: './macro-data-detail.component.html',
  styleUrls: ['./macro-data-detail.component.scss']
})
export class MacroDataDetailComponent implements OnInit {
  @ViewChild('ApplicableDepartmentDDL', { static: false })
  public ApplicableDepartmentDDLComponent: MatSelectComponent;

  item: MacroDataModel;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    MacroDetail: new FormControl("", [Validators.required, Validators.pattern("^[a-zA-Z0-9 ]+$")]),
    ServiceCenter: new FormControl(null),
    Status: new FormControl(null),
    ApplicableToSpecific: new FormControl(null),
  });
  submitted = false;
  module: string = "MACRODATA";
  ServiceCenterData: any = [];
  ApplicableDepartmentData: any = [];

  //ApplicableDepartmentDataService: any = [];

  isApplicableToSpecificdisabled: boolean = true;
  constructor(private macroDataService: MacroDataService,
    private router: Router,
    private route: ActivatedRoute,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  get f() {
    return this.formGroup.controls;
  }
  bindDepartmentServicedata() {
    this.sharedService.getDepartmentList("locationTypeId eq 'DEPARTMENT'", "").then((response: any) => {
      this.ApplicableDepartmentData = response.value;

      if(this.item.macroDataApplicableDepartments != null && this.item.macroDataApplicableDepartments != undefined && this.item.macroDataApplicableDepartments.length > 0) {
        for(let index = 0; index < this.ApplicableDepartmentData.length; index++) {
          var newItem: any;
          newItem = this.ApplicableDepartmentData[index];
          newItem.Selected = this.item.macroDataApplicableDepartments.filter(x => x.applicableDepartment == newItem.id).length > 0;
        }
      } else {
        this.item.macroDataApplicableDepartments = [];
      }
    });
  }
  ngOnInit() {
    this.sharedService.getDepartmentList("locationTypeId eq 'DEPARTMENT' or locationTypeId eq 'CLINIC'", "").then((response: any) => {
      //this.ApplicableDepartmentDataService = response.value;
      this.ApplicableDepartmentDDLComponent.setDataSource(response.value);
    });

    this.ConditionalValidation();

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.macroDataService
          .getmacrodata(id)
          .then((response) => {
            this.item = response;
            if(this.item.applicableToSpecific == true) {
              this.isApplicableToSpecificdisabled = false;
            }

          });
      }
      else {
        this.item = new MacroDataModel();
        this.item.status = "ACTIVE";
      }
    });
    this.bindDepartmentServicedata();
  }
  onCheckedImte(checkedItem: any) {
    if(checkedItem.Selected) {
      if (this.item.macroDataApplicableDepartments.filter(x => x.applicableDepartment == checkedItem.id).length <= 0) {
        var macroDataItem = new MacroDataApplicableDepartmentModel();
        macroDataItem.applicableDepartment = checkedItem.id;
        this.item.macroDataApplicableDepartments.push(macroDataItem);
      }
    } else {
      var macroDataItem = this.item.macroDataApplicableDepartments.filter(x => x.applicableDepartment == checkedItem.id)[0];
      var index = this.item.macroDataApplicableDepartments.indexOf(macroDataItem);
      this.item.macroDataApplicableDepartments.splice(index, 1);
    }
  }
  onApplicableDepartmentSelection(id) {
    this.item.serviceCenter = id;
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.item.macroDataApplicableDepartments.length <= 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("showSuccessToast.applicabledepartments")
      );
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.item.id) {
      this.macroDataService
        .update(this.item)
        .then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.macroDataService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }
  onApplicableToSpecificChange(item, field) {
    if(field == "applicableToSpecific") {
      this.item.applicableToSpecific = !item.applicableToSpecific;
      this.isApplicableToSpecificdisabled = !item.applicableToSpecific;
      this.ConditionalValidation();
    }
  }
  ConditionalValidation() {
    if(this.isApplicableToSpecificdisabled == false) {
      //disabled
      this.formGroup.get("ServiceCenter").setValidators([
        Validators.required,
      ]);
    } else if(this.isApplicableToSpecificdisabled == true) {
      //enabled
      this.formGroup.get("ServiceCenter").setValidators(null);
    }
    this.formGroup.get("ServiceCenter").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      this.save();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && (event.key === 'x' || event.key === 'X')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["laboratory/macro-data"]);
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
