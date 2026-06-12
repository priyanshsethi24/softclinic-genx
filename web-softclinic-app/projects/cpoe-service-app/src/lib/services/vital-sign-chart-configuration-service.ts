import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { VitalSignChartConfigurationModel } from '../models/vital-sign-chart-configuration-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class VitalSignChartConfigurationService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getVitalmasterMasters(filter: Filter, selectedId: string = '', specialty: string = ''): Promise<HttpResponse<VitalSignChartConfigurationModel>> {
        let url = `/vitalsignchartconfiguration?selectedId=` + selectedId + `&specialty=` + specialty + `&` + filter.getQueryString();
        return super.getResponse<VitalSignChartConfigurationModel>(url);
    }

    getVitalmasterMaster(id: string): Promise<VitalSignChartConfigurationModel> {
        let url = `/vitalsignchartconfiguration/${id}`;
        return super.get<VitalSignChartConfigurationModel>(url);
    }

    remove(id: string) {
        var path = `/vitalsignchartconfiguration/${id}`;
        return this.delete(path, null);
    }

    update(entity: VitalSignChartConfigurationModel): Promise<void> {
        var path = `/vitalsignchartconfiguration/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: VitalSignChartConfigurationModel): Promise<void> {
        var path = `/vitalsignchartconfiguration/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/vitalsignchartconfigurations", filter, selector, skipDeleted);
    }

}