import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { ContractClass } from '../models/contract-class-model';
import { InsuranceModuleRestService } from './base/insurance-module-rest-service';

@Injectable()
export class ContractClassService extends InsuranceModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getContractClasses(filter: Filter, selectedId: string = ''): Promise<HttpResponse<ContractClass>> {
        let url = `/ContractClass?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<ContractClass>(url);
    }

    getContractClass(id: string): Promise<ContractClass> {
        let url = `/ContractClass/${id}`;
        return super.get<ContractClass>(url);
    }

    remove(id: string) {
        var path = `/ContractClass/${id}`;
        return this.delete(path, null);
    }

    update(entity: ContractClass): Promise<void> {
        var path = `/ContractClass/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ContractClass): Promise<void> {
        var path = `/ContractClass/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/contractclass", filter, selector, skipDeleted);
    }
}
