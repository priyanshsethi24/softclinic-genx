import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { Filter, PagedData, ResourceTranslationService } from "pck-general-components";
import { ServiceEquipmentDetailModel } from "../models/service-equipment-detail-model";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ServiceEquipmentDetailService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getServiceEquipmentDetails(
    filter: Filter, selectedId: string = ''
  ): Promise<HttpResponse<ServiceEquipmentDetailModel>> {
    let url = `/serviceequipmentdetails?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<ServiceEquipmentDetailModel>(url);
  }
  getServiceEquipmentDetail(id: string): Promise<ServiceEquipmentDetailModel> {
    let url = `/serviceequipmentdetails/${id}`;
    return super.get<ServiceEquipmentDetailModel>(url);
  }

  remove(id: string) {
    var path = `/serviceequipmentdetails/${id}`;
    return this.delete(path, null);
  }
  update(entity: ServiceEquipmentDetailModel): Promise<void> {
    var path = `/serviceequipmentdetails/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ServiceEquipmentDetailModel): Promise<void> {
    var path = `/serviceequipmentdetails/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/serviceequipmentdetails", filter, selector, skipDeleted);
  }
}
