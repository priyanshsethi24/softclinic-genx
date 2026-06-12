import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CpoeRestService } from './base/cpoe-rest-service';
import { EnvironmentService } from 'pck-api';
import { AllergenmasterModel } from '../models/allergenmaster-model';
import { CommonDropdownModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { SoapNotesHistroyModel } from '../models/soap-notes-histroy-model';


@Injectable()
export class SoapNotesHistroyService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getSoapNotesHistory(
        id: string
    ): Promise<SoapNotesHistroyModel> {
        let url = `/SoapNotesHistory/${id}`;
        return super.get<SoapNotesHistroyModel>(url);
    }

    getSoapNotesHistorys(filter: Filter, selectedId: string = ''): Promise<HttpResponse<SoapNotesHistroyModel>> {
        let url = `/SoapNotesHistory?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<SoapNotesHistroyModel>(url);
    }
    getByPatientIdVisitNumberId(pId: string, appointmentId: string): Promise<SoapNotesHistroyModel> {
        let url = `/SoapNotesHistory/getbypatientIdvisitNumberId?pId=` + pId + `&appointmentId=` + appointmentId;
        return super.get<SoapNotesHistroyModel>(url);
    }

    create(entity: SoapNotesHistroyModel): Promise<any> {
        var path = `/SoapNotesHistory/`;
        return this.post(path, entity);
    }
    update(entity: SoapNotesHistroyModel): Promise<void> {
        var path = `/SoapNotesHistory/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/SoapNotesHistory/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/SoapNotesHistorys", filter, selector, skipDeleted);
    }

    getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<SoapNotesHistroyModel> {
        let url = `/SoapNotesHistory/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<SoapNotesHistroyModel>(url);
    }
}
