import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PaperPrintModel } from '../models/paper-print-model';

@Injectable()
export class PaperPrintService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getPaperPrintLists(filter: Filter, selectedId: string = ''): Promise<HttpResponse<PaperPrintModel>> {
        let url = `/reporttemplate?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<PaperPrintModel>(url);
    }

    getPaperPrintDetail(id: string): Promise<PaperPrintModel> {
        let url = `/reporttemplate/${id}`;
        return super.get<PaperPrintModel>(url);
    }

    remove(id: string) {
        var path = `/reporttemplate/${id}`;
        return this.delete(path, null);
    }

    update(entity: PaperPrintModel): Promise<void> {
        var path = `/reporttemplate/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: PaperPrintModel): Promise<void> {
        var path = `/reporttemplate/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/reporttemplate", filter, selector, skipDeleted);
    }
}