import { EntityModel } from 'pck-general-components';

export interface TreeData {
    name: string,
    code: string,
    id: string,
    tenantId?: string;
    classificationType: any;
    classificationDescription: string;
    nodeLevel: number;
    children: TreeData[];
    hasChild?: boolean;
    displayName: string;
    isLoading?: boolean;
    expanded?: boolean;
    isActive?: boolean;
    status?: string;
    ParentId?: string;
    IsReadOnly?: boolean;
    parentName: string;

}
export class DrugClassficationModel extends EntityModel {
    tenantId?: string;
    classificationType: any;
    classificationDescription: string;
    nodeLevel: number;
    children: TreeData[];
    hasChild?: boolean;
    displayName: string;
    isLoading?: boolean;
    expanded?: boolean;
    isActive?: boolean;
    parentName: string;
    parentId?: string;
    IsReadOnly: boolean;
    status: string;



    public clone(): DrugClassficationModel {
        let model = new DrugClassficationModel();
        model.tenantId = this.tenantId;
        model.classificationType = this.classificationType;
        model.classificationDescription = this.classificationDescription;
        model.name = this.name;
        model.displayName = this.displayName;
        model.code = this.code;
        / /;//model.tenantId = this.tenantId;
        model.status = this.status;
        return model;
    }

}
