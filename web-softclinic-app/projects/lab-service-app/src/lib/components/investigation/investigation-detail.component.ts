import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup, Validators, FormControl } from '@angular/forms';
import { NgbModal, ModalDismissReasons } from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject, merge, of } from 'rxjs';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { debounceTime, distinctUntilChanged, tap, switchMap, catchError } from 'rxjs/operators';
import { RejectedResponse } from 'pck-api';
import { ResourceTranslationService, FormValidationService, MatSelectComponent, CommonDropdownModel, CommonMethod } from 'pck-general-components'
import { InvestigationProfileComponent } from './investigation-profile/investigation-profile.component';
import { ResultEntryConfigurationDetailComponent } from './result-entry-configuration-detail/result-entry-configuration-detail.component';
import { SpecimenInfoTableComponent } from './specimen-info-table/specimen-info-table.component';
import { InvestigationModel } from '../../models/investigation-model';
import { SpecimenInfoModel } from '../../models/specimen-info-model';
import { InvestigationResultEntryConfigurationDetail } from '../../models/investigation-result-entry-configuration-detail';
import { ResultEntryResultText } from '../../models/result-entry-result-text';
import { DerivedResultsModel } from '../../models/derived-results-model';
import { InvestigationService } from '../../services/investigation-service';
import { SharedService } from '../../services/shared.service';
import { ParameterDefinitionComponent } from './parameter-definition/parameter-definition.component';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'lab-investigation-detail',
  templateUrl: './investigation-detail.component.html',
  styleUrls: ['./investigation-detail.component.scss']
})
export class InvestigationDetailComponent implements OnInit, AfterViewInit {
  faPlus = faPlus;

  @ViewChild('parameterDefinition') parameterDefinitionComponent: ParameterDefinitionComponent;
  @ViewChild('specialityDDL', { static: true }) public specialityDDLComponent: MatSelectComponent;
  @ViewChild('sectionDDL', { static: true }) public sectionDDLComponent: MatSelectComponent;
  @ViewChild('ServiceTypeDDL') public ServiceTypeDDLComponent: MatSelectComponent;
  @ViewChild('InvestigationTypeDDL') public InvestigationTypeDDLComponent: MatSelectComponent;
  @ViewChild('investigationProfile') investigationProfile: InvestigationProfileComponent;
  @ViewChild('resultEntryConfigurationDetailComponent') resultEntryConfigurationDetailComponent: ResultEntryConfigurationDetailComponent;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('specimenInfoTableComponent') specimenInfoTableComponent: SpecimenInfoTableComponent;

  @Input() item: InvestigationModel;
  @Output() closeModal = new EventEmitter<any>();

  formGroup: FormGroup;
  IsInvestigationProfile: boolean = false;
  IsDeltaCheckProfile: boolean = false;
  IsDerivedResults: boolean = false;
  IsParameterDef: boolean = false;
  IsInvestigationInfo: boolean = false;
  IsSpecimenInfo: boolean = false;
  IsResultEntry: boolean = false;
  submitted = false;
  module: string = "INVESTIGATION";
  //specialityData: any = [];
  ServiceTypeData: any = [];
  closeResult: string;
  IsVisiblestylemuliple: boolean = true;
  IsVisiblestylefreetext: boolean = false;
  IsProfile: boolean = false;
  onInfoSettingCall: any;
  freetextCollection: string;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;
  searchFailed = false;
  panelOpenState = false;
  isDisabled = true;
  step = 0;
  inv_profile: string;
  inv_moreinfo: string;
  inv_specimeninfo: string;
  inv_deltacheck: string;
  inv_derived: string;
  inv_resultentry: string;
  inv_parameter: string;
  modalReference: any;
  parameterNameDataList: any;

  serviceGroupId: string
  sectionMasterData: any;
  isDisableInvestigationType = false;

  InvestigationData: CommonDropdownModel[];
  // InvestigationTypeData: CommonDropdownModel[] = [{
  //   id: "clinical",
  //   name: "Clinical",
  //   displayName: "Clinical",
  // },
  // {
  //   id: "nonclinical",
  //   name: "Non-Clinical",
  //   displayName: "Non-Clinical",
  // }]
  InvestigationTypeData: CommonDropdownModel[] = []

  showAllTabs: boolean = false;
  isLabConfigBasic: boolean = true;


  constructor(public modalService: NgbModal,
    public translationService: ResourceTranslationService,
    private investigationService: InvestigationService,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public spinner: NgxSpinnerService,
    public commonMethod: CommonMethod) { }

