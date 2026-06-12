import { Inject, Injectable } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { Subject } from 'rxjs';
import { ItemDetailModel, PORequisitionModel } from '../models/po-requisition-model';

@Injectable()

export class PORequisitionService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    itemInfoDetails = new Subject();
    deletePurchaseItem = new Subject();

    update(entity: PORequisitionModel): Promise<void> {
        var path = `/porequisition/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: PORequisitionModel): Promise<void> {
        var path = `/porequisition/`;
        return this.post(path, entity);
    }

    acceptTransfer(entity: PORequisitionModel): Promise<void> {
        var path = `/StockReceive/recivedstock/`;
        return this.post(path, entity);
    }

    getPORequisitionData(filter: Filter, fromDate: any = '', toDate: any = '', storeId: string = '', documentStatus: string = '', selectedId: string = ''

    ): Promise<HttpResponse<PORequisitionModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        let url =
            `/porequisition?fromDate=` + fromDate
            + `&toDate=` + toDate
            + `&store=` + storeId
            + `&documentStatus=` + documentStatus
            + `&selectedId=` + selectedId
            + `&` + filter.getQueryString();
        return super.getResponse<PORequisitionModel>(url);
    }

    getStockData(id: string): Promise<PORequisitionModel> {
        let url = `/porequisition/${id}`;
        return super.get<PORequisitionModel>(url);
    }

    getItemPreviousRequest(itemId: string, storeId: string): Promise<PORequisitionModel[]> {
        let url = `/porequisition/getItemPreviousRequest?itemId=${itemId}&storeId=${storeId}`;
        return super.get<PORequisitionModel[]>(url);
    }

    loadApprovedRequest(filter: Filter, storeId: string): Promise<ItemDetailModel[]> {
        let url = `/porequisition/loadApprovedPORequisition?` + filter.getQueryString() + `&storeId=${storeId}`;
        return super.get<ItemDetailModel[]>(url);
    }

    getSystemSetting(userid: string): Promise<any> {
        var url =
            this.environmentData.UserServiceUrl +
            `/userpreferences/findbymodname?id=` +
            userid;
        return super.get<any>(url);
    }

}