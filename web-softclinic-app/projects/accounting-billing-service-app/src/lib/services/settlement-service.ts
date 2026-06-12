import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    CustomFilterModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { SettlementModel } from '../models/settlement-model';
import { InvoiceMaster } from '../models/invoice-master';

@Injectable()
export class SettlementService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getsettlements(filter: Filter, selectedId: string = ''): Promise<HttpResponse<SettlementModel>> {
        let url = `/settlement?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<SettlementModel>(url);
    }

    // getsettlementbyinvoice(
    //     patientid: string
    // ): Promise<SettlementModel> {
    //     let url = `/invoicemaster/${patientid}`;
    //     return super.get<SettlementModel>(url);
    // }
    getsettlement(
        appointmentId: string
    ): Promise<SettlementModel> {
        let url = `/settlementmaster/${appointmentId}`;
        return super.get<SettlementModel>(url);
    }
    remove(id: string) {
        var path = `/settlementmaster/${id}`;
        return this.delete(path, null);
    }
    update(entity: SettlementModel): Promise<void> {
        var path = `/settlementmaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: SettlementModel): Promise<void> {
        var path = `/settlementmaster/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/settlementmasters", filter, selector, skipDeleted);
    }

    getsettlementbyinvoice(appointmentId: string): Promise<InvoiceMaster[]> {
        let url = `/invoicemaster/getsettlementbyinvoice?appointmentId=${appointmentId}`;
        return super.get<InvoiceMaster[]>(url);
    }

    getsettlementbySettlement(settlementId: string): Promise<any[]> {
        let url = `/invoicemaster/getsettlementbysettlement?settlementId=${settlementId}`;
        return super.get<any>(url);
    }

    getsettlementinvoicelist(appointmentId: string): Promise<any> {
        let url = `/settlementmaster/getsettlementbyinvoice?appointmentId=${appointmentId}`;
        return super.get<any>(url);
    }
    getinvoiceitem(id: string): Promise<InvoiceMaster> {
        let url = `/invoicemaster/${id}`;
        return super.get<InvoiceMaster>(url);
    }

    getInviceCreatedOrNot(patientId: string, appointmentId: string): Promise<InvoiceMaster[]> {
        let url = `/invoicemaster/getInviceCreatedOrNot?patientId=` + patientId + `&appointmentId=${appointmentId}`;
        return super.get<InvoiceMaster[]>(url);
    }
}
