import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import { Filter } from 'pck-general-components';
import { ResourceCalendar } from '../models/operation-theatre-model';
import { ThermalPrinterModel } from 'common-service-app';


@Injectable()
export class SharedService extends PublicRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) public environmentData: EnvironmentService
    ) {
        super(http);
    }
    getcurrencylist(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/currencymasters", filter, selector, skipDeleted);
    }

    getfacilitylist(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/facilities", filter, selector, skipDeleted);
    }

    geConsultingDoctorList(): Promise<any> {
        let url = this.environmentData.Hrserviceurl + `/employeemasters/getemployeebytype?type=DOCTOR`;
        return super.get<any>(url);
    }

    getEmployeeListByEmployeeType(employeetype: any): Promise<any> {
        let url = this.environmentData.Hrserviceurl + `/employeemasters/getEmployeeListByEmployeeType?employeetype=` + employeetype;
        return super.get<any>(url);
    }

    geCompanyList(): Promise<any> {
        let url = this.environmentData.accountingserviceUrl + `/Organization/getOrgnisation`;
        return super.get<any>(url);
    }

    fetch_Enum_patientCondition(enumType: string): Promise<any> {
        var url = this.environmentData.cpoeServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getLocationList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted);
    }

    getLocationListExpan(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted, expand);
    }

    fetctOdataPatientPrefix(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.patientServiceODataUrl, "/patientprefixs", filter, selector, skipDeleted);
    }

    fetch_Enum_From_PatientService(enumType: string): Promise<any> {
        var url = this.environmentData.patientServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getRelationship(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/relationships", filter, selector, skipDeleted);
    }

    getReferralss(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/referrals", filter, selector, skipDeleted);
    }

    getPatientListDistinct(patientIds: string[]): Promise<any> {
        var url = this.environmentData.patientServiceUrl + '/PatientRegistration/getencpatientlistbyids?filter=' + patientIds.toString();
        return super.get<any>(url);
    }

    getPatientListDistinct1(patientIds: string[]): Promise<void> {
        var url =
            this.environmentData.patientServiceUrl +
            "/PatientRegistration/getbulkpatientListData/";
        return super.post<any>(url, patientIds.toString());
    }

    getPatientregistration(id: string): Promise<any> {
        let url = this.environmentData.patientServiceUrl + `/PatientRegistration/${id}`;
        return super.get<any>(url);
    }

    getCountryList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/countries", filter, selector, skipDeleted);
    }

    getStateList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/states", filter, selector, skipDeleted);
    }

    getStatetViseCityList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/cities", filter, selector, skipDeleted);
    }

    geBedClassList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.ipdServiceUrl, "/bedclass", filter, selector, skipDeleted);
    }

    getParentHierarcyName(id: string): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/locations/getparenthierarcyname?locationId=` + id;
        return super.get<any>(url);
    }

    fetch_Enum_From_CPOEService(enumType: string): Promise<any> {
        var url = this.environmentData.cpoeServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }
    getPatPrefixListSingle(id: string): Promise<any> {
        let url = this.environmentData.patientServiceUrl + `/patientprefix/${id}`;
        return super.get<any>(url);
    }

    fetctOdataspecialityData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/employeespecialities", filter, selector, skipDeleted);
    }

    fetchOdataDepartment(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/departments", filter, selector, skipDeleted);
    }

    getEmployee(id: string): Promise<any> {
        let url = this.environmentData.Hrserviceurl + `/employeemasters/${id}`;
        return super.get<any>(url);
    }
    getuserpreferences(userid: string): Promise<any> {
        var url = this.environmentData.UserServiceUrl + `/userpreferences/findbymodname?id=` + userid;
        return super.get<any>(url);
    }

    fetchOdataExpand(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        const url = this.odataUrl(this.environmentData.ipdServiceODataUrl + '/bedslist');
        return this.post<any>(url, {
            filter: filter || null,
            selector: selector || 'displayname,id,name',
            skipDeleted: skipDeleted,
            expand: expand || null,
            topRecord: 1000
        });
    }

    getVisitData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.cpoeServiceODataUrl, "/visitentries", filter, selector, skipDeleted);
    }

    invoicemastersfetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.accountingserviceODataUrl, "/invoicemasters", filter, selector, skipDeleted);
    }

    getClinicList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted);
    }
    getClinicRC(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.cpoeServiceODataUrl, "/resourcecalendars", filter, selector, skipDeleted);
    }
    getClinicId(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.cpoeServiceODataUrl, "/resourcecalendars", filter, selector, skipDeleted);
    }
    getDoctoreList(id: string): Promise<any> {
        let url = this.environmentData.cpoeServiceUrl + `/Clinics/GetDoctorName?id=` + id;
        return super.get<any>(url);
    }
    getFacilityBaseService(facilityid: string, serviceMasterType: string, serviceType: string): Promise<any> {
        if (facilityid) {
            let url = this.environmentData.commonServiceUrl + `/services/serviceList?facilityid=` + facilityid + `&serviceMasterType=` + serviceMasterType + `&serviceType=` + serviceType;
            return super.get<any>(url);
        }
    }
    fetchOdataServices(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/services", filter, selector, skipDeleted);
    }

    fetch_Enum_Operationstatus(enumType: string): Promise<any> {
        var url = this.environmentData.ipdServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getResourceCalenderList(
        filter: Filter,
        selectedId: string = "", selectedCalendarId: string = "", selectedFacilityId: string = "", selectedDepartmentId: string = "", selectedDoctorId: string = ""
    ): Promise<HttpResponse<ResourceCalendar>> {
        let url = this.environmentData.cpoeServiceUrl + `/ResourceCalendar?selectedId=` + selectedId +
            `&selectedCalendarId=` +
            selectedCalendarId +
            `&selectedFacilityId=` +
            selectedFacilityId +
            `&selectedDepartmentId=` +
            selectedDepartmentId + `&selectedDoctorId=` + selectedDoctorId +
            `&` + filter.getQueryString();
        return super.getResponse<ResourceCalendar>(url);
    }

    getAllPatientListDistinct(patientIds: string[]): Promise<any> {
        var url = this.environmentData.patientServiceUrl + '/PatientRegistration/getencpatientlistbyids?filter=' + patientIds.toString();
        return super.get<any>(url);
    }

    getBedFilterList(roomId: string, bedStatus: string): Promise<any> {
        if (bedStatus == 'All') {
            var url = this.environmentData.ipdServiceUrl + '/BedsList/getBedList/?roomid=' + roomId;
        } else {
            var url = this.environmentData.ipdServiceUrl + '/BedsList/getBedList/?roomid=' + roomId + '&bedStatus=' + bedStatus;
        }
        return super.get<any>(url);
    }

    getorganizations(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.accountingserviceODataUrl, "/organizations", filter, selector, skipDeleted);
    }

    getOccupationMaster(id: string): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/occupationmasters/${id}`;
        return super.get<any>(url);
    }
    getReligions(id: string): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/religions/${id}`;
        return super.get<any>(url);
    }

    getCity(id: string): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/citys/${id}`;
        return super.get<any>(url);
    }
    getPatienttype(id: string): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/PatientType/${id}`;
        return super.get<any>(url);
    }

    getPatientSticker(id: string): Promise<any> {
        let url = this.environmentData.ipdServiceUrl + `/DirectAdmission/getIPDpatientsticker?id=` + id + ``;
        return super.get<any>(url);
    }


    getmaritalstatus(): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/commons/getmaritalstatus`;
        return super.get<any>(url);
    }
    getIdentificationTypes(id: string): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/identificationtypess/${id}`;
        return super.get<any>(url);
    }

    getEmployeeList(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.HrserviceODataUrl, "/employeemasters", filter, selector, skipDeleted, expand);
    }
    getBedclass(id: string): Promise<any> {
        let url = this.environmentData.ipdServiceUrl + `/bedClass/${id}`;
        return super.get<any>(url);
    }

    getAdmissionType(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.ipdServiceODataUrl, "/admissions", filter, selector, skipDeleted);

    }
    getFacilityAddressDetail(
        id: string
    ): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/facilityaddress/${id}`;
        return super.get<any>(url);
    }
    // fetchFacilityOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    //     return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/facilityaddresses", filter, selector, skipDeleted);
    // }
    fetchFacilityOdata(filter: string, selector: string, skipDeleted?: boolean, expand?: string): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/facilities", filter, selector, skipDeleted, expand);
    }

    getBedByRoomIds(roomid: string[]): Promise<HttpResponse<any>> {
        let url = this.environmentData.commonServiceUrl + `/locations/getbyroomids?roomid=` + roomid.toString();
        return super.getResponse<any>(url);
    }

    geBedClassListOData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.ipdServiceODataUrl, "/bedClass", filter, selector, skipDeleted);
    }

    getBillAdjustmentList(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.accountingserviceODataUrl, "/billAdjustments", filter, selector, skipDeleted, expand);
    }

    /** Full bill adjustment header + servicesList (same as Bill Adjustment screen). */
    getBillAdjustmentByPatientAndAppointment(patientId: string, appointmentId: string): Promise<any> {
        const url =
            this.environmentData.accountingserviceUrl +
            `/BillAdjustment/getbyPatientIdAppointmentId?patientId=` +
            patientId +
            `&appointmentId=` +
            appointmentId;
        return super.get<any>(url);
    }

    /** Same source as Bill Adjustment grid (lab / services lines). */
    getPreInvoiceByPatientIdAppointmentId(
        patientId: string,
        appointmentId: string,
        packageId: string = ''
    ): Promise<any> {
        const url =
            this.environmentData.accountingserviceUrl +
            `/preInvoice/getByPatientIdAppointmentId?patientId=` +
            patientId +
            `&appointmentId=` +
            appointmentId +
            `&packageId=` +
            (packageId ?? '');
        return super.get<any>(url);
    }

    getTpiMasters(filter: Filter, selectedId: string = ''): Promise<HttpResponse<any>> {
        let url = this.environmentData.insuranceServiceUrl + `/TpiMaster?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    serviceSearchForIPD(term): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/services/getServiceSearchIPD?filter=` + term;
        return super.get<any>(url);
    }

    getService(id: string): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/services/${id}`;
        return super.get<any>(url);
    }

    getTpiodata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.insuranceServiceODataUrl, "/tpiMaster", filter, selector, skipDeleted);
    }

    GetWardName(): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/Locations/WardName`;
        return super.get<any>(url);
    }

    ExpiredPatientListReport(
        filter: Filter,
        fromDate: string,
        toDate: string,
        dischargeType: string,
        wardId: string
    ): Promise<any> {
        const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&dischargeType=${dischargeType}&wardId=${wardId}`;
        const url = `${this.environmentData.ipdServiceUrl}/AdmissionType/ExpiredPatientList?${queryString}`;
        return super.getResponse<any>(url);
    }

    PatientTransferList(
        filter: Filter,
        fromDate: string,
        toDate: string,
        admissionstatus: string,
        wardid: string
    ): Promise<any> {
        const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&admissionstatus=${admissionstatus}&wardid=${wardid}`;
        const url = `${this.environmentData.ipdServiceUrl}/AdmissionType/PatientTransferList?${queryString}`;
        return super.getResponse<any>(url);
    }

    WardWiseBedInformationList(
        filter: Filter,
        wardId: string
    ): Promise<any> {
        const queryString = `${filter.getQueryString()}&wardId=${wardId}`;
        const url = `${this.environmentData.ipdServiceUrl}/AdmissionType/WardWiseBedInformationList?${queryString}`;
        return super.getResponse<any>(url);
    }

    CreditCompanyWiseAdmissionList(
        filter: Filter,
        fromDate: string,
        toDate: string,
        admissionstatus: string,
        organisationid: string
    ): Promise<any> {
        const queryString = `${filter.getQueryString()}&fromDate=${fromDate}&toDate=${toDate}&admissionstatus=${admissionstatus}&organisationid=${organisationid}`;
        const url = `${this.environmentData.ipdServiceUrl}/AdmissionType/CreditCompanyWiseAdmissionList?${queryString}`;
        return super.getResponse<any>(url);
    }

    DoctorWiseAdmissionListReport(
        filter: Filter,
        fromDate: string,
        toDate: string,
        doctorid: string,
        wardid: string,
        admissionstatus: string,
        visittype: string
    ): Promise<any> {

        const queryParams = new URLSearchParams(filter.getQueryString());

        queryParams.append("fromDate", fromDate);
        queryParams.append("toDate", toDate);
        queryParams.append("admissionstatus", admissionstatus);
        queryParams.append("visittype", visittype);


        if (doctorid !== null && doctorid !== undefined) {
            queryParams.append("doctorid", doctorid);
        }

        if (wardid !== null && wardid !== undefined) {
            queryParams.append("wardid", wardid);
        }

        const url = `${this.environmentData.ipdServiceUrl}/AdmissionType/DoctorWiseAdmissionList?${queryParams.toString()}`;
        return super.getResponse<any>(url);
    }

    getPackageMasterOData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/packagemodule", filter, selector, skipDeleted);
    }

    getPackageDetail(id: string): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/packagemodule/${id}`;
        return super.get<any>(url);
    }

    fetchPackageTypeMasterOData(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.accountingserviceODataUrl, "/packageTypeMasters", filter, selector, skipDeleted, expand);
    }

    getUOMList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/uommasters", filter, selector, skipDeleted);
    }

    getBussinessAcctountDetailsByTenantId(tenantId: string) {
        let url =
            this.environmentData.businessAccountserviceUrl +
            `/businessaccount/${tenantId}`;
        return super.get<any>(url);
    }

    getSlotDetail(
        operationDate: any,
        operationTheatreId: string,
        doctorId: string,
        facilityId: string,
        clinicId: string,
        tenantId: string,
        patientId: string,
        openModelFor: string
    ): Promise<any> {
        var path =
            this.environmentData.cpoeServiceUrl +
            `/ResourceCalendar/getbyoperationdatedoctoridshc?operationdate=` +
            operationDate +
            "&operationTheatreId=" +
            operationTheatreId +
            "&doctorid=" +
            doctorId +
            "&facilityId=" +
            facilityId +
            "&clinicId=" +
            clinicId +
            "&tenantId=" +
            tenantId +
            "&patientId=" +
            patientId +
            "&openModelFor=" +
            openModelFor;
        return this.get<any>(path);
    }

    checkValidSlot(
        operationDate: any,
        operationTheatreId: string,
        facilityId: string,
        doctorId: string,
        patientId: string,
        clinicId: string,
        tenantId: string,
        operationStartTime: string,
        operationEndTime: string
    ): Promise<any> {
        var path =
            this.environmentData.cpoeServiceUrl +
            `/ResourceCalendar/checkvalidoperationdateslot?operationdate=` +
            operationDate +
            "&operationTheatreId=" +
            operationTheatreId +
            "&facilityId=" +
            facilityId +
            "&doctorId=" +
            doctorId +
            "&patientId=" +
            patientId +
            "&clinicId=" +
            clinicId +
            "&tenantId=" +
            tenantId +
            "&operationStartTime=" +
            operationStartTime +
            "&operationEndTime=" +
            operationEndTime;
        return this.get<any>(path);
    }



    getPatientListDist(patientIds: string[]): Promise<void> {
        var url =
            this.environmentData.patientServiceUrl +
            "/PatientRegistration/getbulkpatientListData/";
        return super.post<any>(url, patientIds.toString());
    }

    getDepartmentLists(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.FETCH_ODATA(
            this.environmentData.commonServiceODataUrl,
            "/departments",
            filter,
            selector,
            skipDeleted
        );
    }

    getServicesByTypes(serviceIds: string[]): Promise<any> {
        var url =
            this.environmentData.commonServiceUrl + "/services/getservicesbytype/";
        return super.post<any>(url, serviceIds.toString());
    }

    getSystemSetting(userid: string): Promise<any> {
        var url =
            this.environmentData.UserServiceUrl +
            `/userpreferences/findbymodname?id=` +
            userid;
        return super.get<any>(url);
    }

    getUserPreferenceValue(userid: string): Promise<any> {
        var url =
            this.environmentData.UserServiceUrl +
            `/userpreferences/findbymodname?id=` +
            userid;
        return super.get<any>(url);
    }

    getApplicationConfigurationList(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.fetch_Odata(
            this.environmentData.commonServiceODataUrl,
            "/generalapplicationconfigurations",
            filter,
            selector,
            skipDeleted
        );
    }

    getTimeZoneData(id: string): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/TimeZones/${id}`;
        return super.get<any>(url);
    }

    getSystemUserId(userid: string): Promise<any> {
        var url =
            this.environmentData.UserServiceUrl +
            `/userpreferences/findbymodname?id=` +
            userid;
        return super.get<any>(url);
    }

    getreportDataByFacility(facilityId: string) {
        let path = this.environmentData.commonServiceUrl + `/reporttemplateconfig/getreportDataByFacility?facilityId=` + facilityId;
        return super.get<any[]>(path);
    }

    getreportthermalFacility(facilityId: string) {
        let path = this.environmentData.commonServiceUrl + `/ThermalPrinterSetting/getThermalPrinterDataByFacility?facilityId=` + facilityId;
        return super.get<ThermalPrinterModel[]>(path);
    }
}