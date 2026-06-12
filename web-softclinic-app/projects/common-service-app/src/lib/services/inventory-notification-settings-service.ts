import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { CommonModuleRestService } from './base/common-module-rest-service';
import { InventoryNotificationConfigurationModel } from '../models/inventory-notification-configuration-model';

@Injectable()
export class InventoryNotificationService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    update(entity: InventoryNotificationConfigurationModel): Promise<void> {
        var path = `/InventoryNotificationSettings/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: InventoryNotificationConfigurationModel): Promise<void> {
        var path = `/InventoryNotificationSettings/inventorynotification/`;
        return this.post(path, entity);
    }

    getInventoryConfiguration(id: string): Promise<InventoryNotificationConfigurationModel> {
        let url = `/InventoryNotificationSettings/${id}`;
        return super.get<InventoryNotificationConfigurationModel>(url);
    }



}