import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { HrRestService } from '../services/base/hr-rest-service';
import { EmployeeCategoryModel } from '../models/employee-category-model';

@Injectable()
export class EmployeeCategoryService extends HrRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getEmployeeCategories(filter: Filter, selectedId: string = ''): Promise<HttpResponse<EmployeeCategoryModel>> {

        let url = `/employeecategorys?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<EmployeeCategoryModel>(url);
    }

    getEmployeeCategory(id: string): Promise<EmployeeCategoryModel> {
        let url = `/employeecategorys/${id}`;
        return super.get<EmployeeCategoryModel>(url);
    }

    remove(id: string) {
        var path = `/employeecategorys/${id}`;
        return this.delete(path, null);
    }

    update(entity: EmployeeCategoryModel): Promise<void> {
        var path = `/employeecategorys/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: EmployeeCategoryModel): Promise<void> {
        var path = `/employeecategorys/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/employeecategories", filter, selector, skipDeleted);
    }
}

