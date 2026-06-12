import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';

import { Subject } from 'rxjs';
import { PurchaseOrderModel } from '../models/purchase-order-model';

@Injectable()

export class PurchaseOrderService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    itemInfoDetails = new Subject();
    nextInfo = new Subject();
    itemReturn = new Subject();
    billingInfoDetail = new Subject();

    getAllData(
        filter: Filter,
        storeId: string = "",
        documentStatus: string = '',
        supplierId: string = '',
        fromDate: string = '',
        toDate: string = '',
        facilityId: string = ''
    ): Promise<HttpResponse<PurchaseOrderModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        let url =
            '/purchaseorder?storeId=' + storeId + `&facilityId=` + facilityId + '&documentStatus=' + documentStatus + '&vendorId=' + supplierId + '&fromDate=' + fromDate + '&toDate=' + toDate + '&' + filter.getQueryString();
        return super.getResponse<PurchaseOrderModel>(url);
    }

    update(entity: PurchaseOrderModel): Promise<void> {
        var path = `/purchaseorder/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: PurchaseOrderModel): Promise<void> {
        var path = `/purchaseorder/`;
        return this.post(path, entity);
    }

    getPurchaseReturnData(id: string): Promise<any> {
        let url = `/purchaseorder/${id}`;
        return super.get<any>(url);
    }

    getPurchaseListData(filter: Filter, selectedId: string = ''

    ): Promise<HttpResponse<PurchaseOrderModel>> {
        let url =
            `/purchaseorder?selectedId=` +
            selectedId +
            `&` + filter.getQueryString();
        return super.getResponse<PurchaseOrderModel>(url);
    }

    updatePurchaseStatus(entity: any, id: string): Promise<void> {
        var path = '/purchaseorder/documentstatus/' + id;
        return this.put(path, entity);
    }

    getPurchaseOrderFilterList(
        filter: Filter,
        storeId: string = "",
        documentStatus: string = '',
        vendorId: string = '',
        itemId: string = '',
        poNumber: string = '',
        fromDate: string = '',
        toDate: string = '',
        purchaseOrderBy: string = ''
    ): Promise<HttpResponse<PurchaseOrderModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }

        let url =
            '/purchaseorder?storeId=' + storeId + '&documentStatus=' + documentStatus + '&vendorId=' + vendorId + '&itemId=' + itemId + '&fromDate=' + fromDate + '&toDate=' + toDate + '&poNumber=' + poNumber + '&purchaseOrderBy=' + purchaseOrderBy + '&' + filter.getQueryString();
        return super.getResponse<PurchaseOrderModel>(url);

    }
    pdfServiceGenerate(entity: string, pageType: string, actionType: string): Promise<any> {
        var url = `/purchaseorder/purchaseorderPDFContent?id=` + entity + `&pageType=` + pageType + `&actionType=` + actionType;
        return this.get(url);
    }

}