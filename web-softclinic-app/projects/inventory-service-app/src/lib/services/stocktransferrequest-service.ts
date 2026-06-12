import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';

import { Subject } from 'rxjs';
import { ItemDetailModel, StockTransferRequestModel } from '../models/stock-transfer-request-model';

@Injectable()

export class StockTransferRequestService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    itemInfoDetails = new Subject();
    deletePurchaseItem = new Subject();

    update(entity: StockTransferRequestModel): Promise<void> {
        var path = `/stocktransferrequest/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: StockTransferRequestModel): Promise<void> {
        var path = `/stocktransferrequest/`;
        return this.post(path, entity);
    }

    acceptTransfer(entity: StockTransferRequestModel): Promise<void> {
        var path = `/StockReceive/recivedstock/`;
        return this.post(path, entity);
    }

    /*storeId: string = "",
        documentStatus: string = '',
        adjustmentType: string = '',
        docSource: string = '',
        fromDate: string = '',
        toDate: string = '',*/
    getTransferData(filter: Filter, fromDate: any = '', toDate: any = '', storeId: string = '', documentStatus: string = '', selectedId: string = ''

    ): Promise<HttpResponse<StockTransferRequestModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        let url =
            `/stocktransferrequest?fromDate=` + fromDate
            + `&toDate=` + toDate
            + `&sourceStore=` + storeId
            + `&documentStatus=` + documentStatus
            + `&selectedId=` + selectedId
            + `&` + filter.getQueryString();
        return super.getResponse<StockTransferRequestModel>(url);
    }

    getStockData(id: string): Promise<StockTransferRequestModel> {
        let url = `/stocktransferrequest/${id}`;
        return super.get<StockTransferRequestModel>(url);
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

    getItemPreviousRequest(itemId: string, storeId: string): Promise<StockTransferRequestModel[]> {
        let url = `/stocktransferrequest/getItemPreviousRequest?itemId=${itemId}&storeId=${storeId}`;
        return super.get<StockTransferRequestModel[]>(url);
    }

    loadApprovedRequest(filter: Filter, storeId: string, facilityId: string, destStoreId: string, selectedRequestedByUser: string, selectedApprovedByUser: string, selectedRequestNo: string): Promise<ItemDetailModel[]> {
        const requestedBy = selectedRequestedByUser || '';
        const approvedBy = selectedApprovedByUser || '';
        const code = selectedRequestNo || '';
        let url = `/stocktransferrequest/loadApprovedRequest?${filter.getQueryString()}&storeId=${storeId}&facilityId=${facilityId}&destinationStoreId=${destStoreId}&selectedRequestedByUser=${requestedBy}&selectedApprovedByUser=${approvedBy} &selectedRequestNo=${code}`;
        return super.get<ItemDetailModel[]>(url);
    }
}