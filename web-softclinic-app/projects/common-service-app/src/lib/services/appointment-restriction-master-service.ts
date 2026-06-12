import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AppointmentRestrictionMasterModel } from "../models/appointment-restriction-master-model";
@Injectable()
export class AppointmentRestrictionMasterService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getAppointmentRestrictionMasters(
    filter: Filter,
    selectedId: string = "",
    selectedStatus: string = ""
  ): Promise<HttpResponse<AppointmentRestrictionMasterModel>> {
    let url =
      `/appointmentrestrictionmasters?selectedId=` +
      selectedId +
      `&status=` +
      selectedStatus +
      `&` +
      filter.getQueryString();
    return super.getResponse<AppointmentRestrictionMasterModel>(url);
  }
  getAppointmentRestrictionMaster(
    id: string
  ): Promise<AppointmentRestrictionMasterModel> {
    let url = `/appointmentrestrictionmasters/${id}`;
    return super.get<AppointmentRestrictionMasterModel>(url);
  }

  remove(id: string) {
    var path = `/appointmentrestrictionmasters/${id}`;
    return this.delete(path, null);
  }
  update(entity: AppointmentRestrictionMasterModel): Promise<void> {
    var path = `/appointmentrestrictionmasters/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: AppointmentRestrictionMasterModel): Promise<void> {
    var path = `/appointmentrestrictionmasters/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/appointmentrestrictionmasters", filter, selector, skipDeleted);
  }
}
