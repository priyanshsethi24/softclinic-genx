import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { HrRestService } from '../services/base/hr-rest-service';
import { EmployeeModel } from '../models/employee-model';
import { NewEmployeeModel } from '../models/new-employee-model';
import { Observable, of, from } from 'rxjs';


@Injectable()
export class NewEmployeeService extends HrRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getEmployeeMaster(filter: Filter, selectedId: string = '', employeeGender: string = '', employeePrefix: string = ""): Promise<HttpResponse<EmployeeModel>> {
        var url = `/newemployeemasters?selectedId=` + selectedId
            + `&employeeGender=` +
            employeeGender
            + `&employeePrefix=` +
            employeePrefix
            + `&` + filter.getQueryString();
        return super.getResponse<EmployeeModel>(url);
    }

    getEmployee(id: string): Promise<NewEmployeeModel> {
        let url = `/newemployeemasters/${id}`;
        return super.get<NewEmployeeModel>(url);
    }

    remove(id: string) {
        var path = `/newemployeemasters/${id}`;
        return this.delete(path, null);
    }

    update(entity: NewEmployeeModel, id: string): Promise<void> {
        var path = `/newemployeemasters/${id}`;
        return this.put(path, entity);
    }

    create(entity: NewEmployeeModel): Promise<void> {
        var url = `/newemployeemasters/`;
        return this.post(url, entity);
    }

    getAgeUOMList(): Promise<any> {
        let url = this.environmentData.commonServiceODataUrl + `/uommasters?$select=displayName,id`;
        return super.get<any>(url);
    }

    getEducationDetailList(fieldName: string, fieldValue: string): Promise<CommonDropdownModel[]> {
        let url = `/employeemasters/geteducationdetaillist?fieldName=` + fieldName + '&fieldValue=' + fieldValue;
        return super.get<CommonDropdownModel[]>(url);
    }

    getDepartmentList(): Promise<any> {
        let url = this.environmentData.commonServiceODataUrl + `/departments?$select=displayName,id`;
        return super.get<any>(url);
    }
    ////
    getFacilitysList(): Promise<any> {
        let url = this.environmentData.commonServiceODataUrl + `/facilities?$select=displayName,id`;
        return super.get<any>(url);
    }
    ////
    getServicesList(
        serviceType: string = ""
    ): Promise<any> {
        let url = this.environmentData.commonServiceODataUrl + `/services?$Filter=type eq  '` + serviceType + `'&$select=displayName,id`;
        return super.get<CommonDropdownModel[]>(url);
    }

    getClinicList(): Promise<any> {
        let url = this.environmentData.commonServiceODataUrl + `/locations?$select=displayName,id`;
        return super.get<any>(url);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/employeemasters", filter, selector, skipDeleted);
    }

}
