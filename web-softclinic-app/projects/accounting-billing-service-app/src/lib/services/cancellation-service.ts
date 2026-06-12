import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    CustomFilterModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { CancellationModel } from '../models/cancellation-model';
import { PartialCancellationModel } from '../models/partial-cacellation-model';
@Injectable()
export class CancellationService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getcancellations(filter: Filter, selectedId: string = ''): Promise<HttpResponse<CancellationModel>> {
        let url = `/cancellation?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<CancellationModel>(url);
    }

    getcancellation(
        id: string
    ): Promise<CancellationModel> {
        let url = `/cancellation/${id}`;
        return super.get<CancellationModel>(url);
    }
    remove(id: string) {
        var path = `/cancellation/${id}`;
        return this.delete(path, null);
    }
    update(entity: CancellationModel): Promise<void> {
        var path = `/cancellation/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: CancellationModel): Promise<void> {
        var path = `/cancellation/`;
        return this.post(path, entity);
    }
    getdocumenttypelist(): Promise<CommonDropdownModel[]> {
        return super.get<CommonDropdownModel[]>(`${/cancellation/}documenttypelist`);
    }
    getcancellationtypelist(): Promise<CommonDropdownModel[]> {
        return super.get<CommonDropdownModel[]>(`${/cancellation/}cancellationtypelist`);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/cancellations", filter, selector, skipDeleted);
    }
    createCancellationInvoice(entity: PartialCancellationModel): Promise<CancellationModel> {
        var path = `/cancellation/createPartialCacellation`;
        return this.post<PartialCancellationModel>(path, entity);
    }
}
