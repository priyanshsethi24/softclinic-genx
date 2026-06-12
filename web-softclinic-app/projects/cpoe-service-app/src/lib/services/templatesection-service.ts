
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { TemplatesectionModel } from '../models/templatesection-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class TemplatesectionService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAllTemplatesections(filter: Filter, selectedId: string = '', sectionType: string = '', soapType: string = '', sectiontypeContainer: string = ''): Promise<HttpResponse<TemplatesectionModel>> {
        let url = `/TemplateSection?selectedId=` + selectedId +
            `&sectionType=` + sectionType +
            `&soapType=` + soapType +
            `&sectiontypeContainer=` + sectiontypeContainer + `&` + filter.getQueryString();
        return super.getResponse<TemplatesectionModel>(url);
    }

    getTemplateSection(id: string): Promise<TemplatesectionModel> {
        let url = `/TemplateSection/${id}`;
        return super.get<TemplatesectionModel>(url);
    }

    remove(id: string) {
        var path = `/TemplateSection/${id}`;
        return this.delete(path, null);
    }

    update(entity: TemplatesectionModel): Promise<void> {
        var path = `/TemplateSection/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: TemplatesectionModel): Promise<void> {
        var path = `/TemplateSection/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/TemplateSections", filter, selector, skipDeleted);
    }
    public fetch_Enum(enumType: string): Promise<any> {
        return super.GET(`/general/enumsbytype/${enumType}`);
    }
    getbytemplatelistid(ids: string[], patientId: string, appointmentId: string): Promise<any[]> {
        let url = `/TemplateSection/getbytemplatelistid?ids=` + ids.toString() + `&patientId=` + patientId + `&appointmentId=` + appointmentId;
        return super.get<any[]>(url);
    }

    getbypatientIdAppointmentIds(ids: string[], patientId: string, appointmentId: string[]): Promise<TemplatesectionModel> {
        let url = `/TemplateSection/getbypatientIdAppointmentIds?ids=` + ids.toString() + `&patientId=` + patientId + `&appointmentId=` + appointmentId;
        return super.get<TemplatesectionModel>(url);
    }
}
