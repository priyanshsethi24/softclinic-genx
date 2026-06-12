import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from 'pck-general-components';
import { ItemcategoryModel, ItemCategoryTreeData } from '../models/itemcategory-model';
import { ItemCategoryUOMAccountModel } from '../models/itemcategoryuomaccount-model';
@Injectable()
export class ItemcategoryService extends InventoryRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    GetAllItemCategoryList(): Promise<ItemCategoryTreeData[]> {
        let url = `/itemcategory/getAllInventory`;
        return super.get<ItemCategoryTreeData[]>(url);
    }

    remove(id: string) {
        var path = `/itemcategory/${id}`;
        return this.delete(path, null);
    }

    update(entity: ItemCategoryTreeData): Promise<ItemCategoryTreeData> {

        var path = `/itemcategory/${entity.id}`;
        return this.putWithResult(path, entity);
    }
    GetChildByParentId(id: string): Promise<ItemCategoryTreeData[]> {
        let url = `/itemcategory/GeAllChildByParentId?id=` + id;
        return super.get<ItemCategoryTreeData[]>(url);
    }

    create(entity: ItemCategoryTreeData): Promise<ItemCategoryTreeData> {
        var path = `/itemcategory/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/itemcategories", filter, selector, skipDeleted);
    }

    getitemcategoryUOMAccount(id: string): Promise<ItemCategoryUOMAccountModel> {
        let url = `/itemcategory/itemcategoryUOMAccount?id=` + id;
        return super.get<ItemCategoryUOMAccountModel>(url);
    }

    flatJsonArray(flattenedAray: Array<ItemCategoryTreeData>, node: ItemCategoryTreeData[]) {

        const array: Array<ItemCategoryTreeData> = flattenedAray;
        node.forEach(element => {
            if (element.children) {
                array.push(element);
                this.flatJsonArray(array, element.children);
            }
        });
        return array;
    }

    findNodeMaxNodeLevel(node: ItemCategoryTreeData[]) {
        const flatArray = this.flatJsonArray([], node);
        const flatArrayWithoutChildren = [];
        flatArray.forEach(element => {
            flatArrayWithoutChildren.push(element.nodeLevel);
        });
        return Math.max(...flatArrayWithoutChildren);
    }

    findPosition(id: string, data: ItemCategoryTreeData[]) {
        for (let i = 0; i < data.length; i += 1) {
            if (id === data[i].id) {
                return i;
            }
        }
    }

    findFatherNode(id: string, data: ItemCategoryTreeData[]) {

        for (let i = 0; i < data.length; i += 1) {
            const currentFather = data[i];

            if (currentFather.children == null)
                currentFather.children = [];

            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id === currentFather.children[z]['id']) {
                    return [currentFather, z];
                }
            }
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id !== currentFather.children[z]['id']) {
                    const result = this.findFatherNode(id, currentFather.children);
                    if (result !== false) {
                        return result;
                    }
                }
            }
        }
        return false;
    }

    findCurrentNode(id: string, data: ItemCategoryTreeData[]) {

        for (let i = 0; i < data.length; i += 1) {
            const currentFather = data[i];

            if (currentFather.children == null)
                currentFather.children = [];

            if (currentFather.id == id) {
                return [currentFather, i];
            }
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id === currentFather.children[z]['id']) {
                    return [currentFather.children[z], z];
                }
            }
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id !== currentFather.children[z]['id']) {
                    const result = this.findCurrentNode(id, currentFather.children);
                    if (result !== false) {
                        return result;
                    }
                }
            }
        }
        return false;
    }

}
