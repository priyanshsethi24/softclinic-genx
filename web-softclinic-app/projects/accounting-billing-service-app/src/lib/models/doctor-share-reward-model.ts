import { EntityModel } from "pck-general-components";

export class DoctorShareRewardModel extends EntityModel {
    facilityId: string;
    facilityName: string;
    pattrenType: string;
    defineOn: string;
    doctorId: string;
    doctorName: string;
    doctorTypeId: string;
    doctorTypeName: string;
    minGuaranteeAmount: number;
    minGuaranteeCurrency: string;
    minGuaranteeAppFlag: string;
    doctorShareRewardMasterDetails: DoctorShareRewardMasterDetailsModel[];
}

export class DoctorShareRewardMasterDetailsModel {
    id: string;
    doctorShareMasterId: string;
    organizationId: string;
    confType: string;
    confSubType: number;
    serviceItemId: number;
    serviceGroupItemCategoryId: string;
    shareType: string;
    classId: string;
    value: number;
    serviceName: string;
    className: string;
    organizationName: string;
    serviceGroupName: string;
}

export class FilterDoctorServiceModel {
    organizationId: string;
    shareType: string;
    organizationName: string;
    shareTypeName: string;
    value: number;
}