import { CommonDropdownModel, CustomFilterModel, Filter, OrdermasterModel, ResourceTranslationService } from 'pck-general-components';
import { from, Observable, of } from 'rxjs';
import { AppointmentdetailModel } from '../models/appointmentdetail-model';
import { CpoeRestService } from './base/cpoe-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
@Injectable()
export class PatientorderService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/ordermasters", filter, selector, skipDeleted);
    }
    labfiltersearch(term: string, responseField: string = "",
        fieldName: string = "",
        fieldValue: string = ""): Observable<CommonDropdownModel[]> {
        if (term === '') {
            return of([]);
        }

        var filterModel = new CustomFilterModel(responseField, false);
        filterModel.addItem(fieldName, fieldValue);
        filterModel.addItem("name", term);

        let url = this.environmentData.labserviceUrl + `/Investigation/basicinfo?filter=` + JSON.stringify(filterModel);

        return from(super.get<CommonDropdownModel[]>(url));
    }

    getPatientOrder(id: string): Promise<OrdermasterModel> {
        let url = `/ordermaster/${id}`;
        return super.get<OrdermasterModel>(url);
    }

    create(entity: OrdermasterModel): Promise<void> {
        // Ensure portletDetails is always an array
        if (entity['patientConsultationSoapNotes']?.portletDetails && !Array.isArray(entity['patientConsultationSoapNotes'].portletDetails)) {
            entity['patientConsultationSoapNotes'].portletDetails = [entity['patientConsultationSoapNotes'].portletDetails];
        }
        var path = `/ordermaster/`;
        return this.post(path, entity);
    }

    update(entity: OrdermasterModel): Promise<void> {
        // Ensure portletDetails is always an array
        if (entity['patientConsultationSoapNotes']?.portletDetails && !Array.isArray(entity['patientConsultationSoapNotes'].portletDetails)) {
            entity['patientConsultationSoapNotes'].portletDetails = [entity['patientConsultationSoapNotes'].portletDetails];
        }
        var path = `/ordermaster/${entity.id}`;
        return this.put(path, entity);
    }

    remove(id: string) {
        var path = `/ordermaster/${id}`;
        return this.delete(path, null);
    }

    gePreviousOrderList(orddate: string): Promise<OrdermasterModel[]> {
        let url = `/ordermaster/getbyorderdate?orderDate=` + orddate;
        return super.get<OrdermasterModel[]>(url);
    }

    getOrderByPatientId(id: string): Promise<OrdermasterModel[]> {
        let url = `/ordermaster/getbypatient?id=` + id;
        return super.get<OrdermasterModel[]>(url);
    }

    getOrderByPatientIdVisitNumber(id: string, appointmentId: string, isStatus?: string): Promise<OrdermasterModel> {
        let url = `/ordermaster/getbypatientIvisitNumber?id=` + id + `&appointmentId=` + appointmentId + `&orderStatus=` + isStatus;
        return super.get<OrdermasterModel>(url);
    }

    getOrderByPatientIdVisitNumberMultiOrder(id: string, appointmentId: string): Promise<OrdermasterModel[]> {
        let url = `/OrderMaster/getByPatientIdVisitNumberMultiOrder?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<any>(url);
    }

    getAppointmentListByPatientID(id: string): Promise<AppointmentdetailModel[]> {
        let url = `/appointmentdetail/getbypatient?id=` + id;
        return super.get<AppointmentdetailModel[]>(url);
    }

    getOrderList(filter: Filter, selectedId: string = '', pateintId: string = '', doctorId: string = ''): Promise<HttpResponse<OrdermasterModel>> {
        let url = `/ordermaster?selectedId=` + selectedId + `&patientId=` + pateintId + `&doctorId=` + doctorId + `&` + filter.getQueryString();
        return super.getResponse<OrdermasterModel>(url);
    }

    pdfGenerate(hmtlstring: string, uniqueid: string, headerstring: string, footerstring: string, pageCss: string): Promise<any> {
        var url = `/ordermaster/generatePDF`;
        return this.post(url, hmtlstring + "saparate" + uniqueid + "saparate" + headerstring + "saparate" + footerstring + "saparate" + pageCss);
    }
}
