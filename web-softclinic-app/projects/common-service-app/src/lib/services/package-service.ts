import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { PackageModel } from '../models/package-model';
@Injectable()
export class PackageService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getPackages(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<PackageModel>> {
        let url = `/packagemodule?selectedId=` + selectedId + `&` + filter.getQueryString();
        if (filter.extraPredicate) {
            url += `&$filter=` + filter.extraPredicate;
        }
        return super.getResponse<PackageModel>(url);
    }

    getPackage(id: string): Promise<PackageModel> {
        let url = `/packagemodule/${id}`;
        return super.get<PackageModel>(url);
    }

    remove(id: string) {
        var path = `/packagemodule/${id}`;
        return this.delete(path, null);
    }

    update(entity: PackageModel): Promise<void> {
        var path = `/packagemodule/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: PackageModel): Promise<void> {
        var path = `/packagemodule/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/packagemodule", filter, selector, skipDeleted);
    }
}