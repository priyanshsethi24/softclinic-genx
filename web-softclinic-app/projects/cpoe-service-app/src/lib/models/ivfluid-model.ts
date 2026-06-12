import { EntityModel } from 'pck-general-components';

export class IvfluidModel extends EntityModel {
    ivFluidDetails: string;
    medicationCompositionDetails: string;
    freeTextSig: string;
    volume: string;
    ivOrdertypeContinuous: string;
    ivOrdertypeIntermittent: string;
    requiredVolume: number;
    requiredVolumeUom: string;
    dropFactor: string;
    infusionRateUom: string;
    infusionRate: number;
    duration: number;
    startDateTime: Date;
    priority: string;
    frequency: string;
    durationMaster: string;
    prn: string;
    totalQuantity: number
    unitPrice: number;
    amount: number;
    additive: boolean;
    store: string;
    availableStockQuantity: number;
    specialInstructions: string;
    insuranceCoverage: boolean;
    preAuthorizationRequired: boolean;
    coveredWithPackage: boolean;
    packageName: string;
    coverageInAmountOrQuantity: number;
    value: number;
}