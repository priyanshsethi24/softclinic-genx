import { EntityModel } from 'pck-general-components';
import { ItemCategoaryHierarchyModel } from './ItemCategoaryHierarchy-model';
import { ItemCategoryUOMAccountModel } from './itemcategoryuomaccount-model';


export interface ItemCategoryTreeData {
    name: string,
    code: string,
    id: string,
    tenantId?: string;
    itemType: string;
    itemcategoryuomaccount: ItemCategoryUOMAccountModel;
    groups: boolean;
    nodeLevel: number;
    children: ItemCategoryTreeData[];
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

export class ItemcategoryModel extends EntityModel {
    tenantId?: string;
    itemType: string = "";
    parentId?: string;
    groups: boolean;
    parent: ItemCategoaryHierarchyModel;
    itemcategoryuomaccount: ItemCategoryUOMAccountModel;
    nodeLevel: number;
    children: ItemCategoryTreeData[] = [];
    hasChild?: boolean;
    isLoading?: boolean;
    expanded?: boolean;
    isActive?: boolean;
    IsReadOnly: boolean;
    parentName: string;
    displayName: string;

    public clone(): ItemcategoryModel {
        let model = new ItemcategoryModel();
        model.tenantId = this.tenantId;
        model.itemType = this.itemType;
        model.groups = this.groups;
        model.name = this.name;
        model.displayName = this.displayName;
        model.code = this.code;
        model.status = this.status;
        return model;
    }
}
