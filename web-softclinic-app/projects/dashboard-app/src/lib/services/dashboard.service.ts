import { Injectable, Inject } from "@angular/core";
import { DashboardModuleRestService } from "./base/dashboard-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { DashboardModel } from '../model/dashboard-model';
import { CustomFilterModel, ResourceTranslationService } from 'pck-general-components';
import { fromJSDate } from '@ng-bootstrap/ng-bootstrap/datepicker/ngb-calendar';

@Injectable()
export class DashboardService extends DashboardModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getsaleswidgetdata(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/getsaleswidgetdata`;
    return super.getResponse<DashboardModel>(url);
  }

  public getCardFourSquare(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/getcardfoursquarewidgetdata`;
    return super.getResponse<DashboardModel>(url);
  }

  public getLinelist(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/getlinewigetdata`;
    return super.getResponse<DashboardModel>(url);
  }
  public getPielist(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/getpiewigetdata`;
    return super.getResponse<DashboardModel>(url);
  }
  public getColumnlist(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/getcolumnwigetdata`;
    return super.getResponse<DashboardModel>(url);
  }
  public getMixedlist(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/getmixedwigetdata`;
    return super.getResponse<DashboardModel>(url);
  }
  public getPolorlist(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/getpolorareawigetdata`;
    return super.getResponse<DashboardModel>(url);
  }
  public getTasklist(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/gettasklistwigetdata`;
    return super.getResponse<DashboardModel>(url);
  }

  public getTimelist(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/gettimelinewigetdata`;
    return super.getResponse<DashboardModel>(url);
  }

  public getChatlist(): Promise<HttpResponse<DashboardModel>> {
    let url = `/dashboards/getchatboxwigetdata`;
    return super.getResponse<DashboardModel>(url);
  }
  public getAlllist(): Promise<DashboardModel[]> {
    let url = `/dashboards/getallwidgetdata`;
    return super.get<DashboardModel[]>(url);
  }


  getFacilities(): Promise<any[]> {
    const url = `/Facilitys/getGetTenantFacility`;
    return super.get<any[]>(url);
  }




}
