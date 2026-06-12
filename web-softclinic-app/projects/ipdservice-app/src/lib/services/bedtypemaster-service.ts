import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';
import { BedTypeMasterModel } from '../models/bedtypemaster-model';

@Injectable()
export class BedTypeMasterService extends IpdRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getBedTypeMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<BedTypeMasterModel>> {
        let url = `/BedTypeMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<BedTypeMasterModel>(url);
    }

    getBedTypeMasterById(id: string): Promise<BedTypeMasterModel> {
        let url = `/BedTypeMaster/${id}`;
        return super.get<BedTypeMasterModel>(url);
    }

    getBedTypeMasterRecords(): Promise<BedTypeMasterModel> {
        let url = `/BedTypeMaster/getBedType`;
        return super.get<BedTypeMasterModel>(url);
    }

    remove(id: string) {
        var path = `/BedTypeMaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: BedTypeMasterModel): Promise<void> {
        var path = `/BedTypeMaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: BedTypeMasterModel): Promise<void> {
        var path = `/BedTypeMaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/bedtypemasters", filter, selector, skipDeleted);
    }
}
