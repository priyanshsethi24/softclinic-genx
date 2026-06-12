import { EntityModel } from 'pck-general-components';

export class ServiceMasterModel extends EntityModel {
    serviceTypeId: string = '2c1ece91-d043-4b02-85d0-4ab836199487';
    serviceGroupId: string = 'b5f38102-e2fb-4563-8476-c8f227c7cac5';
    serviceName: string;
    serviceGroup: string;
    serviceSynonymName: string;
    serviceTenantName: string;
    serviceType: string;
    type: string = 'service';
    sectionMasterId: string;
    defaultServicesFrom: string;
    sectionApplicable: boolean = false;
    isSectionMasterDisabled: boolean = false; //only for UI
    serviceTariffByOrganisationbedwise = [];
    bedWiseTarrif = [];
    serviceTariffByOrganisation = [];
    serviceTerminologyArea = [];
    serviceRequisitionRestrictionDetail = [];
    doctorWiseTarrif = [];
    serviceEquipmentDetails = [];
    serviceMandatoryQuestion = [];
    serviceInformationSetting = {};
    serviceInformationConfigSetting = {};
    serviceGroupRelation = {};
    serviceAdditionalDocuments = {};
    servicePerformingLocations = []
    standardTariff: number = 0;
    isSectionApplicable: boolean = true; //only for UI
    serviceInformation: ServicesInformationModel = new ServicesInformationModel();
    serviceTariff: ServiceTariffModel = new ServiceTariffModel();
    serviceRequisitionRestrictions: ServiceRequisitionRestrictionModel = new ServiceRequisitionRestrictionModel();
}

export class ServicesInformationModel extends EntityModel {
    applicableGender: string = "BOTH";
    applicableVisitTypeId: string = "bc897fc5-6a80-4661-8cc0-f70eed5ce082";
    applicableVisitType: string = "Both (OP & IP)";
    isLimitedPeriodService: boolean = false;
    isAssociatedWithOthers: boolean = false;
}

export class ServiceTariffModel extends EntityModel {
    tariffFacilityId: string = "00000000-0000-0000-0000-000000000000";
    standardTariff: number = 0;
    extPatientTariff: number = 0
}

export class ServiceRequisitionRestrictionModel extends EntityModel {
    serviceRequisitionRestrictionDetail = []
}