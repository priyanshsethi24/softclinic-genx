import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService, PublicRestService } from 'pck-api';
import { RateplanDetails } from '../models/reteplan-definition-model';
@Injectable()
export class SharedService extends PublicRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) public environmentData: EnvironmentService
    ) {
        super(http);
    }

    getFacilityList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/facilities", filter, selector, skipDeleted);
    }

    fetch_Enum_From_InsuranceService(enumType: string): Promise<any> {
        var url = this.environmentData.insuranceServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getBaseRatePlan(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.accountingserviceODataUrl, "/BaseRatePlan", filter, selector, skipDeleted);
    }

    getBaseRatePlanDetails(baseRateId: string, selectedFilter: string): Promise<RateplanDetails> {
        var url = this.environmentData.accountingserviceUrl + `/BaseRatePlan/servicebyBaserate?baseRateId=` + baseRateId + `&selectedFilter=` + selectedFilter;
        return super.GET<any>(url);
    }

    getAdmissionInsuranceList(): Promise<any> {
        var url = this.environmentData.ipdServiceUrl + `/directadmission/getAdmissionInsuranceList`;
        return super.GET<any>(url);
    }

    getLocationListExpan(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted, expand);
    }

    getorganizations(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.accountingserviceODataUrl, "/organizations", filter, selector, skipDeleted);
    }

    getBedMasterData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        const url = this.odataUrl(this.environmentData.ipdServiceODataUrl + '/bedslist');
        return this.post<any>(url, {
            filter: filter || null,
            selector: selector || 'displayname,id,name',
            skipDeleted: skipDeleted,
            expand: null,
            topRecord: 1000
        });
    }

    fethCPOEOdata(modelName, filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.cpoeServiceODataUrl, "/" + modelName, filter, selector, skipDeleted);
    }

    geConsultingDoctorList(): Promise<any> {
        let url = this.environmentData.Hrserviceurl + `/employeemasters/getemployeebytype?type=DOCTOR`;
        return super.get<any>(url);
    }

    getPatientregistrationcrno(crNo: string): Promise<any> {
        let url = this.environmentData.patientServiceUrl + `/PatientRegistration/getbycrno?crno=` + crNo + ``;
        return super.GET<any>(url);
    }

    getserviceslist(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/services", filter, selector, skipDeleted);
    }

    getPatientListDist(patientIds: string[]): Promise<void> {
        var url = this.environmentData.patientServiceUrl + '/PatientRegistration/getbulkpatientListData/';
        return super.post<any>(url, patientIds.toString());
    }

    getInvoiceSettlementByAdmissionId(admissionId: string): Promise<any> {
        var url = this.environmentData.accountingserviceUrl + `/InvoiceMaster/getInvoiceSettlementByAdmission?admissionId=` + admissionId;
        return super.GET<any>(url);
    }

    getPatientregistrationById(id: string): Promise<any> {
        let url = this.environmentData.patientServiceUrl + `/PatientRegistration/${id}`;
        return super.GET<any>(url);
    }

    getbankFetchodata(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.fetch_Odata(
            this.environmentData.accountingserviceODataUrl,
            "/banks",
            filter,
            selector,
            skipDeleted
        );
    }

    claimSettlementPost(claimSettlementData: any): Promise<void> {
        var url = this.environmentData.accountingserviceUrl + '/SettlementMaster/claimSettlement';
        return super.post<any>(url, claimSettlementData);
    }

    getSettlementDataByIds(settlementIds: string[]): Promise<any> {
        var url =
            this.environmentData.accountingserviceUrl +
            "/SettlementMaster/getSettlementDataByIds?filter=" +
            settlementIds.toString();
        return super.get<any>(url);
    }

    getDirectAdmissionById(id: string): Promise<any> {
        let url = this.environmentData.ipdServiceUrl + `/directadmission/${id}`;
        return super.get<any>(url);
    }

    getDirectAdmissionData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.ipdServiceODataUrl, "/directAdmission", filter, selector, skipDeleted);
    }
}