import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';
import { admissionmasterModel } from '../models/admissionmaster-Model';

@Injectable()
export class admissiontypemasterService extends IpdRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getAddmissionMasters(filter: Filter, selectedId: string = ' ', selectedWardId: string = ''): Promise<HttpResponse<admissionmasterModel>> {
        let url = `/admissiontype?selectedId=` + selectedId + `&selectedWardId=` +
            selectedWardId + `&` + filter.getQueryString();
        return super.getResponse<admissionmasterModel>(url);
    }

    getAdmissionMaster(id: string): Promise<admissionmasterModel> {
        let url = `/admissiontype/${id}`;
        return super.get<admissionmasterModel>(url);
    }

    remove(id: string) {
        var path = `/admissiontype/${id}`;
        return this.delete(path, null);
    }

    update(entity: admissionmasterModel): Promise<void> {
        var path = `/admissiontype/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: admissionmasterModel): Promise<void> {
        var path = `/admissiontype/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/admissions", filter, selector, skipDeleted);

    }
}
