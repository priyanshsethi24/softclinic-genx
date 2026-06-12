import { HttpClient, HttpResponse } from '@angular/common/http';
import { CpoeRestService } from './base/cpoe-rest-service';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, CustomFilterModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { PatientAllergyModel } from '../models/patient-allergy-model';
import { from, Observable, of } from 'rxjs';

@Injectable()
export class PatientAllergyService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }


    getpatientAllergymasterss(filter: Filter, allergenId: string = '', reactionsId: string = "", categoryId: string = '', severityId: string = ''): Promise<HttpResponse<PatientAllergyModel>> {
        let url = `/patientallergymaster?allergenId=` + allergenId + `&reactionsId=` + reactionsId + `&categoryId=` + categoryId + `&severityId=` + severityId + `&` + filter.getQueryString();
        return super.getResponse<PatientAllergyModel>(url);
    }

    getpatientAllergymasters(filter: Filter, selectedId: string = '', terminologyId: string = '', allergyCategory: string = '', allergen: string = '', reactions: string = '', severity: string = '', diagnosisStatus: string = '', modifiedBy: string = '', recoredby: string = '', informationSource: string = ''): Promise<HttpResponse<PatientAllergyModel>> {
        let url = `/patientallergymaster?selectedId=` + selectedId + `&terminologyId=` + terminologyId + `&allergyCategory=` + allergyCategory + `&allergen=` + allergen + `&reactions=` + reactions + `&severity=` + severity + `&diagnosisStatus=` + diagnosisStatus + `&modifiedBy=` + modifiedBy + `&recoredby` + recoredby + `&informationSource=` + informationSource + `&` + filter.getQueryString();
        return super.getResponse<PatientAllergyModel>(url);
    }

    getAllergymasterByPatientIdVisitNumber(id: string, visitNumber: string): Promise<PatientAllergyModel[]> {
        let url = `/patientallergymaster/getbypatientIvisitNumber?id=` + id + `&visitNumber=` + visitNumber;
        return super.get<PatientAllergyModel[]>(url);
    }

    getpatientAllergymaster(id: string): Promise<PatientAllergyModel> {
        let url = `/patientallergymaster/${id}`;
        return super.get<PatientAllergyModel>(url);
    }

    remove(id: string) {
        var path = `/patientallergymaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: PatientAllergyModel): Promise<void> {
        var path = `/patientallergymaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: PatientAllergyModel): Promise<void> {
        var path = `/patientallergymaster/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/patientallergymaster", filter, selector, skipDeleted);
    }

    search(term: string, responseField: string = "",
        fieldName: string = "",
        fieldValue: string = ""): Observable<CommonDropdownModel[]> {
        if (term === '') {
            return of([]);
        }
        var filterModel = new CustomFilterModel(responseField, true);
        filterModel.addItem(fieldName, fieldValue);
        filterModel.addItem("code", term);
        let url = `/patientallergymaster/basicinfo?filter=` + JSON.stringify(filterModel);
        //let url = this.environmentData.patientServiceODataUrl + `/patientregistrations?$select=Name,Id`;

        return from(super.get<CommonDropdownModel[]>(url));
    }

    getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<any> {
        let url = `/patientallergymaster/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
        return super.get<any>(url);
    }
}






