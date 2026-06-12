import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    CommonDropdownModel,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { AccountingBillingRestService } from './base/accounting-billing-rest-service';
import { DepositModel } from '../models/deposit-model';
import { generatePdfModel } from '../models/generatePdf-model';

@Injectable()
export class DepositService extends AccountingBillingRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDeposits(filter: Filter, selectedId: string = ''): Promise<HttpResponse<DepositModel>> {
        let url = `/deposit?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<DepositModel>(url);
    }

    getDeposit(id: string): Promise<DepositModel> {
        let url = `/deposit/${id}`;
        return super.get<DepositModel>(url);
    }

    remove(id: string) {
        var path = `/deposit/${id}`;
        return this.delete(path, null);
    }

    update(entity: DepositModel): Promise<void> {
        var path = `/deposit/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: DepositModel): Promise<any> {
        var path = `/deposit/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/deposits", filter, selector, skipDeleted);
    }

    pdfGenerate(entity: generatePdfModel): Promise<any> {
        var url = `/deposit/generatePDF`;
        return this.post(url, entity);
    }

    getDepositPaymentDetails(appointmentId: string): Promise<any> {
        let url = `/deposit/getDepositByAppointment?appointmentId=` + appointmentId;
        return super.get<any>(url);
    }

    getDepositPaymentDetailsByPatient(patientId: string, appointmentId: string): Promise<any> {
        let url = `/deposit/getRemainingDepositAmount?patientId=` + patientId + `&appointmentId=` + appointmentId;
        return super.get<any>(url);
    }


    // getDepositOs(filter: Filter, fromDate: string, toDate: string, visitType: string, selectedId: string, patientId: string): Promise<HttpResponse<any>> {
    //     if (fromDate != '') {
    //         fromDate = new Date(fromDate).toDateString();
    //     }
    //     if (toDate != '') {
    //         toDate = new Date(toDate).toDateString();
    //     }
    //     console.log("fromDateServiceWali", fromDate)
    //     console.log("toDateServiceWali", toDate)
    //     let url = `/deposit/getdepositreportfile?selectedId=` + selectedId + `&patientId=` + patientId + `&visitType=` + visitType + `&fromDate=` + fromDate + `&toDate=` + toDate + `&` + filter.getQueryString();
    //     return super.getResponse<any>(url);
    // }

    getDepositOs(
        filter: Filter,
        fromDate: string,
        toDate: string,
        visitType: string,
        filterType: string
    ): Promise<any> {
        const queryString = `${filter.getQueryString()}&visitType=${visitType}&fromDate=${fromDate}&toDate=${toDate}&filterType=${filterType}`;
        const url = `/Deposit/getDepositReportDetails?${queryString}`;
        return super.getResponse<any>(url);
    }
}
