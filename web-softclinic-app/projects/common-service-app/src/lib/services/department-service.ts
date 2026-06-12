import { DepartmentModel } from "../models/department-model";
import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { CommonModuleRestService } from './base/common-module-rest-service';

@Injectable()
export class DepartmentService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getDepartments(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DepartmentModel>> {
    let url = `/departments?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<DepartmentModel>(url);
  }
  getDepartment(id: string): Promise<DepartmentModel> {
    let url = `/departments/${id}`;
    return super.get<DepartmentModel>(url);
  }
  remove(id: string) {
    var path = `/departments/${id}`;
    return this.delete(path, null);
  }
  update(entity: DepartmentModel): Promise<void> {
    var path = `/departments/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: DepartmentModel): Promise<void> {
    var path = `/departments/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/departments", filter, selector, skipDeleted);
  }
}
