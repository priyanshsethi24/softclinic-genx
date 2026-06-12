import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';

import { Subject } from 'rxjs';
import { PurchaseReturnModel } from '../models/purchase-return-model';

@Injectable()

export class PurchaseReturnService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    nextInfo = new Subject();
    itemReturn = new Subject();
    saveReturn = new Subject();

    getAllData(
        filter: Filter,
        storeId: string = "",
        documentStatus: string = '',
        supplierId: string = '',
        fromDate: string = '',
        toDate: string = '',
        facilityId: string = ''
    ): Promise<HttpResponse<PurchaseReturnModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        let url =
            '/purchasereturn?storeId=' + storeId + `&facilityId=` + facilityId + '&documentStatus=' + documentStatus + '&vendorId=' + supplierId + '&fromDate=' + fromDate + '&toDate=' + toDate + '&' + filter.getQueryString();
        return super.getResponse<PurchaseReturnModel>(url);
    }

    update(entity: PurchaseReturnModel): Promise<void> {
        var path = `/purchasereturn/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: PurchaseReturnModel): Promise<void> {
        var path = `/purchasereturn/`;
        return this.post(path, entity);
    }

    getPurchaseReturnData(id: string): Promise<any> {
        let url = `/purchasereturn/${id}`;
        return super.get<any>(url);
    }

    getDocumentItemList(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<PurchaseReturnModel>> {
        let url =
            `/goodsreceiptnote?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<PurchaseReturnModel>(url);
    }

    getDocumentItem(id: string): Promise<PurchaseReturnModel> {
        let url = `/goodsreceiptnote/${id}`;
        return super.get<PurchaseReturnModel>(url);
    }


}