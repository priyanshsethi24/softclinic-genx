import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { DropfactormasterModel } from '../models/dropfactormaster-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class DropfactormasterService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDropFactoMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DropfactormasterModel>> {
        let url = `/dropfactormaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DropfactormasterModel>(url);
    }

    getDropFactoMaster(id: string): Promise<DropfactormasterModel> {
        let url = `/dropfactormaster/${id}`;
        return super.get<DropfactormasterModel>(url);
    }

    remove(id: string) {
        var path = `/dropfactormaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: DropfactormasterModel): Promise<void> {
        var path = `/dropfactormaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DropfactormasterModel): Promise<void> {
        var path = `/dropfactormaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/dropfactormasters", filter, selector, skipDeleted);
    }

}
