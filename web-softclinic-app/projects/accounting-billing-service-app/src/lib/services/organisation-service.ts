import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { OrganisationModel } from '../models/organisation-model';

@Injectable()
export class OrganisationService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getOrganisation(
        id: string
    ): Promise<OrganisationModel> {
        let url = `/organization/${id}`;
        return super.get<OrganisationModel>(url);
    }

    getOrganisationList(filter: Filter, selectedId: string = ''): Promise<HttpResponse<OrganisationModel>> {
        let url = `/organization?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<OrganisationModel>(url);
    }

    create(entity: OrganisationModel): Promise<any> {
        var path = `/organization/`;
        return this.post(path, entity);
    }

    update(entity: OrganisationModel): Promise<void> {
        var path = `/organization/${entity.id}`;
        return this.put(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/organizations", filter, selector, skipDeleted);
    }
}
