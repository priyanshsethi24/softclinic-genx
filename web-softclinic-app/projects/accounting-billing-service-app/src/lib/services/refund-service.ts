import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { RefundModel } from '../models/refund-model';

@Injectable()
export class RefundService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getRefunds(filter: Filter, selectedId: string = ''): Promise<HttpResponse<RefundModel>> {
        let url = `/refund?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<RefundModel>(url);
    }

    getRefund(id: string): Promise<RefundModel> {
        let url = `/refund/${id}`;
        return super.get<RefundModel>(url);
    }

    remove(id: string) {
        var path = `/refund/${id}`;
        return this.delete(path, null);
    }

    update(entity: RefundModel): Promise<void> {
        var path = `/refund/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: RefundModel): Promise<any> {
        var path = `/refund/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/refunds", filter, selector, skipDeleted);
    }
}
