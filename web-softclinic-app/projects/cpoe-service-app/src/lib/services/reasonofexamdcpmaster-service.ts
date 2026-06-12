import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { ReasonofexamdcpmasterModel } from '../models/reasonofexamdcpmaster-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class ReasonofexamdcpmasterService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getReasonOfExamDCPMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ReasonofexamdcpmasterModel>> {
        let url = `/reasonofexamdcpmaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ReasonofexamdcpmasterModel>(url);
    }
    getReasonOfExamDCPMaster(id: string): Promise<ReasonofexamdcpmasterModel> {
        let url = `/reasonofexamdcpmaster/${id}`;
        return super.get<ReasonofexamdcpmasterModel>(url);
    }

    remove(id: string) {
        var path = `/reasonofexamdcpmaster/${id}`;
        return this.delete(path, null);
    }
    update(entity: ReasonofexamdcpmasterModel): Promise<void> {
        var path = `/reasonofexamdcpmaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ReasonofexamdcpmasterModel): Promise<void> {
        var path = `/reasonofexamdcpmaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/reasonofexamdcpmasters", filter, selector, skipDeleted);
    }
}
