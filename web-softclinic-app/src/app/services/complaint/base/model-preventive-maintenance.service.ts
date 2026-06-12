import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService } from "pck-api";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { MaintenanceManagementRestService } from "./maintenance-management-rest.service";
import { ModelPreventiveMaintenanceModel } from "../models/model-preventive-maintenance.model";

@Injectable({
  providedIn: "root",
})
export class ModelPreventiveMaintenanceServiceService extends MaintenanceManagementRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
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

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      "/modelpreventivemaintenances",
      filter,
      selector,
      skipDeleted
    );
  }
}
