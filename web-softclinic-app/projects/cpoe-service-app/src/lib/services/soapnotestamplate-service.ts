import { HttpClient, HttpResponse } from '@angular/common/http';
import { CpoeRestService } from './base/cpoe-rest-service';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, CommonDropdownModel, ResourceTranslationService } from 'pck-general-components';
import { SoapnotestamplateModel } from '../models/soapnotestamplate-model';
import { PatientConsultationSoapNotesSeqs } from 'pck-general-components/lib/models/patient-consultation-soap-notes-model';

@Injectable()
export class SoapnotestamplateService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getSoapnotestamplates(filter: Filter, selectedId: string = ''): Promise<HttpResponse<SoapnotestamplateModel>> {
        let url = `/soapnotestamplate?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<SoapnotestamplateModel>(url);
    }

    getSoapnotestamplate(id: string): Promise<SoapnotestamplateModel> {
        let url = `/soapnotestamplate/${id}`;
        return super.get<SoapnotestamplateModel>(url);
    }

    remove(id: string) {
        var path = `/soapnotestamplate/${id}`;
        return this.delete(path, null);
    }

    update(entity: SoapnotestamplateModel): Promise<void> {
        var path = `/soapnotestamplate/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: SoapnotestamplateModel): Promise<void> {
        var path = `/soapnotestamplate/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/soapnotestamplate", filter, selector, skipDeleted);
    }

    TemplateList(): Promise<CommonDropdownModel[]> {
        let url = `/soapnotestamplate/quelist`;
        // Backend GetQuestionaryTemplate projects only { Id, Name } and gc-mat-select
        // silently rewrites title="name" → "displayName" — populate displayName here
        // so the dropdown renders the template name instead of the UUID fallback.
        return super.get<CommonDropdownModel[]>(url).then(list =>
            (list ?? []).map(x => ({ ...x, displayName: x.displayName ?? x.name }))
        );
    }
    getbytemplateid(id: string, patientId: string, appointmentId: string): Promise<SoapnotestamplateModel> {
        let url = `/soapnotestamplate/getbytemplateid?id=` + id + `&patientId=` + patientId + `&appointmentId=` + appointmentId;
        return super.get<SoapnotestamplateModel>(url);
    }
    getroundnotebycode(code: string, visitNumberId: string, templateId: string): Promise<SoapnotestamplateModel> {
        let url = `/PatientConsultationSoapNotesSeq/getroundnotebycode?code=` + code + `&visitNumberId=` + visitNumberId + `&templateId=` + templateId;
        return super.get<SoapnotestamplateModel>(url);
    }
    getSoapNoteTenantMaster(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.cpoeServiceODataUrl, "/SoapNotesTenants", filter, selector, skipDeleted);
    }

    getSoapNoteByPatient(patientId: string, soapNoteType: string): Promise<any> {
        let url = `/PatientConsultationSoapNotesSeq/getSoapNotebyPatient?patientId=` + patientId + `&soapNoteType=` + soapNoteType;
        return super.get<any>(url);
    }
}


