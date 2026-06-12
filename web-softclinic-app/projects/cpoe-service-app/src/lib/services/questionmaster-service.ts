import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { QuestionmasterModel } from '../models/questionmaster-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class QuestionmasterService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getQuestionmasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<QuestionmasterModel>> {
        let url = `/Questionmaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<QuestionmasterModel>(url);
    }

    getQuestionmaster(id: string): Promise<QuestionmasterModel> {
        let url = `/Questionmaster/${id}`;
        return super.get<QuestionmasterModel>(url);
    }

    remove(id: string) {
        var path = `/Questionmaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: QuestionmasterModel): Promise<void> {
        var path = `/Questionmaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: QuestionmasterModel): Promise<void> {
        var path = `/Questionmaster/`;
        return this.post(path, entity);

    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/questionmasters", filter, selector, skipDeleted);
    }

}