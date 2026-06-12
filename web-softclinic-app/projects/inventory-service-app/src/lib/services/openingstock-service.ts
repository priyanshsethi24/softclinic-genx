import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';

import { StockDetailsModel } from '../models/stockdetails-model';
import { Subject } from 'rxjs';
import { ItemModel } from '../models/item-model';

@Injectable()

export class OpeningstockService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    itemDetails = new Subject();
    batchDetails = new Subject();
    deleteItem = new Subject();

    getStockItemList(
        filter: Filter,
        documentNumber: string = '',
        documentStatus: string = '',
        storeId: string = '',
        fromDate: string,
        toDate: string,
        selectedId: string = ""
    ): Promise<HttpResponse<StockDetailsModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        let url =
            `/openingstock?documentNumber=${documentNumber}&documentStatus=${documentStatus}&storeId=${storeId}&fromDate=${fromDate}&toDate=${toDate}&` + filter.getQueryString();
        return super.getResponse<StockDetailsModel>(url);
    }

    getStockDetail(id: string): Promise<StockDetailsModel> {
        let url = `/openingstock/${id}`;
        return super.get<StockDetailsModel>(url);
    }

    update(entity: StockDetailsModel): Promise<void> {
        var path = `/openingstock/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: StockDetailsModel): Promise<void> {
        var path = `/openingstock/`;
        return this.post(path, entity);
    }

    getItemNameSearch(filter: string, id: string = ''): Promise<HttpResponse<any>> {
        let url = `/item/getiteminfolist?filter=` + filter + `&itemCategoryCode=` + id;
        return super.getResponse<any>(url);
    }

    getItemData(id: string): Promise<ItemModel> {
        let url = `/item/${id}`;
        return super.get<ItemModel>(url);
    }

}