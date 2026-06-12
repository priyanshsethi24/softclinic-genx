import { EntityModel } from 'pck-general-components';

export class RadiologyModel extends EntityModel {
    serviceDetails: string;
    priority: string;
    frequency: string;
    durationDays: number;
    contrast: string;
    pregnant: string;
    quantity: number;
    testPrice: number;
    totalPrice: number;
    startDateAndTime: Date;
    serviceCentreLaboratoryProcedureRoom: string;
    specialInstruction: string;
    reasonForExamDcp: string;
    reasonForExam: string;
    insuranceCoverage: boolean;
    preAuthorizationRequired: boolean;
    coveredThroughPackage: boolean;
    packageName: string;
    packageQuantity: number;
}
