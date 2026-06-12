import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { AddMediacationsModel } from '../models/add-mediacations-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class AddmediacationsServices extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }


    create(entity: AddMediacationsModel): Promise<any> {
        var url = this.environmentData.inventoryServiceUrl + `/item/`;
        return super.post<any>(url, entity);
    }

    remove(id: string) {
        var path = `/item/${id}`;
        return this.delete(path, null);
    }

    update(entity: AddMediacationsModel): Promise<void> {
        var path = `/item/${entity.id}`;
        return this.put(path, entity);
    }

}
