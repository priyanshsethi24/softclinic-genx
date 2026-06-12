import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { PharmacyRestService } from './base/pharmacy-rest-service.ts';
import { PharmacyPosModel } from '../models/pharmacy-pos-model';
import { Subject } from 'rxjs';

@Injectable()
export class PharmacyPosService extends PharmacyRestService {
    k: any;
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    calculateAmount = new Subject();

    /*geinvestigations(
        filter: Filter,
        selectedId: string = "",
        selectedStatus: string = "",

    ): Promise<HttpResponse<PharmacyPosModel>> {
        let url =
            `/investigation?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&` +
            filter.getQueryString();
        return super.getResponse<PharmacyPosModel>(url);
    }*/
    getRequisitionList(filter: Filter,
        selectedId: string = "",
        selectedPatientId: string = "",
        selectedFacilityId: string = "",
        selectedClinicId: string = "",
        selectedDoctorId: string = "",
        selectedServiceId: string = "",
        selectedDepartmentId: string = "",
        selectedStatus: string = "",
        fromdate: string = "",
        todate: string = "",
        selectedStoreId: string = ""): Promise<any> {
        if (fromdate != '') {
            fromdate = new Date(fromdate).toDateString();
        }
        if (todate != '') {
            todate = new Date(todate).toDateString();
        }
        var url = `/Requisitionentry?selectedId=`
            + selectedId +
            `&patientId=` + selectedPatientId +
            `&facilityId=` + selectedFacilityId +
            `&clinicId=` + selectedClinicId +
            `&doctorId=` + selectedDoctorId +
            `&serviceId=` + selectedServiceId +
            `&departmentId=` + selectedDepartmentId +
            '&visitType=' + selectedStatus +
            '&fromdate=' + fromdate +
            '&todate=' + todate +
            '&storeId=' + selectedStoreId +
            '&' + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    getDispEntryList(filter: Filter,
        selectedId: string = "",
        selectedPatientId: string = "",
        selectedFacilityId: string = "",
        selectedClinicId: string = "",
        selectedDoctorId: string = "",
        selectedServiceId: string = "",
        selectedDepartmentId: string = "",
        selectedStatus: string = "",
        fromdate: string = "",
        todate: string = "",
        selectedStoreId: string = "",
        invType: string = ""): Promise<any> {
        if (fromdate != '') {
            fromdate = new Date(fromdate).toDateString();
        }
        if (todate != '') {
            todate = new Date(todate).toDateString();
        }
        var url = "";
        if (invType.toLowerCase() == "pending") {
            url = `/dispentry?selectedId=`
                + selectedId +
                `&patientId=` + selectedPatientId +
                `&facilityId=` + selectedFacilityId +
                `&clinicId=` + selectedClinicId +
                `&doctorId=` + selectedDoctorId +
                `&serviceId=` + selectedServiceId +
                `&departmentId=` + selectedDepartmentId +
                '&visitType=' + selectedStatus +
                '&fromdate=' + fromdate +
                '&todate=' + todate +
                '&storeId=' + selectedStoreId +
                '&includeItems=false' +
                '&' + filter.getQueryString();
        }
        else {
            url = `/Requisitionentry?selectedId=`
                + selectedId +
                `&patientId=` + selectedPatientId +
                `&facilityId=` + selectedFacilityId +
                `&clinicId=` + selectedClinicId +
                `&doctorId=` + selectedDoctorId +
                `&serviceId=` + selectedServiceId +
                `&departmentId=` + selectedDepartmentId +
                '&visitType=' + selectedStatus +
                '&fromdate=' + fromdate +
                '&todate=' + todate +
                '&storeId=' + selectedStoreId +
                '&' + filter.getQueryString();
        }

        return super.getResponse<any>(url);
    }

    update(entity: PharmacyPosModel): Promise<void> {
        var path = `/requisitionentry/${entity.requisitionId}`;
        return this.put(path, entity);
    }

    create(entity: PharmacyPosModel): Promise<void> {
        var path = `/requisitionentry/`;
        return this.post(path, entity);
    }

    createRequisition(entity: PharmacyPosModel): Promise<any> {
        var path = `/requisitionentry/saveRequisitionEntry/`;
        return this.post(path, entity)
    }


    pdfServiceGenerate(entity: string, pageType: string, actionType: string): Promise<any> {
        var url = `/requisitionentry/generatePDFContent?id=` + entity + `&pageType=` + pageType + `&actionType=` + actionType;
        return this.get(url);
    }

    getRequisition(id: string): Promise<any> {
        let url = `/requisitionentry/${id}`;
        return super.get<any>(url);
    }

    getDispEntry(id: string): Promise<any> {
        let url = `/dispentry/${id}`;
        return super.get<any>(url);
    }

    getRequisitionDispEntry(id: string): Promise<any> {
        let url = `/requisitionentry/GetDispById?dispId=` + id;
        return super.get<any>(url);
    }

    getDispRequisitionEntry(id: string): Promise<any> {
        let url = `/requisitionentry/GetDispRquisitionId?dispId=` + id;
        return super.get<any>(url);
    }
}