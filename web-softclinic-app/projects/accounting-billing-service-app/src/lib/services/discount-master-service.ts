import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { DiscountMasterModel } from '../models/discount-master-model';

@Injectable()
export class DiscountMasterService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getDiscountMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DiscountMasterModel>> {
        let url = `/discountmaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DiscountMasterModel>(url);
    }

    getDiscountMaster(id: string): Promise<DiscountMasterModel> {
        let url = `/discountmaster/${id}`;
        return super.get<DiscountMasterModel>(url);
    }

    remove(id: string) {
        var path = `/discountmaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: DiscountMasterModel): Promise<void> {
        var path = `/discountmaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DiscountMasterModel): Promise<void> {
        var path = `/discountmaster/`;
        return this.post(path, entity)
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/discountmasters", filter, selector, skipDeleted);
    }
}
