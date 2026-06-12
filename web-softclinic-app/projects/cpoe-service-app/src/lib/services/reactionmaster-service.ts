import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { ReactionmasterModel } from '../models/reactionmaster-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class ReactionmasterService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getAllReactionmaster(filter: Filter, selectedId: string = '', terminologyId: string = ''): Promise<HttpResponse<ReactionmasterModel>> {
        let url = `/reactionsmaster?selectedId=` + selectedId + `&terminologyId=` + terminologyId + `&` + filter.getQueryString();
        return super.getResponse<ReactionmasterModel>(url);
    }

    getReactionmaster(id: string): Promise<ReactionmasterModel> {
        let url = `/reactionsmaster/${id}`;
        return super.get<ReactionmasterModel>(url);
    }

    remove(id: string) {
        var path = `/reactionsmaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: ReactionmasterModel): Promise<void> {
        var path = `/reactionsmaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ReactionmasterModel): Promise<void> {
        var path = `/reactionsmaster/`;
        return this.post(path, entity);
    }


    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/reactionsmasters", filter, selector, skipDeleted);
    }

    allergefetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/allergenmasters", filter, selector, skipDeleted);
    }

    getReactionfilter(param): Promise<any> {
        let url = `/reactionsmaster/getReactionfilter?filter=` + param;
        return super.get<any>(url);
    }
}
