import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, CommonDropdownModel, ResourceTranslationService } from 'pck-general-components';
import { ManufacturervendorModel } from '../models/manufacturervendor-model';

@Injectable()
export class ManufacturevendorsService extends InventoryRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getManufacturervendors(
        filter: Filter,
        selectedId: string = "",
        selectedvendorType: string = ""
    ): Promise<HttpResponse<ManufacturervendorModel>> {
        let url = `/Manufacturervendor?selectedId=` + selectedId +
            `&selectedvendorType=` +
            selectedvendorType + `&` + filter.getQueryString();
        return super.getResponse<ManufacturervendorModel>(url);
    }
    getManufacturervendor(id: string): Promise<ManufacturervendorModel> {
        let url = `/Manufacturervendor/${id}`;
        return super.get<ManufacturervendorModel>(url);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/manufacturervendors", filter, selector, skipDeleted);
    }

    remove(id: string) {
        var path = `/Manufacturervendor/${id}`;
        return this.delete(path, null);
    }
    update(entity: ManufacturervendorModel): Promise<void> {
        var path = `/Manufacturervendor/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ManufacturervendorModel): Promise<void> {
        var path = `/Manufacturervendor/`;
        return this.post(path, entity);
    }

    getaccountcode(): Promise<CommonDropdownModel[]> {
        var url = `/Manufacturervendor/accountcode`;
        return super.get<CommonDropdownModel[]>(url);
    }
}
