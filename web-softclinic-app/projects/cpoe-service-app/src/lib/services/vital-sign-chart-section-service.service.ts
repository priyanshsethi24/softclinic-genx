import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CpoeRestService } from './base/cpoe-rest-service';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { VitalSignChartSectionModel } from '../models/vital-sign-chart-section-model';


@Injectable()
export class VitalSignChartSectionService extends CpoeRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getvitalsignChartSections(filter: Filter, selectedId: string = ''): Promise<HttpResponse<VitalSignChartSectionModel>> {
    let url = `/vitalsignChartSection?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<VitalSignChartSectionModel>(url);
  }

  getvitalsignChartSection(id: string): Promise<VitalSignChartSectionModel> {
    let url = `/vitalsignChartSection/${id}`;
    return super.get<VitalSignChartSectionModel>(url);
  }

  remove(id: string) {
    var path = `/vitalsignChartSection/${id}`;
    return this.delete(path, null);
  }

  update(entity: VitalSignChartSectionModel): Promise<void> {
    var path = `/vitalsignChartSection/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: VitalSignChartSectionModel): Promise<void> {
    var path = `/vitalsignChartSection/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/vitalsignChartSections", filter, selector, skipDeleted);
  }
}
