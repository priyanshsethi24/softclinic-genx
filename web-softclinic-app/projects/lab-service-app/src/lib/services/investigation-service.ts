import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import {
    Filter,
    ResourceTranslationService,
} from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { LabRestService } from './base/lab-rest-service';
import { InvestigationModel } from '../models/investigation-model';
import { Subject } from 'rxjs';

@Injectable()
export class InvestigationService extends LabRestService {
    isSubparam: any;
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    SharingData = new Subject();/*--Derived_List to Formula_Configuration_Tool--*/
    reverseSharingData = new Subject();/*--Formula_Configuration_Tool to Derived_List --*/
    investigationSelect = new Subject();/*-- Exclude current investigation for the derived section --*/
    calculateAmount = new Subject();/*-- for POS section --*/
    investigationId: string;
    investigationData: any;
    resultEntryConfigurationDetailData: any;
    patinetIdentification = new Subject();
    patientEligibility = new Subject();

    geinvestigations(
        filter: Filter,
        selectedId: string = "",
        serviceTypeId: string = "",
        selectedStatus: string = ""

    ): Promise<HttpResponse<InvestigationModel>> {
        let url =
            `/investigation?selectedId=` +
            selectedId +
            `&status=` +
            selectedStatus +
            `&serviceTypeId=` +
            serviceTypeId +
            `&` +
            filter.getQueryString();
        return super.getResponse<InvestigationModel>(url);
    }
    getinvestigation(
        id: string
    ): Promise<InvestigationModel> {
        let url = `/investigation/${id}`;
        return super.get<InvestigationModel>(url);
    }
    remove(id: string) {
        var path = `/investigation/${id}`;
        return this.delete(path, null);
    }
    update(entity: InvestigationModel): Promise<void> {
        var path = `/investigation/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: InvestigationModel): Promise<void> {
        var path = `/investigation/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/investigations", filter, selector, skipDeleted);
    }

    fetchOdatainvestigationtenants(filter: string, selector: string, skipDeleted = true, expand): Promise<any> {
        return super.fetch_Odata("/investigationtenants", filter, selector, skipDeleted, expand);
    }

    fetchOdataResultEntryConfigurationDetails(filter: string, selector: string, skipDeleted = true, expand): Promise<any> {
        return super.fetch_Odata("/resultEntryConfigurationDetail", filter, selector, skipDeleted, expand);
    }

    fetchOdataInvestigations(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/investigations", filter, selector, skipDeleted);
    }


    InvestigationFetchOdata(): Promise<void> {
        return new Promise((resolve, reject) => {
            let current = this;
            Promise.all<any>([
                this.fetchOdatainvestigationtenants("", "id,name,displayName,code", true, "resultEntryConfigurationDetail"),
                this.fetchOdata("", "id,name,displayName,code")
            ]).then(function (response: any) {

                if (response[0].value.length == 0) {
                    current.investigationData = response[1].value;
                } else {
                    current.investigationData = response[0].value;
                }
                resolve();
            });
        });
    }

    BindInvestigation(term): Promise<void> {
        return new Promise((resolve, reject) => {
            let current = this;
            Promise.all<any>([
                this.fetchOdatainvestigationtenants("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true, "resultEntryConfigurationDetail"),
                this.fetchOdataInvestigations("contains(tolower((name)),tolower('" + term + "'))", "id,name,displayName", true)
            ]).then(function (response) {
                if (response[0].value.length == 0) {
                    current.investigationData = response[1].value;
                } else {
                    current.investigationData = response[0].value;
                }
                resolve();
            });
        });
    }

    // BindParameters(term): Promise<void> {
    //     return new Promise((resolve, reject) => {
    //         let current = this;
    //         Promise.all<any>([
    //             this.fetchOdatainvestigationtenants("contains(tolower((name)),tolower('" + term + "')) and investigationServiceTypeCode eq 5130d0b0-8b7f-46c9-b22c-dbe518fd62f1", "id,name,displayName", true),
    //             this.fetchOdataInvestigations("contains(tolower((name)),tolower('" + term + "')) and investigationServiceTypeCode eq 5130d0b0-8b7f-46c9-b22c-dbe518fd62f1", "id,name,displayName", true)
    //         ]).then(function (response) {
    //             if (response[0].value.length == 0) {
    //                 current.investigationData = response[1].value;
    //             } else {
    //                 current.investigationData = response[0].value;
    //             }
    //             resolve();
    //         });
    //     });
    // }
    BindInv(term, serviceTypeId): Promise<void> {
        return new Promise((resolve, reject) => {
            let current = this;
            Promise.all<any>([
                this.fetchOdatainvestigationtenants("contains(tolower((name)),tolower('" + term + "')) and investigationServiceTypeCode eq " + serviceTypeId, "id,name,displayName", true, "resultEntryConfigurationDetail"),
                this.fetchOdataInvestigations("contains(tolower((name)),tolower('" + term + "')) and investigationServiceTypeCode eq " + serviceTypeId, "id,name,displayName", true)
            ]).then(function (response) {
                if (response[0].value.length == 0) {
                    current.investigationData = response[1].value;
                } else {
                    current.investigationData = response[0].value;
                }
                resolve();
            });
        });
    }
}