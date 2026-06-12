import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { HrRestService } from '../services/base/hr-rest-service';
import { EmployeeTypeModel } from '../models/employee-type-model';

@Injectable()
export class EmployeeTypeService extends HrRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getEmployeeTypes(filter: Filter, selectedId: string = '', employeeCategoryId: string = ''): Promise<HttpResponse<EmployeeTypeModel>> {
        let url = `/employeetypes?selectedId=` + selectedId +
            `&employeeCategoryId=` +
            employeeCategoryId + `&` + filter.getQueryString();
        return super.getResponse<EmployeeTypeModel>(url);
    }

    getEmployeeType(id: string): Promise<EmployeeTypeModel> {
        let url = `/employeetypes/${id}`;
        return super.get<EmployeeTypeModel>(url);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/employeetypes", filter, selector, skipDeleted);
    }
    remove(id: string) {
        var path = `/employeetypes/${id}`;
        return this.delete(path, null);
    }

    update(entity: EmployeeTypeModel): Promise<void> {
        var path = `/employeetypes/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: EmployeeTypeModel): Promise<void> {
        var path = `/employeetypes/`;
        return this.post(path, entity);
    }
}

