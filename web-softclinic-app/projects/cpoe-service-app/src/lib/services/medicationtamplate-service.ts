import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { AddMediacationsModel } from '../models/add-mediacations-model';
import { DefaultTemplateModel } from '../models/Default-tamplate-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class MedicationtamplateService extends CpoeRestService {


    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    create(entity: DefaultTemplateModel): Promise<DefaultTemplateModel> {
        var path = `//ordermaster/`;
        return this.post(path, entity);
    }
}
