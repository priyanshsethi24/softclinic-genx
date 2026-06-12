import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { BillAdjustment } from '../models/bill-adjustment-model';


@Injectable()
export class BillAdjustmentService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDeposits(filter: Filter, selectedId: string = ''): Promise<HttpResponse<BillAdjustment>> {
        let url = `/BillAdjustment?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<BillAdjustment>(url);
    }

    getDeposit(id: string): Promise<BillAdjustment> {
        let url = `/BillAdjustment/${id}`;
        return super.get<BillAdjustment>(url);
    }

    remove(id: string) {
        var path = `/BillAdjustment/${id}`;
        return this.delete(path, null);
    }

    update(entity: BillAdjustment): Promise<void> {
        var path = `/BillAdjustment/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: BillAdjustment): Promise<any> {
        var path = `/BillAdjustment/`;
        return this.post(path, entity);
    }

    getbyPatientIdAppointmentIdForAdjustment(patientId: string, appointmentId: string): Promise<any> {
        var path = `/BillAdjustment/getbyPatientIdAppointmentId?patientId=` + patientId + `&appointmentId=${appointmentId}`;
        return this.get<any>(path);
    }

    getOverviewByPatientIdAppointmentId(patientId: string, appointmentId: string): Promise<any> {
        const path = `/BillAdjustment/getOverview?patientId=${patientId}&appointmentId=${appointmentId}`;
        return this.get<any>(path);
    }

    saveAllServicesInPreInvoice(entity: any): Promise<void> {
        var path = `/PreInvoice/AddMultiplePreInvoice`;
        return this.post(path, entity);
    }

    getgetAutoChargeServiceDetails(facilityId: string): Promise<any> {
        let url = `/autoChargeMaster/getAutoChargeMasterByFacilityId?facilityId=` + facilityId;
        return super.get<any>(url);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/billAdjustments", filter, selector, skipDeleted);
    }
}
