import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';

import { Subject } from 'rxjs';
import { StockAdjustmentModel } from '../models/stock-adjustment-model';

@Injectable()

export class StockAjustmentService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    itemInfoDetails = new Subject();
    deletePurchaseItem = new Subject();

    update(entity: StockAdjustmentModel): Promise<void> {
        var path = `/stockAdjustment/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: StockAdjustmentModel): Promise<void> {
        var path = `/stockAdjustment/`;
        return this.post(path, entity);
    }

    getAdjustmentData(filter: Filter, selectedId: string = '',
        storeId: string = "",
        documentStatus: string = '',
        adjustmentType: string = '',
        docSource: string = '',
        fromDate: string = '',
        toDate: string = '',
    ): Promise<HttpResponse<StockAdjustmentModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        let url =
            `/stockAdjustment?selectedId=` +
            selectedId +
            `&storeId=` + storeId +
            `&documentStatus=` + documentStatus +
            `&docSource=` + docSource +
            `&adjustmentType=` + adjustmentType +
            `&fromdate=` + fromDate +
            `&todate=` + toDate +
            `&` + filter.getQueryString();
        return super.getResponse<StockAdjustmentModel>(url);
    }

    getStockData(id: string): Promise<StockAdjustmentModel> {
        let url = `/stockAdjustment/${id}`;
        return super.get<StockAdjustmentModel>(url);
    }

    getDocumentItemList(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<StockAdjustmentModel>> {
        let url =
            `/stockAdjustment?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<StockAdjustmentModel>(url);
    }

    getDocumentItem(id: string): Promise<StockAdjustmentModel> {
        let url = `/stockAdjustment/${id}`;
        return super.get<StockAdjustmentModel>(url);
    }

}