import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { ServiceModel } from "../../models/service-model";
import { ServicesService } from "../../services/services-service";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import {
  FormGroup,
  FormControl,
  Validators,
  FormControlName,
} from "@angular/forms";
import { RejectedResponse } from "pck-api";
import { ServicesInformationModel } from "../../models/services-information-model";
import { ServiceTariffModel } from "../../models/service-tariff-model";
import { ServiceAdditionalDocumentModel } from "../../models/service-additional-document-model";
import { ServiceEquipmentDetailModel } from "../../models/service-equipment-detail-model";
import { ServiceMandatoryQuestionModel } from "../../models/service-mandatory-question-model";
import { ServicePerformingLocationModel } from "../../models/service-performing-location-model";
import {
  ServiceRequisitionRestrictionDetail,
  ServiceRequisitionRestrictionModel,
} from "../../models/service-requisition-restriction-model";
import { ServiceTerminologyAreaModel } from "../../models/service-terminology-area-model";
import { ServicesInformationSettingModel } from "../../models/services-information-setting-model";
import { ServiceInformationConfigSettingsModel } from "../../models/service-information-config-settings-model";
import { ServiceGroupRelationModel } from "../../models/service-group-relation-model";
import { SystemSettingsComponent } from "../system-settings/system-settings.component";
import { ServiceTypeMasterService } from "../../services/service-type-master-service";
import { ServicePerformingLocationsDetailComponent } from "../service-performing-locations/service-performing-locations-detail.component";
import { ServiceRequisitionRestrictionsDetailComponent } from "../service-requisition-restrictions/service-requisition-restrictions-detail.component";
import { ServiceEquipmentDetailsDetailComponent } from "../service-equipment-details/service-equipment-details-detail.component";
import { ServiceTerminologyAreasDetailComponent } from "../service-terminology-areas/service-terminology-areas-detail.component";
import { ServiceMandatoryQuestionsDetailComponent } from "../service-mandatory-questions/service-mandatory-questions-detail.component";
// import { SystemSettingsComponent } from '../system-settings/system-settings.component';
import momentImported from "moment";
import { ServicesInformationDetailComponent } from "../services-information/services-information-detail.component";
import { ApplicableVisitTypeMasterService } from "../../services/applicable-visit-type-master-service";
import { DoctorwiseTarrifModel } from "../../models/doctor-wise-tarrif-model";
import { ServiceTariffsDetailComponent } from "../service-tariffs/service-tariffs-detail.component";
import { ServiceTariffByOrganisation } from "./../../models/service-tariff-by-organisation";

import { ServiceTariffBedwiseComponent } from "../service-tariffs/service-tariff-bedwise/service-tariff-bedwise.component";
import { SectionMasterService } from "../../services/section-master-service";
import { SharedService } from "../../services/shared.service";
import { ServiceAccountCategoryTenentService } from "../../services/serviceaccountcategorytenent-service";
/* import { FormValidationService } from "../../services/form-validation.service"; */

const moment = momentImported;
@Component({
  selector: "cmn-services-detail",
  templateUrl: "./services-detail.component.html",
  styleUrls: ["./services-detail.component.scss"],
})
export class ServicesDetailComponent implements OnInit {
  @ViewChild("ServiceGroupList", { static: true })
  private ServiceGroupListComponent: MatSelectComponent;
  @ViewChild("ServiceTypeList", { static: true })
  private ServiceTypeListComponent: MatSelectComponent;
  @ViewChild(ServicePerformingLocationsDetailComponent, { static: false })
  servicePerforming: ServicePerformingLocationsDetailComponent;

  @ViewChild(ServiceTariffsDetailComponent, { static: false })
  serviceTariffDetail: ServiceTariffsDetailComponent;

  @ViewChild(ServiceTariffBedwiseComponent, { static: false })
  serviceTariffBedWiseDetail: ServiceTariffBedwiseComponent;

  @ViewChild(ServiceRequisitionRestrictionsDetailComponent, { static: false })
  serviceRequisitionRestrictions: ServiceRequisitionRestrictionsDetailComponent;
  @ViewChild(ServiceEquipmentDetailsDetailComponent, { static: false })
  serviceEquipmentDetail: ServiceEquipmentDetailsDetailComponent;
  @ViewChild(ServiceTerminologyAreasDetailComponent, { static: false })
  serviceTerminologyAreas: ServiceTerminologyAreasDetailComponent;
  @ViewChild(ServiceMandatoryQuestionsDetailComponent, { static: false })
  serviceMandatoryQuestion: ServiceMandatoryQuestionsDetailComponent;
  @ViewChild(ServicesInformationDetailComponent, { static: false })
  serviceInformaton: ServicesInformationDetailComponent;
  ServiceTypedata: CommonDropdownModel[] = [];
  //item: ServiceModel;
  @Input() item: ServiceModel;
  ServiceGroupdata: any = [];
  SectionMasterdata: any[] = [];
  SectionMasterdatasource: any[] = [];

  formGroup: FormGroup;
  TariffformGroup: FormGroup;
  ServicePerformingLocationformGroup: FormGroup;
  ServiceRequisitionRestrictionformGroup: FormGroup;
  ServiceInfoformGroup: FormGroup;
  ServiceInfoSettingformGroup: FormGroup;
  ServiceAdditionalDocumentformGroup: FormGroup;
  ServiceEquipmentDetailformGroup: FormGroup;
  ServiceTerminologyAreaformGroup: FormGroup;
  ServiceMandatoryQuestionformGroup: FormGroup;
  submitted = false;
  selectForm: FormGroup;

