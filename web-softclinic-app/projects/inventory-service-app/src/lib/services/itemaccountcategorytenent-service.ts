import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";

import { Subject } from 'rxjs';
import { InventoryRestService } from './base/inventory-rest-service';
import { ItemAccountCategoryTenent } from '../models/itemaccountcategorytenent-model';
@Injectable()
export class ItemAccountCategoryTenentService extends InventoryRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getItemaccountcategorytenent(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ItemAccountCategoryTenent>> {
        let url = `/itemaccountcategorytenent?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ItemAccountCategoryTenent>(url);
    }

    create(entity: ItemAccountCategoryTenent): Promise<any> {
        var path = `/itemaccountcategorytenent/`;
        return this.post(path, entity);
    }
    update(entity: ItemAccountCategoryTenent): Promise<void> {
        var path = `/itemaccountcategorytenent/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/itemaccountcategorytenent/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/itemaccountcategorytenent", filter, selector, skipDeleted);
    }

    // getServicebyFilter(selectedId: string): Promise<any> {
    //     let url = `/BaseRatePlan/getservices?selectedId=` + selectedId;
    //     return super.get<any>(url);
    // }
}
