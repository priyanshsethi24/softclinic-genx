import { Time } from '@angular/common';
import { EntityModel } from 'pck-general-components';

export class ServiceMasterModel extends EntityModel {
    serviceTypeId: string;
    serviceGroupId: string;
    serviceName: string;
    serviceGroup: string;
    serviceSynonymName: string;
    serviceTenantName: string;
    serviceType: string;
    type: string;
    createdAt: Date;
    applicablegender: string = 'BOTH';
    applicableVisitType: string = 'bc897fc5-6a80-4661-8cc0-f70eed5ce082';
    serviceTenantMaster: any;
    moduleName: string = "laboratory"
    specialty: string;
    entryForm: string = "Advice";
    nvestigationId: string;
    serviceGroupRelation: ServiceGroupRelationModel = new ServiceGroupRelationModel();
    serviceInformation: ServicesInformationModel = new ServicesInformationModel();
    serviceTariff: ServiceTariffModel = new ServiceTariffModel();
    serviceAdditionalDocuments: ServiceAdditionalDocumentModel = new ServiceAdditionalDocumentModel();
    serviceEquipmentDetails: ServiceEquipmentDetailModel[] = []
    serviceMandatoryQuestion: ServiceMandatoryQuestionModel[] = []
    servicePerformingLocations: ServicePerformingLocationModel[] = []
    doctorWiseTarrif: DoctorwiseTarrifModel[] = [];
    serviceRequisitionRestrictions: ServiceRequisitionRestrictionModel = new ServiceRequisitionRestrictionModel();
    serviceRequisitionRestrictionDetail: ServiceRequisitionRestrictionDetail = new ServiceRequisitionRestrictionDetail();
    serviceTerminologyArea: ServiceTerminologyAreaModel[] = [];
    serviceInformationSetting: ServicesInformationSettingModel = new ServicesInformationSettingModel();
    serviceInformationConfigSetting: ServiceInformationConfigSettingsModel = new ServiceInformationConfigSettingsModel();
}


export class ServiceGroupRelationModel {
    serviceId: string;
    serviceGroupId: string;
}

export class ServicesInformationModel {
    id: string;
    serviceId: string;
    serviceName: string;
    serviceCategoryId: string = "00000000-0000-0000-0000-000000000000";
    serviceCategory: string = "";
    applicableGender: string = "BOTH";
    serviceOpVisitTypeId: string = "00000000-0000-0000-0000-000000000000";
    applicableVisitTypeId: string = 'bc897fc5-6a80-4661-8cc0-f70eed5ce082';
    applicableVisitType: string = "Both (OP & IP)";
    estimatedTimeToPerform: BigInteger;
    bloodComponentId: string = "00000000-0000-0000-0000-000000000000";
    bloodComponent: string = "";
    isLimitedPeriodService: boolean = false;
    fromDateAndTime: Date;
    toDateAndTime: Date;
    isAssociatedWithOthers: boolean = false;
    associatedServiceId: string = "00000000-0000-0000-0000-000000000000";
    serviceDescription: string = "";
    specialInstructions: string = "";
    serviceIds: any = "[{\"id\":\"CHARGEABLE\",\"displayName\":\"Chargeable\"}]";
    fromTime: Time;
    toTime: Time;
    type: string = "service"

}
export class ServiceTariffModel {
    serviceId: string;
    serviceName: string;
    tariffFacilityId: string;
    tariffFacility: string;
    baseCurrencyId: string;
    tariffStartDate: Date;
    tariffStartTime: Time;
    tariffEndTime: Time;
    tariffEndDate: Date;
    standardTariff: number = 0;
    depositAmount: number;
    securityAmount: number;
    isDeffForExtPatient: boolean;
    isDoctorWiseTariff: boolean;
    extPatientTariff: number = 0;
    isFinancialTariff: boolean;
    isOrgTariff: boolean;
    isOrgFinTariff: boolean;
    isSurgeonTariff: boolean;
    doctoname: string;
    tariffamount: number;
    currency: string;

}
export class ServiceAdditionalDocumentModel {
    serviceId: string;
    serviceName: string;
    instructionSheetNo: string;
    documentation: string;
    webLink: string;
    inactivationDate: Date;
    inactivationFromDateTime: Date;
    inactivationFromTime: Time;
    inactivationById: string;
    inactivationRemarks: string;
}
export class ServiceEquipmentDetailModel {
    serviceId: string;
    facilityId: string;
    facilityName: string;
    equipmentType: string;
    equipmentGroupId: string;
    equipmentGroupName: string;

}
export class ServiceMandatoryQuestionModel {
    serviceId: string;
    serviceName: string;
    questionId: string;
    question: string;
}

export class ServicePerformingLocationModel {
    serviceId: string;
    facilityId: string;
    facilityName: string;
    departmentId: string;
    departmentName: string;
    serviceCenterId: string;
    serviceCenterName: string;
    isActive: boolean;
}
export class DoctorwiseTarrifModel {
    doctorId: string;
    doctorName: string;
    baseCurrencyId: string;
    baseCurrencyName: string;
    tariffAmount: number;
}

export class ServiceRequisitionRestrictionModel {
    serviceId: string;
    serviceName: string;
    restrictionOnEmployeeType: boolean;
    employeeTypeId: string;
    selectedemployeeType: string;
    restrictionOnEmployeeLocation: boolean;
    restrictionOnEmployeeStatus: boolean;
    statusIds: string;
    selectedstatus: string;
    serviceRequisitionRestrictionDetail: ServiceRequisitionRestrictionDetail[]
}
export class ServiceRequisitionRestrictionDetail {
    id: string;
    serviceReqId: string;
    facilityId: string;
    locationId: string;
}

export class ServiceTerminologyAreaModel {
    serviceId: string;
    terminologyTypeId: string;
    terminologyType: string;
    terminology: string;

}
export class ServicesInformationSettingModel {
    serviceId: string;
    id: string;
    appointmentRequired: boolean;
    appointmentRestrictions: string;
    appointmentRestrictionsId: string;
    consentRequired: boolean;
    consentForm: string;
    consentFormId: string;
    isPerformedOnSpecificDays: boolean;
    weekDaysList: string;
    reorderDuration: BigInteger;
    durationUom: string;
    durationUomId: string;

}
export class ServiceInformationConfigSettingsModel {
    id: string;
    serviceId: string;
    configId: string;
    configValue: boolean;
}

