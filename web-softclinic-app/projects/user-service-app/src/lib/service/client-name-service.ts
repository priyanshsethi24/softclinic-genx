import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { UserRestService } from '../../public-api';
import { ClientNameModel } from '../model/client-name-model';

@Injectable()
export class ClientNameService extends UserRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getClientNames(filter: Filter, selectedId: string = '', specialty: string = ''): Promise<HttpResponse<ClientNameModel>> {
        let url = `/clientname?selectedId=` + selectedId + `&specialty=` + specialty + `&` + filter.getQueryString();
        return super.getResponse<ClientNameModel>(url);
    }

    getClientName(id: string): Promise<ClientNameModel> {
        let url = `/clientname/${id}`;
        return super.get<ClientNameModel>(url);
    }

    remove(id: string) {
        var path = `/clientname/${id}`;
        return this.delete(path, null);
    }

    update(entity: ClientNameModel): Promise<void> {
        var path = `/clientname/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ClientNameModel): Promise<void> {
        var path = `/clientname/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/clientnames", filter, selector, skipDeleted);
    }

}