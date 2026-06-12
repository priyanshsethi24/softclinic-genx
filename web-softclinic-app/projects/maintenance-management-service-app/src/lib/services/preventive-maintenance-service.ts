import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { MaintenanceManagementRestService } from "./base/maintenance-management-rest-service";
import { PreventiveMaintenanceModel } from "../models/preventive-maintenance.model";

@Injectable()
export class PreventiveMaintenanceService extends MaintenanceManagementRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getAllPreventiveMaintenance(
    filter: Filter,
    selectedId: string = "",
    itemId: string = ""
  ): Promise<HttpResponse<PreventiveMaintenanceModel>> {
    let url =
      `${this.environmentData.maintenanceManagementServiceUrl}/preventivemaintenanceschedule?selectedId=` +
      selectedId +
      `&itemId=` +
      itemId +
      `&` +
      filter.getQueryString();
    return super.getResponse<PreventiveMaintenanceModel>(url);
  }

  getPreventiveMaintenanceById(
    id: string
  ): Promise<PreventiveMaintenanceModel> {
    let url = `${this.environmentData?.maintenanceManagementServiceUrl}/preventivemaintenanceschedule/${id}`;
    return super.get<PreventiveMaintenanceModel>(url);
  }

  remove(id: string) {
    var path = `/preventivemaintenanceschedule/${id}`;
    return this.delete(path, null);
  }

  update(entity: PreventiveMaintenanceModel): Promise<void> {
    var path = `${this.environmentData?.maintenanceManagementServiceUrl}/preventivemaintenanceschedule/${entity.id}`;
    return this.put(path, entity);
  }

  create(
    entity: PreventiveMaintenanceModel
  ): Promise<PreventiveMaintenanceModel> {
    var path = `/preventivemaintenanceschedule/`;
    return this.post(path, entity);
  }

  createBulkInsert(
    entity: PreventiveMaintenanceModel[]
  ): Promise<PreventiveMaintenanceModel[]> {
    var path = `${this.environmentData?.maintenanceManagementServiceUrl}/preventivemaintenanceschedule/bulk`;
    return this.post(path, entity);
  }

  fetchOdata(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.fetch_Odata(
      "/preventivemaintenanceschedules",
      filter,
      selector,
      skipDeleted
    );
  }

  getAssetRegistrationList(
    filter: Filter = new Filter(),
    selectedId: string = "",
    startDate: string = "",
    endDate: string = "",
    statusType: string = "",
    selectedBranches = "all",
    assetId: string = "",
    assetType: string = "",
    assetStatus: string = "",
    company: string = "",
    department: string = ""
  ): Promise<HttpResponse<any>> {
    const path = `/asset?selectedId=${selectedId}&startDate=${startDate}&endDate=${endDate}&statusType=${statusType}&selectedBranches=${selectedBranches}&assetId=${assetId}&assetType=${assetType}&assetStatus=${assetStatus}&company=${company}&department=${department}&${filter.getQueryString()}`;
    return super.getResponse<any>(path);
  }
}
