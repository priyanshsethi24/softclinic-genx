import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { InvestigationModel } from '../../../models/investigation-model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';
import { InvestigationResultEntryConfigurationDetail } from '../../../models/investigation-result-entry-configuration-detail';
import { DerivedResultsModel } from '../../../models/derived-results-model';
import { ParameterDefinitionComponent } from '../parameter-definition/parameter-definition.component';
import { RejectedResponse } from 'pck-api';
import { InvestigationService } from '../../../services/investigation-service';
import { SpecimenInfoModel } from '../../../models/specimen-info-model';
import { ResultEntryResultText } from '../../../models/result-entry-result-text';
import { ServiceMasterModel } from '../../../models/service-master-model';

@Component({
  selector: 'lab-parameter-master',
  templateUrl: './parameter-master.component.html',
  styleUrls: ['./parameter-master.component.css']
})
export class ParameterMasterComponent implements OnInit, AfterViewInit {

  @ViewChild('sectionDDL', { static: true }) public sectionDDLComponent: MatSelectComponent;
  @ViewChild('ServiceTypeDDL') public ServiceTypeDDLComponent: MatSelectComponent;
  @ViewChild('InvestigationTypeDDL') public InvestigationTypeDDLComponent: MatSelectComponent;
  @ViewChild('parameterDefinition') parameterDefinitionComponent: ParameterDefinitionComponent;

  @Input() item: InvestigationModel;
  serviceItem: ServiceMasterModel;
  @Output() closeModal = new EventEmitter<any>();
  submitted = false;
  ServiceTypeData: any = [];
  InvestigationTypeData: CommonDropdownModel[] = []
  sectionMasterData: any;
  isDisableInvestigationType = false;
  IsDeltaCheckProfile: boolean = false;

  formGroup: FormGroup;
  inv_parameter: string;
  inv_derived: string;
  inv_deltacheck: string;
  IsDerivedResults: boolean = false;
  parameterNameDataList: any;
  freetextCollection: string;
  IsVisiblestylemuliple: boolean = true;
  IsVisiblestylefreetext: boolean = false;

  constructor(public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    private formValidationService: FormValidationService,
    private investigationService: InvestigationService,
    private commonMethod: CommonMethod) { }

