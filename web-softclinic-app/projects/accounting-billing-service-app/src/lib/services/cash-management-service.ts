import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { CashManagementModel } from '../models/cash-management-model';

@Injectable()
export class CashManagementService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAllCashManagement(cashManagementRequest: CashManagementModel): Promise<HttpResponse<any>> {
        let url = `/invoicemaster/getAllCashManagementData`;
        return super.POST<any>(url, cashManagementRequest);
    }

    getCashManagementUserWise(cashManagementRequest: CashManagementModel): Promise<HttpResponse<any>> {
        let url = `/invoicemaster/getCashManagementUserWiseData`;
        return super.POST<any>(url, cashManagementRequest);
    }

    getOperatorWiseSummary(
        facilityId: string,
        fromDate: string,
        toDate: string,
        filter: any,
        userId?: string
    ): Promise<any> {
        const filterObj = {
            Page: (filter?.page || 1).toString(),
            PerPage: (filter?.perPage || 10).toString(),
            OrderBy: filter?.orderBy || "Id",
            Direction: filter?.direction || "desc",
        };
        let url = `/OperatorWiseSummary/getOperatorWiseSummary?facilityId=${facilityId}&fromDate=${fromDate}&toDate=${toDate}&filter=${encodeURIComponent(JSON.stringify(filterObj))}`;
        if (userId) {
            url += `&userId=${userId}`;
        }
        return super.getResponse<any>(url);
    }

    getOperatorWiseSummaryDetail(
        facilityId: string,
        fromDate: string,
        toDate: string,
        filter: any,
        userId?: string
    ): Promise<any> {
        const filterObj = {
            Page: (filter?.page || 1).toString(),
            PerPage: (filter?.perPage || 10).toString(),
            OrderBy: filter?.orderBy || "invoiceDate",
            Direction: filter?.direction || "desc",
        };
        let url = `/OperatorWiseSummary/getOperatorWiseSummaryDetail?facilityId=${facilityId}&fromDate=${fromDate}&toDate=${toDate}&filter=${encodeURIComponent(JSON.stringify(filterObj))}`;
        if (userId) {
            url += `&userId=${userId}`;
        }
        return super.getResponse<any>(url);
    }
}
