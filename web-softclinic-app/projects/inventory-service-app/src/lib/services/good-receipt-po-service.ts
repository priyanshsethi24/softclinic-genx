import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';

import { Subject } from 'rxjs';
import { GoodReceiptModel, ItemSaveTaxSaveModel } from '../models/goods-receipt-model';

@Injectable()

export class POGrnService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    itemInfoDetails = new Subject();
    batchInfoDetails = new Subject();
    deltaxCalculate = new Subject();

    batchTrackedCheck = new Subject();

    getItemNameSearch(filter: string): Promise<HttpResponse<any>> {
        let url = `/item/getiteminfolist?filter=` + filter;
        return super.getResponse<any>(url);
    }

    getItemNameSearchNew(filter: string): Promise<HttpResponse<any>> {
        let url = `/item/getitemmasterinfolist?filter=` + filter;
        return super.getResponse<any>(url);
    }

    update(entity: GoodReceiptModel): Promise<void> {
        var path = `/goodsreceiptnote/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: GoodReceiptModel): Promise<void> {
        var path = `/goodsreceiptnote/`;
        return this.post(path, entity);
    }

    getDocumentData(id: string): Promise<GoodReceiptModel> {
        let url = `/goodsreceiptnote/${id}`;
        return super.get<GoodReceiptModel>(url);
    }

    getDocumentItemList(
        filter: Filter,
        storeId: string = "",
        documentStatus: string = '',
        vendorId: string = '',
        itemId: string = '',
        grnNumber: string = '',
        fromDate: string = '',
        toDate: string = '',
        isPurchaseReturn: boolean
    ): Promise<HttpResponse<GoodReceiptModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        //if (isPurchaseReturn) {
        let url =
            '/goodsreceiptnote/getfilterdata?storeId=' + storeId + '&documentStatus=' + documentStatus + '&vendorId=' + vendorId + '&itemId=' + itemId + '&fromDate=' + fromDate + '&toDate=' + toDate + '&grnNumber=' + grnNumber + '&' + filter.getQueryString();
        return super.getResponse<GoodReceiptModel>(url);
        /*} else {
            let selectedId = '';
            let url =
                `/goodsreceiptnote?selectedId=` + selectedId + `&` + filter.getQueryString();
            return super.getResponse<GoodReceiptModel>(url);
        }*/
    }

    getDocumentItem(id: string): Promise<GoodReceiptModel> {
        let url = `/goodsreceiptnote/${id}`;
        return super.get<GoodReceiptModel>(url);
    }

    createItemSave(entity: ItemSaveTaxSaveModel): Promise<void> {
        var path = `/goodsreceiptnote/itemandtaxsave`;
        return this.post(path, entity);
    }

    pdfServiceGenerate(entity: string, pageType: string, actionType: string): Promise<any> {
        var url = `/goodsreceiptnote/generatePDFContent?id=` + entity + `&pageType=` + pageType + `&actionType=` + actionType;
        return this.get(url);
    }

    getPurchaseOrderId(id: string): Promise<any> {
        let url = `/purchaseorder/${id}`;
        return super.get<any>(url);
    }

    getBarCodeContent(id: string): Promise<any> {
        let url = `/goodsreceiptnote/getBarCodeContent?id=${id}`;
        return this.get<any>(url);
    }
    /*

    

    getItemNameSearch(filter: string, id: string = ''): Promise<HttpResponse<any>> {
        let url = `/item/getiteminfolist?filter=` + filter + `&itemCategoryCode=` + id;
        return super.getResponse<any>(url);
    }
    */

}