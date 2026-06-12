export class ReferenceRangeModel {
    id: string;
    referenceRangeId: number;
    gender: string;
    ageFrom: number;
    ageUom: string = "00000000-0000-0000-0000-000000000000";
    ageTo: number;
    unitOfMeasurement: string = "00000000-0000-0000-0000-000000000000";
    minimumValue: number;
    maximumValue: number;
    uom: string = "00000000-0000-0000-0000-000000000000";
    status: boolean;
    formatType: string;
}