  ngOnInit() {
    this.isLabConfigBasic = this.commonMethod.getTokenValue("LabConf") === "BASIC";
    this.inv_profile = this.translationService.translate("Investigation.Profile");
    this.inv_moreinfo = this.translationService.translate("Investigation.InvMoreInfo");
    this.inv_specimeninfo = this.translationService.translate("Investigation.SpecimenInfo");
    this.inv_deltacheck = this.translationService.translate("Investigation.DeltaCheck");
    this.inv_resultentry = this.translationService.translate("Investigation.ResultEntryConfigurationDetail");
    this.inv_derived = this.translationService.translate("Investigation.DerivedResults");
    this.inv_parameter = this.translationService.translate("Investigation.ParameterDef");

    this.InvestigationBindformgroup();
    this.sharedService.fetch_Enum_Item('InvestigationType').then((res) => {
      /*    this.spinner.show('investigationDetailSpinner'); */
      this.InvestigationTypeData = res
    })
    this.sharedService.getSpecialityList("", "").then((response: any) => {
      /*   this.spinner.hide('investigationDetailSpinner'); */
      //this.ServiceTypeData = response.value;
      if (this.specialityDDLComponent)
        this.specialityDDLComponent.setDataSource(response.value);
    });
    this.sharedService.getSectionList("", "id,name,displayName,sectionType").then((response: any) => {
      if(this.sectionDDLComponent) {
        this.sectionMasterData = response.value
        this.sectionDDLComponent.setDataSource(response.value)
      }
    })
    this.sharedService.getServiceTypeList("", "").then((response: any) => {
      this.ServiceTypeData = response.value;
      this.ServiceTypeDDLComponent?.setDataSource(response.value);
    }).then(() => {
      var id = this.item.id;
      if(id) {
        this.investigationService.getinvestigation(id).then(async (response) => {
          this.onInvestigationSelectedChange(response.investigationServiceTypeCode);
          this.item = response;
          this.formGroup.controls['Name'].patchValue(this.item.name ?? '', { emitEvent: false });

          if(!this.item.investigationType || this.item.investigationType == null) {
            this.item.investigationType = 'CLINICAL'
          }
          this.onInvestigationTypeSelectedChange(this.item.investigationType);
          if(this.item === undefined) {
            this.item = new InvestigationModel();
            this.item.investigationSpecimenSamples = new Array<SpecimenInfoModel>();
          }

          if(this.item.investigationSpecimenSamples === undefined) {
            this.item.investigationSpecimenSamples = new Array<SpecimenInfoModel>();
          }

          if(!this.item.resultEntryConfigurationDetail) {
            this.item.resultEntryConfigurationDetail = new InvestigationResultEntryConfigurationDetail();
          } else {
            if (!this.item.resultEntryConfigurationDetail.resultEntryReferenceRange)
              this.item.resultEntryConfigurationDetail.resultEntryReferenceRange = [];

            if (!this.item.resultEntryConfigurationDetail.resultEntryCodedElement)
              this.item.resultEntryConfigurationDetail.resultEntryCodedElement = [];

            if (!this.item.resultEntryConfigurationDetail.resultEntryTemplate)
              this.item.resultEntryConfigurationDetail.resultEntryTemplate = [];

            if(!this.item.resultEntryConfigurationDetail.resultEntryResultText) {
              this.item.resultEntryConfigurationDetail.resultEntryResultText = new ResultEntryResultText();
            }

            if(!this.item.resultEntryConfigurationDetail.resultEntryParameter) {
              this.item.resultEntryConfigurationDetail.resultEntryParameter = [];
            }

            if(!this.item.resultEntryConfigurationDetail.resultEntrySubParameter) {
              this.item.resultEntryConfigurationDetail.resultEntrySubParameter = [];
            }
          }

          if(!this.item.derivedResults) {
            this.item.derivedResults = new DerivedResultsModel();
          }

          if(this.item.derivedResults && !this.item.derivedResults.derivedResultList) {
            this.item.derivedResults.derivedResultList = [];
          }

          if(this.item.sampleCollectionType === "Free Text") {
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



          // if(this.item.investigationHierarchies.length > 0) {
          //   this.IsInvestigationProfile = true;
          //   this.item.investigationHierarchies = response.investigationHierarchies;
          // }
          // else {
          //   this.IsInvestigationProfile = false;
          // }

          var Tenantid = this.commonMethod.getTokenValue("TenantId");
          if(Tenantid == "00000000-0000-0000-0000-000000000000") {
            this.formGroup.controls['Name'].enable();
            this.formGroup.controls['Speciality'].enable();
            this.formGroup.controls['ServiceType'].enable();
            this.formGroup.controls['InvestigationType'].enable();
            this.filterSectionMasterData().then(() => {
              this.formGroup.controls['Section'].enable();
            })
          } else {
            this.formGroup.controls['Name'].disable();
            this.formGroup.controls['Speciality'].disable();
            this.formGroup.controls['ServiceType'].disable();
            this.formGroup.controls['InvestigationType'].disable();
            if(this.item.sectionMasterId == null || this.item.sectionMasterId == '00000000-0000-0000-0000-000000000000') {
              this.filterSectionMasterData().then(() => {
                this.formGroup.controls['Section'].enable();
              })
            }
            else {
              this.formGroup.controls['Section'].disable();
            }
          }

          var IdparameterName = this.item.resultEntryConfigurationDetail.resultEntryParameter ? this.item.resultEntryConfigurationDetail.resultEntryParameter.map(x => x.parameterName) : [];
          if(IdparameterName.length > 0) {
            this.bindDataresultEntryParameter(IdparameterName).then(() => {
              this.item.resultEntryConfigurationDetail.resultEntryParameter.forEach(element => {
                var parameterName = this.parameterNameDataList.find(x => x.id == element.parameterName);
                if(parameterName) {
                  element.parameterDisplayName = parameterName.displayName
                }
              });
            });
          }

          this.IsDeltaCheckProfile = false;
          this.investigationService.investigationId = id;
          this.specimenInfoTableComponent.refreshItem();
          setTimeout(() => this.syncInvestigationMatSelectsFromModel(), 0);
        })
      } else {
        this.item = new InvestigationModel();
        this.item.status = "ACTIVE";
        this.formGroup.controls['Name'].patchValue(this.item.name ?? '', { emitEvent: false });
        this.item.investigationType = 'CLINICAL';
        this.item.investigationSpecimenSamples = new Array<SpecimenInfoModel>();
        this.item.resultEntryConfigurationDetail = new InvestigationResultEntryConfigurationDetail();
        this.item.derivedResults = new DerivedResultsModel();
        this.item.sampleCollectionType = "Multiple";
        this.IsInvestigationProfile = false;
        this.IsDeltaCheckProfile = this.IsDerivedResults = this.IsInvestigationInfo = this.IsSpecimenInfo = this.IsResultEntry = this.IsParameterDef = true
        this.formGroup.controls['Section'].disable();
        this.formGroup.controls['ServiceType'].disable();
        this.formGroup.controls['InvestigationType'].disable();
      }
    });
    if (this.specimenInfoTableComponent)
      this.specimenInfoTableComponent.tableComponent.refresh();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.syncInvestigationMatSelectsFromModel(), 0);
  }

