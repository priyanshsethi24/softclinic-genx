import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
  Filter,
  ResourceTranslationService
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { ModelPreventiveMaintenanceModel } from "../models/model-preventive-maintenance.model";
import { MaintenanceManagementRestService } from './base/maintenance-management-rest.service';

@Injectable()
export class ModelPreventiveMaintenanceService extends MaintenanceManagementRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getAllModelPreventiveMaintenance(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<ModelPreventiveMaintenanceModel>> {
    let url =
      `/modelpreventivemaintenance?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<ModelPreventiveMaintenanceModel>(url);
  }

  getModelPreventiveMaintenanceById(
    id: string
  ): Promise<ModelPreventiveMaintenanceModel> {
    let url = `/modelpreventivemaintenance/${id}`;
    return super.get<ModelPreventiveMaintenanceModel>(url);
  }

  remove(id: string) {
    var path = `/modelpreventivemaintenance/${id}`;
    return this.delete(path, null);
  }

  update(entity: ModelPreventiveMaintenanceModel): Promise<void> {
    var path = `/modelpreventivemaintenance/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: ModelPreventiveMaintenanceModel): Promise<void> {
    var path = `/modelpreventivemaintenance/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/modelpreventivemaintenances", filter, selector, skipDeleted);
  }

  // manufacturervendorsOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
  //   return super.fetch_Odata(`${this.environmentData.InventoryServiceODataUrl}/manufacturervendors`, filter, selector, skipDeleted);
  // }
}
