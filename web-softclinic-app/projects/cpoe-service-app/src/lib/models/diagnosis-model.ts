import { EntityModel } from 'pck-general-components';
import { DiagnosisDataModel, ExclusionsDiagnosisModel, InclusionsDiagnosisModel } from './diagnosis-data-model';
import { DiagnosisHierarchyModel } from './diagnosis-hierarchy-model';


export interface DiagnosisTreeData {
    tenantId?: string;
    isActive?: boolean;
    terminologyId: string;
    parentId: string;
    property: string;
    hierarchyLevel: number;
    description: string;
    alias: string;
    remark: string;
    sensitive: boolean;
    notifiable: boolean;
    terminologyName: string;
    name: string,
    code: string,
    id: string,
    displayName: string;
    status?: string;
    nodeLevel: number;
    children: DiagnosisTreeData[];
    diagnosisData: DiagnosisDataModel[];
    inclusionsItem: InclusionsDiagnosisModel[];
    exclusionsItem: ExclusionsDiagnosisModel[];
    hasChild?: boolean;
    isLoading?: boolean;
    expanded?: boolean;
    IsReadOnly?: boolean;
    ParentId?: string;
    parentName: string;
    disable: boolean;
    freeText: boolean;
    moduleName: string;



}
export class DiagnosisModel extends EntityModel {
    tenantId?: string;
    nodeLevel: number;
    children: DiagnosisTreeData[] = [];
    hasChild?: boolean;
    isLoading?: boolean;
    expanded?: boolean;
    isActive?: boolean;
    parentName: string;
    displayName: string;
    terminologyId: string = "";
    parentId: string;
    property: string = "";
    hierarchyLevel: number;
    description: string;
    alias: string;
    remark: string;
    sensitive: boolean;
    notifiable: boolean;
    terminologyName: string;
    diagnosisData: DiagnosisDataModel[] = [];
    inclusionsItem: InclusionsDiagnosisModel[] = [];
    exclusionsItem: ExclusionsDiagnosisModel[] = [];
    IsReadOnly?: boolean = false;
    parent: DiagnosisHierarchyModel;
    disable: boolean;
    freeText: boolean = false;
    moduleName: string;
    facilityId: string;



    public clone(): DiagnosisModel {
        let model = new DiagnosisModel();
        model.terminologyId = this.terminologyId;
        model.parentId = this.parentId;
        model.property = this.property;
        model.hierarchyLevel = this.hierarchyLevel;
        model.description = this.description;
        model.alias = this.alias;
        model.remark = this.remark;
        model.sensitive = this.sensitive;
        model.notifiable = this.notifiable;
        model.terminologyName = this.terminologyName;
        model.moduleName = this.moduleName;
        return model;
    }
}