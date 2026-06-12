import { AllegryCategoryModel } from './../models/allegrycategory-model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class AllegrycategoryServices extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAllegrycategorys(filter: Filter, selectedId: string = ''): Promise<HttpResponse<AllegryCategoryModel>> {
        let url = `/allegrycategory?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<AllegryCategoryModel>(url);
    }

    getAllegrycategory(id: string): Promise<AllegryCategoryModel> {
        let url = `/allegrycategory/${id}`;
        return super.get<AllegryCategoryModel>(url);
    }

    remove(id: string) {
        var path = `/allegrycategory/${id}`;
        return this.delete(path, null);
    }

    update(entity: AllegryCategoryModel): Promise<void> {
        var path = `/allegrycategory/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: AllegryCategoryModel): Promise<void> {
        var path = `/allegrycategory/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/allegrycategorys", filter, selector, skipDeleted);
    }
}