  IsVisibleInformation: boolean = true;
  IsVisibleTariff: boolean = true;
  IsVisiblePerforming: boolean = true;
  IsVisibleRequisition: boolean = true;
  IsVisibleEquipmentMandatoryTerminology: boolean = true;
  IsVisibleAddition: boolean = true;
  module: string = "SERVICE";

  serviceslable: string;
  informationlable: string;
  tarifflable: string;
  locationslable: string;
  requisitionlable: string;
  equipmentlable: string;
  additionaldocslable: string;
  validationmark: boolean = false;
  @Output() closeModal = new EventEmitter<any>();
  serviceNameEnable: boolean = false;
  hideAlltabs: boolean = true;
  accountCategoryData: CommonDropdownModel[] = [];
  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = [
    "Backspace",
    "Tab",
    "End",
    "Home",
    "ArrowLeft",
    "ArrowRight",
    "Del",
    "Delete",
  ];

  constructor(private servicesService: ServicesService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private systemsettingComponent: SystemSettingsComponent,
    private serviceTypeMasterService: ServiceTypeMasterService,
    public commonMethod: CommonMethod,
    private applicableVisitTypeMasterService: ApplicableVisitTypeMasterService,
    private sectionMasterService: SectionMasterService,
    public sharedService: SharedService,
    public serivceAccountCategoryTenentService: ServiceAccountCategoryTenentService) { }

  get f() {
    return this.formGroup.controls;
  }

  panelOpenState = false;
  isDisabled = true;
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

  Bindformgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl("", Validators.required),
      ServiceName: new FormControl("", Validators.required),
      ServiceGroupId: new FormControl("", Validators.required),
      ServiceTypeId: new FormControl("", Validators.required),
      ServiceSynonymName: new FormControl(null),
      Status: new FormControl(null),
      SectionMasterId: new FormControl(null),
      accountCategoryCode: new FormControl(null),
      SacCode: new FormControl(null),
      serviceTariff: new FormGroup({
        TariffFacilityId: new FormControl(null),
        BaseCurrencyId: new FormControl(null),
        TariffStartDate: new FormControl(null),
        TariffEndDate: new FormControl(null),
        StandardTariff: new FormControl(null),
        DepositAmount: new FormControl(null),
        SecurityAmount: new FormControl(null),
        ExtPatientTariff: new FormControl(null),
        TariffHeader: new FormControl(""),
        tariffEndTime: new FormControl(null),
        tariffStartTime: new FormControl(null),
      }),

