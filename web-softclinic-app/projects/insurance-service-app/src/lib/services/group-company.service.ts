import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { GroupCompanyModel } from '../models/group-company-model';
import { InsuranceModuleRestService } from './base/insurance-module-rest-service';

@Injectable()
export class GroupCompanyService extends InsuranceModuleRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getGroupCompanies(filter: Filter, selectedId: string = ''): Promise<HttpResponse<GroupCompanyModel>> {
    let url = `/GroupCompany?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<GroupCompanyModel>(url);
  }

  getGroupCompany(id: string): Promise<GroupCompanyModel> {
    let url = `/GroupCompany/${id}`;
    return super.get<GroupCompanyModel>(url);
  }

  remove(id: string) {
    var path = `/GroupCompany/${id}`;
    return this.delete(path, null);
  }

  update(entity: GroupCompanyModel): Promise<void> {
    var path = `/GroupCompany/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: GroupCompanyModel): Promise<void> {
    var path = `/GroupCompany/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/groupcompanies", filter, selector, skipDeleted);
  }
}
