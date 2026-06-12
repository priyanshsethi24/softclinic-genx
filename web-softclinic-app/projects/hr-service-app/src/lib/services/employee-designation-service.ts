import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { HrRestService } from '../services/base/hr-rest-service';
import { EmployeeDesignationModel } from '../models/employee-designation-model';

@Injectable()
export class EmployeeDesignationService extends HrRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getEmployeeDesignations(filter: Filter, selectedId: string = '', selectedShortName: string = ''): Promise<HttpResponse<EmployeeDesignationModel>> {
        let url = `/employeeDesignations?selectedId=` + selectedId +
            `&selectedShortName=` + selectedShortName + `&` + filter.getQueryString();
        return super.getResponse<EmployeeDesignationModel>(url);
    }

    getEmployeeDesignation(id: string): Promise<EmployeeDesignationModel> {
        let url = `/employeeDesignations/${id}`;
        return super.get<EmployeeDesignationModel>(url);
    }

    remove(id: string) {
        var path = `/employeeDesignations/${id}`;
        return this.delete(path, null);
    }

    update(entity: EmployeeDesignationModel): Promise<void> {
        var path = `/employeeDesignations/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: EmployeeDesignationModel): Promise<void> {
        var path = `/employeeDesignations/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/employeedesignations", filter, selector, skipDeleted);
    }
}

