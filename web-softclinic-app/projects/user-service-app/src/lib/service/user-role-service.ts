import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { UserRestService } from './base/user-rest-service';
import { UserRoleModel, ModuleRoleRightDTOs, AdvModuleRoleRightDTOs } from '../model/user-role-model';
import { UserMastersModel } from '../model/user-masters-model';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class UserRoleService extends UserRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    public roleIdsSubject = new BehaviorSubject<any>(null);

    getFilterUrl(): string {
        return this.environmentData.commonServiceUrl + `/roles/getuserrole?name={value}`;
    }
    getUserroles(filter: Filter, selectedId: string = ''): Promise<HttpResponse<UserRoleModel>> {
        let url = `/roles?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<UserRoleModel>(url);
    }
    getUserrole(id: string): Promise<UserRoleModel> {
        let url = `/roles/${id}`;
        return super.get<UserRoleModel>(url);
    }

    getRoleById(id: string): Promise<UserRoleModel> {
        let url = `/roles/getRoleById/${id}`;
        return super.get<UserRoleModel>(url);
    }

    getmodulelist(): Promise<ModuleRoleRightDTOs[]> {
        return super.get<ModuleRoleRightDTOs[]>(`/roles/GetModule`);
    }

    getadvmodulelist(): Promise<AdvModuleRoleRightDTOs[]> {
        return super.get<AdvModuleRoleRightDTOs[]>(`/roles/GetAdvModule`);
    }

    remove(id: string) {
        var path = `/roles/${id}`;
        return this.delete(path, null);
    }
    update(entity: UserRoleModel): Promise<void> {
        var path = `/roles/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: UserRoleModel): Promise<void> {
        var path = `/roles/`;
        return this.post(path, entity);
    }
    getUsers(id: string): Promise<UserMastersModel[]> {
        let url = `/roles/getusers?id=` + id;
        return super.get<UserMastersModel[]>(url);
    }

    getRoleByIds(roleIds: string[]): Promise<any> {
        let url = `/roles/getByRoleIds?filter=` + roleIds.toString();
        return super.get<any>(url);
    }
}
