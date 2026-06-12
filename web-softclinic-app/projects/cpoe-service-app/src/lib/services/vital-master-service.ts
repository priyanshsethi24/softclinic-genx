import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { VitalMasterModel } from '../models/vital-master-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class VitalMasterService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getVitalmasterMasters(filter: Filter, selectedId: string = '', selectedParameterType: string = ''): Promise<HttpResponse<VitalMasterModel>> {
        let url = `/vitalsignparameter?selectedId=` + selectedId +
            `&selectedParameterType=` +
            selectedParameterType + `&` + filter.getQueryString();
        return super.getResponse<VitalMasterModel>(url);
    }

    getVitalmasterMaster(id: string): Promise<VitalMasterModel> {
        let url = `/vitalsignparameter/${id}`;
        return super.get<VitalMasterModel>(url);
    }

    remove(id: string) {
        var path = `/vitalsignparameter/${id}`;
        return this.delete(path, null);
    }

    update(entity: VitalMasterModel): Promise<void> {
        var path = `/vitalsignparameter/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: VitalMasterModel): Promise<void> {
        var path = `/vitalsignparameter/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/vitalsignparameters", filter, selector, skipDeleted);
    }

    getDiagnosisListByPatientId(id: string): Promise<any> {
        let url = `/diagnosisproblemrecording/${id}`;
        return super.get<any>(url);
    }
}
