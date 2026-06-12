import { Injectable, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import {
  CommonDropdownModel,
  Filter,
  ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService, PublicRestService } from "pck-api";

import { DoctorNotificationModel } from "../Modal/Notification";
import { Observable } from "rxjs";
import { retry } from "rxjs/operators";
import { DefaultTemplateModel } from "../Modal/default-template-model";
import { UserPreferencessModel } from "../Modal/user-preferencess-model";

@Injectable()
export class SharedService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    public translationService: ResourceTranslationService
  ) {
    super(http);
  }

  kikedout: boolean = false;
  getsubscriptionData(id: string): Promise<any> {
    let url =
      this.environmentData.licenseServiceUrl +
      `/subscription/getsubscriptionkey?subscriptionKey=` +
      id;
    return super.get<any>(url);
  }

  getCityList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.licenseServiceODataUrl,
      "/cities",
      filter,
      selector,
      skipDeleted
    );
  }

  getStateList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.licenseServiceODataUrl,
      "/states",
      filter,
      selector,
      skipDeleted
    );
  }

  updatesubscription(subscriptiondetail: string): Promise<void> {
    let url =
      this.environmentData.licenseServiceUrl +
      `/subscription/updatesubscription`;
    return this.post(url, subscriptiondetail);
  }
  getPatientListDistinct(patientIds: string[]): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      "/PatientRegistration/getencpatientlistbyids?filter=" +
      patientIds.toString();
    return super.get<any>(url);
  }
  geConsultingDoctorList(): Promise<any> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=DOCTOR`;
    return super.get<any>(url);
  }
  fetch_Enum_From_PatientService(enumType: string): Promise<any> {
    var url =
      this.environmentData.patientServiceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  sendWebToken(entity: DoctorNotificationModel): Promise<void> {
    let url =
      this.environmentData.notificationserviceUrl +
      `/providerpushnotification/`;
    return this.post(url, entity);
  }
  getUserNotification(filter: Filter, selectedId: string = ""): Promise<any> {
    let url =
      this.environmentData.notificationserviceUrl +
      `/PushNotificationRequest?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.get<any>(url);
  }
  deleteNotification(allIds): Promise<void> {
    var path =
      this.environmentData.notificationserviceUrl +
      `/PushNotificationRequest/deletePushNotification`;
    return this.delete(path, JSON.stringify(allIds));
  }

  getUserDetail(data): Observable<any> {
    let url = this.environmentData.UserServiceUrl + `/token/getinternaltoken`;
    return this.http.post<any>(url, data).pipe(retry(0));
  }
  saveTemplate(entity: DefaultTemplateModel): Promise<void> {
    let path = this.environmentData.commonServiceUrl + `/defaulttemplates/`;
    return super.post(path, entity);
  }

  saveAsTemplate(entity: DefaultTemplateModel): Promise<void> {
    let path = this.environmentData.commonServiceUrl + `/defaulttemplates/`;
    return super.post(path, entity);
  }

  getDefaultTemplate(moduleName: string): Promise<DefaultTemplateModel> {
    let path =
      this.environmentData.commonServiceUrl + `/defaulttemplates/${moduleName}`;
    return super.get<DefaultTemplateModel>(path);
  }
  getfacilitylist(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted
    );
  }
  getDepartmentList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/departments",
      filter,
      selector,
      skipDeleted
    );
  }
  getClinicList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted
    );
  }

  getClinicRC(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/resourcecalendars",
      filter,
      selector,
      skipDeleted
    );
  }
  getSystemSetting(userid: string): Promise<any> {
    var url =
      this.environmentData.UserServiceUrl +
      `/userpreferences/findbymodname?id=` +
      userid;
    return super.get<any>(url);
  }
  update(entity: UserPreferencessModel): Promise<void> {
    var url =
      this.environmentData.UserServiceUrl + `/userpreferences/${entity.id}`;
    return this.put(url, entity);
  }
  create(entity: UserPreferencessModel): Promise<any> {
    var url = this.environmentData.UserServiceUrl + `/userpreferences/`;
    return this.post<any>(url, entity);
  }
  getrolelist(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(
      this.environmentData.UserServiceUrl + `/users/getroles`
    );
  }

  getUsers(filter: Filter, selectedId: string = ""): Promise<any> {
    let url =
      this.environmentData.UserServiceUrl +
      `/users?selectedId=` +
      selectedId +
      `&` +
      filter.getQueryString();
    return super.getResponse<any>(url);
  }

  getUser(id: string): Promise<any> {
    let url = this.environmentData.UserServiceUrl + `/users/${id}`;
    return super.get<any>(url);
  }

  getLocationListExpan(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      "/locations",
      filter,
      selector,
      skipDeleted,
      expand
    );
  }
  getFacilityList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.commonServiceODataUrl,
      "/facilities",
      filter,
      selector,
      skipDeleted
    );
  }
  getStoreList(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.InventoryServiceODataUrl,
      "/storemasters",
      filter,
      selector,
      skipDeleted
    );
  }

  getDoctoreList(id: string): Promise<any> {
    let url =
      this.environmentData.cpoeServiceUrl + `/Clinics/GetDoctorName?id=` + id;
    return super.get<any>(url);
  }

  getClinicId(
    filter: string,
    selector: string,
    skipDeleted = true
  ): Promise<any> {
    return super.FETCH_ODATA(
      this.environmentData.cpoeServiceODataUrl,
      "/resourcecalendars",
      filter,
      selector,
      skipDeleted
    );
  }

  getSubModuleRightsByModuleIds(id: string, moduleIds: string[]): Promise<any> {
    const formattedModuleIds = moduleIds.join(",");
    var url =
      this.environmentData.UserServiceUrl +
      `/users/userSubModuleRights/${id}/${formattedModuleIds}`;
    return super.get<any>(url);
  }

  getBedDetails(
    filter: string,
    selector: string,
    skipDeleted = true,
    expand?: string
  ): Promise<any> {
    const url = this.odataUrl(this.environmentData.ipdServiceODataUrl + '/bedslist');
    return this.post<any>(url, {
      filter: filter || null,
      selector: selector || 'displayname,id,name',
      skipDeleted: skipDeleted,
      expand: expand || null,
      topRecord: 1000
    });
  }

  getAssetDetailsbyids(id: string, baseUrl): Promise<any> {
    var path = `${this.environmentData.assetServiceUrl}/Asset/getAssetDetails?selectedId=${id}&baseUrl=${baseUrl}`;
    return super.get<any>(path);
  }

  ceateComplain(tenantId: string, payload): Promise<any> {
    var path = `${this.environmentData.maintenanceManagementServiceUrl}/Complaint/MobileCreate/${tenantId}`;
    return this.post<any>(path, payload);
  }

  getComplainCategory(): Promise<any> {
    var path = `${this.environmentData.maintenanceManagementServiceUrl}/General/enumsbytype/ComplaintCategory`;
    return super.get<any>(path);
  }
}