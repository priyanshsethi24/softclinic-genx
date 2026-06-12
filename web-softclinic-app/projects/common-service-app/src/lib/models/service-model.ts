import { EntityModel } from "pck-general-components";
import { ServicesInformationSettingModel } from "./services-information-setting-model";
import { ServiceInformationConfigSettingsModel } from "./service-information-config-settings-model";
import { ServicesInformationModel } from "./services-information-model";
import { ServiceTariffModel } from "./service-tariff-model";
import { ServiceAdditionalDocumentModel } from './service-additional-document-model';
import { ServiceEquipmentDetailModel } from './service-equipment-detail-model';
import { ServiceMandatoryQuestionModel } from './service-mandatory-question-model';
import { ServicePerformingLocationModel } from './service-performing-location-model';
import { ServiceRequisitionRestrictionDetail, ServiceRequisitionRestrictionModel } from './service-requisition-restriction-model';
import { ServiceTerminologyAreaModel } from './service-terminology-area-model';
import { ServiceGroupRelationModel } from './service-group-relation-model';
import { DoctorwiseTarrifModel } from './doctor-wise-tarrif-model';
import { BedwiseTarrifModel } from './bed-wise-tarrif-model';
import { ServiceTariffByOrganisation } from './service-tariff-by-organisation';
import { ServiceTariffByOrganisationbedwise } from './service-tariff-by-organisationbedwise';


export class ServiceModel extends EntityModel {
  serviceTypeId: string;
  serviceGroupId: string;
  serviceName: string;
  serviceGroup: string;
  serviceSynonymName: string;
  serviceTenantName: string;
  serviceType: string;
  type: string;
  createdAt: Date;
  applicablegender: string;
  applicableVisitType: string;
  serviceTenantMaster: any;
  serviceAccountCategoryTenentId: any;
  sacCode: number;
  serviceGroupRelation: ServiceGroupRelationModel = new ServiceGroupRelationModel();
  serviceInformation: ServicesInformationModel = new ServicesInformationModel();
  serviceTariff: ServiceTariffModel = new ServiceTariffModel();
  serviceAdditionalDocuments: ServiceAdditionalDocumentModel = new ServiceAdditionalDocumentModel();
  serviceEquipmentDetails: ServiceEquipmentDetailModel[];
  serviceMandatoryQuestion: ServiceMandatoryQuestionModel[];
  servicePerformingLocations: ServicePerformingLocationModel[];
  doctorWiseTarrif: DoctorwiseTarrifModel[];
  bedWiseTarrif: BedwiseTarrifModel[];
  serviceTariffByOrganisation: ServiceTariffByOrganisation[];
  serviceTariffByOrganisationbedwise: ServiceTariffByOrganisationbedwise[];
  serviceRequisitionRestrictions: ServiceRequisitionRestrictionModel = new ServiceRequisitionRestrictionModel();
  serviceRequisitionRestrictionDetail: ServiceRequisitionRestrictionDetail[];
  serviceTerminologyArea: ServiceTerminologyAreaModel[];
  serviceInformationSetting: ServicesInformationSettingModel = new ServicesInformationSettingModel();
  serviceInformationConfigSetting: ServiceInformationConfigSettingsModel = new ServiceInformationConfigSettingsModel();
  standardTariff: number = 0;
  facilityName: string;
  tenantId: string;
  sectionApplicable: boolean = false;
  sectionMasterId: string;
  isSectionApplicable: boolean = false; //only for UI
  isSectionMasterDisabled: boolean = false; //only for UI
  defaultServicesFrom: string;
}
