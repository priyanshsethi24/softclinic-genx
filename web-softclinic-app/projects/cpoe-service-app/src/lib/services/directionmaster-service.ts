import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { DirectionmasterModel } from '../models/directionmaster-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class DirectionmasterService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDirectionMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DirectionmasterModel>> {
        let url = `/directionmaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DirectionmasterModel>(url);
    }

    getDirectionMaster(id: string): Promise<DirectionmasterModel> {
        let url = `/directionmaster/${id}`;
        return super.get<DirectionmasterModel>(url);
    }

    remove(id: string) {
        var path = `/directionmaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: DirectionmasterModel): Promise<void> {
        var path = `/directionmaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DirectionmasterModel): Promise<void> {
        var path = `/directionmaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/directionmasters", filter, selector, skipDeleted);
    }

}
