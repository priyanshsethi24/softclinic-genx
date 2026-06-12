import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { SignAndForwardDetailsModel } from '../models/sign-and-forward-details-model';
import { CpoeRestService } from './base/cpoe-rest-service';
@Injectable()
export class SignAndForwardDetailsService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getSignAndForwards(filter: Filter, selectedId: string = ''): Promise<HttpResponse<SignAndForwardDetailsModel>> {
        let url = `/signandforwarddetails?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<SignAndForwardDetailsModel>(url);
    }

    getSignAndForward(id: string): Promise<SignAndForwardDetailsModel> {
        let url = `/signandforwarddetails/${id}`;
        return super.get<SignAndForwardDetailsModel>(url);
    }

    remove(id: string) {
        var path = `/signandforwarddetails/${id}`;
        return this.delete(path, null);
    }

    update(entity: SignAndForwardDetailsModel): Promise<void> {
        var path = `/signandforwarddetails/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: SignAndForwardDetailsModel): Promise<void> {
        var path = `/signandforwarddetails/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/signandforwarddetails", filter, selector, skipDeleted);
    }

}
