import { LabintegrationRestService } from './base/labintegration-rest-service';
import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    CustomFilterModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { hlsevensplitModel } from '../models/hlsevensplit';

@Injectable()
export class HlsevensplitService extends LabintegrationRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getHlsevensplits(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",
        selectedType: string = ""
    ): Promise<HttpResponse<hlsevensplitModel>> {
        let url =
            `/devicecommunicationsetting?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&selectedType=` +
            selectedType +
            `&` +
            filter.getQueryString();
        return super.getResponse<hlsevensplitModel>(url);
    }

    getHlsevensplit(
        id: string
    ): Promise<hlsevensplitModel> {
        let url = `/devicecommunicationsetting/${id}`;
        return super.get<hlsevensplitModel>(url);
    }

    getSerialPorts(): Promise<CommonDropdownModel[]> {
        return super.get<CommonDropdownModel[]>(
            `${/devicecommunicationsetting/}getSerialPorts`
        );
    }

    remove(id: string) {
        var path = `/devicecommunicationsetting/${id}`;
        return this.delete(path, null);
    }
    update(entity: hlsevensplitModel): Promise<void> {
        var path = `/devicecommunicationsetting/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: hlsevensplitModel): Promise<void> {
        var path = `/devicecommunicationsetting/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/DeviceCommunicationSettings", filter, selector, skipDeleted);
    }
}