  ngOnInit(): void {
    this.inv_derived = this.translationService.translate("Investigation.DerivedResults");
    this.inv_parameter = this.translationService.translate("Investigation.ParameterDef");
    this.inv_deltacheck = this.translationService.translate("Investigation.DeltaCheck");
    this.InvestigationBindformgroup();
    this.BindMasterData().then(() => {
      this.AssignModel();
    })
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.syncParameterMatSelectsFromModel(), 0);
  }

  InvestigationBindformgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(null),
      Status: new FormControl(null),
      Name: new FormControl("", Validators.required),
      ServiceName: new FormControl("", Validators.required),
      ShortName: new FormControl(null),
      ServiceType: new FormControl("", Validators.required),
      Speciality: new FormControl(null),
      InvestigationType: new FormControl("CLINICAL", Validators.required),
      PretestRequirementsForPatients: new FormControl(null),
      PreparationTime: new FormControl(null, [Validators.max(100), Validators.min(0)]),
      PreparationTimeUom: new FormControl(null),
      ClinicalSignificance: new FormControl(null),
      PhlebotomistInstructions: new FormControl(null),
      TechnicianiInstructions: new FormControl(null),
      MaxTimeRequired: new FormControl(null, [Validators.max(100), Validators.min(0)]),
      MaxTimeRequiredUom: new FormControl(null),
      InvestigationDescription: new FormControl(null),
      Method: new FormControl(null),
      DeltaLimitType: new FormControl(null),
      DeltaLimitValue: new FormControl(null),
      DeltaPeriod: new FormControl(null),
      DeltaPeriodUom: new FormControl(null),
      SampleType: new FormControl(null),
      Section: new FormControl(null, Validators.required),
      resultEntryConfigurationDetails: new FormGroup({
        srNo: new FormControl(null),
        id: new FormControl(null),
        investigationCode: new FormControl(null),
        entryType: new FormControl(null),
        resultType: new FormControl(null),
        uom: new FormControl(null),
        referenceRangeAvaiable: new FormControl(null),
        genderSpecificRange: new FormControl(null),
        ageSpecificRange: new FormControl(null),
        iseditmode: new FormControl(null),
        FreeText: new FormControl(null),
        Method: new FormControl(null),
        resultEntryReferenceRange: new FormGroup({
          srNo: new FormControl(null),
          id: new FormControl(null),
          resultEntryConfigurationDetailCode: new FormControl(null),
          gender: new FormControl(null),
          ageFrom: new FormControl(null),
          ageFromUom: new FormControl(null),
          ageTo: new FormControl(null),
          ageToUom: new FormControl(null),
          rangeType: new FormControl(null),
          rangeFrom: new FormControl(null),
          rangeTo: new FormControl(null),
          unit: new FormControl(null),
          sequence: new FormControl(null),
        }),
        resultEntryResultText: new FormGroup({
          srNo: new FormControl(null),
          id: new FormControl(null),
          resultEntryConfigurationDetailCode: new FormControl(null),
          resultEntryText: new FormControl(null)
        }),
        resultEntryCodedElement: new FormGroup({
          sequence: new FormControl(null),
          id: new FormControl(null),
          resultEntryConfigurationDetailCode: new FormControl(null),
          codedElement: new FormControl(null),
          isDefault: new FormControl(null)
        }),
        resultEntryTemplate: new FormGroup({
          id: new FormControl(null),
          resultEntryConfigurationDetailCode: new FormControl(null),
          templateId: new FormControl(null),
          isDefault: new FormControl(null)
        }),
        resultEntryParameterConfiguration: new FormGroup({
          srNo: new FormControl(null),
          id: new FormControl(null),
          resultEntryConfigurationDetailCode: new FormControl(null),
          sequence: new FormControl(null),
          parameterName: new FormControl(null),
          hasSubParameter: new FormControl(null),
          resultType: new FormControl(null),
          printFlag: new FormControl(null),
          rangeResultConfigurationForyReferenceRange: new FormGroup({
            referenceRangeAvaiable: new FormControl(null),
            genderSpecificRange: new FormControl(null),
            ageSpecificRange: new FormControl(null),
            resultEntryReferenceRange: new FormGroup({
              srNo: new FormControl(null),
              id: new FormControl(null),
              resultEntryConfigurationDetailCode: new FormControl(null),
              gender: new FormControl(null),
              ageFrom: new FormControl(null),
              ageFromUom: new FormControl(null),
              ageTo: new FormControl(null),
              ageToUom: new FormControl(null),
              rangeType: new FormControl(null),
              rangeFrom: new FormControl(null),
              rangeTo: new FormControl(null),
              unit: new FormControl(null),
              sequence: new FormControl(null)
            })
          }),
          rangeResultConfigurationForResultText: new FormGroup({
            srNo: new FormControl(null),
            id: new FormControl(null),
            resultEntryConfigurationDetailCode: new FormControl(null),
            resultEntryText: new FormControl(null)
          }),
          rangeResultConfigurationForCodedElement: new FormGroup({
            srNo: new FormControl(null),
            id: new FormControl(null),
            resultEntryConfigurationDetailCode: new FormControl(null),
            sequence: new FormControl(null),
            codedElement: new FormControl(null),
            isDefault: new FormControl(null)
          }),
          resultEntryTemplate: new FormGroup({
            id: new FormControl(null),
            resultEntryConfigurationDetailCode: new FormControl(null),
            templateId: new FormControl(null),
            isDefault: new FormControl(null)
          }),
        }),
        resultEntrySubParameterConfiguration: new FormGroup({
          srNo: new FormControl(null),
          id: new FormControl(null),
          resultEntryConfigurationDetailCode: new FormControl(null),
          sequence: new FormControl(null),
          parameterName: new FormControl(null),
          subParameterName: new FormControl(null),
          resultType: new FormControl(null),
          printFlag: new FormControl(null),
          rangeResultConfigurationForyReferenceRange: new FormGroup({
            referenceRangeAvaiable: new FormControl(null),
            genderSpecificRange: new FormControl(null),
            ageSpecificRange: new FormControl(null),
            resultEntryReferenceRange: new FormGroup({
              sequence: new FormControl(null),
              srNo: new FormControl(null),
              id: new FormControl(null),
              resultEntryConfigurationDetailCode: new FormControl(null),
              gender: new FormControl(null),
              ageFrom: new FormControl(null),
              ageFromUom: new FormControl(null),
              ageTo: new FormControl(null),
              ageToUom: new FormControl(null),
              rangeType: new FormControl(null),
              rangeFrom: new FormControl(null),
              rangeTo: new FormControl(null),
              unit: new FormControl(null)
            })
          }),
          rangeResultConfigurationForResultText: new FormGroup({
            srNo: new FormControl(null),
            id: new FormControl(null),
            resultEntryConfigurationDetailCode: new FormControl(null),
            resultEntryText: new FormControl(null)
          }),
          rangeResultConfigurationForCodedElement: new FormGroup({
            srNo: new FormControl(null),
            id: new FormControl(null),
            resultEntryConfigurationDetailCode: new FormControl(null),
            sequence: new FormControl(null),
            codedElement: new FormControl(null),
            isDefault: new FormControl(null)
          })
        })
      }),
      derivedResults: new FormGroup({
        isResultDerivedWithFormula: new FormControl(null),
        derivedResultsList: new FormGroup({
          srNo: new FormControl(null),
          investigationCode: new FormControl(null),
          investigationName: new FormControl(null),
          isDerived: new FormControl(null),
          formula: new FormControl(null)
        })
      })
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.InvestigationTypeData || current.InvestigationTypeData.length == 0 ||
        !current.ServiceTypeData || current.ServiceTypeData.length == 0 ||
        !current.sectionMasterData || current.sectionMasterData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedService.fetch_Enum_Item('InvestigationType'),
          this.sharedService.getSectionList("sectionType eq 'LAB'", "id,name,displayName,sectionType"),
          this.sharedService.getServiceTypeList("", "")
        ]).then(function (response: any) {
          current.InvestigationTypeData = response[0];
          current.sectionMasterData = response[1].value;
          if (current.sectionDDLComponent) {
            current.sectionDDLComponent.setDataSource(response[1].value)
          }
          current.ServiceTypeData = response[2].value;
          if (current.ServiceTypeDDLComponent) {
            current.ServiceTypeDDLComponent.setDataSource(response[2].value);
          }
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  AssignModel() {
    if (this.item.id) {
      this.investigationService.getinvestigation(this.item.id).then(async (response) => {
        this.item = response;

        if (!this.item.investigationType || this.item.investigationType == null) {
          this.item.investigationType = 'CLINICAL'
        }
        this.onInvestigationTypeSelectedChange(this.item.investigationType);
        if (this.item === undefined) {
          this.item = new InvestigationModel();
          this.item.investigationSpecimenSamples = new Array<SpecimenInfoModel>();
        }

        if (this.item.investigationSpecimenSamples === undefined) {
          this.item.investigationSpecimenSamples = new Array<SpecimenInfoModel>();
        }

        if (!this.item.resultEntryConfigurationDetail) {
          this.item.resultEntryConfigurationDetail = new InvestigationResultEntryConfigurationDetail();
        } else {
          if (!this.item.resultEntryConfigurationDetail.resultEntryReferenceRange)
            this.item.resultEntryConfigurationDetail.resultEntryReferenceRange = [];

          if (!this.item.resultEntryConfigurationDetail.resultEntryCodedElement)
            this.item.resultEntryConfigurationDetail.resultEntryCodedElement = [];

          if (!this.item.resultEntryConfigurationDetail.resultEntryTemplate)
            this.item.resultEntryConfigurationDetail.resultEntryTemplate = [];

          if (!this.item.resultEntryConfigurationDetail.resultEntryResultText) {
            this.item.resultEntryConfigurationDetail.resultEntryResultText = new ResultEntryResultText();
          }

          if (!this.item.resultEntryConfigurationDetail.resultEntryParameter) {
            this.item.resultEntryConfigurationDetail.resultEntryParameter = [];
          }

          if (!this.item.resultEntryConfigurationDetail.resultEntrySubParameter) {
            this.item.resultEntryConfigurationDetail.resultEntrySubParameter = [];
          }
        }

        if (!this.item.derivedResults) {
          this.item.derivedResults = new DerivedResultsModel();
        }

        if (this.item.derivedResults && !this.item.derivedResults.derivedResultList) {
          this.item.derivedResults.derivedResultList = [];
        }

        if (this.item.sampleCollectionType === "Free Text") {
          this.freetextCollection = this.item.freeTextSampleType;
          this.IsVisiblestylemuliple = false;
          this.IsVisiblestylefreetext = true;
        }
        else {
          this.IsVisiblestylemuliple = true;
          this.IsVisiblestylefreetext = false;
          this.item.sampleCollectionType = "Multiple";
          this.item.investigationSpecimenSamples = response.investigationSpecimenSamples;
        }

        var Tenantid = this.commonMethod.getTokenValue("TenantId");
        if (Tenantid == "00000000-0000-0000-0000-000000000000") {
          this.formGroup.controls['Name'].enable();
          this.formGroup.controls['ServiceName'].enable();
          this.formGroup.controls['Speciality'].enable();
          this.formGroup.controls['ServiceType'].enable();
          this.formGroup.controls['InvestigationType'].enable();
          this.formGroup.controls['Section'].enable();
        } else {
          this.formGroup.controls['Name'].disable();
          this.formGroup.controls['ServiceName'].disable();
          this.formGroup.controls['Speciality'].disable();
          this.formGroup.controls['ServiceType'].disable();
          this.formGroup.controls['InvestigationType'].disable();
          if (this.item.sectionMasterId == null || this.item.sectionMasterId == '00000000-0000-0000-0000-000000000000') {
            this.formGroup.controls['Section'].enable();
          }
          else {
            this.formGroup.controls['Section'].disable();
          }
        }

        var IdparameterName = this.item.resultEntryConfigurationDetail.resultEntryParameter ? this.item.resultEntryConfigurationDetail.resultEntryParameter.map(x => x.parameterName) : [];
        if (IdparameterName.length > 0) {
          this.bindDataresultEntryParameter(IdparameterName).then(() => {
            this.item.resultEntryConfigurationDetail.resultEntryParameter.forEach(element => {
              var parameterName = this.parameterNameDataList.find(x => x.id == element.parameterName);
              if (parameterName) {
                element.parameterDisplayName = parameterName.displayName
              }
            });
          });
        }

        this.IsDeltaCheckProfile = false;
        this.investigationService.investigationId = this.item.id;
        setTimeout(() => this.syncParameterMatSelectsFromModel(), 0);
      })
    }
    else {
      this.serviceItem = new ServiceMasterModel();
      this.serviceItem.code = 'Auto generated';
      this.serviceItem.status = 'ACTIVE';
      this.item = new InvestigationModel();
      this.item.status = "ACTIVE";
      this.item.investigationType = 'CLINICAL';
      this.item.investigationSpecimenSamples = new Array<SpecimenInfoModel>();
      this.item.resultEntryConfigurationDetail = new InvestigationResultEntryConfigurationDetail();
      this.item.resultEntryConfigurationDetail.entryType = "PARAMETERENTRY";
      this.item.derivedResults = new DerivedResultsModel();
      this.item.sampleCollectionType = "Multiple";
      this.item.investigationServiceTypeCode = '2c1ece91-d043-4b02-85d0-4ab836199487';
      this.IsDeltaCheckProfile = this.IsDerivedResults = true
      var Tenantid = this.commonMethod.getTokenValue("TenantId");
      if (Tenantid != "00000000-0000-0000-0000-000000000000") {
        this.getBusinessaccountData(Tenantid);
      }
      setTimeout(() => this.syncParameterMatSelectsFromModel(), 0);
    }
  }

  private syncParameterMatSelectsFromModel(): void {
    if (!this.item) {
      return;
    }
    if (this.sectionDDLComponent && this.sectionMasterData?.length) {
      this.sectionDDLComponent.setDataSource(this.sectionMasterData);
    }
    if (this.ServiceTypeDDLComponent && this.ServiceTypeData?.length) {
      this.ServiceTypeDDLComponent.setDataSource(this.ServiceTypeData);
    }
    this.formGroup.get('Section')?.patchValue(this.item.sectionMasterId ?? null, { emitEvent: false });
    this.formGroup.get('ServiceType')?.patchValue(this.item.investigationServiceTypeCode ?? null, { emitEvent: false });
    this.formGroup.get('InvestigationType')?.patchValue(this.item.investigationType ?? null, { emitEvent: false });
    if (this.sectionDDLComponent) {
      this.sectionDDLComponent.selected = this.item.sectionMasterId ?? null;
    }
    if (this.ServiceTypeDDLComponent) {
      this.ServiceTypeDDLComponent.selected = this.item.investigationServiceTypeCode ?? null;
    }
    if (this.InvestigationTypeDDLComponent) {
      this.InvestigationTypeDDLComponent.selected = this.item.investigationType ?? null;
    }
  }

  getBusinessaccountData(Tenantid) {
    this.sharedService.getBussinessAcctountDetailsByTenantId(Tenantid).then((response) => {
      if (response && response != null && response.defaultServicesFrom != null) {
        this.serviceItem.defaultServicesFrom = response.defaultServicesFrom;
      }
    });
  }

  bindDataresultEntryParameter(IdparameterName): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getInvestigationData(IdparameterName),
      ]).then(function (response: any) {
        current.parameterNameDataList = response[0];
        resolve();
      });
    });
  }

  onTextValueChange(field) {
    if (field.text == 'serviceName') {
      this.serviceItem.serviceName = this.serviceItem.serviceTenantName = this.serviceItem.serviceSynonymName = field.value;
    }
    else {
      this.item[field.text] = field.value;
    }
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onSectionTypeSelection(id) {
    this.item.sectionMasterId = id;
    this.serviceItem.sectionMasterId = id
  }

  public onInvestigationSelectedChange(event) {
    this.item.investigationServiceTypeCode = event;
  }

  onInvestigationTypeSelectedChange(event) {
    // this.showAllTabs = true
    console.log(this.formGroup.value.InvestigationType)
    console.log(this.item.investigationType)
    this.item.investigationType = event;
    if (this.item.investigationType == 'CLINICAL') {
      this.IsDeltaCheckProfile = this.IsDerivedResults = true;
    }
    else {
      this.isDisableInvestigationType = true;
      this.IsDeltaCheckProfile = this.IsDerivedResults = false;
      if (this.parameterDefinitionComponent) {
        this.parameterDefinitionComponent.InvestigationResultTypeDataSource = this.parameterDefinitionComponent.InvestigationResultTypeData.filter(x => x.displayName.toLowerCase() == 'display' || x.displayName.toLowerCase() == 'text')
        this.parameterDefinitionComponent.resultTypeComponent.setDataSource(this.parameterDefinitionComponent.InvestigationResultTypeDataSource);
        this.parameterDefinitionComponent.item.resultType = 'DISPLAY';
      }
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);

    try {

      if (this.item.investigationServiceTypeCode == '2c1ece91-d043-4b02-85d0-4ab836199487' && this.item.investigationType == 'NONCLINICAL') {
        this.item.derivedResults = new DerivedResultsModel()
        this.item.deltaCheckRequired = false;
        this.item.deltaLimitType = '00000000-0000-0000-0000-000000000000';
        this.item.deltaPeriodUom = '00000000-0000-0000-0000-000000000000';
        this.item.deltaLimitValue = 0;
        this.item.deltaPeriod = 0;
        if (this.item.resultEntryConfigurationDetail && this.item.resultEntryConfigurationDetail != null) {
          this.item.resultEntryConfigurationDetail.ageSpecificRange = false;
          this.item.resultEntryConfigurationDetail.genderSpecificRange = false;
          this.item.resultEntryConfigurationDetail.referenceRangeAvaiable = false;
          if (this.item.resultEntryConfigurationDetail.resultEntryCodedElement) {
            this.item.resultEntryConfigurationDetail.resultEntryCodedElement = []
          }
          if (this.item.resultEntryConfigurationDetail.resultEntryReferenceRange) {
            this.item.resultEntryConfigurationDetail.resultEntryReferenceRange = []
          }
          if (this.item.resultEntryConfigurationDetail.resultEntryTemplate) {
            this.item.resultEntryConfigurationDetail.resultEntryTemplate = []
          }
        }
        this.formGroup.controls["DeltaLimitType"].setErrors(null);
        this.formGroup.controls['DeltaLimitValue'].setErrors(null);
        this.formGroup.controls['DeltaPeriod'].setErrors(null);
        this.formGroup.controls["DeltaPeriodUom"].setErrors(null);
      }

      this.formGroup.controls["Code"].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.item.id) {
        this.formGroup.controls["DeltaLimitType"].setErrors(null);
        this.formGroup.updateValueAndValidity();
        this.formGroup.controls["Name"].setValue(this.item.name);
      }
      else {
        this.formGroup.controls["Name"].setValue(this.serviceItem.serviceName);
      }
      if (this.formGroup.invalid) {
        const invalidControls = [];
        for (const controlName in this.formGroup.controls) {
          if (this.formGroup.controls[controlName].invalid) {
            invalidControls.push(controlName);
          }
        }
        console.log('Invalid controls:', invalidControls);
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.parameterDefinitionComponent && this.parameterDefinitionComponent.resultEntryReferenceRangeComponent && this.parameterDefinitionComponent.resultEntryReferenceRangeComponent.getEditMode()) {
        this.formValidationService.showFailerToast(this.translationService.translate("Investigation.saveInlineGrid"));
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.parameterDefinitionComponent && this.parameterDefinitionComponent.resultEntryCodedElementComponent && this.parameterDefinitionComponent.resultEntryCodedElementComponent.getEditMode()) {
        this.formValidationService.showFailerToast(this.translationService.translate("Investigation.saveInlineGrid"));
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }
      // if(this.parameterDefinitionComponent) {
      //   if (this.parameterDefinitionComponent.resultEntryCodedElementComponent != undefined)
      //     this.item.resultEntryConfigurationDetail.resultEntryCodedElement = this.parameterDefinitionComponent.getResultEntryCodedData();

      //   if (this.parameterDefinitionComponent.resultEntryTemplateComponent != undefined)
      //     this.item.resultEntryConfigurationDetail.resultEntryTemplate = this.parameterDefinitionComponent.getResultEntryTemplateData();

      //   if (this.parameterDefinitionComponent.resultEntryReferenceRangeComponent != undefined)
      //     this.item.resultEntryConfigurationDetail.resultEntryReferenceRange = this.parameterDefinitionComponent.getResultEntryReferenceRangeData();

      //   if (this.parameterDefinitionComponent.resultEntryResultTextComponent != undefined)
      //     this.item.resultEntryConfigurationDetail.resultEntryResultText = this.parameterDefinitionComponent.getResultEntryTextData();
      // }

      if (this.item.derivedResults.derivedResultList.length > 0) {
        var derived;
        var formulaTest;
        this.item.derivedResults.derivedResultList.forEach(element => {
          if (element.isDerived == true && (!element.formula || element.formula == "{}")) {
            derived = element.isDerived;
            formulaTest = element.formula;
          } else if (element.isDerived == false) {
            element.formula = "{}";
          }
        });
        if (derived == true && (!formulaTest || formulaTest == "{}")) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.Formula"));
          (button as HTMLElement).removeAttribute('disabled');
          return 'Please add Formula';
        }
      }

      if (this.item.preparationTimeUom == undefined) {
        this.item.preparationTimeUom = "00000000-0000-0000-0000-000000000000";
      }

      if (this.item.sampleCollectionType === "Free Text") {
        this.item.freeTextSampleType = this.freetextCollection;
      }

      if (this.item.investigationType.toLowerCase() == 'nonclinical') {
        this.item.derivedResults = null;
      }

      console.log(this.item);
      if (this.item.id) {
        this.investigationService.update(this.item).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      } else {
        console.log(this.serviceItem)
        this.sharedService.createService(this.serviceItem).then((serverResponse: any) => {
          if (serverResponse && serverResponse != undefined && serverResponse != null) {
            this.item.serviceCode = serverResponse.id;
            this.item.code = serverResponse.code;
            this.item.name = serverResponse.serviceSynonymName;
            this.investigationService.create(this.item).then(
              () => {
                this.formValidationService.showSuccessToast(
                  this.translationService.translate("Common.SaveMsg"));
                (button as HTMLElement).removeAttribute('disabled');
                this.backToList();
              },
              (rejected: RejectedResponse) => {
                (button as HTMLElement).removeAttribute('disabled');
                this.formValidationService.BindServerErrors(this.formGroup, rejected);
              }
            );
          }
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          })
      }
    } catch (error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit();
  }

}
