import { TimeZoneModel } from "../models/timeZone-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class TimeZoneService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getTimezones(filter: Filter, selectedId: string = ''): Promise<HttpResponse<TimeZoneModel>> {

        let url = `/TimeZones?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<TimeZoneModel>(url);
    }
    getTimezone(id: string): Promise<TimeZoneModel> {

        let url = `/TimeZones/${id}`;
        return super.get<TimeZoneModel>(url);
    }
    remove(id: string) {
        var path = `/TimeZones/${id}`;
        return this.delete(path, null);
    }
    update(entity: TimeZoneModel): Promise<void> {
        var path = `/TimeZones/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: TimeZoneModel): Promise<void> {
        var path = `/TimeZones/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/TimeZones", filter, selector, skipDeleted);
    }
}
