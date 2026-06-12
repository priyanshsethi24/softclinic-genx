import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { CommonModuleRestService } from './base/common-module-rest-service';
import { SectionMasterModel } from '../models/section-master-model';
@Injectable()
export class SectionMasterService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getsectionmasters(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",

    ): Promise<HttpResponse<SectionMasterModel>> {
        let url =
            `/sectionmasters?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&` +
            filter.getQueryString();
        return super.getResponse<SectionMasterModel>(url);
    }
    getsectionmasterById(
        id: string
    ): Promise<SectionMasterModel> {
        let url = `/sectionmasters/${id}`;
        return super.get<SectionMasterModel>(url);
    }
    remove(id: string) {
        var path = `/sectionmasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: SectionMasterModel): Promise<void> {
        var path = `/sectionmasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: SectionMasterModel): Promise<void> {
        var path = `/sectionmasters/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/sectionMaster", filter, selector, skipDeleted);
    }
}
