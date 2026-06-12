import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';

import { Subject } from 'rxjs';
import { StockTransferModel } from '../models/stock-transfer-model';
import { StockConsumptionModel } from '../models/stock-consumption-model';

@Injectable()

export class StockConsumptionService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    itemInfoDetails = new Subject();
    deletePurchaseItem = new Subject();

    getConsumptionData(id: string): Promise<StockConsumptionModel> {
        let url = `/stockconsumption/${id}`;
        return super.get<StockConsumptionModel>(url);
    }

    update(entity: StockConsumptionModel): Promise<void> {
        var path = `/stockconsumption/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: StockConsumptionModel): Promise<void> {
        var path = `/stockconsumption/`;
        return this.post(path, entity);
    }

    /*storeId: string = "",
        documentStatus: string = '',
        adjustmentType: string = '',
        docSource: string = '',
        fromDate: string = '',
        toDate: string = '',*/
    getConsumptionListData(filter: Filter, selectedId: string = ''

    ): Promise<HttpResponse<StockConsumptionModel>> {
        /*if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }*/
        let url =
            `/stockconsumption?selectedId=` +
            selectedId +
            `&` + filter.getQueryString();
        return super.getResponse<StockConsumptionModel>(url);
    }



}