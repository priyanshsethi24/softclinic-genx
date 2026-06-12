import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, CustomFilterModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { QuestionmasterModel } from '../models/questionmaster-model';
import { QuestiontemplateModel } from '../models/questiontemplate-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable({
  providedIn: 'root'
})
export class QuestiontemplateformService extends CpoeRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  //for get list
  getQuestionTempletMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<QuestiontemplateModel>> {
    let url = `/questiontemplate?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<QuestiontemplateModel>(url);
  }
  // getQuestionlist(
  // ): Promise<any> {
  //   let url = this.environmentData.cpoeServiceODataUrl + `/questionmasters?$select=name,id`;
  //   return super.get<CommonDropdownModel[]>(url);
  // }

  getQusetion(id: string): Promise<QuestionmasterModel> {
    let url = `/questiontmaster/${id}`;
    return super.get<QuestionmasterModel>(url);
  }
  getQusetiontemplet(id: string): Promise<QuestiontemplateModel> {
    let url = `/questiontemplate/${id}`;
    return super.get<QuestiontemplateModel>(url);
  }
  create(entity: QuestiontemplateModel): Promise<void> {

    var path = `/questiontemplate/`;
    return this.post(path, entity);
  }
  remove(id: string) {
    var path = `/questiontemplate/${id}`;
    return this.delete(path, null);
  }
  update(entity: QuestiontemplateModel): Promise<void> {
    var path = `/questiontemplate/${entity.id}`;
    return this.put(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/questiontemplates", filter, selector, skipDeleted);
  }

}
