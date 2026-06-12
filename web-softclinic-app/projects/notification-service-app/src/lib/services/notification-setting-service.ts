import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { NotificationRestService } from './base/notification-rest-service';
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { NotificationSettingModel } from '../models/notification-setting-model';

@Injectable()
export class NotificationSettingService extends NotificationRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getNotificationSettings(): Promise<HttpResponse<NotificationSettingModel>> {
        let url = `/notificationsetting/`;
        return super.getResponse<NotificationSettingModel>(url);
    }

    // getNotificationSetting(id: string): Promise<NotificationSettingModel> {
    //     let url = `/notificationsetting/${id}`;
    //     return super.get<NotificationSettingModel>(url);
    // }

    getNotificationSetting(strmodname: string): Promise<NotificationSettingModel> {
        let url = `/notificationsetting/findbymodname?filter=` + strmodname + ``;
        return super.get<NotificationSettingModel>(url);
    }

    remove(id: string) {
        var path = `/notificationsetting/${id}`;
        return this.delete(path, null);
    }

    update(entity: NotificationSettingModel): Promise<void> {
        var path = `/notificationsetting/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: NotificationSettingModel): Promise<void> {
        var path = `/notificationsetting/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/notificationsettings", filter, selector, skipDeleted);
    }
}
