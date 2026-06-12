import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';

import { Subject } from 'rxjs';
import { StockTransferModel } from '../models/stock-transfer-model';

@Injectable()

export class StockTransferService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    itemInfoDetails = new Subject();
    deletePurchaseItem = new Subject();

    update(entity: StockTransferModel): Promise<void> {
        var path = `/stocktransfer/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: StockTransferModel): Promise<void> {
        var path = `/stocktransfer/`;
        return this.post(path, entity);
    }

    acceptTransfer(entity: StockTransferModel): Promise<void> {
        var path = `/StockReceive/recivedstock/`;
        return this.post(path, entity);
    }

    /*storeId: string = "",
        documentStatus: string = '',
        adjustmentType: string = '',
        docSource: string = '',
        fromDate: string = '',
        toDate: string = '',*/
    getTransferData(filter: Filter, selectedId: string = ''

    ): Promise<HttpResponse<StockTransferModel>> {
        /*if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }*/
        let url =
            `/stocktransfer?selectedId=` +
            selectedId +
            `&` + filter.getQueryString();
        return super.getResponse<StockTransferModel>(url);
    }

    getStockData(id: string): Promise<StockTransferModel> {
        let url = `/stocktransfer/${id}`;
        return super.get<StockTransferModel>(url);
    }

    /*getDocumentItemList(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<StockTransferModel>> {
        let url =
            `/stockAdjustment?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<StockTransferModel>(url);
    }

    getDocumentItem(id: string): Promise<StockTransferModel> {
        let url = `/stockAdjustment/${id}`;
        return super.get<StockTransferModel>(url);
    }*/

}