import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter,ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { MandatoryQuestionnaireMasterModel } from '../models/mandatory-questionnaire-masters-model';
@Injectable()
export class MandatoryQuestionnaireMasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getMandatoryQuestionnaireMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<MandatoryQuestionnaireMasterModel>> {
        let url = `/mandatoryquestionnairemasters?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<MandatoryQuestionnaireMasterModel>(url);
    }
    getMandatoryQuestionnaireMaster(id: string): Promise<MandatoryQuestionnaireMasterModel> {
        let url = `/mandatoryquestionnairemasters/${id}`;
        return super.get<MandatoryQuestionnaireMasterModel>(url);
    }


    remove(id: string) {
        var path = `/mandatoryquestionnairemasters/${id}`;
        return this.delete(path, null);
    }
    update(entity: MandatoryQuestionnaireMasterModel): Promise<void> {
        var path = `/mandatoryquestionnairemasters/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: MandatoryQuestionnaireMasterModel): Promise<void> {
        var path = `/mandatoryquestionnairemasters/`;
        return this.post(path, entity);
    }


    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/mandatoryquestionnairemasters", filter, selector, skipDeleted);
    }
}
