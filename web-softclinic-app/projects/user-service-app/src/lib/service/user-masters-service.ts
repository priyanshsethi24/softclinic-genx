import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { UserRestService } from './base/user-rest-service';
import { ChangeUserPassword, UserMastersModel } from '../model/user-masters-model';
import { ChangePasswordModel } from '../model/change-password-model';
import { PasswordSettingModel } from '../model/password-setting-model';
import { ForgotPasswordModel } from '../model/forgot-password-model';
import { ResetPasswordModel } from '../model/reset-password-model';
@Injectable()
export class UserMastersService extends UserRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getUsers(filter: Filter, selectedId: string = ""): Promise<HttpResponse<UserMastersModel>> {
    let url = `/users?roleId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<UserMastersModel>(url);
  }
  getRoleUsers(filter: Filter, selectedId: string = ""): Promise<HttpResponse<UserMastersModel>> {
    let url = `/Roles/getusers?roleId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<UserMastersModel>(url);
  }
  getadmin(): Promise<void> {
    var path = `/users/IsAdmin`;
    return this.get(path);
  }
  getUser(id: string): Promise<UserMastersModel> {
    let url = `/users/${id}`;
    return super.get<UserMastersModel>(url);
  }
  GetPasswordSetting(): Promise<PasswordSettingModel> {
    let url = `/PasswordSetting`;
    return super.get<PasswordSettingModel>(url);
  }
  remove(id: string) {
    var path = `/users/${id}`;
    return this.delete(path, null);
  }
  update(entity: UserMastersModel): Promise<void> {
    var path = `/users/${entity.id}`;
    return this.put(path, entity);
  }
  updatePasswordSetting(entity: PasswordSettingModel): Promise<void> {
    var path = `/PasswordSetting/`;
    return this.post(path, entity);
  }

  create(entity: UserMastersModel): Promise<UserMastersModel> {
    var path = `/users/`;
    return this.post(path, entity);
  }
  getrolelist(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(`${/users/}getroles`);
  }
  ChangePassowrd(entity: ChangePasswordModel): Promise<void> {
    var path = `/PasswordSetting/ChangePassword`;
    return this.put(path, entity);
  }
  getproviderlist(): Promise<CommonDropdownModel[]> {
    return super.get<CommonDropdownModel[]>(`${/users/}getprovider`);
  }
  updatePassword(entity: ChangeUserPassword): Promise<void> {
    var path = `/users/ChangePassword`;
    return this.put(path, entity);
  }
  ForgotPassword(entity: ForgotPasswordModel): Promise<void> {
    var path = `/token/ForgotPassword`;
    return this.post(path, entity);
  }
  IsValidToken(token: string): Promise<boolean> {
    let url = `/token/IsValidToken?Token=${token}`;

    return super.get<boolean>(url);
  }

  ResetPassword(entity: ResetPasswordModel): Promise<void> {
    var path = `/token/ResetPassword`;
    return this.post(path, entity);
  }
}
