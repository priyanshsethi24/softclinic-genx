import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { ProblemdetailModel } from '../models/problemdetail-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class ProblemDetailService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getProblemdetailrecordings(filter: Filter, selectedId: string = '', problemdetailrecordingId: string = ""): Promise<HttpResponse<ProblemdetailModel>> {
        let url = `/problemdetailrecording?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ProblemdetailModel>(url);
    }

    getProblemDetails(filter: Filter, pId: string, appointmentId?: string, status?: string): Promise<HttpResponse<ProblemdetailModel[]>> {
        let url = `/problemdetailrecording/getbypatientIvisitNumber?id=` + pId + `&appointmentId=` + appointmentId + `&status=` + status + `&` + filter.getQueryString();
        return super.getResponse<ProblemdetailModel[]>(url);
    }

    getProblemdetailrecording(id: string): Promise<ProblemdetailModel> {
        let url = `/problemdetailrecording/${id}`;
        return super.get<ProblemdetailModel>(url);
    }

    remove(id: string) {
        var path = `/problemdetailrecording/${id}`;
        return this.delete(path, null);
    }

    update(entity: ProblemdetailModel): Promise<void> {
        var path = `/problemdetailrecording/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ProblemdetailModel): Promise<void> {
        var path = `/problemdetailrecording/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/problemdetailrecordings", filter, selector, skipDeleted);
    }

}
