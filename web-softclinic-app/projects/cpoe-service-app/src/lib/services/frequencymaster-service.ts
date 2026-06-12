import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { FrequencymasterModel } from '../models/frequencymaster-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class FrequencymasterService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getFrequencyMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<FrequencymasterModel>> {
        let url = `/frequencymaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<FrequencymasterModel>(url);
    }

    getFrequencyMaster(id: string): Promise<FrequencymasterModel> {
        let url = `/frequencymaster/${id}`;
        return super.get<FrequencymasterModel>(url);
    }

    remove(id: string) {
        var path = `/frequencymaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: FrequencymasterModel): Promise<void> {
        var path = `/frequencymaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: FrequencymasterModel): Promise<void> {
        var path = `/frequencymaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/frequencymasters", filter, selector, skipDeleted);
    }

}
