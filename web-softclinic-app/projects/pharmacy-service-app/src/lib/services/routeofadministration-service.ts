import { RouteofAdministrationModel } from "../models/routeofadministration-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PharmacyRestService } from './base/pharmacy-rest-service.ts';

@Injectable()
export class RouteofAdministrationService extends PharmacyRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getRouteofAdministrations(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<RouteofAdministrationModel>> {
        ;
        let url =
            `/RouteofAdministration?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<RouteofAdministrationModel>(url);
    }
    getRouteofAdministration(id: string): Promise<RouteofAdministrationModel> {
        let url = `/RouteofAdministration/${id}`;
        return super.get<RouteofAdministrationModel>(url);
    }

    remove(id: string) {
        var path = `/RouteofAdministration/${id}`;
        return this.delete(path, null);
    }
    update(entity: RouteofAdministrationModel): Promise<void> {
        var path = `/RouteofAdministration/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: RouteofAdministrationModel): Promise<void> {
        var path = `/RouteofAdministration/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/routeofadministrations", filter, selector, skipDeleted);
    }
}
