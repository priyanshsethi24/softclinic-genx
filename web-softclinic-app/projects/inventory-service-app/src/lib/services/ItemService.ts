import { InventoryRestService } from "./base/inventory-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService } from "pck-api";
import {
  Filter,
  PagedData,
  CommonDropdownModel,
  CustomFilterModel,
  ResourceTranslationService,
} from "pck-general-components";
import {
  ItemcategoryModel,
  ItemCategoryTreeData,
} from "../models/itemcategory-model";
import { ItemCategoryUOMAccountModel } from "../models/itemcategoryuomaccount-model";
import { ItemModel } from "../models/item-model";
import { Subject } from "rxjs";
@Injectable()
export class ItemService extends InventoryRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  categoryName = new Subject();

  getItem(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<ItemModel>> {
    let url = `/item?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ItemModel>(url);
  }
  getitem(id: string): Promise<ItemModel> {
    let url = `/item/${id}`;
    return super.get<ItemModel>(url);
  }

  remove(id: string) {
    var path = `/item/${id}`;
    return this.delete(path, null);
  }
  update(entity: ItemModel): Promise<void> {
    var path = `/item/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ItemModel): Promise<void> {
    var path = `/item/`;
    return this.post(path, entity);
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.fetch_Odata("/items", filter, selector, skipDeleted, expand);
  }

  fetchItemTypeMasterOdata(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.fetch_Odata("/itemtypemaster", filter, selector, skipDeleted, expand);
  }

  getitemcategoryUOMAccount(id: string): Promise<ItemCategoryUOMAccountModel> {
    let url = `/itemcategory/itemcategoryUOMAccount?id=` + id;
    return super.get<ItemCategoryUOMAccountModel>(url);
  }

  getItemsList(itemIds: string[]): Promise<any> {
    var url = `/item/bulkitemList/`;
    return super.post<any>(url, itemIds.toString());
  }

  getItemsDetailsByIds(itemIds: string[]): Promise<any> {
    var url = `/item/getItemsDetailsByIds/`;
    return super.post<any>(url, itemIds); // send as JSON body
  }
}
