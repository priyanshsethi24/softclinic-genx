import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, PagedData, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PaymentModel } from '../models/payment-model';

@Injectable()
export class PaymentService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getPaymentLists(filter: Filter, selectedId: string = ''): Promise<HttpResponse<PaymentModel>> {
        let url = `/paymentreceipt?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<PaymentModel>(url);
    }
    getPaymentDetail(id: string): Promise<PaymentModel> {
        let url = `/paymentreceipt/${id}`;
        return super.get<PaymentModel>(url);
    }

    remove(id: string) {
        var path = `/paymentreceipt/${id}`;
        return this.delete(path, null);
    }
    update(entity: PaymentModel): Promise<void> {
        var path = `/paymentreceipt/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: PaymentModel): Promise<void> {
        var path = `/paymentreceipt/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/paymentreceipts", filter, selector, skipDeleted);
    }
}