      serviceAdditionalDocuments: new FormGroup({
        InstructionSheetNo: new FormControl(null),
        Documentation: new FormControl(null),
        WebLink: new FormControl(null),
        InactivationRemarks: new FormControl(null),
        InactivationById: new FormControl(null),
        InactivationDate: new FormControl(null),
        inactivationFromDateTime: new FormControl(null),
        InactivationFromTime: new FormControl(null),
      }),
      serviceInformation: new FormGroup({
        ServiceCategoryId: new FormControl(null),
        ApplicableGender: new FormControl(null),
        ApplicableVisitTypeId: new FormControl(null),
        ServiceOpVisitTypeId: new FormControl(null),
        EstimatedTimeToPerform: new FormControl(null),
        BloodComponentId: new FormControl(null),
        FromDateAndTime: new FormControl(null),
        ToDateAndTime: new FormControl(null),
        AssociatedServiceId: new FormControl(null),
        ServiceDescription: new FormControl(null),
        SpecialInstructions: new FormControl(null),
        fromTime: new FormControl(null),
        toTime: new FormControl(null),
      }),
      serviceInformationSetting: new FormGroup({
        AppointmentRestrictions: new FormControl(null),
        ConsentForm: new FormControl(null),
        WeekDaysList: new FormControl(null),
        ReorderDuration: new FormControl(null),
        DurationUomId: new FormControl(null),
      }),
    });
  }
  // checkValidationBasedOnSetting() {
  //   if(!this.IsVisibleInformation) {
  //     this.formGroup.removeControl("serviceInformation");
  //     this.formGroup.removeControl("serviceInformationSetting");
  //   } else {
  //     this.ServiceInformationBindformgroup();
  //     this.BindServiceInfoSettingFormGroup();
  //   }

  //   if(!this.IsVisibleTariff) {
  //     this.formGroup.removeControl("serviceTariff");
  //   } else {
  //     this.BindServiceTariffFormGroup();
  //   }

  //   if(!this.IsVisibleAddition) {
  //     this.formGroup.removeControl("serviceAdditionalDocuments");
  //   } else {
  //     this.BindServiceAdditionalDocumentFormGroup();
  //   }
  // }

  BindServiceTariffFormGroup() {
    this.TariffformGroup = this.formGroup.get("serviceTariff") as FormGroup;
  }
  BindServiceInfoSettingFormGroup() {
    this.ServiceInfoSettingformGroup = this.formGroup.get(
      "serviceInformationSetting"
    ) as FormGroup;
  }

  BindServiceAdditionalDocumentFormGroup() {
    this.ServiceAdditionalDocumentformGroup = this.formGroup.get(
      "serviceAdditionalDocuments"
    ) as FormGroup;
  }
  ServiceInformationBindformgroup() {
    this.ServiceInfoformGroup = this.formGroup.get(
      "serviceInformation"
    ) as FormGroup;
  }

  ngOnInit() {
    this.hideAlltabsService();

    this.serviceslable = this.translationService.translate(
      "Serviceslist.serviceslable"
    );
    this.informationlable = this.translationService.translate(
      "Serviceslist.informationlable"
    );
    this.tarifflable = this.translationService.translate(
      "Serviceslist.tarifflable"
    );
    this.locationslable = this.translationService.translate(
      "Serviceslist.locationslable"
    );
    this.requisitionlable = this.translationService.translate(
      "Serviceslist.requisitionlable"
    );
    this.equipmentlable = this.translationService.translate(
      "Serviceslist.equipmentlable"
    );
    this.additionaldocslable = this.translationService.translate(
      "Serviceslist.additionaldocslable"
    );

    this.serviceTypeMasterService.fetchOdata("", "").then((response: any) => {
      this.ServiceTypedata = response.value.filter(
        (x) => x.id != "2c1ece91-d043-4b02-85d0-4ab836199487"
      );
      response.value = response.value.filter(
        (x) => x.id != "2c1ece91-d043-4b02-85d0-4ab836199487"
      );
      this.ServiceTypeListComponent.setDataSource(response.value);
      this.patchServiceMatSelectsFromItem();
    });
    this.servicesService
      .fetchOdata(
        "type eq 'servicegroup'",
        "displayName,id,name,sectionApplicable"
      )
      .then((response: any) => {
        this.ServiceGroupdata = response.value;
        this.patchServiceMatSelectsFromItem();
        //this.ServiceGroupListComponent.setDataSource(response.value);
      });

    this.sectionMasterService
      .fetchOdata("", "id,name,displayName,sectionType")
      .then((response: any) => {
        this.SectionMasterdata = response.value;
        this.SectionMasterdatasource = response.value;
        this.patchServiceMatSelectsFromItem();
      });

    this.serivceAccountCategoryTenentService.fetchOdata("", "").then((res) => {
      this.accountCategoryData = res.value;
      console.log(this.accountCategoryData);
    });

    this.getFlag({
      licenseModule: "MasterManagement",
      key: "serviceinformation",
    }).then((value: boolean) => {
      this.IsVisibleInformation = true;
      if (!this.IsVisibleInformation) {
        this.formGroup.removeControl("serviceInformation");
        this.formGroup.removeControl("serviceInformationSetting");
      } else {
        this.ServiceInformationBindformgroup();
        this.BindServiceInfoSettingFormGroup();
      }
    });
    this.getFlag({
      licenseModule: "MasterManagement",
      key: "servicetarrif",
    }).then((value: boolean) => {
      this.IsVisibleTariff = true;
      if (!this.IsVisibleTariff) {
        this.formGroup.removeControl("serviceTariff");
      } else {
        this.BindServiceTariffFormGroup();
      }
    });
    this.getFlag({
      licenseModule: "MasterManagement",
      key: "serviceperforminglocations",
    }).then((value: boolean) => {
      this.IsVisiblePerforming = true;
    });
    this.getFlag({
      licenseModule: "MasterManagement",
      key: "servicerequisitionrestrictions",
    }).then((value: boolean) => {
      this.IsVisibleRequisition = true;
    });
    this.getFlag({
      licenseModule: "MasterManagement",
      key: "serviceequipmentmandatoryterminology",
    }).then((value: boolean) => {
      this.IsVisibleEquipmentMandatoryTerminology = true;
    });
    this.getFlag({
      licenseModule: "MasterManagement",
      key: "serviceadditional",
    }).then((value: boolean) => {
      this.IsVisibleAddition = true;
      if (!this.IsVisibleAddition) {
        this.formGroup.removeControl("serviceAdditionalDocuments");
      } else {
        this.BindServiceAdditionalDocumentFormGroup();
      }
    });
    this.Bindformgroup();
    this.BindServiceTariffFormGroup();
    this.BindServiceInfoSettingFormGroup();

    this.BindServiceAdditionalDocumentFormGroup();

    this.ServiceInformationBindformgroup();
    //this.checkValidationBasedOnSetting();

    //this.route.params.subscribe((params) => {
    //var id = params["id"];
    var id = this.item.id;
    if (id) {
      this.servicesService.getService(id).then((response) => {
        this.item = response;
        this.item.isSectionApplicable = this.ServiceGroupdata.find(
          (x) => x.id == this.item.serviceGroupId
        )?.sectionApplicable;
        if (this.item.serviceTypeId == "2c1ece91-d043-4b02-85d0-4ab836199487") {
          this.hideAlltabs = false;
        }
        if (this.item.isSectionApplicable) {
          if (!this.item.sectionMasterId ||
            this.item.sectionMasterId == null ||
            this.item.sectionMasterId == "00000000-0000-0000-0000-000000000000"
          ) {
            this.item.isSectionMasterDisabled = false;
          } else {
            this.item.isSectionMasterDisabled = true;
          }

          if (this.item.serviceGroupId &&
            this.item.serviceGroupId != null &&
            this.item.serviceGroupId == "b5f38102-e2fb-4563-8476-c8f227c7cac5"
          ) {
            const labData = this.SectionMasterdata.filter(
              (ele) => ele.sectionType.toLowerCase() == "lab"
            );
            if (labData && labData.length > 0) {
              this.SectionMasterdatasource = labData;
            }
          }

          if (this.item.serviceGroupId &&
            this.item.serviceGroupId != null &&
            this.item.serviceGroupId == "c26927b7-f3a9-4d09-a209-832ab842588f"
          ) {
            const radiologyData = this.SectionMasterdata.filter(
              (ele) => ele.sectionType.toLowerCase() == "radiology"
            );
            if (radiologyData && radiologyData.length > 0) {
              this.SectionMasterdatasource = radiologyData;
            }
          }
        }
        this.editableServce();

        var Tenantid = this.commonMethod.getTokenValue("TenantId");
        if (Tenantid != "00000000-0000-0000-0000-000000000000") {
          this.item.name = this.item.name;
          if (this.item.tenantId == "00000000-0000-0000-0000-000000000000") {
            this.item.serviceSynonymName = this.item.serviceSynonymName;
          } else {
            this.item.serviceSynonymName = this.item.serviceTenantName;
          }
          this.getBusinessaccountData(Tenantid);
        } else {
          this.item.name = this.item.name;
          this.item.serviceSynonymName = this.item.serviceSynonymName;
          // this.item.serviceSynonymName = this.item.serviceTenantMaster ? this.item.serviceTenantMaster.displayName : this.item.serviceSynonymName;
        }

        if (response.serviceInformationSetting === null || undefined) {
          this.item.serviceInformationSetting =
            new ServicesInformationSettingModel();
        }
        if (response.serviceInformation.serviceIds != null || undefined) {
          this.item.serviceInformation.serviceIds = JSON.parse(
            response.serviceInformation.serviceIds
          );
        }
        if (
          response.serviceInformation.fromDateAndTime.toString() ===
          "0001-01-01T00:00:00" ||
          response.serviceInformation.toDateAndTime.toString() ===
          "0001-01-01T00:00:00"
        ) {
          this.item.serviceInformation.fromDateAndTime = null;
          this.item.serviceInformation.toDateAndTime = null;
        }
        if (response.serviceInformationConfigSetting === null || undefined) {
          this.item.serviceInformationConfigSetting =
            new ServiceInformationConfigSettingsModel();
        }

        if (response.serviceRequisitionRestrictions === null || undefined) {
          this.item.serviceRequisitionRestrictions =
            new ServiceRequisitionRestrictionModel();
        }
        if (response.serviceRequisitionRestrictionDetail === null ||
          undefined
        ) {
          this.item.serviceRequisitionRestrictionDetail =
            new Array<ServiceRequisitionRestrictionDetail>();
        }
        if (response.doctorWiseTarrif === null || undefined) {
          this.item.doctorWiseTarrif = new Array<DoctorwiseTarrifModel>();
        }
        if (response.serviceTariffByOrganisation === null || undefined) {
          this.item.serviceTariffByOrganisation =
            new Array<ServiceTariffByOrganisation>();
        }

        // if(this.item.serviceTariff.isDoctorWiseTariff) {
        /*--- doctorwise data ----*/
        this.item.doctorWiseTarrif = response.doctorWiseTarrif;
        this.serviceTariffDetail.setData(response.doctorWiseTarrif);

        /*bedwise Data --- */
        this.item.bedWiseTarrif = response.bedWiseTarrif;
        this.serviceTariffDetail.setBedData(response.bedWiseTarrif);

        /*oragnisation wise data */
        this.item.serviceTariffByOrganisation =
          response.serviceTariffByOrganisation;
        this.serviceTariffDetail.setOrgData(
          response.serviceTariffByOrganisation
        );

        /*oragnisation bed wise data */
        this.item.serviceTariffByOrganisationbedwise =
          response.serviceTariffByOrganisationbedwise;
        this.serviceTariffDetail.setOrgBedData(
          response.serviceTariffByOrganisationbedwise
        );

        if (response.servicePerformingLocations === null || undefined) {
          this.item.servicePerformingLocations =
            new Array<ServicePerformingLocationModel>();
        } else {
          this.item.servicePerformingLocations =
            response.servicePerformingLocations;
          this.servicePerforming.setData(response.servicePerformingLocations);
          this.servicePerforming.data = response.servicePerformingLocations;
          this.servicePerforming.bindcompo();
        }

        if (response.serviceEquipmentDetails === null || undefined) {
          this.item.serviceEquipmentDetails =
            new Array<ServiceEquipmentDetailModel>();
        } else {
          this.item.serviceEquipmentDetails = response.serviceEquipmentDetails;
          this.serviceEquipmentDetail.setData(response.serviceEquipmentDetails);
          this.serviceEquipmentDetail.data = response.serviceEquipmentDetails;
          this.serviceEquipmentDetail.bindcompo();
        }

        if (response.serviceTerminologyArea === null || undefined) {
          this.item.serviceTerminologyArea =
            new Array<ServiceTerminologyAreaModel>();
        } else {
          this.item.serviceTerminologyArea = response.serviceTerminologyArea;
          this.serviceTerminologyAreas.setData(response.serviceTerminologyArea);
          this.serviceTerminologyAreas.data = response.serviceTerminologyArea;
          this.serviceTerminologyAreas.bindcompo();
        }

        if (response.serviceMandatoryQuestion === null || undefined) {
          this.item.serviceMandatoryQuestion =
            new Array<ServiceMandatoryQuestionModel>();
        } else {
          this.item.serviceMandatoryQuestion =
            response.serviceMandatoryQuestion;
          this.serviceMandatoryQuestion.setData(
            response.serviceMandatoryQuestion
          );
          this.serviceMandatoryQuestion.data =
            response.serviceMandatoryQuestion;
          this.serviceMandatoryQuestion.bindcompo();
        }
        //  }
        if (!this.item.serviceTariff) {
          this.item.serviceTariff = new ServiceTariffModel();
        } else {
          this.serviceTariffDetail.item = this.item.serviceTariff;
        }

        if (response.serviceInformation.isLimitedPeriodService === true) {
          this.item.serviceInformation.isLimitedPeriodService = true;
        }
        if (response.serviceInformationSetting.weekDaysList != null ||
          undefined
        ) {
          this.item.serviceInformationSetting.weekDaysList = JSON.parse(
            response.serviceInformationSetting.weekDaysList
          );
        }
        if (response.serviceRequisitionRestrictions.employeeTypeId != null ||
          undefined
        ) {
          this.item.serviceRequisitionRestrictions.employeeTypeId = JSON.parse(
            response.serviceRequisitionRestrictions.employeeTypeId
          );
        }
        if (response.serviceRequisitionRestrictions.statusIds != null ||
          undefined
        ) {
          this.item.serviceRequisitionRestrictions.statusIds = JSON.parse(
            response.serviceRequisitionRestrictions.statusIds
          );
        }

        this.selectServisesdata(this.item.serviceInformation.serviceIds);
        this.Bindformgroup();
        this.BindServiceTariffFormGroup();
        this.BindServiceInfoSettingFormGroup();
        this.BindServiceAdditionalDocumentFormGroup();
        this.ServiceInformationBindformgroup();
        this.patchServiceMatSelectsFromItem();
        //this.checkValidationBasedOnSetting();
      });
    } else {
      this.applicableVisitTypeMasterService
        .fetchOdata("", "")
        .then((response: any) => {
          if (response.value) {
            this.item.serviceInformation.applicableVisitTypeId =
              response.value.find(
                (x) => x.displayName.trim().toLocaleLowerCase() == "all"
              ).id;
            if (this.ServiceInfoformGroup) {
              this.ServiceInfoformGroup.patchValue(
                {
                  ApplicableVisitTypeId:
                    this.item.serviceInformation.applicableVisitTypeId,
                },
                { emitEvent: false },
              );
            }
          }
        });
      this.item = new ServiceModel();
      this.item.serviceGroupRelation = new ServiceGroupRelationModel();
      this.item.serviceInformation = new ServicesInformationModel();
      this.item.serviceInformationSetting =
        new ServicesInformationSettingModel();
      this.item.serviceInformationConfigSetting =
        new ServiceInformationConfigSettingsModel();
      this.item.serviceTariff = new ServiceTariffModel();
      this.item.serviceAdditionalDocuments =
        new ServiceAdditionalDocumentModel();
      this.item.serviceEquipmentDetails =
        new Array<ServiceEquipmentDetailModel>();
      this.item.serviceMandatoryQuestion =
        new Array<ServiceMandatoryQuestionModel>();
      this.item.servicePerformingLocations =
        new Array<ServicePerformingLocationModel>();
      this.item.doctorWiseTarrif = new Array<DoctorwiseTarrifModel>();
      this.item.serviceRequisitionRestrictionDetail =
        new Array<ServiceRequisitionRestrictionDetail>();
      this.item.serviceRequisitionRestrictions =
        new ServiceRequisitionRestrictionModel();
      this.item.serviceTerminologyArea =
        new Array<ServiceTerminologyAreaModel>();
      this.item.serviceTariffByOrganisation =
        new Array<ServiceTariffByOrganisation>();
      this.item.status = "ACTIVE";
      this.Bindformgroup();
      this.BindServiceTariffFormGroup();
      this.BindServiceInfoSettingFormGroup();

      this.BindServiceAdditionalDocumentFormGroup();

      this.ServiceInformationBindformgroup();
      this.patchServiceMatSelectsFromItem();
      var Tenantid = this.commonMethod.getTokenValue("TenantId");
      if (Tenantid != "00000000-0000-0000-0000-000000000000") {
        this.getBusinessaccountData(Tenantid);
      }
      //this.checkValidationBasedOnSetting();
    }
    //});
  }

  /** gc-mat-select uses `fControl`; keep dropdown FormControls aligned with `item`. */
  private patchServiceMatSelectsFromItem(): void {
    if (!this.formGroup || !this.item) {
      return;
    }
    const z = "00000000-0000-0000-0000-000000000000";
    const idOrEmpty = (v: string | null | undefined) =>
      v && v !== z ? v : "";
    this.formGroup.patchValue(
      {
        ServiceGroupId: idOrEmpty(this.item.serviceGroupId),
        ServiceTypeId: idOrEmpty(this.item.serviceTypeId),
        SectionMasterId:
          this.item.sectionMasterId && this.item.sectionMasterId !== z
            ? this.item.sectionMasterId
            : null,
      },
      { emitEvent: false },
    );
  }

  getBusinessaccountData(Tenantid) {
    this.sharedService
      .getBussinessAcctountDetailsByTenantId(Tenantid)
      .then((response) => {
        if (response &&
          response != null &&
          response.defaultServicesFrom != null
        ) {
          this.item.defaultServicesFrom = response.defaultServicesFrom;
        }
      });
  }

  onaccountCodeSelection(event) {
    this.item.serviceAccountCategoryTenentId = event.id;
  }

  numberOnly(event) {
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [
      current.slice(0, position),
      event.key == "Decimal" ? "." : event.key,
      current.slice(position),
    ].join("");
    const alphanumericRegex = /^[a-zA-Z0-9]*$/;
    if (next && !String(next).match(alphanumericRegex)) {
      event.preventDefault();
    }
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onserviceTypeIdSelection(event) {
    this.item.serviceTypeId = event;
    var name = this.ServiceTypedata.find(
      (x) => x.id === this.item.serviceTypeId
    ).name;
    this.servicesService.ServiceType = name;
    this.servicesService.getSOVStatus();
    var latestStatusOfOPVisitType = this.servicesService.SOVType;
    if (latestStatusOfOPVisitType) {
      this.ServiceInfoformGroup.get("ServiceOpVisitTypeId").setValidators([
        Validators.required,
      ]);
      this.ServiceInfoformGroup.get("ServiceOpVisitTypeId").setErrors({
        required: true,
      });
    } else {
      this.ServiceInfoformGroup.get("ServiceOpVisitTypeId").setValidators(null);
      this.ServiceInfoformGroup.get("ServiceOpVisitTypeId").setErrors(null);
      this.item.serviceInformation.serviceOpVisitTypeId = undefined;
    }
    this.ServiceInfoformGroup.updateValueAndValidity();
    if (name != undefined) {
      if (name.toLowerCase() === "blood component") {
        this.servicesService.BloodComponentDisable = true;
        this.ServiceInfoformGroup.get("BloodComponentId").setValidators([
          Validators.required,
        ]);
        this.ServiceInfoformGroup.get("BloodComponentId").setErrors({
          required: true,
        });
      } else {
        this.ServiceInfoformGroup.get("BloodComponentId").setValidators(null);
        this.ServiceInfoformGroup.get("BloodComponentId").setErrors(null);
        this.servicesService.BloodComponentDisable = false;
        this.item.serviceInformation.bloodComponentId = undefined;
      }
      this.ServiceInfoformGroup.updateValueAndValidity();
      if (this.item.serviceTypeId == "2c1ece91-d043-4b02-85d0-4ab836199487") {
        this.hideAlltabs = false;
      } else {
        this.hideAlltabs = true;
      }
    }
  }

  onserviceGroupIdSelection(event) {
    this.item.serviceGroupId = event;
    // var data = this.ServiceGroupdata.find(x => x.id == event);
    // if(data) {
    //   this.item.isSectionApplicable = true;
    // }
    // const serviceGroupName = this.ServiceGroupdata.find(x => x.id == event)?.id
    if (this.item.serviceGroupId &&
      this.item.serviceGroupId != null &&
      this.item.serviceGroupId == "b5f38102-e2fb-4563-8476-c8f227c7cac5"
    ) {
      const labData = this.SectionMasterdata.filter(
        (ele) => ele.sectionType.toLowerCase() == "lab"
      );
      if (labData && labData.length > 0) {
        this.SectionMasterdatasource = labData;
      }
    }

    if (this.item.serviceGroupId &&
      this.item.serviceGroupId != null &&
      this.item.serviceGroupId == "c26927b7-f3a9-4d09-a209-832ab842588f"
    ) {
      const radiologyData = this.SectionMasterdata.filter(
        (ele) => ele.sectionType.toLowerCase() == "radiology"
      );
      if (radiologyData && radiologyData.length > 0) {
        this.SectionMasterdatasource = radiologyData;
      }
    }

    this.item.isSectionApplicable = this.ServiceGroupdata.find(
      (x) => x.id == event
    )?.sectionApplicable;

    if (!this.item.isSectionApplicable) {
      this.formGroup.controls["SectionMasterId"].setErrors(null);
      this.formGroup.updateValueAndValidity();
    } else {
      this.formGroup.controls["SectionMasterId"].setErrors({ required: true });
      this.formGroup.updateValueAndValidity();
    }
  }

  onsectionMasterIdSelection(event) {
    this.item.sectionMasterId = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field.value) {
      this.item.serviceSynonymName = field.value;
    }
  }

  onSacCodeChange(field) {
    this.item.sacCode = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);

    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      this.formGroup.controls["Code"].setValue(this.item.code);
      this.formGroup.controls["ServiceName"].setValue(this.item.serviceName);

      this.ServiceInfoformGroup.controls["ApplicableGender"].setValue(
        this.item.serviceInformation.applicableGender
      );

      this.ServiceInfoformGroup.controls["ApplicableVisitTypeId"].setValue(
        this.item.serviceInformation.applicableVisitTypeId
      );

      //this.formGroup.markAllAsTouched();
      this.IsValidDate(
        this.item.serviceInformation.fromDateAndTime,
        "FromDateAndTime",
        "serviceInformation"
      );
      this.IsValidDate(
        this.item.serviceInformation.toDateAndTime,
        "ToDateAndTime",
        "serviceInformation"
      );
      this.IsValidDate(
        this.item.serviceTariff.tariffStartDate,
        "TariffStartDate",
        "serviceTariff"
      );
      this.IsValidDate(
        this.item.serviceTariff.tariffEndDate,
        "TariffEndDate",
        "serviceTariff"
      );
      if (this.formGroup.controls["serviceAdditionalDocuments"]) {
        if (this.item.serviceAdditionalDocuments) {
          this.IsValidDate(
            this.item.serviceAdditionalDocuments.inactivationFromDateTime,
            "inactivationFromDateTime",
            "serviceAdditionalDocuments"
          );
          this.IsValidDate(
            this.item.serviceAdditionalDocuments.inactivationDate,
            "InactivationDate",
            "serviceAdditionalDocuments"
          );
        }
      }

      if (this.formGroup.invalid) {
        if (this.ServiceInfoformGroup.invalid) {
          this.step = 1;
        } else if (this.ServiceInfoSettingformGroup.invalid) {
          this.step = 1;
        } else if (this.TariffformGroup.invalid) {
          this.step = 2;
        } else if (this.ServiceAdditionalDocumentformGroup.invalid) {
          this.step = 6;
        }
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (!this.item.isSectionApplicable) {
        this.item.sectionMasterId = "00000000-0000-0000-0000-000000000000";
      }

      if (this.item.isSectionApplicable) {
        if (this.item.sectionMasterId == "00000000-0000-0000-0000-000000000000"
        ) {
          this.formValidationService.showFailerToast("Section is required");
          buttonElement.removeAttribute("disabled");
          (buttonElement as HTMLElement).removeAttribute('disabled');
          return;
        }
      }

      this.item.serviceTenantName = this.item.serviceSynonymName;

      if (this.item.servicePerformingLocations.length > 0 &&
        this.IsVisiblePerforming === true &&
        this.hideAlltabs
      ) {
        this.item.servicePerformingLocations = this.servicePerforming.getData();
      } else {
        this.item.servicePerformingLocations = [];
      }

      if (this.IsVisibleRequisition === true && this.hideAlltabs) {
        this.item.serviceRequisitionRestrictions.serviceRequisitionRestrictionDetail =
          new Array<ServiceRequisitionRestrictionDetail>();
        this.item.serviceRequisitionRestrictions.serviceRequisitionRestrictionDetail =
          this.serviceRequisitionRestrictions.getData();
      } else {
        this.item.serviceRequisitionRestrictions.serviceRequisitionRestrictionDetail =
          [];
        this.item.serviceRequisitionRestrictions.serviceRequisitionRestrictionDetail =
          [];
      }
      if (this.IsVisibleEquipmentMandatoryTerminology === true &&
        this.hideAlltabs
      ) {
        this.item.serviceEquipmentDetails =
          this.serviceEquipmentDetail.getData();
        this.item.serviceTerminologyArea =
          this.serviceTerminologyAreas.getData();
        this.item.serviceMandatoryQuestion =
          this.serviceMandatoryQuestion.getData();
      } else {
        this.item.serviceEquipmentDetails = [];
        this.item.serviceTerminologyArea = [];
        this.item.serviceMandatoryQuestion = [];
      }

      if (this.item.serviceInformation?.serviceIds?.length > 0) {
        console.log("ddd");
        this.item.serviceInformation.serviceIds = JSON.stringify(
          this.item.serviceInformation.serviceIds
        );
      }

      if (this.item.serviceRequisitionRestrictions.employeeTypeId) {
        if (this.item.serviceRequisitionRestrictions.employeeTypeId.length > 0
        ) {
          this.item.serviceRequisitionRestrictions.employeeTypeId =
            JSON.stringify(
              this.item.serviceRequisitionRestrictions.employeeTypeId
            );
        }
      }

      if (this.item.serviceRequisitionRestrictions.statusIds) {
        if (this.item.serviceRequisitionRestrictions.statusIds.length > 0) {
          this.item.serviceRequisitionRestrictions.statusIds = JSON.stringify(
            this.item.serviceRequisitionRestrictions.statusIds
          );
        }
      }
      if (this.item.serviceInformationSetting &&
        this.item.serviceInformationSetting.weekDaysList
      ) {
        if (this.item.serviceInformationSetting.weekDaysList.length > 0 &&
          this.item.serviceInformationSetting.weekDaysList
        ) {
          this.item.serviceInformationSetting.weekDaysList = JSON.stringify(
            this.item.serviceInformationSetting.weekDaysList
          );
        }
      }

      if (this.item.serviceTariff.extPatientTariff.toString() == "") {
        this.item.serviceTariff.extPatientTariff = 0;
      }

      if (this.item.serviceTariff.isDoctorWiseTariff != undefined &&
        this.hideAlltabs
      ) {
        this.item.doctorWiseTarrif = this.serviceTariffDetail.getData();
      } else {
        this.item.doctorWiseTarrif = [];
      }

      if (this.item.serviceTariff.isBedWiseTariff != undefined &&
        this.hideAlltabs
      ) {
        this.item.bedWiseTarrif = this.serviceTariffDetail.getBedData();
      } else {
        this.item.bedWiseTarrif = [];
      }

      if (this.item.serviceTariff.isOrganizationWishTariff != undefined &&
        this.hideAlltabs
      ) {
        this.item.serviceTariffByOrganisation =
          this.serviceTariffDetail.getOrgData();
      } else {
        this.item.serviceTariffByOrganisation = [];
      }

      if (this.item.serviceTariff.isOrganizationBedWishTariff != undefined &&
        this.hideAlltabs
      ) {
        this.item.serviceTariffByOrganisationbedwise =
          this.serviceTariffDetail.getOrgBedData();
      } else {
        this.item.serviceTariffByOrganisationbedwise = [];
      }

      if (
        (this.validationmark && this.item.serviceTariff.standardTariff <= 0) ||
        (!this.validationmark &&
          Number(this.item.serviceTariff.standardTariff) < 0)
      ) {
        this.TariffformGroup.controls["StandardTariff"].setErrors({
          CustomError: true,
        });
        this.TariffformGroup.updateValueAndValidity();
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.InvalidAmount")
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }
      if (this.validationmark &&
        this.item.serviceTariff.tariffFacilityId ==
        "00000000-0000-0000-0000-000000000000"
      ) {
        //this.TariffformGroup.get("TariffFacilityId").setValidators([Validators.required]);
        this.TariffformGroup.controls["TariffFacilityId"].setErrors({
          required: true,
        });
        this.TariffformGroup.updateValueAndValidity();
        this.formValidationService.showFailerToast(
          this.translationService.translate("Service.TerrifDetailInvalid")
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }

      this.item.type = "service";
      if (this.item.id) {
        this.servicesService.update(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            buttonElement.removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      } else {
        this.servicesService.create(this.item).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            buttonElement.removeAttribute("disabled");
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            console.log("rejected", rejected);

            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected
            );
          }
        );
      }
    } catch (error) {
      buttonElement.removeAttribute("disabled");
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    //this.router.navigate(["generalmaster/services"]);
    this.closeModal.emit();
  }

  async getFlag({
    licenseModule,
    key,
  }: {
    licenseModule: string;
    key: string;
  }) {
    const obj = await this.systemsettingComponent.getFlag({
      licenseModule,
      key,
    });
    if (obj === true) {
      return true;
    } else {
      return false;
    }
  }

  IsValidDate(inputDate, fcName, fgname) {
    try {
      if (inputDate) {
        var dateobj = moment(inputDate);
        if (inputDate.toString() !== "Invalid date") {
          if (dateobj.isValid() === false) {
            const fg = this.formGroup.get(fgname) as FormGroup;
            fg.controls[fcName].setErrors({ incorrect: true });
          } else {
            const fg = this.formGroup.get(fgname) as FormGroup;
            fg.controls[fcName].setErrors(null);
          }
        } else {
          const fg = this.formGroup.get(fgname) as FormGroup;
          fg.controls[fcName].setErrors({ incorrect: true });
        }
      } else {
      }
    } catch {
      const fg = this.formGroup.get(fgname) as FormGroup;
      fg.controls[fcName].setErrors({ incorrect: true });
    }
  }

  formGroupUpdate(item, itemSelect) {
    if (item.item != undefined) {
      var serviceTariffFG = this.formGroup.get("serviceTariff") as FormGroup;
      if (item.item === "service deposit required" &&
        item.itemSelect === true
      ) {
        serviceTariffFG.get("DepositAmount").setErrors({ required: true });
      } else if (item.item === "security deposit required" &&
        item.itemSelect === true
      ) {
        serviceTariffFG.get("SecurityAmount").setErrors({ required: true });
      } else if (item.item === "chargeable" && item.itemSelect === true) {
        serviceTariffFG.get("TariffFacilityId").setErrors({ required: true });
      } else {
        if (item.item === "service deposit required" &&
          item.itemSelect === false
        ) {
          serviceTariffFG.get("DepositAmount").setValidators(null);
          serviceTariffFG.get("DepositAmount").setErrors(null);
          this.item.serviceTariff.depositAmount = 0;
        } else {
          serviceTariffFG.get("SecurityAmount").setErrors(null);
          this.item.serviceTariff.securityAmount = 0;
        }
      }
      serviceTariffFG.updateValueAndValidity();
      this.formGroup.updateValueAndValidity();
    }
  }
  selectServisesdata(data) {
    if (data) {
      var found = data.find((x) => x.id == "CHARGEABLE");
      if (found) {
        this.validationmark = true;
        this.TariffformGroup.get("TariffFacilityId").setValidators([
          Validators.required,
        ]);
        this.TariffformGroup.get("StandardTariff").setValidators([
          Validators.required,
        ]);
      } else {
        this.validationmark = false;
        this.TariffformGroup.get("TariffFacilityId").setValidators(null);
        this.TariffformGroup.get("StandardTariff").setValidators(null);
      }
      this.TariffformGroup.updateValueAndValidity();
    }
  }
  editableServce() {
    var Tenantid = this.commonMethod.getTokenValue("TenantId");
    if (Tenantid == "00000000-0000-0000-0000-000000000000") {
      this.serviceNameEnable = false;
      this.item.isSectionMasterDisabled = false;
    } else {
      this.serviceNameEnable = true;
    }
  }

  hideAlltabsService() {
    var Tenantid = this.commonMethod.getTokenValue("TenantId");
    if (Tenantid == "00000000-0000-0000-0000-000000000000") {
      this.hideAlltabs = true;
    } else {
      this.hideAlltabs = true;
    }
  }
}
