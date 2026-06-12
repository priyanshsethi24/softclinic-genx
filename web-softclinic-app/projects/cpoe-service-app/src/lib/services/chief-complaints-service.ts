import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { ChiefComplaintsModel } from '../models/chief-complaints-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class ChiefComplaintsService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAllChiefcomplaintsmaster(filter: Filter, selectedId: string = '', terminology: string = '', speciality: string = '', freeText: boolean = false): Promise<HttpResponse<ChiefComplaintsModel>> {
        let url = `/chiefcomplaints?selectedId=` + selectedId + `&terminology=` + terminology + `&speciality=` + speciality + `&freeText=` + freeText + `&` + filter.getQueryString();
        return super.getResponse<ChiefComplaintsModel>(url);
    }

    getChiefcomplaintmaster(id: string): Promise<ChiefComplaintsModel> {
        let url = `/chiefcomplaints/${id}`;
        return super.get<ChiefComplaintsModel>(url);
    }

    remove(id: string) {
        var path = `/chiefcomplaints/${id}`;
        return this.delete(path, null);
    }

    update(entity: ChiefComplaintsModel): Promise<void> {
        var path = `/chiefcomplaints/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ChiefComplaintsModel): Promise<void> {
        var path = `/chiefcomplaints/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/chiefcomplaints", filter, selector, skipDeleted);
    }

    getbychiefcomplaintsdistinct(): Promise<any> {
        let url = `/chiefcomplaints/getbychiefcomplaintsdistinct`;
        return super.get<any>(url);
    }
}
