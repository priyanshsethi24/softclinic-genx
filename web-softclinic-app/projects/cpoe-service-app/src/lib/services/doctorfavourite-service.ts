import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { DoctorfavouriteModel } from '../models/doctorfavourite-model';
import { CpoeRestService } from './base/cpoe-rest-service';
@Injectable()
export class DoctorfavouriteService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    create(entity: DoctorfavouriteModel): Promise<void> {
        var path = `/doctorfavourite/`;
        return this.post(path, entity);
    }

    update(entity: DoctorfavouriteModel): Promise<void> {
        var path = `/doctorfavourite/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/doctorfavourite/${id}`;
        return this.delete(path, null);
    }

    getDoctorFavourites(filter: Filter, selectedId: string = '', doctorId: string, moduleName: string): Promise<HttpResponse<DoctorfavouriteModel>> {
        let url = `/doctorfavourite?selectedId=` + selectedId + `&doctorId=` + doctorId + `&moduleName=` + moduleName + `&` + filter.getQueryString();
        return super.getResponse<DoctorfavouriteModel>(url);
    }

    getDoctorFavouriteItem(id: string): Promise<DoctorfavouriteModel[]> {
        let url = `/doctorfavourite/getbydoctor?doctorId=` + id;
        return super.get<DoctorfavouriteModel[]>(url);
    }

    getDoctorDuplicate(id: any): Promise<DoctorfavouriteModel[]> {
        let url = `/doctorfavourite/getbydto?dto=` + id;
        return super.get<DoctorfavouriteModel[]>(url);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true, expand?: string, topRecord?: any): Promise<any> {
        return super.fetch_Odata("/doctorfavourites", filter, selector, skipDeleted, expand, topRecord);
    }

    DocFavouritesearchOtherOrderData(param, doctorId, moduleName): Promise<any> {
        let url = `/doctorfavourite/getotherordersearch?filter=` + param + `&doctorId=` + doctorId + `&moduleName=` + moduleName;
        return super.get<any>(url);
    }
}
