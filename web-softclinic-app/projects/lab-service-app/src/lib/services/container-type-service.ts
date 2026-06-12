import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    CustomFilterModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { LabRestService } from './base/lab-rest-service';
import { ContainerTypeModel } from '../models/container-type-model';
@Injectable()
export class ContainerTypeService extends LabRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    gecontainertypes(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",
        selectedType: string = ""
    ): Promise<HttpResponse<ContainerTypeModel>> {

        let url =
            `/containertype?selectedId=` +
            selectedId +
            `&selectedType=` +
            selectedType +
            `&status=` +
            selectedStatus +
            `&` +
            filter.getQueryString();
        return super.getResponse<ContainerTypeModel>(url);
    }
    getcontainertype(
        id: string
    ): Promise<ContainerTypeModel> {
        let url = `/containertype/${id}`;
        return super.get<ContainerTypeModel>(url);
    }
    remove(id: string) {
        var path = `/containertype/${id}`;
        return this.delete(path, null);
    }
    update(entity: ContainerTypeModel): Promise<void> {
        var path = `/containertype/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ContainerTypeModel): Promise<void> {
        var path = `/containertype/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/containertypes", filter, selector, skipDeleted);
    }
}
