import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { LaboratoryApplicationConfigurationModel } from '../models/laboratory-application-configuration-model';
import { CommonModuleRestService } from './base/common-module-rest-service';

@Injectable()
export class LaboratoryApplicationConfigurationService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getLaboratoryApplicationConfigurations(filter: Filter, selectedId: string = ''): Promise<HttpResponse<LaboratoryApplicationConfigurationModel[]>> {
        let url = `/laboratoryapplicationconfiguration?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<LaboratoryApplicationConfigurationModel[]>(url);
    }

    getLaboratoryApplicationConfiguration(id: string): Promise<LaboratoryApplicationConfigurationModel> {
        let url = `/laboratoryapplicationconfiguration/${id}`;
        return super.get<LaboratoryApplicationConfigurationModel>(url);
    }

    remove(id: string) {
        var path = `/laboratoryapplicationconfiguration/${id}`;
        return this.delete(path, null);
    }

    update(entity: LaboratoryApplicationConfigurationModel): Promise<void> {
        var path = `/laboratoryapplicationconfiguration/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: LaboratoryApplicationConfigurationModel): Promise<void> {
        var path = `/laboratoryapplicationconfiguration/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/laboratoryapplicationconfigurations", filter, selector, skipDeleted);
    }
}