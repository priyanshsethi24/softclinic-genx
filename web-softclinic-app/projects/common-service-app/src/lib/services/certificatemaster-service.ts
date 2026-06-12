import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { certificateMasterData } from '../models/certificate-model';
import { CommonModuleRestService } from './base/common-module-rest-service';

@Injectable()
export class CertificatemasterService extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    //for display List
    getCertificateTemplateMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<certificateMasterData>> {
        let url = `/CertificateTemplateMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<certificateMasterData>(url);
    }

    update(entity: certificateMasterData): Promise<void> {
        var path = `/CertificateTemplateMaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: certificateMasterData): Promise<void> {
        var path = `/CertificateTemplateMaster/`;
        return this.post(path, entity);
    }

    certificateReportcreate(entity: certificateMasterData): Promise<void> {
        var path = `/CertificateTemplateReport/createreport`;
        return this.post(path, entity);
    }

    getCertificateReports(filter: Filter, selectedId: string = ''): Promise<HttpResponse<certificateMasterData>> {
        let url = `/CertificateTemplateReport?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<certificateMasterData>(url);
    }

    remove(id: string) {
        var path = `/CertificateTemplateMaster/${id}`;
        return this.delete(path, null);
    }

    getCertificate(id: string): Promise<certificateMasterData> {
        let url = `/CertificateTemplateMaster/${id}`;
        return super.get<certificateMasterData>(url);
    }

    getCertificateName(type: string): Promise<certificateMasterData> {
        let url = `/CertificateTemplateMaster/getbycertificatetype?certificateType=` + type;
        return super.get<certificateMasterData>(url);
    }

    getCertificateData(patientId: string, certificateType: string, certificateName: string, patientType: string, visitNumberId: string): Promise<HttpResponse<certificateMasterData>> {
        let url = `/CertificateTemplateMaster/getpatientdata?patientId=` + patientId + `&certificateType=` + certificateType + `&certificateName=` + certificateName + `&patientType=` + patientType + `&visitNumberId=` + visitNumberId;
        return super.getResponse<certificateMasterData>(url);
    }


}