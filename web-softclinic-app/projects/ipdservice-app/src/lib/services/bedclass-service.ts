import { BedclassModel } from '../models/bedclass-model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';

@Injectable()

export class BedclassService extends IpdRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getBedclasses(filter: Filter, selectedId: string = ' ', selectedWardId: string = ''): Promise<HttpResponse<BedclassModel>> {
        let url = `/bedclass?selectedId=` + selectedId + `&selectedWardId=` +
            selectedWardId + `&` + filter.getQueryString();
        return super.getResponse<BedclassModel>(url);
    }

    getBedclass(id: string): Promise<BedclassModel> {
        let url = `/bedClass/${id}`;
        return super.get<BedclassModel>(url);
    }

    remove(id: string) {
        var path = `/bedClass/${id}`;
        return this.delete(path, null);
    }

    update(entity: BedclassModel): Promise<void> {
        var path = `/bedClass/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: BedclassModel): Promise<void> {
        var path = `/bedclass/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/bedclass", filter, selector, skipDeleted);
    }
}