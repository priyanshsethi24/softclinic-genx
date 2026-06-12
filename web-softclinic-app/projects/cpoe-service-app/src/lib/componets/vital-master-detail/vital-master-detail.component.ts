import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, FormValidationService, InlineEditableTableComponent, RegexModel, ResourceTranslationService } from 'pck-general-components';
import { ListOfValuesModel } from '../../models/list-of-values-model';
import { ReferenceRangeModel } from '../../models/reference-range-model';
import { VitalMasterModel } from '../../models/vital-master-model';
import { SharedService } from '../../services/shared.service';
import { VitalMasterService } from '../../services/vital-master-service';
import { ListOfValuesComponent } from '../list-of-values/list-of-values.component';
import { ReferenceRangeDetailComponent } from '../reference-range-detail/reference-range-detail.component';

@Component({
  selector: 'cpoe-vital-master-detail',
  templateUrl: './vital-master-detail.component.html',
  styleUrls: ['./vital-master-detail.component.scss']
})
export class VitalMasterDetailComponent implements OnInit {
  item: VitalMasterModel;
  //@ViewChild('Vendorregistrationinfo', { static: false })
  //public Vendorregistrationinfo: VendorregistrationinfoComponent;

  @ViewChild('referencerangedetails', { static: false })
  public referencerangedetails: ReferenceRangeDetailComponent;
  @ViewChild('referenceRangeList', { static: false })
  public referenceRangeList: ListOfValuesComponent;
  public invalidInline = 0;

  ParameterTypeData: CommonDropdownModel[] = [];
  ApplicableGenderData: CommonDropdownModel[] = [];
  ParameterReferenceData: CommonDropdownModel[] = [];
  UnitOfMeasurementData: CommonDropdownModel[] = [];

  MinimumValueEnableFlag: boolean = false;
  ParameterTypeFlag: boolean = false;
  SingleValueFlag: boolean = false;
  refrenceHideShowFlag: boolean = false;
  listOfValueHideShowFlag = false;

  ptrn: RegexModel = new RegexModel();

  formGroup = this.fb.group({
    Code: new FormControl("", Validators.required),
    ParameterName: new FormControl("", Validators.required),
    DisplayText: new FormControl("", Validators.required),
    ParameterType: new FormControl("", Validators.required),
    ApplicableGender: new FormControl("", Validators.required),
    ParameterReference: new FormControl("", Validators.required),
    MinimumValue: new FormControl("", Validators.maxLength(3)),
    MaximumValue: new FormControl("", Validators.maxLength(3)),
    NoOfDecimals: new FormControl("", Validators.maxLength(3)),
    UnitofMeasurement: new FormControl(),
    Status: new FormControl("", Validators.required),
    AttachScore: new FormControl(),
    DefaultValue: new FormControl(),
    ApplicableForCharting: new FormControl(),
    ApplicableForMedicalAdministration: new FormControl(),
    referenceRangeForm: this.fb.group({
      AgeWise: new FormControl(),
      GenderWise: new FormControl(),
      Gender: new FormControl(),
      AgeTo: new FormControl(),
      AgeFrom: new FormControl(),
      AgeToUm: new FormControl(),
      AgeFromUm: new FormControl(),
      MinimumValue: new FormControl(),
      MaximumValue: new FormControl(),
      UOM: new FormControl(),
      Active: new FormControl()
    }),
    listOfValuesForm: this.fb.group({
      ListOfValueCode: new FormControl(),
      ListOfValueName: new FormControl(),
      Score: new FormControl(),
      IsDefault: new FormControl(),
      Active: new FormControl()
    })
  });

  referenceRangeFormGroup: FormGroup;
  listOfValuesFormGroup: FormGroup;
  disabledpatientinfo: boolean = true;

  BindvendorBankDetailformGroup() {
    // this.vendorBankDetailformGroup = this.formGroup.get("vendorBankDetail") as FormGroup;
    // this.manufacturerVendorContactDetailsformGroup = this.formGroup.get("manufacturerVendorContactDetails") as FormGroup;
  }

  submitted = false;
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "VITAL_SIGN_PARAMETER";
  constructor(private VitalMasterService: VitalMasterService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public fb: FormBuilder,
    private sharedService: SharedService) { }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.BindvendorBankDetailformGroup();
    this.getGender();
    this.getParameterType();
    this.getParameterTypeReferance();
    this.getUomType();

