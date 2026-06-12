import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { DoctorShareRewardModel } from '../models/doctor-share-reward-model';

@Injectable()
export class DoctorShareRewardService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getdoctorShareReward(
        id: string
    ): Promise<DoctorShareRewardModel> {
        let url = `/DoctorShareRewardMaster/${id}`;
        return super.get<DoctorShareRewardModel>(url);
    }

    getdoctorShareRewards(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DoctorShareRewardModel>> {
        let url = `/DoctorShareRewardMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DoctorShareRewardModel>(url);
    }

    create(entity: DoctorShareRewardModel): Promise<any> {
        var path = `/DoctorShareRewardMaster/`;
        return this.post(path, entity);
    }
    update(entity: DoctorShareRewardModel): Promise<void> {
        var path = `/DoctorShareRewardMaster/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/DoctorShareRewardMaster/${id}`;
        return this.delete(path, null);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/doctorShareRewardMasters", filter, selector, skipDeleted);
    }

    getDoctorDetailsBasedOnService(serviceId: string, organizationId: string) {
        let url = `/DoctorShareRewardMaster/getDoctorShareBasedOnServiceId?serviceId=${serviceId}`;
        if (organizationId)
            url += `&organizaionId=${organizationId}`
        return super.get<any>(url);
    }

    doctorPostingFromInvoice(date: string, visitTypeId): Promise<any> {
        var path = `/DoctorAccountingTransaction/doctorPostingFromInvoice?VisitTypeId=${visitTypeId}&date=${date}`;
        return this.post(path, null);
    }
}
