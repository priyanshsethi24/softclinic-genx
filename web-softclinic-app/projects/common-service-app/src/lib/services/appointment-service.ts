import { AppointmentModel } from "../models/appointment-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import {
  Filter,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";

@Injectable()
export class AppointmentService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getAppointments(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<AppointmentModel>> {
    let url =
      `/appointments?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<AppointmentModel>(url);
  }
  getAppointment(id: string): Promise<AppointmentModel> {
    let url = `/appointments/${id}`;
    return super.get<AppointmentModel>(url);
  }

  remove(id: string) {
    var path = `/appointments/${id}`;
    return this.delete(path, null);
  }
  update(entity: AppointmentModel): Promise<void> {
    var path = `/appointments/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: AppointmentModel): Promise<void> {
    var path = `/appointments/`;
    return this.post(path, entity);
  }
  getdoctorlist(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(`/appointments/getdoctor`);
  }


  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/appointments", filter, selector, skipDeleted);
  }
}
