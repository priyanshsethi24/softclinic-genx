import { EntityModel } from 'pck-general-components';

export class DiagnosisHierarchyModel {
    id: string;
    parentDiagnosisCode: string;
    childDiagnosisCode: string;
}
