import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { CommonDropdownModel, Filter, ResourceTranslationService, } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { LabRestService } from './base/lab-rest-service';
import { Printstatus, RequisitionsModel, ResultEnryModel, sendDetails } from '../models/requisitions-model';
import { labresultentry } from '../models/lab-result-entry';

@Injectable()
export class RequisitionsEntryService extends LabRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) { super(http, environmentData, translationService); }

    itemlabresultentry: labresultentry;
    getrequisitionentryfilter(
        filter: Filter,
        selectedId: string = "",
        facilityId: string = '',
        fromDate: string = '',
        toDate: string = '',
        reqstatus: string = '',
        pid: string = "", selectedDoctor: string = "", selectedUser: string = ""
    ): Promise<HttpResponse<RequisitionsModel>> {
        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }

        let url =
            `/requisitionentry?selectedId=` +
            selectedId +
            `&facilityId=` + facilityId +
            `&fromdate=` + fromDate +
            `&todate=` + toDate +
            `&reqstatus=` + reqstatus +
            `&patientId=` + pid +
            `&selectedDoctor=` +
            selectedDoctor +
            `&selectedUser=` +
            selectedUser +
            `&` +
            filter.getQueryString();
        return super.getResponse<RequisitionsModel>(url);
    }

    getrequisitionentrydtlfilter(
        filter: Filter,
        selectedId: string = "",
        facilityId: string = '',
        fromDate: string = '',
        toDate: string = '',
        reqstatus: string = '',
        pid: string = "", selectedDoctor: string = "", selectedUser: string = ""
    ): Promise<HttpResponse<RequisitionsModel>> {

        if (fromDate != '') {
            fromDate = new Date(fromDate).toDateString();
        }
        if (toDate != '') {
            toDate = new Date(toDate).toDateString();
        }

        let url =
            `/requisitionentry/grouped-by-code?selectedId=` +
            selectedId +
            `&facilityId=` + facilityId +
            `&fromdate=` + fromDate +
            `&todate=` + toDate +
            `&reqstatus=` + reqstatus +
            `&patientId=` + pid +
            `&selectedDoctor=` +
            selectedDoctor +
            `&selectedUser=` +
            selectedUser +
            `&` +
            filter.getQueryString();
        return super.getResponse<RequisitionsModel>(url);
    }

    getrequisitionentry(id: string): Promise<RequisitionsModel> {
        let url = `/requisitionentry/${id}`;
        return super.get<RequisitionsModel>(url);
    }

    create(entity: RequisitionsModel): Promise<void> {
        var path = `/requisitionentry/`;
        return this.post(path, entity);
    }

    remove(id: string) {
        var path = `/requisitionentry/${id}`;
        return this.delete(path, null);
    }

    update(entity: any): Promise<any> {
        var path = `/requisitionentry/${entity.id}`;
        return this.put(path, entity);
    }

    createResultEntry(entity: ResultEnryModel[]): Promise<any> {
        var path = `/resultentry/`;
        return this.post(path, entity);
    }

    // pdfGenerate(hmtlstring: string, uniqueid: string): Promise<any> {
    //     var url = `/resultentry/generatePDF`;
    //     return this.post(url, hmtlstring + "saparate" + uniqueid);
    // }

    pdfGenerate(contentdata: string, uniqueid: string, htmlHeaderData: string, footerstring: string, pageCss: string): Promise<any> {
        var url = `/resultentry/generatePDF`;
        return this.post(url, contentdata + "saparate" + uniqueid + "saparate" + htmlHeaderData + "saparate" + footerstring + "saparate" + pageCss);
    }


    updateResultEntry(entity: ResultEnryModel[], id): Promise<any> {
        var path = `/resultentry/${id}`;
        return this.put(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/requisitionentries", filter, selector, skipDeleted);
    }

    getresult(id: string): Promise<ResultEnryModel[]> {
        if (id != "00000000-0000-0000-0000-000000000000") {
            let url = `/resultentry/${id}`;
            return super.get<ResultEnryModel[]>(url);
        }
    }

    fetch_Enum_From_LABService(enumType: string): Promise<any> {
        var url = `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    sendResultEntry(entity: sendDetails): Promise<void> {
        var path = `/resultentry/sendResultNotification/`;
        return this.post(path, entity);
    }
    getExternalLaboratory(): Promise<CommonDropdownModel[]> {
        let url = `/requisitionentry/getexternallaboratory`;
        return super.get<CommonDropdownModel[]>(url);
    }
    getInvestigaionByPatientId(investigationId: string, patienId: string, parameterId: string): Promise<any> {
        var path = `/resultentry/getinvestigaionbypatientid?investigationId=` + investigationId + `&pateintId=` + patienId + `&parameterId=` + parameterId;
        return super.get<any>(path);
    }
    sendRequisitionstatus(entity: Printstatus): Promise<void> {
        var path = `/requisitionstatus/`;
        return this.post(path, entity);
    }

    UpdateSendToDetailByRequisitionentryId(payload): Promise<any> {
        var path = `/Requisitionentry/UpdateSendToDetailByRequisitionentryId?requisitionentryId=${payload?.requisitionentryId}`;
        return super.get<any>(path);
    }
}