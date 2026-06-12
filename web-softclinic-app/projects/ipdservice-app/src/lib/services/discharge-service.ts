import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';
import { Discharge } from '../models/discharge-model';
@Injectable()
export class DischargeService extends IpdRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDischarges(filter: Filter, selectedId: string = '',
        admissionStatus: string = "",
        facilityId: string = '',
        wardId: string = '',
        consultantId: string = '',
        fromDate: string = '',
        toDate: string = '',
    ): Promise<HttpResponse<Discharge>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }
        let url =
            `/discharge?selectedId=` +
            selectedId +
            `&admissionStatus=` + admissionStatus +
            `&facilityId=` + facilityId +
            `&admittingConsultantId=` + consultantId +
            `&wardId=` + wardId +
            `&fromdate=` + fromDate +
            `&todate=` + toDate +
            `&` + filter.getQueryString();
        return super.getResponse<Discharge>(url);
    }

    getDischargeById(id: string): Promise<Discharge> {
        let url = `/discharge/${id}`;
        return super.get<Discharge>(url);
    }

    remove(id: string) {
        var path = `/discharge/${id}`;
        return this.delete(path, null);
    }

    update(entity: Discharge): Promise<void> {
        var path = `/discharge/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: Discharge): Promise<void> {
        var path = `/discharge/`;
        return this.post(path, entity);

    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/directadmission", filter, selector, skipDeleted);
    }

    getAdmittedPatientList(): Promise<Discharge> {
        let url = `/discharge/getAdmittedPatientList`;
        return super.get<Discharge>(url);
    }

}