import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { StorageconditionModel } from '../models/storagecondition-model';

@Injectable()
export class StorageconditionService extends InventoryRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getStorageconditions(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<StorageconditionModel>> {
        let url =
            `/Storagecondition?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<StorageconditionModel>(url);
    }
    getStoragecondition(id: string): Promise<StorageconditionModel> {
        let url = `/Storagecondition/${id}`;
        return super.get<StorageconditionModel>(url);
    }

    remove(id: string) {
        var path = `/Storagecondition/${id}`;
        return this.delete(path, null);
    }
    update(entity: StorageconditionModel): Promise<void> {
        var path = `/Storagecondition/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: StorageconditionModel): Promise<void> {
        var path = `/Storagecondition/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/storageconditions", filter, selector, skipDeleted);
    }
}