  /** gc-mat-select displays FormControl values — align controls with item after async loads. */
  private syncInvestigationMatSelectsFromModel(): void {
    if (!this.item) {
      return;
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

  filterSectionMasterData(): Promise<any> {
    return new Promise(() => {
      this.sharedService.fetctOdataServices("id eq " + this.item.serviceCode, "displayName,id,name,serviceGroupId").then((res) => {
        if(res.value.length > 0) {
          if(res.value[0].serviceGroupId == 'b5f38102-e2fb-4563-8476-c8f227c7cac5') {
            let filteredData = this.sectionMasterData.filter(x => x.sectionType.toLowerCase() == 'lab')
            if(this.sectionDDLComponent) {
              this.sectionDDLComponent.setDataSource(filteredData)
            }
          }
          if(res.value[0].serviceGroupId == 'c26927b7-f3a9-4d09-a209-832ab842588f') {
            let filteredData = this.sectionMasterData.filter(x => x.sectionType.toLowerCase() == 'radiology')
            if(this.sectionDDLComponent) {
              this.sectionDDLComponent.setDataSource(filteredData)
            }
          }
        }
        setTimeout(() => this.syncInvestigationMatSelectsFromModel(), 0);
      })
    });
  }

  InvestigationBindformgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(null),
      Name: new FormControl("", Validators.required),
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
      Section: new FormControl(null),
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

  radioChange(val) {
    if(val === "Multiple") {
      this.IsVisiblestylemuliple = true;
      this.IsVisiblestylefreetext = false;
    } else if(val === "Free Text") {
      this.IsVisiblestylefreetext = true;
      this.IsVisiblestylemuliple = false;
    }
  }

  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  onfreetextAreaValueChange(field) {
    this.freetextCollection = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.item.name = this.formGroup.get('Name')?.value ?? this.item.name;
      if(this.item.investigationServiceTypeCode == "6007ef27-a43a-489a-baaf-92f88e432338" || this.item.investigationServiceTypeCode == "8d067440-f188-4d5a-8601-bb2279ce6357") {
        let resultEntryConfigurationDetails = this.formGroup.controls['resultEntryConfigurationDetails'] as FormGroup
        resultEntryConfigurationDetails.controls['resultType'].setErrors(null);
        if(this.item.resultEntryConfigurationDetail && this.item.resultEntryConfigurationDetail != null) {
          this.item.resultEntryConfigurationDetail.resultType = "";
        }
      }

      let sectionTypeName = "";
      if(this.item.sectionMasterId && this.item.sectionMasterId != null && this.item.sectionMasterId != '00000000-0000-0000-0000-000000000000') {
        const found = this.sectionMasterData.find(x => x.id == this.item.sectionMasterId);
        if(found) {
          sectionTypeName = found.sectionType;
        }
      }

      if (!this.isLabConfigBasic && sectionTypeName.toLowerCase() == 'lab') {
        if(this.item.investigationServiceTypeCode == "6007ef27-a43a-489a-baaf-92f88e432338" && this.item?.investigationSpecimenSamples?.length == 0) {
          this.formValidationService.showFailerToast(this.translationService.translate("SpecimenInfo.SampleTypeReq"));
          (button as HTMLElement).removeAttribute('disabled');
          return
        }
        if(this.item.investigationServiceTypeCode == "6007ef27-a43a-489a-baaf-92f88e432338" && this.item?.resultEntryConfigurationDetail?.resultEntryParameter.length == 0) {
          this.formValidationService.showFailerToast(this.translationService.translate("Investigation.ParameterReq"));
          (button as HTMLElement).removeAttribute('disabled');
          return
        }
      }

      if(this.item.investigationServiceTypeCode == '2c1ece91-d043-4b02-85d0-4ab836199487' && this.item.investigationType == 'NONCLINICAL') {
        this.item.derivedResults = new DerivedResultsModel()
        this.item.deltaCheckRequired = false;
        this.item.deltaLimitType = '00000000-0000-0000-0000-000000000000';
        this.item.deltaPeriodUom = '00000000-0000-0000-0000-000000000000';
        this.item.deltaLimitValue = 0;
        this.item.deltaPeriod = 0;
        if(this.item.resultEntryConfigurationDetail && this.item.resultEntryConfigurationDetail != null) {
          this.item.resultEntryConfigurationDetail.ageSpecificRange = false;
          this.item.resultEntryConfigurationDetail.genderSpecificRange = false;
          this.item.resultEntryConfigurationDetail.referenceRangeAvaiable = false;
          if(this.item.resultEntryConfigurationDetail.resultEntryCodedElement) {
            this.item.resultEntryConfigurationDetail.resultEntryCodedElement = []
          }
          if(this.item.resultEntryConfigurationDetail.resultEntryReferenceRange) {
            this.item.resultEntryConfigurationDetail.resultEntryReferenceRange = []
          }
          if(this.item.resultEntryConfigurationDetail.resultEntryTemplate) {
            this.item.resultEntryConfigurationDetail.resultEntryTemplate = []
          }
        }
        this.formGroup.controls["DeltaLimitType"].setErrors(null);
        this.formGroup.controls['DeltaLimitValue'].setErrors(null);
        this.formGroup.controls['DeltaPeriod'].setErrors(null);
        this.formGroup.controls["DeltaPeriodUom"].setErrors(null);
      }

      // if(this.item?.investigationSpecimenSamples?.length == 0) {
      //   this.formValidationService.showFailerToast(this.translationService.translate("SpecimenInfo.SampleTypeReq"));
      //   (button as HTMLElement).removeAttribute('disabled');
      //   return
      // }
      this.formGroup.controls["Code"].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.item.id) {
        this.formGroup.controls["DeltaLimitType"].setErrors(null);
        this.formGroup.updateValueAndValidity();
      }
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if (this.resultEntryConfigurationDetailComponent && this.resultEntryConfigurationDetailComponent.resultEntryReferenceRangeComponent && this.resultEntryConfigurationDetailComponent.resultEntryReferenceRangeComponent.getEditMode()) {
        this.formValidationService.showFailerToast(this.translationService.translate("Investigation.saveInlineGrid"));
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      if (this.resultEntryConfigurationDetailComponent && this.resultEntryConfigurationDetailComponent.resultEntryCodedElementComponent && this.resultEntryConfigurationDetailComponent.resultEntryCodedElementComponent.getEditMode()) {
        this.formValidationService.showFailerToast(this.translationService.translate("Investigation.saveInlineGrid"));
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.resultEntryConfigurationDetailComponent) {
        if (this.resultEntryConfigurationDetailComponent.resultEntryCodedElementComponent != undefined)
          this.item.resultEntryConfigurationDetail.resultEntryCodedElement = this.resultEntryConfigurationDetailComponent.getResultEntryCodedData();

        if (this.resultEntryConfigurationDetailComponent.resultEntryTemplateComponent != undefined)
          this.item.resultEntryConfigurationDetail.resultEntryTemplate = this.resultEntryConfigurationDetailComponent.getResultEntryTemplateData();

        if (this.resultEntryConfigurationDetailComponent.resultEntryReferenceRangeComponent != undefined)
          this.item.resultEntryConfigurationDetail.resultEntryReferenceRange = this.resultEntryConfigurationDetailComponent.getResultEntryReferenceRangeData();

        if (this.resultEntryConfigurationDetailComponent.resultEntryResultTextComponent != undefined)
          this.item.resultEntryConfigurationDetail.resultEntryResultText = this.resultEntryConfigurationDetailComponent.getResultEntryTextData();
      }


      if(this.IsInvestigationProfile == true) {
        this.item.investigationHierarchies = this.investigationProfile.getData();
        if(this.item.investigationHierarchies.length <= 0) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.profileinvestigation")
          );
          this.step = 1;
          (button as HTMLElement).removeAttribute('disabled');
          (button as HTMLElement).removeAttribute('disabled');
      return;
        }
        else if (this.investigationProfile.Profile.isEditMode()) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.gridresponse"));
          (button as HTMLElement).removeAttribute('disabled');
          (button as HTMLElement).removeAttribute('disabled');
      return;
        }
      }
      if(this.item.derivedResults.derivedResultList.length > 0) {
        var derived;
        var formulaTest;
        this.item.derivedResults.derivedResultList.forEach(element => {
          if (element.isDerived == true && (!element.formula || element.formula == "{}")) {
            derived = element.isDerived;
            formulaTest = element.formula;
          } else if(element.isDerived == false) {
            element.formula = "{}";
          }
        });
        if (derived == true && (!formulaTest || formulaTest == "{}")) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.Formula"));
          (button as HTMLElement).removeAttribute('disabled');
          return 'Please add Formula';
        }
      }

      if(this.item.preparationTimeUom == undefined) {
        this.item.preparationTimeUom = "00000000-0000-0000-0000-000000000000";
      }

      if(this.item.sampleCollectionType === "Free Text") {
        this.item.freeTextSampleType = this.freetextCollection;
      }

      if (this.item.investigationType.toLowerCase() == 'nonclinical') {
        this.item.derivedResults = null;
      }

      console.log(this.item);
      if(this.item.id) {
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
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  public openContact(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
    });

    this.modalReference.result.then(() => { this.specimenInfoTableComponent.refreshItem(); }, () => {
      if(this.item.investigationSpecimenSamples.length > 0) {
        this.item.investigationSpecimenSamples.forEach(element => {
          element.iseditmode = false;
        });
      }
    });
  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      this.save(event);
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
    this.closeModal.emit();
  }

  onClose(event) {
    this.modalReference.close();
  }

  onNewRowAddinDetail(event: any) {
    if (event.containerType || event.sampleType || event.volumeUom || event.minimumVolumeUom || event.volumeRequired || event.minimumVolume != undefined)
      this.specimenInfoTableComponent.tableComponent.refresh();
  }

  onSpecimenDetailEdit(event: any, content) {
    this.openContact(content);
  }

  public onInvestigationSelectedChange(event) {
    var id = event;
    this.item.investigationServiceTypeCode = id;
    if(id == undefined) {
      return;
    }
    else {
      if(id == '2c1ece91-d043-4b02-85d0-4ab836199487') {
        this.formGroup.controls['InvestigationType'].enable();
      }

      if(this.item.investigationHierarchies.length > 0) {
        this.IsInvestigationProfile = true;
      }
      else {
        this.IsInvestigationProfile = false;
      }
      var name = this.ServiceTypeData?.find(x => x.id === event) ? this.ServiceTypeData.find(x => x.id === event).name : '';
      console.log(name)
      if (name.toLowerCase() == "profile" || name.toLowerCase() == "package") {
        this.IsInvestigationProfile = true;
        this.IsDeltaCheckProfile = this.IsDerivedResults = this.IsInvestigationInfo = this.IsSpecimenInfo = this.IsResultEntry = this.IsParameterDef = false;
      }
      else {
        this.IsInvestigationProfile = false;
        if(id == "6007ef27-a43a-489a-baaf-92f88e432338") {
          this.IsDeltaCheckProfile = this.IsDerivedResults = this.IsParameterDef = false;
          this.IsInvestigationInfo = this.IsSpecimenInfo = this.IsResultEntry = true;
        }
        if(id == "2c1ece91-d043-4b02-85d0-4ab836199487") {
          this.IsDeltaCheckProfile = this.IsDerivedResults = this.IsParameterDef = true;
          this.IsInvestigationInfo = this.IsSpecimenInfo = this.IsResultEntry = false;
        }
      }
    }

  }

  /** NgbTypeahead inputFormatter must always return a string (avoids stray hint / broken search with mixed model types). */
  formatInvestigationSearchInput = (value: any): string => {
    if (value == null || value === '') {
      return '';
    }
    if (typeof value === 'string') {
      return value;
    }
    if (typeof value === 'object' && value.name != null) {
      return String(value.name);
    }
    return '';
  };

  search = (text$: Observable<string>) => {
    const debouncedText$ = text$.pipe(debounceTime(300), distinctUntilChanged());
    const inputTriggers$ = merge(this.focus$, this.click$);
    return merge(debouncedText$, inputTriggers$).pipe(
      tap(() => (this.searching = true)),
      switchMap((term) =>
        this.sharedService.search(term ?? '', 'name', 'name', '').pipe(
          tap(() => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          })
        )
      ),
      tap(() => (this.searching = false))
    );
  };

  onspecialtyCodeSelection(id) {
    this.item.specialtyCode = id;
  }

  onSectionTypeSelection(id) {
    this.item.sectionMasterId = id;
  }

  public onInvestigationchange(event: any) {
    const row = event?.item ?? event;
    if (!row) {
      return;
    }
    this.showAllTabs = true
    var id = row.name;
    var Tenantid = this.commonMethod.getTokenValue("TenantId");
    if(Tenantid == "00000000-0000-0000-0000-000000000000") {
      this.formGroup.controls['Name'].enable();
    } else {
      this.formGroup.controls['Name'].disable();
    }
    const encodedId = encodeURIComponent(id);
    this.sharedService
      .getServices(encodedId, row.serviceTypeId, row.serviceGroupId)
      .then((response) => {
        let obj = response;
        this.serviceGroupId = obj.serviceGroupId
        this.item.serviceCode = obj.id;
        this.item.code = obj.code;
        this.item.name = obj.serviceSynonymName;
        this.formGroup.controls['Name'].patchValue(this.item.name ?? '', { emitEvent: false });
        this.item.investigationServiceTypeCode = obj.serviceTypeId;
        this.item.sectionMasterId = obj.sectionMasterId;
        this.investigationService.investigationSelect.next(obj.id);
        this.onInvestigationSelectedChange(this.item.investigationServiceTypeCode);
      });
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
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

  onInvestigationTypeSelectedChange(event) {
    this.showAllTabs = true
    console.log(this.formGroup.value.InvestigationType)
    console.log(this.item.investigationType)
    this.item.investigationType = event;
    if(this.item.investigationType == 'CLINICAL') {
      this.IsDeltaCheckProfile = this.IsDerivedResults = true;
    }
    else {
      this.isDisableInvestigationType = true;
      this.IsDeltaCheckProfile = this.IsDerivedResults = false;
      if(this.parameterDefinitionComponent) {
        this.parameterDefinitionComponent.InvestigationResultTypeDataSource = this.parameterDefinitionComponent.InvestigationResultTypeData.filter(x => x.displayName.toLowerCase() == 'display' || x.displayName.toLowerCase() == 'text')
        this.parameterDefinitionComponent.resultTypeComponent.setDataSource(this.parameterDefinitionComponent.InvestigationResultTypeDataSource);
        this.parameterDefinitionComponent.item.resultType = 'DISPLAY';
      }
    }
  }

}