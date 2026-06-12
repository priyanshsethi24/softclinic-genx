import { EntityModel } from 'pck-general-components';

export class labResultinvestigation extends EntityModel {
    id: string;
    requisitionentryId: string;
    investigationId: string;
    investigation: any;
    profileId: string;
    profileName: string;
    parameterName: string
    parameterId: string;
    subParameterId: string;
    packageId: string;
    packageName: string;
    remarks: string;
    sampleNo: string;
    specimen: string;
    uom: string;
    uomName: string;
    result: string;
    certified: boolean;
    investigationName: string;
    duration: string;
    visitType: string;
    createdAt: any;
}
