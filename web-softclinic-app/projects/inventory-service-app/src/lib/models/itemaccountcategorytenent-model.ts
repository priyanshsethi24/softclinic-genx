import { EntityModel } from 'pck-general-components';

export class ItemAccountCategoryTenent extends EntityModel{
    itemType: string;
    groups: boolean;
    nodeLevel: number;
    isLoading?: boolean;
    expanded?: boolean;
    isActive?: boolean;
    hasChild?: boolean;
    ParentId?: string;
    IsReadOnly?: boolean;
    parentName: string;
    accountcode: string;
}