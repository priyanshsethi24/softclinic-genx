import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { EmployeeSpecialityModel } from '../models/employee-speciality-model';
@Injectable()
export class EmployeeSpecialityService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getEmployeeSpecialitys(filter: Filter, selectedId: string = ''): Promise<HttpResponse<EmployeeSpecialityModel>> {
        let url = `/employeespecialitys?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<EmployeeSpecialityModel>(url);
    }
    getEmployeeSpeciality(id: string): Promise<EmployeeSpecialityModel> {
        let url = `/employeespecialitys/${id}`;
        return super.get<EmployeeSpecialityModel>(url);
    }

    remove(id: string) {
        var path = `/employeespecialitys/${id}`;
        return this.delete(path, null);
    }
    update(entity: EmployeeSpecialityModel): Promise<void> {
        var path = `/employeespecialitys/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: EmployeeSpecialityModel): Promise<void> {
        var path = `/employeespecialitys/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/employeespecialities", filter, selector, skipDeleted);
    }
}
