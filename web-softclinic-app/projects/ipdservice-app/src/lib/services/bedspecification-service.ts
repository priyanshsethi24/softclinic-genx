import { BedSpecificationModel } from '../models/bedspecification-model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';

@Injectable()

export class BedSpecificationService extends IpdRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getBedmasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<BedSpecificationModel>> {
        let url = `/bedmaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<BedSpecificationModel>(url);
    }

    getBedmaster(id: string): Promise<BedSpecificationModel> {
        let url = `/bedmaster/${id}`;
        return super.get<BedSpecificationModel>(url);
    }

    remove(id: string) {
        var path = `/bedmaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: BedSpecificationModel): Promise<void> {
        var path = `/bedmaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: BedSpecificationModel): Promise<void> {
        var path = `/bedmaster/`;
        return this.post(path, entity);

    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/bedmasters", filter, selector, skipDeleted);
    }

}