    this.refrenceHideShowFlag = false;
    this.listOfValueHideShowFlag = false;

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.VitalMasterService.getVitalmasterMaster(id).then((response) => {
          this.item = response;
          this.formGroup.patchValue({
            ParameterType: this.item.parameterType,
            ApplicableGender: this.item.applicableGender,
            ParameterReference: this.item.parameterReference,
            UnitofMeasurement: this.item.unitofMeasurement
          });
          if(!this.item.referencerangedetails) {
            this.item.referencerangedetails = new Array<ReferenceRangeModel>();
          }
          if(!this.item.referencerangelists) {
            this.item.referencerangelists = new Array<ListOfValuesModel>();
          }
          if(this.item.parameterType) {
            if(this.item.parameterType == "NUMERIC" || this.item.parameterType == "INTEGER" || this.item.parameterType == "DECIMAL") {
              this.refrenceHideShowFlag = true;
              this.formGroup.get("UnitofMeasurement").enable();
              this.formGroup.get("UnitofMeasurement").setValidators(null);
            } else {
              this.refrenceHideShowFlag = false;
              this.formGroup.get("UnitofMeasurement").disable();
              this.formGroup.get("UnitofMeasurement").setValidators(null);
            }
          }
          if(this.item.parameterReference == "MULTIPLE") {
            this.refrenceHideShowFlag = true;
          } else {
            this.refrenceHideShowFlag = false;
          }
          if(this.item.unitofMeasurement) {
            this.disabledpatientinfo = false;
          } else {
            this.disabledpatientinfo = true;
          }
          this.onParameterTypeSelection(this.item.parameterType);
          this.setCustomeFormFieldEnableDisable();
        });

      } else {
        this.item = new VitalMasterModel();
        this.item.referencerangedetails = new Array<ReferenceRangeModel>();
        this.item.referencerangelists = new Array<ListOfValuesModel>();
        this.item.status = "ACTIVE";

        this.formGroup.get("DefaultValue").disable();
        this.formGroup.get("NoOfDecimals").disable();
        this.formGroup.get("MinimumValue").disable();
        this.formGroup.get("MaximumValue").disable();

        if(this.item.unitofMeasurement) {
          this.disabledpatientinfo = false;
        } else {
          this.disabledpatientinfo = true;
        }
        this.formGroup.updateValueAndValidity();
      }

    });

  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onParameterNameChange(ParameterNameArg) {
    this.item.displayText = ParameterNameArg.target.value;
  }

  checkCurrentParameterType(ParameterTypeArg) {
    if(ParameterTypeArg == "Numeric") {
      return false
    } else {
      return true
    }
  }

  getGender() {
    this.sharedService.fetch_Enum_From_CPOEService("AppointmentGender").then((response) => {
      this.ApplicableGenderData = response;
    });
  }
  getParameterType() {
    this.sharedService.fetch_Enum_From_CPOEService("VitalSignParameterTypes").then((response) => {
      this.ParameterTypeData = response;
    });
  }
  getParameterTypeReferance() {
    this.sharedService.fetch_Enum_From_CPOEService("VitalSingParameterReferences").then((response) => {
      this.ParameterReferenceData = response;
    });
  }
  getUomType() {
    this.sharedService.getDurationUOMList("uomTypeId eq 'VITALSIGNS'", "").then((response: any) => {

      response.value.forEach(element => {
        element.displayName = element.name;
      });
      this.UnitOfMeasurementData = response.value;
    });
  }
  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);


    try {
      if(this.refrenceHideShowFlag == true) {
        if (this.referencerangedetails.referenceRangeTable.isEditMode() && !this.referencerangedetails.ageWiseVitalMaster && !this.referencerangedetails.genderWiseVitalMaster) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.ReferenceRange"));
          (button as HTMLElement).removeAttribute('disabled');
      return;
        }

        if (this.referencerangedetails.referenceRangeTable.isEditMode() || this.referencerangedetails.checkDuplicate) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.referencerange"));
          (button as HTMLElement).removeAttribute('disabled');
      return;
        }
        this.referencerangedetails.referenceRangeTable.dataSource.data.forEach(element => {
          // validation to check null value
          if (element.ageFrom == null || element.ageTo == null ||
            element.maximumValue == null || element.minimumValue == null) {
            this.invalidInline++;
          }
        });
      }
      if(this.listOfValueHideShowFlag == true) {
        if (this.referenceRangeList.listOfValueTable.isEditMode() || this.referenceRangeList.checkDuplicate) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.ListofValues"));
          (button as HTMLElement).removeAttribute('disabled');
      return;
        }

        this.referenceRangeList.listOfValueTable.dataSource.data.forEach(element => {
          // validation to check null values
          if (element.score == null || element.score == 0) {
            this.invalidInline++;
          }
        });
      }

      if(this.invalidInline > 0) {
        this.invalidInline = 0;
        (button as HTMLElement).removeAttribute('disabled');
      return;
      } else {
        this.invalidInline = 0;
      }

      this.formGroup.markAllAsTouched();
      this.submitted = true;

      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(!this.item.unitofMeasurement) {
        this.item.unitofMeasurement = "00000000-0000-0000-0000-000000000000";
      }
      if(this.referencerangedetails != undefined) {
        this.item.referencerangedetails = this.referencerangedetails.getData();
        //  this.item.referencerangedetails.find(x => x.unitOfMeasurement == "").unitOfMeasurement = null;
        //   this.item.referencerangedetails.find(x => x.ageUom == "").ageUom = null;      
      }
      else {
        this.item.referencerangedetails = [];
      }
      if (this.referenceRangeList != undefined)
        this.item.referencerangelists = this.referenceRangeList.getData();
      else
        this.item.referencerangelists = [];

      if(this.item.id) {
        this.VitalMasterService.update(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
          if(rejected && rejected.errors) {
            this.referencerangedetails.showError(rejected.errors);
            this.referenceRangeList.showError(rejected.errors);
          }
        });
      } else {
        this.item.name = this.item.displayName.toString();
        this.VitalMasterService.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
            if(rejected && rejected.errors) {
              this.referencerangedetails.showError(rejected.errors);
              this.referenceRangeList.showError(rejected.errors);
            }
          }
        );
      }
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }

  }

  onParameterTypeSelection(id) {
    this.item.parameterType = id;
    if(this.item.parameterType == "NUMERIC" || this.item.parameterType == "INTEGER" || this.item.parameterType == "DECIMAL") {
      if(this.item.parameterReference == "MULTIPLE") {
        this.refrenceHideShowFlag = true;
      } else {
        this.refrenceHideShowFlag = false;
      }
      this.formGroup.get("UnitofMeasurement").enable();
      this.formGroup.get("UnitofMeasurement").setValidators(null);
    } else {
      this.refrenceHideShowFlag = false;
      this.formGroup.get("UnitofMeasurement").disable();
      this.formGroup.get("UnitofMeasurement").setValidators(null);
    }
    if(this.item.parameterType == "LISTOFVALUES") {
      this.listOfValueHideShowFlag = true
    } else {
      this.listOfValueHideShowFlag = false;
    }
    this.formGroup.updateValueAndValidity();
    this.setCustomeFormFieldEnableDisable()

  }
  onApplicableGenderSelection(id) {
    this.item.applicableGender = id;
  }

  onParameterReferenceSelection(id) {
    this.item.parameterReference = id;

    if(this.item.parameterReference == "MULTIPLE") {
      if(this.item.parameterType == "NUMERIC" || this.item.parameterType == "INTEGER" || this.item.parameterType == "DECIMAL") {
        this.refrenceHideShowFlag = true;
      } else {
        this.refrenceHideShowFlag = false;
      }
    } else {
      this.refrenceHideShowFlag = false;
    }
    this.formGroup.updateValueAndValidity();
    this.setCustomeFormFieldEnableDisable()
  }
  setCustomeFormFieldEnableDisable() {
    if(this.item.parameterType == "NUMERIC" ||
      this.item.parameterType == "INTEGER" ||
      this.item.parameterType == "DECIMAL") {
      this.formGroup.get("UnitofMeasurement").enable();
      this.formGroup.get("NoOfDecimals").enable();
      this.formGroup.get("UnitofMeasurement").setValidators(null);
      this.formGroup.get("NoOfDecimals").setValidators([Validators.required]);
    } else {
      this.item.unitofMeasurement = "";
      this.formGroup.get("UnitofMeasurement").setValidators(null);

      this.item.noOfDecimals = 0;
      this.formGroup.get("UnitofMeasurement").disable();
      this.formGroup.get("NoOfDecimals").disable();
    }

    if(this.item.parameterReference
      == "SINGLE") {
      this.formGroup.get("DefaultValue").enable();
      this.formGroup.get("DefaultValue").setValidators([Validators.required]);

      if(this.item.parameterType == "NUMERIC" ||
        this.item.parameterType == "INTEGER" ||
        this.item.parameterType == "DECIMAL") {
        this.formGroup.get("MinimumValue").enable();
        this.formGroup.get("MaximumValue").enable();
        this.formGroup.get("MinimumValue").setValidators([Validators.required]);
        this.formGroup.get("MaximumValue").setValidators([Validators.required]);
      } else {
        this.item.minimumValue = 0;
        this.item.maximumValue = 0;
        this.formGroup.get("MinimumValue").disable();
        this.formGroup.get("MaximumValue").disable();
        this.formGroup.get("MinimumValue").setValidators(null);
        this.formGroup.get("MaximumValue").setValidators(null);
      }
    } else {
      this.item.defaultValue = 0;
      this.formGroup.get("DefaultValue").disable();
      this.item.minimumValue = 0;
      this.item.maximumValue = 0;
      this.formGroup.get("MinimumValue").disable();
      this.formGroup.get("MaximumValue").disable();
      this.formGroup.get("MinimumValue").setValidators(null);
      this.formGroup.get("MaximumValue").setValidators(null);
    }
    if(this.item.parameterType == "LISTOFVALUES") {
      setTimeout(() => {
        this.referenceRangeList.listOfValueGridForm.controls["code"].enable();
        this.referenceRangeList.listOfValueGridForm.get("code").setValidators(Validators.required);

        this.referenceRangeList.listOfValueGridForm.controls["name"].enable();
        this.referenceRangeList.listOfValueGridForm.controls["name"].setValidators(Validators.required);

        this.referenceRangeList.listOfValueGridForm.controls["score"].enable();
        this.referenceRangeList.listOfValueGridForm.controls["score"].setValidators(Validators.required);


        this.item.attachScore = true;

      }, 3000);
    }
    else {
      this.referenceRangeList.listOfValueGridForm.controls["code"].disable();
      this.referenceRangeList.listOfValueGridForm.controls["code"].setValidators(null);

      this.referenceRangeList.listOfValueGridForm.controls["name"].disable();
      this.referenceRangeList.listOfValueGridForm.controls["name"].setValidators(null);

      this.referenceRangeList.listOfValueGridForm.controls["score"].disable();
      this.referenceRangeList.listOfValueGridForm.controls["score"].setValidators(null);

      this.item.attachScore = false;
    }

    this.referenceRangeList.listOfValueGridForm.updateValueAndValidity();
    this.formGroup.updateValueAndValidity();

  }
  onUnitOfMeasurementSelection(id) {
    this.item.unitofMeasurement = id;
  }
  ActiveChanged(item, field) {
    if(field == "Active") {
      this.item.active = !item.active;
    }
  }
  OnAttachScoreSelect(item, field) {
    if(field == "AttachScore") {
      this.item.attachScore = !item.attachScore;
      if(this.item.attachScore === true) {
        this.referenceRangeList.listOfValueGridForm.controls["score"].enable();
        this.referenceRangeList.listOfValueGridForm.controls["score"].setValidators(null);
      } else {
        this.referenceRangeList.listOfValueGridForm.controls["score"].disable();
        if(this.referenceRangeList.listOfValueGridForm.controls["score"].value == null) {
          this.referenceRangeList.listOfValueGridForm.controls["score"].setValue(0);
        }
        this.referenceRangeList.listOfValueGridForm.controls["score"].setValidators(null);
      }
    }
  }
  ApplicableForChartingChanged(item, field) {
    if(field == "ApplicableForCharting") {
      this.item.applicableforCharting = !item.applicableforCharting;
    }
  }
  OnApplicableForMedicalAdministrationSelect(item, field) {
    if(field == "ApplicableForMedicalAdministration") {
      this.item.applicableForMedicalAdministration = !item.applicableForMedicalAdministration;
    }
  }

  onaccountCodeSelection(id) {
    // this.item.accountCode = id;
  }
  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }
  step = 0;
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["cpoe/vitalmaster"]);
  }
  numberOnly(event): boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onChangeAgeGender(event) {
    if(event.Name == "agewise") {
      this.item.ageWise = event.check;
    }
    if(event.Name == "genderwise") {
      this.item.genderWise = event.check;

    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      const mockEvent = { target: document.activeElement, srcElement: document.activeElement };
      this.save(mockEvent);
    } else if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
    }
  }

}
