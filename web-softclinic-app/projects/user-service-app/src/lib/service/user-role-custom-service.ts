import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { UserRoleCustomModel } from '../model/user-role-custom-model';
import { UserRestService } from './base/user-rest-service';

@Injectable()
export class UserRoleCustomService extends UserRestService {
    getUserrolescustom(filter: Filter, selectedId: string) {
        throw new Error('Method not implemented.');
    }

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }


    getUsers(filter: Filter, selectedId: string = ""): Promise<HttpResponse<UserRoleCustomModel>> {
        let url = `/users?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<UserRoleCustomModel>(url);
    }

    getFilterUrl(): string {
        return this.environmentData.commonServiceUrl + `/roles/getuserrole?name={value}`;
    }
    getUserroles(filter: Filter, selectedId: string = ''): Promise<HttpResponse<UserRoleCustomModel>> {
        let url = `/roles?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<UserRoleCustomModel>(url);
    }
    getUserrole(id: string): Promise<UserRoleCustomModel> {
        let url = `/roles/${id}`;
        return super.get<UserRoleCustomModel>(url);
    }


    remove(id: string) {
        var path = `/roles/${id}`;
        return this.delete(path, null);
    }
    update(entity: UserRoleCustomModel): Promise<void> {
        var path = `/roles/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: UserRoleCustomModel): Promise<void> {
        var path = `/roles/`;
        return this.post(path, entity);
    }

}
