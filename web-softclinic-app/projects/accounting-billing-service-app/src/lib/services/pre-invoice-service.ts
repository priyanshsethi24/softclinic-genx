import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';

@Injectable()
export class PreInvoiceService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    // getDeposits(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DepositModel>> {
    //     let url = `/preInvoice?selectedId=` + selectedId + `&` + filter.getQueryString();
    //     return super.getResponse<DepositModel>(url);
    // }

    // getDeposit(id: string): Promise<DepositModel> {
    //     let url = `/preInvoice/${id}`;
    //     return super.get<DepositModel>(url);
    // }

    remove(id: string) {
        var path = `/preInvoice/${id}`;
        return this.delete(path, null);
    }

    update(entity: any): Promise<void> {
        var path = `/preInvoice/${entity.id}`;
        return this.put(path, entity);
    }

    // create(entity: DepositModel): Promise<any> {
    //     var path = `/preInvoice/`;
    //     return this.post(path, entity);
    // }

    // fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    //     return super.fetch_Odata("/preInvoice", filter, selector, skipDeleted);
    // }

    getPreInvoiceByPatientIdAppointmentId(patientId: string, appointmentId: string, packageId: string = ''): Promise<any> {
        let url = `/preInvoice/getByPatientIdAppointmentId?patientId=` + patientId + `&appointmentId=` + appointmentId + `&packageId=` + packageId;
        return super.get<any>(url);
    }

    updateMultiplePreinviceData(entity: any[]): Promise<void> {
        var path = `/preInvoice/updatePreInvoiceData`;
        return this.put(path, entity);
    }
}
