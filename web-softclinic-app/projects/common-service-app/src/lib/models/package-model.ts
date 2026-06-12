import { EntityModel } from "pck-general-components";

export class PackageModel extends EntityModel {
    serviceId: string;
    packageType: string;
    isTerminable: boolean;
    applicableVisitType: string;
    duration: string;
    uomDuration: string;
    packageCategory: string;
    packagePrice: string;
    packageCurrency: string;
    actualPrice: string;
    actualCurrency: string;
    packageDiscountPrice: string;
    packageDiscountCurrency: string;
    effectiveStartDate: Date;
    isTakeHomeMedication: boolean;
    serviceTotalPrice: string;
    serviceTotalCurrency: string;
    drugTotalPrice: string;
    drugTotalCurrency: string;
    consumableTotalPrice: string;
    consumableTotalCurrency: string;
    isNumberVisitType: boolean;
    numberOfVisit: number;
    isOpdVisitType: boolean;
    numberOfOpdVisit: number;
    isIpdVisitType: boolean;
    numberOfIpdVisit: number;
    isSpecificDoctorPackage: boolean;
    doctorDetail: DoctorDetail[];
    billingClassDetail: BillingClassDetail[];
    serviceGroups: serviceGroups[];
    packageServices: packageServices[];
    itemTypes: ItemTypes[];
    packageItems: PackageItems[];
    ratePlanId: string;
    bedClassId: string;
    profitLossServiceId: string;
    facilityId: string;
}

export class DoctorDetail {
    id: string;
    doctorId: string;
    doctorName: string;
}

export class BillingClassDetail {
    id: string;
    packageId: string;
    bedClassId: string;
    bedClassAmount: string;
}

export class SearchPackageModel {
    packageCode: string;
    packageName: string;
    packageType: string;
    visitType: string;
    gender: string;
    serviceGroupId: string;
}

export class serviceGroups {
    id: string;
    packageId: string;
    pattern: string;
    serviceGroupId: string;
    serviceGroupName: string;
    serviceGroupCode: string;
    totalLimitAmount: string;
    isLimitAmountFixed: boolean = false;
    isLimitAmountCombination: boolean = false;
    isDiscountDistribution: boolean;
    discountChargeType: string;
    discountChargeTypeName: string;
    discountChargeValue: string;
    combinationServiceGroup: string;
    directEdit: number;
    iseditmode: boolean;
    facilityId: string;
}

export class packageServices {
    id: string;
    packageId: string;
    serviceGroupId: string;
    serviceId: string;
    serviceName: string;
    pattern: string;
    isLimitQuantityFixed: boolean = false;
    limitQuantity: string;
    isDiscountDistribution: boolean;
    discountChargeType: string;
    discountChargeValue: string;
    directIndexSer: number;
    IsEditModeService: boolean;
    facilityId: string;
}

export class ItemTypes {
    id: string;
    packageId: string;
    pattern: string;
    itemType: string;
    itemTypeName: string;
    isLimitAmountCombination: boolean = false;
    combinationItemTypes: string;
    isDiscountDistribution: boolean;
    totalLimitAmount: string;
    isLimitAmountFixed: boolean = false;
    discountChargeType: string;
    discountChargeTypeName: string;
    discountChargeValue: string;
    directEdit: number;
    iseditmode: boolean;
    facilityId: string;
}

export class PackageItems {
    id: string;
    packageId: string;
    itemType: string;
    itemId: string;
    itemName: string;
    pattern: string;
    isLimitQuantityFixed: boolean = false;
    limitQuantity: string;
    isDiscountDistribution: boolean;
    discountChargeType: string;
    discountChargeTypeName: string;
    discountChargeValue: string;
    directIndexSer: number;
    IsEditModeService: boolean;
    facilityId: string;
}